package com.example.domain.engine

import com.example.domain.model.Opportunity
import com.example.domain.model.UserProfile
import java.time.LocalDate
import java.time.format.DateTimeParseException
import java.time.temporal.ChronoUnit

enum class MatchStatus {
    ELIGIBLE,
    POSSIBLY_ELIGIBLE,
    NOT_ELIGIBLE
}

data class EligibilityResult(
    val opportunityId: String,
    val status: MatchStatus,
    val reasonsEn: List<String>,
    val reasonsHi: List<String>,
    val missingFields: List<String>,
    val failedReasonsEn: List<String>,
    val failedReasonsHi: List<String>
)

data class MatchedOpportunity(
    val opportunity: Opportunity,
    val result: EligibilityResult,
    val daysUntilDeadline: Long? = null
)

private enum class EvalOutcome { PASS, MISSING, FAIL }

private data class NodeEvaluation(
    val outcome: EvalOutcome,
    val reasonsEn: List<String> = emptyList(),
    val reasonsHi: List<String> = emptyList(),
    val missingFields: Set<String> = emptySet(),
    val failedEn: List<String> = emptyList(),
    val failedHi: List<String> = emptyList()
)

/**
 * Pure deterministic eligibility matching engine.
 * Zero AI involvement — evaluates structured JSON/AST rules strictly against UserProfile.
 */
object EligibilityEngine {

    fun evaluate(
        profile: UserProfile,
        opportunity: Opportunity,
        referenceDate: LocalDate = LocalDate.now()
    ): EligibilityResult {
        val eval = evaluateNode(profile, opportunity.rules, referenceDate)
        val status = when (eval.outcome) {
            EvalOutcome.PASS -> MatchStatus.ELIGIBLE
            EvalOutcome.MISSING -> MatchStatus.POSSIBLY_ELIGIBLE
            EvalOutcome.FAIL -> MatchStatus.NOT_ELIGIBLE
        }
        return EligibilityResult(
            opportunityId = opportunity.id,
            status = status,
            reasonsEn = eval.reasonsEn.distinct(),
            reasonsHi = eval.reasonsHi.distinct(),
            missingFields = eval.missingFields.toList(),
            failedReasonsEn = eval.failedEn.distinct(),
            failedReasonsHi = eval.failedHi.distinct()
        )
    }

    /**
     * Evaluates and ranks all opportunities:
     * 1. ELIGIBLE first, then POSSIBLY_ELIGIBLE, then NOT_ELIGIBLE
     * 2. Closest upcoming deadline first (ongoing after dated deadlines)
     * 3. Higher annual benefit amount
     * 4. Popularity score
     */
    fun matchAndRank(
        profile: UserProfile,
        opportunities: List<Opportunity>,
        referenceDate: LocalDate = LocalDate.now()
    ): List<MatchedOpportunity> {
        return opportunities.map { opp ->
            val result = evaluate(profile, opp, referenceDate)
            val daysLeft = computeDaysUntilDeadline(opp.deadlineIso, referenceDate)
            MatchedOpportunity(opp, result, daysLeft)
        }.sortedWith(
            compareBy<MatchedOpportunity>(
                { statusRank(it.result.status) },
                { it.daysUntilDeadline?.takeIf { d -> d >= 0 } ?: Long.MAX_VALUE },
                { -it.opportunity.benefitAmountNumeric },
                { -it.opportunity.popularityScore }
            )
        )
    }

    private fun statusRank(status: MatchStatus): Int = when (status) {
        MatchStatus.ELIGIBLE -> 0
        MatchStatus.POSSIBLY_ELIGIBLE -> 1
        MatchStatus.NOT_ELIGIBLE -> 2
    }

    fun computeDaysUntilDeadline(deadlineIso: String?, referenceDate: LocalDate = LocalDate.now()): Long? {
        if (deadlineIso.isNullOrBlank()) return null
        return try {
            val deadline = LocalDate.parse(deadlineIso.trim())
            ChronoUnit.DAYS.between(referenceDate, deadline)
        } catch (_: DateTimeParseException) {
            null
        }
    }

