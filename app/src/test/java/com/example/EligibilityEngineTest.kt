package com.example

import com.example.data.seed.SeedCatalog
import com.example.domain.engine.EligibilityEngine
import com.example.domain.engine.MatchStatus
import com.example.domain.engine.RuleNode
import com.example.domain.engine.RuleOperator
import com.example.domain.engine.RuleValue
import com.example.domain.model.Opportunity
import com.example.domain.model.OpportunityLevel
import com.example.domain.model.OpportunityType
import com.example.domain.model.UserProfile
import java.time.LocalDate
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Test

class EligibilityEngineTest {

    private val refDate: LocalDate = LocalDate.of(2026, 12, 10)
    private val catalog: List<Opportunity> = SeedCatalog.allSeedOpportunities

    private fun testOpp(
        id: String,
        rules: RuleNode,
        deadlineIso: String? = null,
        benefitAmountNumeric: Long = 10_000L,
        popularityScore: Int = 50
    ) = Opportunity(
        id = id,
        slug = id,
        type = OpportunityType.GOVT_SCHEME,
        level = OpportunityLevel.CENTRAL,
        titleEn = id,
        titleHi = id,
        providerEn = "Test Ministry",
        providerHi = "परीक्षण मंत्रालय",
        sectorTag = "Test",
        summaryEn = "Summary",
        summaryHi = "सारांश",
        benefitsEn = "Benefits",
        benefitsHi = "लाभ",
        benefitAmountTextEn = "₹10,000",
        benefitAmountTextHi = "₹10,000",
        benefitAmountNumeric = benefitAmountNumeric,
        officialUrl = "https://india.gov.in",
        sourceUrl = "https://india.gov.in",
        deadlineIso = deadlineIso,
        ongoing = deadlineIso == null,
        popularityScore = popularityScore,
        rules = rules
    )

    private fun statusOf(profile: UserProfile, oppId: String): MatchStatus {
        val opp = catalog.first { it.id == oppId }
        return EligibilityEngine.evaluate(profile, opp, refDate).status
    }

    @Test
    fun `seed catalog contains at least 30 verified-structure opportunities`() {
        assertTrue("Expected 30+ seed opportunities", catalog.size >= 30)
        assertEquals(catalog.size, catalog.map { it.id }.distinct().size)
        assertTrue(catalog.all { it.officialUrl.startsWith("https://") })
        assertTrue(catalog.all { it.titleHi.isNotBlank() && it.summaryHi.isNotBlank() })
    }

    @Test
    fun `all 7 operators and nested all-any groups evaluate deterministically`() {
        val rules = RuleNode.All(
            listOf(
                RuleNode.Condition("gender", RuleOperator.EQUALS, RuleValue.Text("Female")),
                RuleNode.Condition("category", RuleOperator.IN, RuleValue.TextList(listOf("SC", "ST", "OBC"))),
                RuleNode.Condition("state", RuleOperator.NOT_IN, RuleValue.TextList(listOf("Goa"))),
                RuleNode.Condition("last_exam_percent", RuleOperator.MIN, RuleValue.NumberVal(60.0)),
                RuleNode.Condition("annual_income", RuleOperator.MAX, RuleValue.NumberVal(250_000.0)),
                RuleNode.Condition("age", RuleOperator.BETWEEN, RuleValue.NumberRange(18.0, 25.0)),
                RuleNode.Condition("district", RuleOperator.EXISTS, RuleValue.BoolVal(true)),
                RuleNode.AnyOf(
                    listOf(
                        RuleNode.Condition("bpl_card", RuleOperator.EQUALS, RuleValue.BoolVal(true)),
                        RuleNode.Condition("currently_studying", RuleOperator.EQUALS, RuleValue.BoolVal(true))
                    )
                )
            )
        )
        val opp = testOpp("op_test", rules)

        val eligibleProfile = UserProfile(
            fullName = "Asha",
            dobIso = "2006-05-15", // 20 yrs on 2026-12-10
            gender = "Female",
            state = "Uttar Pradesh",
            district = "Lucknow",
            category = "SC",
            annualIncome = 150_000L,
            lastExamPercent = 78.5,
            bplCard = false,
            currentlyStudying = true
        )
        val pass = EligibilityEngine.evaluate(eligibleProfile, opp, refDate)
        assertEquals(MatchStatus.ELIGIBLE, pass.status)
        assertTrue(pass.reasonsEn.isNotEmpty())
        assertTrue(pass.reasonsHi.isNotEmpty())
        assertTrue(pass.missingFields.isEmpty())

        // Test NOT_IN failure
        val wrongState = eligibleProfile.copy(state = "Goa")
        val failState = EligibilityEngine.evaluate(wrongState, opp, refDate)
        assertEquals(MatchStatus.NOT_ELIGIBLE, failState.status)
        assertTrue(failState.failedReasonsEn.isNotEmpty())
        assertTrue(failState.failedReasonsHi.isNotEmpty())

        // Test POSSIBLY_ELIGIBLE when optional field is missing
        val missingMarks = eligibleProfile.copy(lastExamPercent = null)
        val maybe = EligibilityEngine.evaluate(missingMarks, opp, refDate)
        assertEquals(MatchStatus.POSSIBLY_ELIGIBLE, maybe.status)
        assertTrue(maybe.missingFields.contains("last_exam_percent"))
    }

