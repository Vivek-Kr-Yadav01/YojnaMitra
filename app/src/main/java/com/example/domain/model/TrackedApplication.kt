package com.example.domain.model

enum class ApplicationStatus(val wireName: String, val labelEn: String, val labelHi: String) {
    PLANNING("PLANNING", "Planning", "योजना बना रहे हैं"),
    APPLIED("APPLIED", "Applied", "आवेदन किया"),
    UNDER_REVIEW("UNDER_REVIEW", "Under Review", "समीक्षाधीन"),
    APPROVED("APPROVED", "Approved", "स्वीकृत"),
    REJECTED("REJECTED", "Rejected", "अस्वीकृत");

    companion object {
        fun fromWire(raw: String?): ApplicationStatus =
            entries.firstOrNull { it.wireName.equals(raw, ignoreCase = true) } ?: PLANNING
    }
}

data class TrackedApplication(
    val opportunityId: String,
    val status: ApplicationStatus = ApplicationStatus.PLANNING,
    val notes: String = "",
    val checkedDocumentIds: Set<String> = emptySet(),
    val appliedOnIso: String = ""
)

data class AppNotificationItem(
    val id: String,
    val opportunityId: String,
    val type: String, // DEADLINE, NEW_MATCH, UPDATE
    val titleEn: String,
    val titleHi: String,
    val bodyEn: String,
    val bodyHi: String,
    val daysRemaining: Int? = null,
    val read: Boolean = false
)