    private fun evaluateNode(
        profile: UserProfile,
        node: RuleNode,
        referenceDate: LocalDate
    ): NodeEvaluation = when (node) {
        is RuleNode.All -> {
            if (node.rules.isEmpty()) {
                NodeEvaluation(EvalOutcome.PASS)
            } else {
                val results = node.rules.map { evaluateNode(profile, it, referenceDate) }
                val outcome = when {
                    results.any { it.outcome == EvalOutcome.FAIL } -> EvalOutcome.FAIL
                    results.any { it.outcome == EvalOutcome.MISSING } -> EvalOutcome.MISSING
                    else -> EvalOutcome.PASS
                }
                NodeEvaluation(
                    outcome = outcome,
                    reasonsEn = results.flatMap { it.reasonsEn },
                    reasonsHi = results.flatMap { it.reasonsHi },
                    missingFields = results.flatMap { it.missingFields }.toSet(),
                    failedEn = results.flatMap { it.failedEn },
                    failedHi = results.flatMap { it.failedHi }
                )
            }
        }

        is RuleNode.AnyOf -> {
            if (node.rules.isEmpty()) {
                NodeEvaluation(EvalOutcome.PASS)
            } else {
                val results = node.rules.map { evaluateNode(profile, it, referenceDate) }
                val passed = results.firstOrNull { it.outcome == EvalOutcome.PASS }
                if (passed != null) {
                    NodeEvaluation(
                        outcome = EvalOutcome.PASS,
                        reasonsEn = passed.reasonsEn,
                        reasonsHi = passed.reasonsHi
                    )
                } else if (results.any { it.outcome == EvalOutcome.MISSING }) {
                    NodeEvaluation(
                        outcome = EvalOutcome.MISSING,
                        reasonsEn = results.flatMap { it.reasonsEn },
                        reasonsHi = results.flatMap { it.reasonsHi },
                        missingFields = results.flatMap { it.missingFields }.toSet()
                    )
                } else {
                    NodeEvaluation(
                        outcome = EvalOutcome.FAIL,
                        failedEn = results.flatMap { it.failedEn },
                        failedHi = results.flatMap { it.failedHi }
                    )
                }
            }
        }

        is RuleNode.Condition -> evaluateCondition(profile, node, referenceDate)
    }

    private fun evaluateCondition(
        profile: UserProfile,
        cond: RuleNode.Condition,
        referenceDate: LocalDate
    ): NodeEvaluation {
        val rawValue = extractField(profile, cond.field, referenceDate)

        // Special shortcut: state IN ["ALL"] passes even if state is blank or any Indian state
        if (cond.field == "state" && cond.op == RuleOperator.IN &&
            cond.value is RuleValue.TextList &&
            cond.value.values.any { it.equals("ALL", ignoreCase = true) }
        ) {
            return NodeEvaluation(
                outcome = EvalOutcome.PASS,
                reasonsEn = listOf("Open to residents across All India"),
                reasonsHi = listOf("पूरे भारत के निवासियों के लिए खुला है")
            )
        }

        if (cond.op == RuleOperator.EXISTS) {
            val expected = (cond.value as? RuleValue.BoolVal)?.value ?: true
            val exists = rawValue != null && (rawValue !is String || rawValue.isNotBlank()) &&
                (rawValue !is Collection<*> || rawValue.isNotEmpty())
            val passed = exists == expected
            return if (passed) {
                NodeEvaluation(
                    outcome = EvalOutcome.PASS,
                    reasonsEn = listOf(cond.labelEn.ifBlank { "${fieldDisplayEn(cond.field)} provided" }),
                    reasonsHi = listOf(cond.labelHi.ifBlank { "${fieldDisplayHi(cond.field)} उपलब्ध है" })
                )
            } else {
                NodeEvaluation(
                    outcome = EvalOutcome.MISSING,
                    missingFields = setOf(cond.field)
                )
            }
        }

        if (rawValue == null || (rawValue is String && rawValue.isBlank())) {
            return NodeEvaluation(
                outcome = EvalOutcome.MISSING,
                missingFields = setOf(cond.field)
            )
        }

        val passed = when (cond.op) {
            RuleOperator.EQUALS -> matchesEquals(rawValue, cond.value)
            RuleOperator.IN -> matchesIn(rawValue, cond.value)
            RuleOperator.NOT_IN -> !matchesIn(rawValue, cond.value)
            RuleOperator.MIN -> matchesMin(rawValue, cond.value)
            RuleOperator.MAX -> matchesMax(rawValue, cond.value)
            RuleOperator.BETWEEN -> matchesBetween(rawValue, cond.value)
            RuleOperator.EXISTS -> true
        }

        return if (passed) {
            NodeEvaluation(
                outcome = EvalOutcome.PASS,
                reasonsEn = listOf(buildPassReasonEn(cond, rawValue)),
                reasonsHi = listOf(buildPassReasonHi(cond, rawValue))
            )
        } else {
            NodeEvaluation(
                outcome = EvalOutcome.FAIL,
                failedEn = listOf(buildFailReasonEn(cond, rawValue)),
                failedHi = listOf(buildFailReasonHi(cond, rawValue))
            )
        }
    }