    @Test
    fun `age computation from DOB handles exact birthday boundary`() {
        val turns18Today = UserProfile(dobIso = "2008-12-10")
        val turns18Tomorrow = UserProfile(dobIso = "2008-12-11")
        assertEquals(18, turns18Today.computeAge(refDate))
        assertEquals(17, turns18Tomorrow.computeAge(refDate))
    }

    @Test
    fun `matchAndRank orders ELIGIBLE before POSSIBLY_ELIGIBLE before NOT_ELIGIBLE and sorts by deadline then benefit`() {
        val profile = UserProfile(
            dobIso = "2000-01-01",
            state = "Maharashtra",
            annualIncome = 100_000L
        )
        val oSoon = testOpp(
            id = "eligible_soon",
            rules = RuleNode.Condition("annual_income", RuleOperator.MAX, RuleValue.NumberVal(200_000.0)),
            deadlineIso = "2026-12-15",
            benefitAmountNumeric = 5_000L
        )
        val oLaterHigher = testOpp(
            id = "eligible_later",
            rules = RuleNode.Condition("annual_income", RuleOperator.MAX, RuleValue.NumberVal(200_000.0)),
            deadlineIso = "2026-12-30",
            benefitAmountNumeric = 500_000L
        )
        val oOngoingHigh = testOpp(
            id = "eligible_ongoing_high",
            rules = RuleNode.Condition("annual_income", RuleOperator.MAX, RuleValue.NumberVal(200_000.0)),
            deadlineIso = null,
            benefitAmountNumeric = 200_000L
        )
        val oOngoingLow = testOpp(
            id = "eligible_ongoing_low",
            rules = RuleNode.Condition("annual_income", RuleOperator.MAX, RuleValue.NumberVal(200_000.0)),
            deadlineIso = null,
            benefitAmountNumeric = 10_000L
        )
        val oMaybe = testOpp(
            id = "possibly_eligible",
            rules = RuleNode.Condition("last_exam_percent", RuleOperator.MIN, RuleValue.NumberVal(60.0)),
            deadlineIso = "2026-12-12"
        )
        val oNotEligible = testOpp(
            id = "not_eligible",
            rules = RuleNode.Condition("annual_income", RuleOperator.MAX, RuleValue.NumberVal(50_000.0)),
            deadlineIso = "2026-12-11"
        )

        val ranked = EligibilityEngine.matchAndRank(
            profile,
            listOf(oNotEligible, oOngoingLow, oMaybe, oLaterHigher, oOngoingHigh, oSoon),
            refDate
        )
        assertEquals(
            listOf("eligible_soon", "eligible_later", "eligible_ongoing_high", "eligible_ongoing_low", "possibly_eligible", "not_eligible"),
            ranked.map { it.opportunity.id }
        )
    }

    // --- 10 REALISTIC INDIAN CITIZEN PROFILE BENCHMARKS ---

    @Test
    fun `profile 1 - SC girl student 12th in UP with 84 percent and 1_5L income`() {
        val profile = UserProfile(
            fullName = "Ananya Verma",
            dobIso = "2007-06-15", // 19 yrs
            gender = "Female",
            state = "Uttar Pradesh",
            district = "Lucknow",
            areaType = "Urban",
            category = "SC",
            annualIncome = 150_000L,
            highestQualification = "12th",
            lastExamPercent = 84.0,
            currentlyStudying = true,
            occupation = "Student"
        )
        assertEquals(MatchStatus.ELIGIBLE, statusOf(profile, "pms_sc_scholarship"))
        assertEquals(MatchStatus.ELIGIBLE, statusOf(profile, "csss_college"))
        assertEquals(MatchStatus.ELIGIBLE, statusOf(profile, "aicte_pragati"))
        assertEquals(MatchStatus.ELIGIBLE, statusOf(profile, "up_kanya_sumangala"))
        assertEquals(MatchStatus.ELIGIBLE, statusOf(profile, "reliance_ug_csr"))
        assertEquals(MatchStatus.NOT_ELIGIBLE, statusOf(profile, "mh_ladki_bahin"))
    }

