package com.example.data.firebase

import androidx.annotation.Keep
import com.example.domain.engine.RuleJsonCodec
import com.example.domain.engine.RuleNode
import com.example.domain.model.ApplicationStatus
import com.example.domain.model.Opportunity
import com.example.domain.model.OpportunityLevel
import com.example.domain.model.OpportunityType
import com.example.domain.model.TrackedApplication
import com.example.domain.model.UserProfile
import com.google.firebase.Timestamp
import com.google.firebase.firestore.DocumentId
import com.google.firebase.firestore.FieldValue
import com.google.firebase.firestore.IgnoreExtraProperties
import com.google.firebase.firestore.ServerTimestamp

@Keep
@IgnoreExtraProperties
data class FirestoreUserProfile(
    @DocumentId val id: String = "",
    val userId: String = "",
    val fullName: String = "",
    val dobIso: String? = null,
    val gender: String? = null,
    val state: String? = null,
    val district: String? = null,
    val areaType: String? = null,
    val mobile: String? = null,
    val preferredLanguage: String = "en",
    val category: String? = null,
    val minorityStatus: Boolean? = null,
    val religion: String? = null,
    val hasDisability: Boolean? = null,
    val disabilityPercent: Long? = null,
    val maritalStatus: String? = null,
    val singleWomanOrWidow: Boolean? = null,
    val exServiceman: Boolean? = null,
    val orphan: Boolean? = null,
    val annualIncome: Long? = null,
    val rationCardType: String? = null,
    val bplCard: Boolean? = null,
    val landHoldingAcres: Double? = null,
    val houseOwnership: String? = null,
    val highestQualification: String? = null,
    val educationStream: String? = null,
    val lastExamPercent: Double? = null,
    val currentlyStudying: Boolean? = null,
    val institutionType: String? = null,
    val hosteller: Boolean? = null,
    val occupation: String? = null,
    val skills: List<String> = emptyList(),
    val experienceYears: Long? = null,
    val preferredJobSector: String? = null,
    val pregnantOrLactating: Boolean? = null,
    val girlChildInFamily: Boolean? = null,
    val seniorCitizenInFamily: Boolean? = null,
    val consentAccepted: Boolean = false,
    val onboardingCompleted: Boolean = false,
    @ServerTimestamp val createdAt: Timestamp? = null,
    @ServerTimestamp val updatedAt: Timestamp? = null
) {
    fun toDomain(): UserProfile = UserProfile(
        fullName = fullName,
        dobIso = dobIso.orEmpty(),
        gender = gender.orEmpty(),
        state = state.orEmpty(),
        district = district.orEmpty(),
        areaType = areaType.orEmpty(),
        mobile = mobile.orEmpty(),
        preferredLanguage = preferredLanguage.ifBlank { "en" },
        category = category.orEmpty(),
        minorityStatus = minorityStatus,
        religion = religion.orEmpty(),
        hasDisability = hasDisability,
        disabilityPercent = disabilityPercent?.toInt(),
        maritalStatus = maritalStatus.orEmpty(),
        singleWomanOrWidow = singleWomanOrWidow,
        exServiceman = exServiceman,
        orphan = orphan,
        annualIncome = annualIncome,
        rationCardType = rationCardType.orEmpty(),
        bplCard = bplCard,
        landHoldingAcres = landHoldingAcres,
        houseOwnership = houseOwnership.orEmpty(),
        highestQualification = highestQualification.orEmpty(),
        educationStream = educationStream.orEmpty(),
        lastExamPercent = lastExamPercent,
        currentlyStudying = currentlyStudying,
        institutionType = institutionType.orEmpty(),
        hosteller = hosteller,
        occupation = occupation.orEmpty(),
        skills = skills,
        experienceYears = experienceYears?.toInt(),
        preferredJobSector = preferredJobSector.orEmpty(),
        pregnantOrLactating = pregnantOrLactating,
        girlChildInFamily = girlChildInFamily,
        seniorCitizenInFamily = seniorCitizenInFamily,
        consentAccepted = consentAccepted,
        onboardingCompleted = onboardingCompleted
    )
}