    private fun extractField(profile: UserProfile, field: String, referenceDate: LocalDate): Any? =
        when (field) {
            "age" -> profile.computeAge(referenceDate)
            "gender" -> profile.gender.takeIf { it.isNotBlank() }
            "state" -> profile.state.takeIf { it.isNotBlank() }
            "district" -> profile.district.takeIf { it.isNotBlank() }
            "area_type" -> profile.areaType.takeIf { it.isNotBlank() }
            "category" -> profile.category.takeIf { it.isNotBlank() }
            "minority_status" -> profile.minorityStatus
            "religion" -> profile.religion.takeIf { it.isNotBlank() }
            "has_disability" -> profile.hasDisability
            "disability_percent" -> profile.disabilityPercent
            "marital_status" -> profile.maritalStatus.takeIf { it.isNotBlank() }
            "single_woman_or_widow" -> profile.singleWomanOrWidow
            "ex_serviceman" -> profile.exServiceman
            "orphan" -> profile.orphan
            "annual_income" -> profile.annualIncome
            "ration_card_type" -> profile.rationCardType.takeIf { it.isNotBlank() }
            "bpl_card" -> profile.bplCard
            "land_holding_acres" -> profile.landHoldingAcres
            "house_ownership" -> profile.houseOwnership.takeIf { it.isNotBlank() }
            "highest_qualification" -> profile.highestQualification.takeIf { it.isNotBlank() }
            "education_stream" -> profile.educationStream.takeIf { it.isNotBlank() }
            "last_exam_percent" -> profile.lastExamPercent
            "currently_studying" -> profile.currentlyStudying
            "institution_type" -> profile.institutionType.takeIf { it.isNotBlank() }
            "hosteller" -> profile.hosteller
            "occupation" -> profile.occupation.takeIf { it.isNotBlank() }
            "skills" -> profile.skills.takeIf { it.isNotEmpty() }
            "experience_years" -> profile.experienceYears
            "preferred_job_sector" -> profile.preferredJobSector.takeIf { it.isNotBlank() }
            "pregnant_or_lactating" -> profile.pregnantOrLactating
            "girl_child_in_family" -> profile.girlChildInFamily
            "senior_citizen_in_family" -> profile.seniorCitizenInFamily
            else -> null
        }