    @Test
    fun `profile 2 - Rural farmer in Maharashtra with 2 acres kutcha house and 1_8L income`() {
        val profile = UserProfile(
            fullName = "Ramesh Patil",
            dobIso = "1985-03-10", // 41 yrs
            gender = "Male",
            state = "Maharashtra",
            district = "Nashik",
            areaType = "Rural",
            category = "OBC",
            annualIncome = 180_000L,
            landHoldingAcres = 2.0,
            houseOwnership = "Kutcha",
            highestQualification = "10th",
            occupation = "Farmer"
        )
        assertEquals(MatchStatus.ELIGIBLE, statusOf(profile, "pm_kisan"))
        assertEquals(MatchStatus.ELIGIBLE, statusOf(profile, "pmay_gramin"))
        assertEquals(MatchStatus.ELIGIBLE, statusOf(profile, "ayushman_pmjay"))
        assertEquals(MatchStatus.NOT_ELIGIBLE, statusOf(profile, "pmay_urban"))
        assertEquals(MatchStatus.NOT_ELIGIBLE, statusOf(profile, "mh_ladki_bahin"))
    }

    @Test
    fun `profile 3 - Senior citizen widow aged 65 in Bihar with BPL card and kutcha house`() {
        val profile = UserProfile(
            fullName = "Shanti Devi",
            dobIso = "1961-04-02", // 65 yrs
            gender = "Female",
            state = "Bihar",
            district = "Patna",
            areaType = "Rural",
            category = "EWS",
            singleWomanOrWidow = true,
            bplCard = true,
            annualIncome = 75_000L,
            houseOwnership = "Kutcha",
            highestQualification = "Below 10th",
            occupation = "Homemaker"
        )
        assertEquals(MatchStatus.ELIGIBLE, statusOf(profile, "ignoaps_pension"))
        assertEquals(MatchStatus.ELIGIBLE, statusOf(profile, "ignwps_widow"))
        assertEquals(MatchStatus.ELIGIBLE, statusOf(profile, "ayushman_pmjay"))
        assertEquals(MatchStatus.ELIGIBLE, statusOf(profile, "pm_ujjwala"))
        assertEquals(MatchStatus.ELIGIBLE, statusOf(profile, "pmay_gramin"))
    }

    @Test
    fun `profile 4 - BTech Engineering graduate fresher aged 22 in Karnataka`() {
        val profile = UserProfile(
            fullName = "Karthik Rao",
            dobIso = "2004-07-20", // 22 yrs
            gender = "Male",
            state = "Karnataka",
            district = "Bengaluru Urban",
            areaType = "Urban",
            category = "General",
            annualIncome = 600_000L,
            highestQualification = "UG",
            educationStream = "Engineering",
            currentlyStudying = false,
            occupation = "Unemployed"
        )
        assertEquals(MatchStatus.ELIGIBLE, statusOf(profile, "ssc_cgl_job"))
        assertEquals(MatchStatus.ELIGIBLE, statusOf(profile, "ibps_po_job"))
        assertEquals(MatchStatus.ELIGIBLE, statusOf(profile, "rrb_ntpc_job"))
        assertEquals(MatchStatus.ELIGIBLE, statusOf(profile, "naps_apprenticeship"))
        assertEquals(MatchStatus.ELIGIBLE, statusOf(profile, "ncs_tech_fresher_job"))
        assertEquals(MatchStatus.NOT_ELIGIBLE, statusOf(profile, "pms_sc_scholarship"))
    }

    @Test
    fun `profile 5 - OBC rural artisan aged 30`() {
        val profile = UserProfile(
            fullName = "Mohan Sharma",
            dobIso = "1996-02-14", // 30 yrs
            gender = "Male",
            state = "Rajasthan",
            district = "Jaipur",
            areaType = "Rural",
            category = "OBC",
            annualIncome = 220_000L,
            highestQualification = "10th",
            occupation = "Artisan"
        )
        assertEquals(MatchStatus.ELIGIBLE, statusOf(profile, "pm_vishwakarma"))
        assertEquals(MatchStatus.ELIGIBLE, statusOf(profile, "pm_mudra"))
        assertEquals(MatchStatus.ELIGIBLE, statusOf(profile, "atal_pension"))
        assertEquals(MatchStatus.ELIGIBLE, statusOf(profile, "pmkvy_4"))
    }