fun UserProfile.toFirestoreCreateMap(uid: String): Map<String, Any> {
    val raw = mutableMapOf<String, Any?>(
        "userId" to uid,
        "fullName" to fullName.trim().take(100),
        "dobIso" to dobIso.trim().take(20).ifBlank { null },
        "gender" to gender.trim().take(24).ifBlank { null },
        "state" to state.trim().take(60).ifBlank { null },
        "district" to district.trim().take(80).ifBlank { null },
        "areaType" to areaType.trim().take(20).ifBlank { null },
        "mobile" to mobile.trim().take(20).ifBlank { null },
        "preferredLanguage" to if (preferredLanguage == "hi") "hi" else "en",
        "category" to category.trim().take(20).ifBlank { null },
        "minorityStatus" to minorityStatus,
        "religion" to religion.trim().take(40).ifBlank { null },
        "hasDisability" to hasDisability,
        "disabilityPercent" to disabilityPercent?.coerceIn(0, 100)?.toLong(),
        "maritalStatus" to maritalStatus.trim().take(24).ifBlank { null },
        "singleWomanOrWidow" to singleWomanOrWidow,
        "exServiceman" to exServiceman,
        "orphan" to orphan,
        "annualIncome" to annualIncome?.coerceIn(0L, 100_000_000L),
        "rationCardType" to rationCardType.trim().take(20).ifBlank { null },
        "bplCard" to bplCard,
        "landHoldingAcres" to landHoldingAcres?.coerceIn(0.0, 10_000.0),
        "houseOwnership" to houseOwnership.trim().take(20).ifBlank { null },
        "highestQualification" to highestQualification.trim().take(32).ifBlank { null },
        "educationStream" to educationStream.trim().take(40).ifBlank { null },
        "lastExamPercent" to lastExamPercent?.coerceIn(0.0, 100.0),
        "currentlyStudying" to currentlyStudying,
        "institutionType" to institutionType.trim().take(24).ifBlank { null },
        "hosteller" to hosteller,
        "occupation" to occupation.trim().take(40).ifBlank { null },
        "skills" to skills.take(20),
        "experienceYears" to experienceYears?.coerceIn(0, 70)?.toLong(),
        "preferredJobSector" to preferredJobSector.trim().take(24).ifBlank { null },
        "pregnantOrLactating" to pregnantOrLactating,
        "girlChildInFamily" to girlChildInFamily,
        "seniorCitizenInFamily" to seniorCitizenInFamily,
        "consentAccepted" to consentAccepted,
        "onboardingCompleted" to onboardingCompleted,
        "createdAt" to FieldValue.serverTimestamp(),
        "updatedAt" to FieldValue.serverTimestamp()
    )
    @Suppress("UNCHECKED_CAST")
    return raw.filterValues { it != null } as Map<String, Any>
}

fun UserProfile.toFirestoreUpdateMap(): Map<String, Any> {
    val raw = mutableMapOf<String, Any?>(
        "fullName" to fullName.trim().take(100),
        "dobIso" to dobIso.trim().take(20).ifBlank { null },
        "gender" to gender.trim().take(24).ifBlank { null },
        "state" to state.trim().take(60).ifBlank { null },
        "district" to district.trim().take(80).ifBlank { null },
        "areaType" to areaType.trim().take(20).ifBlank { null },
        "mobile" to mobile.trim().take(20).ifBlank { null },
        "preferredLanguage" to if (preferredLanguage == "hi") "hi" else "en",
        "category" to category.trim().take(20).ifBlank { null },
        "minorityStatus" to minorityStatus,
        "religion" to religion.trim().take(40).ifBlank { null },
        "hasDisability" to hasDisability,
        "disabilityPercent" to disabilityPercent?.coerceIn(0, 100)?.toLong(),
        "maritalStatus" to maritalStatus.trim().take(24).ifBlank { null },
        "singleWomanOrWidow" to singleWomanOrWidow,
        "exServiceman" to exServiceman,
        "orphan" to orphan,
        "annualIncome" to annualIncome?.coerceIn(0L, 100_000_000L),
        "rationCardType" to rationCardType.trim().take(20).ifBlank { null },
        "bplCard" to bplCard,
        "landHoldingAcres" to landHoldingAcres?.coerceIn(0.0, 10_000.0),
        "houseOwnership" to houseOwnership.trim().take(20).ifBlank { null },
        "highestQualification" to highestQualification.trim().take(32).ifBlank { null },
        "educationStream" to educationStream.trim().take(40).ifBlank { null },
        "lastExamPercent" to lastExamPercent?.coerceIn(0.0, 100.0),
        "currentlyStudying" to currentlyStudying,
        "institutionType" to institutionType.trim().take(24).ifBlank { null },
        "hosteller" to hosteller,
        "occupation" to occupation.trim().take(40).ifBlank { null },
        "skills" to skills.take(20),
        "experienceYears" to experienceYears?.coerceIn(0, 70)?.toLong(),
        "preferredJobSector" to preferredJobSector.trim().take(24).ifBlank { null },
        "pregnantOrLactating" to pregnantOrLactating,
        "girlChildInFamily" to girlChildInFamily,
        "seniorCitizenInFamily" to seniorCitizenInFamily,
        "consentAccepted" to consentAccepted,
        "onboardingCompleted" to onboardingCompleted,
        "updatedAt" to FieldValue.serverTimestamp()
    )
    @Suppress("UNCHECKED_CAST")
    return raw.filterValues { it != null } as Map<String, Any>
}