    private fun matchesEquals(actual: Any, expected: RuleValue): Boolean = when (expected) {
        is RuleValue.BoolVal -> actual is Boolean && actual == expected.value
        is RuleValue.NumberVal -> actual is Number && actual.toDouble() == expected.value
        is RuleValue.Text -> actual.toString().equals(expected.value, ignoreCase = true)
        else -> false
    }

    private fun matchesIn(actual: Any, expected: RuleValue): Boolean {
        if (expected !is RuleValue.TextList) return false
        if (expected.values.any { it.equals("ALL", ignoreCase = true) }) return true
        return when (actual) {
            is Collection<*> -> actual.any { elem ->
                expected.values.any { it.equals(elem?.toString(), ignoreCase = true) }
            }
            else -> expected.values.any { it.equals(actual.toString(), ignoreCase = true) }
        }
    }

    private fun matchesMin(actual: Any, expected: RuleValue): Boolean {
        val num = (actual as? Number)?.toDouble() ?: return false
        val minVal = (expected as? RuleValue.NumberVal)?.value ?: return false
        return num >= minVal
    }

    private fun matchesMax(actual: Any, expected: RuleValue): Boolean {
        val num = (actual as? Number)?.toDouble() ?: return false
        val maxVal = (expected as? RuleValue.NumberVal)?.value ?: return false
        return num <= maxVal
    }

    private fun matchesBetween(actual: Any, expected: RuleValue): Boolean {
        val num = (actual as? Number)?.toDouble() ?: return false
        val range = expected as? RuleValue.NumberRange ?: return false
        return num >= range.min && num <= range.max
    }

    private fun buildPassReasonEn(cond: RuleNode.Condition, actual: Any): String {
        if (cond.labelEn.isNotBlank()) return cond.labelEn
        return when (cond.field) {
            "annual_income" -> {
                val maxVal = (cond.value as? RuleValue.NumberVal)?.value?.toLong() ?: 0L
                val actVal = (actual as? Number)?.toLong() ?: 0L
                "Your family income (${formatInrEn(actVal)}) is within the ${formatInrEn(maxVal)} limit"
            }
            "age" -> when (val v = cond.value) {
                is RuleValue.NumberRange -> "Your age ($actual yrs) is within ${v.min.toInt()}–${v.max.toInt()} yrs"
                is RuleValue.NumberVal -> if (cond.op == RuleOperator.MIN) {
                    "Your age ($actual yrs) meets the minimum ${v.value.toInt()} yrs requirement"
                } else {
                    "Your age ($actual yrs) is under the ${v.value.toInt()} yrs age limit"
                }
                else -> "Age requirement met ($actual yrs)"
            }
            "category" -> "Your social category ($actual) qualifies"
            "highest_qualification" -> "Your qualification ($actual) matches eligibility"
            "occupation" -> "Your occupation ($actual) is eligible"
            "state" -> "Available in your state ($actual)"
            "gender" -> "Matches gender criteria ($actual)"
            "currently_studying" -> "Matches active student status"
            "bpl_card" -> "Eligible under BPL / low-income household criteria"
            "land_holding_acres" -> "Land holding ($actual acres) meets scheme limit"
            "has_disability" -> "Eligible under Persons with Disabilities (Divyangjan) criteria"
            "disability_percent" -> "Disability percentage ($actual%) meets minimum benchmark"
            "minority_status" -> "Matches notified minority community criteria"
            "single_woman_or_widow" -> "Eligible under widow / single woman support criteria"
            "pregnant_or_lactating" -> "Eligible under maternal welfare criteria"
            "girl_child_in_family" -> "Eligible for girl child family benefit"
            "last_exam_percent" -> "Academic score ($actual%) meets the minimum cutoff"
            "house_ownership" -> "Housing status ($actual) qualifies for assistance"
            else -> "${fieldDisplayEn(cond.field)} matches ($actual)"
        }
    }