    @Test
    fun `profile 6 - Urban street vendor aged 28 without pucca house`() {
        val profile = UserProfile(
            fullName = "Suresh Kumar",
            dobIso = "1998-09-01", // 28 yrs
            gender = "Male",
            state = "Delhi",
            district = "South Delhi",
            areaType = "Urban",
            category = "General",
            annualIncome = 240_000L,
            houseOwnership = "None",
            highestQualification = "10th",
            occupation = "Street Vendor"
        )
        assertEquals(MatchStatus.ELIGIBLE, statusOf(profile, "pm_svanidhi"))
        assertEquals(MatchStatus.ELIGIBLE, statusOf(profile, "pmay_urban"))
        assertEquals(MatchStatus.ELIGIBLE, statusOf(profile, "pm_mudra"))
        assertEquals(MatchStatus.NOT_ELIGIBLE, statusOf(profile, "pmay_gramin"))
    }

    @Test
    fun `profile 7 - Pregnant mother aged 25 in Maharashtra with 2L income`() {
        val profile = UserProfile(
            fullName = "Sneha Jadhav",
            dobIso = "2001-01-12", // 25 yrs
            gender = "Female",
            state = "Maharashtra",
            district = "Pune",
            areaType = "Urban",
            category = "OBC",
            annualIncome = 200_000L,
            pregnantOrLactating = true,
            highestQualification = "12th",
            occupation = "Homemaker"
        )
        assertEquals(MatchStatus.ELIGIBLE, statusOf(profile, "pm_mvy"))
        assertEquals(MatchStatus.ELIGIBLE, statusOf(profile, "mh_ladki_bahin"))
        assertEquals(MatchStatus.ELIGIBLE, statusOf(profile, "ayushman_pmjay"))
        assertEquals(MatchStatus.ELIGIBLE, statusOf(profile, "pm_ujjwala"))
    }

    @Test
    fun `profile 8 - Minority Class 10 student with 80k income and 65 percent`() {
        val profile = UserProfile(
            fullName = "Zoya Khan",
            dobIso = "2010-08-18", // 16 yrs
            gender = "Female",
            state = "West Bengal",
            district = "Kolkata",
            areaType = "Urban",
            category = "General",
            minorityStatus = true,
            annualIncome = 80_000L,
            highestQualification = "10th",
            lastExamPercent = 65.0,
            currentlyStudying = true,
            occupation = "Student"
        )
        assertEquals(MatchStatus.ELIGIBLE, statusOf(profile, "pre_matric_minority"))
        assertEquals(MatchStatus.ELIGIBLE, statusOf(profile, "nmmss_school"))
        assertEquals(MatchStatus.NOT_ELIGIBLE, statusOf(profile, "ssc_cgl_job"))
    }

    @Test
    fun `profile 9 - PwD 50 percent engineering student with 4L income`() {
        val profile = UserProfile(
            fullName = "Arjun Nair",
            dobIso = "2005-11-05", // 21 yrs
            gender = "Male",
            state = "Kerala",
            district = "Ernakulam",
            areaType = "Urban",
            category = "General",
            hasDisability = true,
            disabilityPercent = 50,
            annualIncome = 400_000L,
            highestQualification = "UG",
            educationStream = "Engineering",
            lastExamPercent = 72.0,
            currentlyStudying = true,
            occupation = "Student"
        )
        assertEquals(MatchStatus.ELIGIBLE, statusOf(profile, "aicte_saksham"))
        assertEquals(MatchStatus.ELIGIBLE, statusOf(profile, "tata_trusts_csr"))
        assertFalse(statusOf(profile, "aicte_pragati") == MatchStatus.ELIGIBLE)
    }

    @Test
    fun `profile 10 - SC woman business owner aged 32 with girl child in family`() {
        val profile = UserProfile(
            fullName = "Kavita Meena",
            dobIso = "1994-03-22", // 32 yrs
            gender = "Female",
            state = "Madhya Pradesh",
            district = "Bhopal",
            areaType = "Urban",
            category = "SC",
            annualIncome = 480_000L,
            highestQualification = "UG",
            occupation = "Business Owner",
            girlChildInFamily = true
        )
        assertEquals(MatchStatus.ELIGIBLE, statusOf(profile, "stand_up_india"))
        assertEquals(MatchStatus.ELIGIBLE, statusOf(profile, "pm_mudra"))
        assertEquals(MatchStatus.ELIGIBLE, statusOf(profile, "pmegp_scheme"))
        assertEquals(MatchStatus.ELIGIBLE, statusOf(profile, "sukanya_samriddhi"))
        assertEquals(MatchStatus.ELIGIBLE, statusOf(profile, "startup_seed_fund"))
    }
}