@Keep
@IgnoreExtraProperties
data class FirestoreSavedItem(
    @DocumentId val id: String = "",
    val opportunityId: String = "",
    val savedTitle: String = "",
    @ServerTimestamp val createdAt: Timestamp? = null
)

@Keep
@IgnoreExtraProperties
data class FirestoreApplication(
    @DocumentId val id: String = "",
    val opportunityId: String = "",
    val status: String = "PLANNING",
    val notes: String = "",
    val checkedDocumentIds: List<String> = emptyList(),
    val appliedOnIso: String = "",
    @ServerTimestamp val createdAt: Timestamp? = null,
    @ServerTimestamp val updatedAt: Timestamp? = null
) {
    fun toDomain(): TrackedApplication = TrackedApplication(
        opportunityId = opportunityId.ifBlank { id },
        status = ApplicationStatus.fromWire(status),
        notes = notes,
        checkedDocumentIds = checkedDocumentIds.toSet(),
        appliedOnIso = appliedOnIso
    )
}

@Keep
@IgnoreExtraProperties
data class FirestoreCustomOpportunity(
    @DocumentId val id: String = "",
    val type: String = "GOVT_SCHEME",
    val level: String = "CENTRAL",
    val titleEn: String = "",
    val titleHi: String = "",
    val providerEn: String = "",
    val providerHi: String? = null,
    val sectorTag: String = "General",
    val summaryEn: String = "",
    val summaryHi: String? = null,
    val benefitsEn: String = "",
    val benefitsHi: String? = null,
    val benefitAmountTextEn: String = "",
    val benefitAmountTextHi: String? = null,
    val benefitAmountNumeric: Long = 0L,
    val officialUrl: String = "",
    val rulesJson: String = "{\"all\":[]}",
    val status: String = "PUBLISHED",
    val deadlineIso: String? = null,
    val createdBy: String = "",
    @ServerTimestamp val createdAt: Timestamp? = null,
    @ServerTimestamp val updatedAt: Timestamp? = null
) {
    fun toDomain(): Opportunity? {
        val parsedRule = try {
            RuleJsonCodec.fromJson(rulesJson)
        } catch (_: Exception) {
            RuleNode.All(emptyList())
        }
        return Opportunity(
            id = id.ifBlank { return null },
            slug = id,
            type = OpportunityType.fromWire(type),
            level = OpportunityLevel.fromWire(level),
            titleEn = titleEn,
            titleHi = titleHi.ifBlank { titleEn },
            providerEn = providerEn,
            providerHi = providerHi?.ifBlank { providerEn } ?: providerEn,
            sectorTag = sectorTag,
            summaryEn = summaryEn,
            summaryHi = summaryHi?.ifBlank { summaryEn } ?: summaryEn,
            benefitsEn = benefitsEn,
            benefitsHi = benefitsHi?.ifBlank { benefitsEn } ?: benefitsEn,
            benefitAmountTextEn = benefitAmountTextEn,
            benefitAmountTextHi = benefitAmountTextHi?.ifBlank { benefitAmountTextEn } ?: benefitAmountTextEn,
            benefitAmountNumeric = benefitAmountNumeric,
            officialUrl = officialUrl,
            sourceUrl = officialUrl,
            deadlineIso = deadlineIso?.ifBlank { null },
            ongoing = deadlineIso.isNullOrBlank(),
            lastVerifiedDate = "Live Admin Entry",
            needsVerification = false,
            popularityScore = 95,
            rules = parsedRule,
            customAdded = true
        )
    }
}