    private fun buildPassReasonHi(cond: RuleNode.Condition, actual: Any): String {
        if (cond.labelHi.isNotBlank()) return cond.labelHi
        return when (cond.field) {
            "annual_income" -> {
                val maxVal = (cond.value as? RuleValue.NumberVal)?.value?.toLong() ?: 0L
                val actVal = (actual as? Number)?.toLong() ?: 0L
                "आपकी पारिवारिक आय (${formatInrHi(actVal)}) ${formatInrHi(maxVal)} की सीमा के भीतर है"
            }
            "age" -> when (val v = cond.value) {
                is RuleValue.NumberRange -> "आपकी आयु ($actual वर्ष) ${v.min.toInt()}–${v.max.toInt()} वर्ष की सीमा में है"
                is RuleValue.NumberVal -> if (cond.op == RuleOperator.MIN) {
                    "आपकी आयु ($actual वर्ष) न्यूनतम ${v.value.toInt()} वर्ष की शर्त पूरी करती है"
                } else {
                    "आपकी आयु ($actual वर्ष) अधिकतम ${v.value.toInt()} वर्ष से कम है"
                }
                else -> "आयु पात्रता पूरी है ($actual वर्ष)"
            }
            "category" -> "आपकी श्रेणी ($actual) इस योजना के लिए पात्र है"
            "highest_qualification" -> "आपकी शैक्षणिक योग्यता ($actual) उपयुक्त है"
            "occupation" -> "आपका व्यवसाय ($actual) पात्र है"
            "state" -> "आपके राज्य ($actual) में उपलब्ध है"
            "gender" -> "लिंग मानदंड ($actual) पूरा होता है"
            "currently_studying" -> "वर्तमान छात्र स्थिति पात्र है"
            "bpl_card" -> "बीपीएल / कम आय परिवार मानदंड पूरा होता है"
            "land_holding_acres" -> "भूमि धारण ($actual एकड़) योजना सीमा में है"
            "has_disability" -> "दिव्यांगजन मानदंड के अंतर्गत पात्र"
            "disability_percent" -> "दिव्यांगता प्रतिशत ($actual%) न्यूनतम सीमा से अधिक है"
            "minority_status" -> "अल्पसंख्यक समुदाय मानदंड पूरा होता है"
            "single_woman_or_widow" -> "विधवा / एकल महिला सहायता के लिए पात्र"
            "pregnant_or_lactating" -> "मातृत्व सहायता मानदंड के अंतर्गत पात्र"
            "girl_child_in_family" -> "बालिका कल्याण योजना के लिए पात्र"
            "last_exam_percent" -> "अंक ($actual%) न्यूनतम प्रतिशत मानदंड पूरे करते हैं"
            "house_ownership" -> "आवास स्थिति ($actual) सहायता के लिए पात्र है"
            else -> "${fieldDisplayHi(cond.field)} मानदंड पूरा है"
        }
    }

