package com.example.domain.model

import com.example.domain.engine.RuleNode

enum class OpportunityType(val wireName: String) {
    GOVT_SCHEME("GOVT_SCHEME"),
    SCHOLARSHIP("SCHOLARSHIP"),
    JOB("JOB"),
    PRIVATE_SCHEME("PRIVATE_SCHEME");

    companion object {
        fun fromWire(value: String?): OpportunityType =
            entries.firstOrNull { it.wireName.equals(value, ignoreCase = true) } ?: GOVT_SCHEME
    }
}

enum class OpportunityLevel(val wireName: String) {
    CENTRAL("CENTRAL"),
    STATE("STATE"),
    PRIVATE("PRIVATE");

    companion object {
        fun fromWire(value: String?): OpportunityLevel =
            entries.firstOrNull { it.wireName.equals(value, ignoreCase = true) } ?: CENTRAL
    }
}

enum class ApplyMode(val wireName: String) {
    ONLINE("ONLINE"),
    OFFLINE("OFFLINE"),
    BOTH("BOTH");

    companion object {
        fun fromWire(value: String?): ApplyMode =
            entries.firstOrNull { it.wireName.equals(value, ignoreCase = true) } ?: ONLINE
    }
}

data class RequiredDocument(
    val id: String,
    val nameEn: String,
    val nameHi: String,
    val howToGetEn: String,
    val howToGetHi: String,
    val howToGetUrl: String = ""
)

data class ApplicationStep(
    val stepNumber: Int,
    val titleEn: String,
    val titleHi: String,
    val descriptionEn: String,
    val descriptionHi: String,
    val link: String = ""
)

data class JobDetails(
    val salaryRange: String,
    val vacancies: String,
    val qualificationText: String,
    val ageLimitText: String,
    val examPattern: String,
    val applicationFee: String,
    val selectionProcess: String,
    val location: String,
    val notificationPdfUrl: String = ""
)

data class Opportunity(
    val id: String,
    val slug: String,
    val type: OpportunityType,
    val level: OpportunityLevel,
    val titleEn: String,
    val titleHi: String,
    val providerEn: String,
    val providerHi: String,
    val stateCodes: List<String> = listOf("ALL"), // "ALL" or state names like "Uttar Pradesh"
    val sectorTag: String, // Agriculture, Education, Health, Housing, Business, Women, Employment, Pension
    val summaryEn: String,
    val summaryHi: String,
    val benefitsEn: String,
    val benefitsHi: String,
    val benefitAmountTextEn: String,
    val benefitAmountTextHi: String,
    val benefitAmountNumeric: Long = 0L, // INR annualized estimate for ranking
    val officialUrl: String,
    val sourceUrl: String,
    val applyMode: ApplyMode = ApplyMode.ONLINE,
    val offlineOfficeInfoEn: String = "",
    val offlineOfficeInfoHi: String = "",
    val deadlineIso: String? = null, // YYYY-MM-DD or null if ongoing
    val ongoing: Boolean = true,
    val lastVerifiedDate: String = "2026-11-15",
    val needsVerification: Boolean = true,
    val popularityScore: Int = 50,
    val rules: RuleNode,
    val requiredDocuments: List<RequiredDocument> = emptyList(),
    val applicationSteps: List<ApplicationStep> = emptyList(),
    val jobDetails: JobDetails? = null,
    val customAdded: Boolean = false
) {
    fun localizedTitle(lang: AppLanguage): String = if (lang == AppLanguage.HI) titleHi else titleEn
    fun localizedProvider(lang: AppLanguage): String = if (lang == AppLanguage.HI) providerHi else providerEn
    fun localizedSummary(lang: AppLanguage): String = if (lang == AppLanguage.HI) summaryHi else summaryEn
    fun localizedBenefits(lang: AppLanguage): String = if (lang == AppLanguage.HI) benefitsHi else benefitsEn
    fun localizedBenefitAmount(lang: AppLanguage): String = if (lang == AppLanguage.HI) benefitAmountTextHi else benefitAmountTextEn
    fun localizedOfflineInfo(lang: AppLanguage): String = if (lang == AppLanguage.HI) offlineOfficeInfoHi else offlineOfficeInfoEn
}
