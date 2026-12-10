package com.example.domain.model

import java.time.LocalDate
import java.time.Period
import java.time.format.DateTimeParseException

enum class AppLanguage(val code: String, val displayName: String) {
    EN("en", "English"),
    HI("hi", "हिंदी");

    companion object {
        fun fromCode(code: String?): AppLanguage =
            entries.firstOrNull { it.code.equals(code, ignoreCase = true) } ?: EN
    }
}

/**
 * Citizen profile driving deterministic eligibility matching.
 * DPDP Act 2023 compliant: NEVER stores Aadhaar number, bank details, or passwords.
 */
data class UserProfile(
    // Personal (Required: fullName, dobIso, gender, state, district, preferredLanguage)
    val fullName: String = "",
    val dobIso: String = "", // YYYY-MM-DD
    val gender: String = "", // Male, Female, Transgender
    val state: String = "", // e.g., "Uttar Pradesh", "Maharashtra", "Karnataka"
    val district: String = "",
    val areaType: String = "", // Rural, Urban
    val mobile: String = "", // Optional contact phone (never shared publicly)
    val preferredLanguage: String = "en",

    // Social (Required: category)
    val category: String = "", // General, OBC, SC, ST, EWS
    val minorityStatus: Boolean? = null,
    val religion: String = "",
    val hasDisability: Boolean? = null,
    val disabilityPercent: Int? = null,
    val maritalStatus: String = "", // Single, Married, Widowed, Divorced
    val singleWomanOrWidow: Boolean? = null,
    val exServiceman: Boolean? = null,
    val orphan: Boolean? = null,

    // Economic (Required: annualIncome)
    val annualIncome: Long? = null, // INR per year
    val rationCardType: String = "", // AAY, PHH, BPL, None
    val bplCard: Boolean? = null,
    val landHoldingAcres: Double? = null,
    val houseOwnership: String = "", // Pucca, Kutcha, None

    // Education (Required: highestQualification)
    val highestQualification: String = "", // Below 10th, 10th, 12th, ITI, Diploma, UG, PG, PhD
    val educationStream: String = "", // Science, Commerce, Arts, Engineering, Medical, Vocational, Other
    val lastExamPercent: Double? = null,
    val currentlyStudying: Boolean? = null,
    val institutionType: String = "", // Govt, Private
    val hosteller: Boolean? = null,

    // Occupation & Job Preferences
    val occupation: String = "", // Student, Farmer, Unemployed, Self-Employed, Salaried-Govt, Salaried-Private, Business Owner, Homemaker, Daily Wage, Artisan, Street Vendor, Retired
    val skills: List<String> = emptyList(),
    val experienceYears: Int? = null,
    val preferredJobSector: String = "", // Govt, Private, Both

    // Special household flags
    val pregnantOrLactating: Boolean? = null,
    val girlChildInFamily: Boolean? = null,
    val seniorCitizenInFamily: Boolean? = null,

    // Consent & onboarding metadata
    val consentAccepted: Boolean = false,
    val onboardingCompleted: Boolean = false
) {
    /**
     * Computes exact age in years as of referenceDate (defaults to today).
     */
    fun computeAge(referenceDate: LocalDate = LocalDate.now()): Int? {
        if (dobIso.isBlank()) return null
        return try {
            val dob = LocalDate.parse(dobIso.trim())
            if (dob.isAfter(referenceDate)) null else Period.between(dob, referenceDate).years
        } catch (_: DateTimeParseException) {
            null
        }
    }

    fun hasRequiredFields(): Boolean =
        fullName.isNotBlank() &&
            dobIso.isNotBlank() &&
            gender.isNotBlank() &&
            state.isNotBlank() &&
            category.isNotBlank() &&
            annualIncome != null &&
            highestQualification.isNotBlank()

    /**
     * Returns profile completeness percentage (0..100) across key matching attributes.
     */
    fun completenessPercent(): Int {
        val checks = listOf(
            fullName.isNotBlank(),
            dobIso.isNotBlank(),
            gender.isNotBlank(),
            state.isNotBlank(),
            district.isNotBlank(),
            areaType.isNotBlank(),
            category.isNotBlank(),
            annualIncome != null,
            highestQualification.isNotBlank(),
            occupation.isNotBlank(),
            currentlyStudying != null,
            bplCard != null || rationCardType.isNotBlank(),
            hasDisability != null,
            minorityStatus != null,
            houseOwnership.isNotBlank(),
            landHoldingAcres != null || occupation != "Farmer"
        )
        val completed = checks.count { it }
        return ((completed * 100.0) / checks.size).toInt().coerceIn(0, 100)
    }

    fun missingOptionalCount(): Int {
        val optionals = listOf(
            areaType.isNotBlank(),
            occupation.isNotBlank(),
            currentlyStudying != null,
            bplCard != null,
            hasDisability != null,
            minorityStatus != null,
            houseOwnership.isNotBlank(),
            singleWomanOrWidow != null,
            girlChildInFamily != null
        )
        return optionals.count { !it }
    }
}