    private fun buildFailReasonEn(cond: RuleNode.Condition, actual: Any): String = when (cond.field) {
        "annual_income" -> {
            val maxVal = (cond.value as? RuleValue.NumberVal)?.value?.toLong() ?: 0L
            val actVal = (actual as? Number)?.toLong() ?: 0L
            "Family income (${formatInrEn(actVal)}) exceeds the ${formatInrEn(maxVal)} limit"
        }
        "age" -> when (val v = cond.value) {
            is RuleValue.NumberRange -> "Age ($actual yrs) must be between ${v.min.toInt()} and ${v.max.toInt()} yrs"
            is RuleValue.NumberVal -> if (cond.op == RuleOperator.MIN) {
                "Minimum age required is ${v.value.toInt()} yrs (your age: $actual yrs)"
            } else {
                "Maximum age allowed is ${v.value.toInt()} yrs (your age: $actual yrs)"
            }
            else -> "Age requirement not met"
        }
        "category" -> {
            val allowed = (cond.value as? RuleValue.TextList)?.values?.joinToString("/") ?: cond.value.toString()
            "Requires category: $allowed (yours: $actual)"
        }
        "state" -> {
            val allowed = (cond.value as? RuleValue.TextList)?.values?.joinToString(", ") ?: cond.value.toString()
            "Restricted to $allowed (yours: $actual)"
        }
        "gender" -> "Gender requirement does not match ($actual)"
        "highest_qualification" -> {
            val allowed = (cond.value as? RuleValue.TextList)?.values?.joinToString("/") ?: ""
            "Requires qualification: $allowed (yours: $actual)"
        }
        "occupation" -> {
            val allowed = (cond.value as? RuleValue.TextList)?.values?.joinToString("/") ?: ""
            "For $allowed (yours: $actual)"
        }
        "currently_studying" -> "Requires currently studying status"
        "has_disability" -> "Reserved for Persons with Disabilities"
        "minority_status" -> "Reserved for notified minority communities"
        "single_woman_or_widow" -> "Reserved for widows / single women"
        "pregnant_or_lactating" -> "For pregnant or lactating women"
        "girl_child_in_family" -> "Requires a girl child in the family"
        "bpl_card" -> "Requires BPL / Antyodaya card"
        "house_ownership" -> "Requires kutcha or no pucca house"
        "last_exam_percent" -> {
            val minP = (cond.value as? RuleValue.NumberVal)?.value?.toInt() ?: 0
            "Requires at least $minP% in last exam (yours: $actual%)"
        }
        else -> "${fieldDisplayEn(cond.field)} criteria not met"
    }

    private fun buildFailReasonHi(cond: RuleNode.Condition, actual: Any): String = when (cond.field) {
        "annual_income" -> {
            val maxVal = (cond.value as? RuleValue.NumberVal)?.value?.toLong() ?: 0L
            val actVal = (actual as? Number)?.toLong() ?: 0L
            "पारिवारिक आय (${formatInrHi(actVal)}) ${formatInrHi(maxVal)} की सीमा से अधिक है"
        }
        "age" -> when (val v = cond.value) {
            is RuleValue.NumberRange -> "आयु ($actual वर्ष) ${v.min.toInt()} से ${v.max.toInt()} वर्ष के बीच होनी चाहिए"
            is RuleValue.NumberVal -> if (cond.op == RuleOperator.MIN) {
                "न्यूनतम आयु ${v.value.toInt()} वर्ष आवश्यक है (आपकी आयु: $actual वर्ष)"
            } else {
                "अधिकतम आयु ${v.value.toInt()} वर्ष है (आपकी आयु: $actual वर्ष)"
            }
            else -> "आयु सीमा पूरी नहीं होती"
        }
        "category" -> {
            val allowed = (cond.value as? RuleValue.TextList)?.values?.joinToString("/") ?: ""
            "आवश्यक श्रेणी: $allowed (आपकी श्रेणी: $actual)"
        }
        "state" -> {
            val allowed = (cond.value as? RuleValue.TextList)?.values?.joinToString(", ") ?: ""
            "केवल $allowed के निवासियों के लिए (आपका राज्य: $actual)"
        }
        "gender" -> "लिंग मानदंड मेल नहीं खाता ($actual)"
        "highest_qualification" -> "शैक्षणिक योग्यता मानदंड पूरा नहीं होता ($actual)"
        "occupation" -> "व्यवसाय मानदंड मेल नहीं खाता ($actual)"
        "currently_studying" -> "वर्तमान में अध्ययनरत छात्र होना आवश्यक है"
        "has_disability" -> "दिव्यांगजन आवेदकों के लिए आरक्षित"
        "minority_status" -> "अल्पसंख्यक समुदायों के लिए आरक्षित"
        "single_woman_or_widow" -> "विधवा / एकल महिलाओं के लिए आरक्षित"
        "pregnant_or_lactating" -> "गर्भवती या स्तनपान कराने वाली माताओं के लिए"
        "girl_child_in_family" -> "परिवार में बालिका होना आवश्यक है"
        "bpl_card" -> "बीपीएल / अंत्योदय राशन कार्ड आवश्यक है"
        "house_ownership" -> "कच्चा मकान या पक्का घर न होना आवश्यक है"
        "last_exam_percent" -> "पिछली परीक्षा में न्यूनतम अंक पूरे नहीं होते ($actual%)"
        else -> "${fieldDisplayHi(cond.field)} मानदंड पूरा नहीं होता"
    }

    fun formatInrEn(amount: Long): String = when {
        amount >= 100_000L -> {
            val lakhs = amount / 100_000.0
            val formatted = if (lakhs % 1.0 == 0.0) "${lakhs.toInt()}" else String.format("%.1f", lakhs)
            "₹$formatted lakh"
        }
        amount >= 1_000L -> "₹${amount / 1_000}k"
        else -> "₹$amount"
    }

    fun formatInrHi(amount: Long): String = when {
        amount >= 100_000L -> {
            val lakhs = amount / 100_000.0
            val formatted = if (lakhs % 1.0 == 0.0) "${lakhs.toInt()}" else String.format("%.1f", lakhs)
            "₹$formatted लाख"
        }
        amount >= 1_000L -> "₹${amount / 1_000} हज़ार"
        else -> "₹$amount"
    }

    fun fieldDisplayEn(field: String): String = when (field) {
        "age" -> "Date of Birth / Age"
        "gender" -> "Gender"
        "state" -> "State"
        "district" -> "District"
        "area_type" -> "Rural / Urban Area"
        "category" -> "Social Category"
        "minority_status" -> "Minority Status"
        "has_disability" -> "Disability Status"
        "disability_percent" -> "Disability Percentage"
        "single_woman_or_widow" -> "Widow / Single Woman Status"
        "annual_income" -> "Annual Family Income"
        "bpl_card" -> "BPL / Ration Card Status"
        "ration_card_type" -> "Ration Card Type"
        "land_holding_acres" -> "Agricultural Land Holding"
        "house_ownership" -> "House Ownership"
        "highest_qualification" -> "Highest Qualification"
        "education_stream" -> "Education Stream"
        "last_exam_percent" -> "Last Exam Percentage"
        "currently_studying" -> "Currently Studying Status"
        "occupation" -> "Occupation"
        "pregnant_or_lactating" -> "Pregnant / Lactating Status"
        "girl_child_in_family" -> "Girl Child in Family"
        else -> field.replace("_", " ").replaceFirstChar { it.uppercase() }
    }

    fun fieldDisplayHi(field: String): String = when (field) {
        "age" -> "जन्म तिथि / आयु"
        "gender" -> "लिंग"
        "state" -> "राज्य"
        "district" -> "ज़िला"
        "area_type" -> "ग्रामीण / शहरी क्षेत्र"
        "category" -> "सामाजिक श्रेणी"
        "minority_status" -> "अल्पसंख्यक स्थिति"
        "has_disability" -> "दिव्यांगता स्थिति"
        "disability_percent" -> "दिव्यांगता प्रतिशत"
        "single_woman_or_widow" -> "विधवा / एकल महिला स्थिति"
        "annual_income" -> "वार्षिक पारिवारिक आय"
        "bpl_card" -> "बीपीएल / राशन कार्ड"
        "ration_card_type" -> "राशन कार्ड प्रकार"
        "land_holding_acres" -> "कृषि भूमि (एकड़)"
        "house_ownership" -> "मकान की स्थिति"
        "highest_qualification" -> "उच्चतम शिक्षा"
        "education_stream" -> "शिक्षा विषय (स्ट्रीम)"
        "last_exam_percent" -> "पिछली परीक्षा के अंक (%)"
        "currently_studying" -> "वर्तमान में पढ़ाई"
        "occupation" -> "व्यवसाय"
        "pregnant_or_lactating" -> "गर्भवती / स्तनपान स्थिति"
        "girl_child_in_family" -> "परिवार में बालिका"
        else -> field
    }
}
