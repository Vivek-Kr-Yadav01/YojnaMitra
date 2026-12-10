package com.example.ui

import android.util.Log
import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.example.data.firebase.YojanaAiRepository
import com.example.data.firebase.YojanaRepository
import com.example.data.prefs.LanguagePreferences
import com.example.data.seed.SeedCatalog
import com.example.domain.engine.EligibilityEngine
import com.example.domain.engine.MatchStatus
import com.example.domain.engine.MatchedOpportunity
import com.example.domain.model.AppLanguage
import com.example.domain.model.AppNotificationItem
import com.example.domain.model.ApplicationStatus
import com.example.domain.model.Opportunity
import com.example.domain.model.OpportunityLevel
import com.example.domain.model.OpportunityType
import com.example.domain.model.TrackedApplication
import com.example.domain.model.UserProfile
import com.google.firebase.ai.type.Content
import com.google.firebase.ai.type.content
import com.google.firebase.firestore.FirebaseFirestoreException
import kotlinx.coroutines.CancellationException
import kotlinx.coroutines.TimeoutCancellationException
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.SharingStarted
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.catch
import kotlinx.coroutines.flow.combine
import kotlinx.coroutines.flow.map
import kotlinx.coroutines.flow.stateIn
import kotlinx.coroutines.launch
import java.time.LocalDate

private const val VM_TAG = "YojanaVM"

enum class SortOption { BEST_MATCH, CLOSEST_DEADLINE, HIGHEST_BENEFIT }

sealed interface SyncState<out T> {
    data object Loading : SyncState<Nothing>
    data class Ready<T>(val data: T) : SyncState<T>
    data class Error(val message: String) : SyncState<Nothing>
}

data class ChatMessage(
    val id: String,
    val fromUser: Boolean,
    val text: String,
    val isError: Boolean = false
)

sealed interface AiResponseState {
    data object Idle : AiResponseState
    data object Loading : AiResponseState
    data class Streaming(val text: String) : AiResponseState
    data class Success(val text: String) : AiResponseState
    data class Error(val message: String) : AiResponseState
}

data class DashboardUiState(
    val isLoading: Boolean = true,
    val syncError: String? = null,
    val profile: UserProfile = UserProfile(),
    val needsOnboarding: Boolean = false,
    val language: AppLanguage = AppLanguage.EN,
    val isAdmin: Boolean = false,
    val allMatched: List<MatchedOpportunity> = emptyList(),
    val filteredMatches: List<MatchedOpportunity> = emptyList(),
    val closingSoon: List<MatchedOpportunity> = emptyList(),
    val eligibleSchemeCount: Int = 0,
    val eligibleScholarshipCount: Int = 0,
    val eligibleJobCount: Int = 0,
    val eligiblePrivateCount: Int = 0,
    val savedIds: Set<String> = emptySet(),
    val applications: Map<String, TrackedApplication> = emptyMap(),
    val notifications: List<AppNotificationItem> = emptyList(),
    val selectedType: OpportunityType = OpportunityType.GOVT_SCHEME,
    val selectedLevelFilter: OpportunityLevel? = null,
    val eligibleOnlyFilter: Boolean = false,
    val searchQuery: String = "",
    val sortOption: SortOption = SortOption.BEST_MATCH
)

class YojanaViewModel(
    private val repository: YojanaRepository,
    private val aiRepository: YojanaAiRepository,
    private val languagePreferences: LanguagePreferences,
    private val currentUserId: String,
    private val defaultDisplayName: String
) : ViewModel() {

    private val _selectedType = MutableStateFlow(OpportunityType.GOVT_SCHEME)
    private val _selectedLevel = MutableStateFlow<OpportunityLevel?>(null)
    private val _eligibleOnly = MutableStateFlow(false)
    private val _searchQuery = MutableStateFlow("")
    private val _sortOption = MutableStateFlow(SortOption.BEST_MATCH)
    private val _readNotificationIds = MutableStateFlow<Set<String>>(emptySet())
    private val _transientMessage = MutableStateFlow<String?>(null)
    val transientMessage: StateFlow<String?> = _transientMessage.asStateFlow()

    // AI Chat & Simplifier state
    private val _chatMessages = MutableStateFlow<List<ChatMessage>>(emptyList())
    val chatMessages: StateFlow<List<ChatMessage>> = _chatMessages.asStateFlow()
    private val _chatState = MutableStateFlow<AiResponseState>(AiResponseState.Idle)
    val chatState: StateFlow<AiResponseState> = _chatState.asStateFlow()
    private val _focusedOpportunityIdForChat = MutableStateFlow<String?>(null)
    val focusedOpportunityIdForChat: StateFlow<String?> = _focusedOpportunityIdForChat.asStateFlow()

    private val _simplifyState = MutableStateFlow<Map<String, AiResponseState>>(emptyMap())
    val simplifyState: StateFlow<Map<String, AiResponseState>> = _simplifyState.asStateFlow()

    private val chatHistory = mutableListOf<Content>()

    private val _exportedJson = MutableStateFlow<String?>(null)
    val exportedJson: StateFlow<String?> = _exportedJson.asStateFlow()

    // Two-tier Flow error unwrapping for every Firestore stream
    private val profileSync: StateFlow<SyncState<UserProfile?>> = repository.observeProfile(currentUserId)
        .map<UserProfile?, SyncState<UserProfile?>> { SyncState.Ready(it) }
        .catch { error -> emit(unwrapFirestoreError(error, "profile")) }
        .stateIn(viewModelScope, SharingStarted.WhileSubscribed(5_000L), SyncState.Loading)

    private val savedSync: StateFlow<SyncState<Set<String>>> = repository.observeSavedIds(currentUserId)
        .map<Set<String>, SyncState<Set<String>>> { SyncState.Ready(it) }
        .catch { error -> emit(unwrapFirestoreError(error, "saved items")) }
        .stateIn(viewModelScope, SharingStarted.WhileSubscribed(5_000L), SyncState.Ready(emptySet()))

    private val appsSync: StateFlow<SyncState<Map<String, TrackedApplication>>> =
        repository.observeApplications(currentUserId)
            .map<Map<String, TrackedApplication>, SyncState<Map<String, TrackedApplication>>> { SyncState.Ready(it) }
            .catch { error -> emit(unwrapFirestoreError(error, "applications")) }
            .stateIn(viewModelScope, SharingStarted.WhileSubscribed(5_000L), SyncState.Ready(emptyMap()))

    private val customOppsSync: StateFlow<SyncState<List<Opportunity>>> =
        repository.observePublishedCustomOpportunities(currentUserId)
            .map<List<Opportunity>, SyncState<List<Opportunity>>> { SyncState.Ready(it) }
            .catch { error ->
                // Custom opportunities are additive; log and gracefully fall back to curated catalog
                val fe = generateSequence(error) { it.cause }.filterIsInstance<FirebaseFirestoreException>().firstOrNull()
                if (fe == null && error is CancellationException) throw error
                Log.w(VM_TAG, "Custom opportunities stream failed; continuing with seed catalog", fe ?: error)
                emit(SyncState.Ready(emptyList()))
            }
            .stateIn(viewModelScope, SharingStarted.WhileSubscribed(5_000L), SyncState.Ready(emptyList()))

    private val languageFlow: StateFlow<AppLanguage> = languagePreferences.languageFlow
        .stateIn(viewModelScope, SharingStarted.WhileSubscribed(5_000L), AppLanguage.EN)

    private val filterFlow = combine(
        _selectedType,
        _selectedLevel,
        _eligibleOnly,
        _searchQuery,
        _sortOption
    ) { type, level, eligOnly, query, sort ->
        FilterBundle(type, level, eligOnly, query, sort)
    }

    private data class FilterBundle(
        val type: OpportunityType,
        val level: OpportunityLevel?,
        val eligibleOnly: Boolean,
        val query: String,
        val sort: SortOption
    )

    private data class CloudBundle(
        val profileState: SyncState<UserProfile?>,
        val savedState: SyncState<Set<String>>,
        val appsState: SyncState<Map<String, TrackedApplication>>,
        val customOppsState: SyncState<List<Opportunity>>
    )

    private val cloudBundleFlow = combine(
        profileSync,
        savedSync,
        appsSync,
        customOppsSync
    ) { p, s, a, c -> CloudBundle(p, s, a, c) }

    val uiState: StateFlow<DashboardUiState> = combine(
        cloudBundleFlow,
        filterFlow,
        languageFlow,
        _readNotificationIds
    ) { cloud, filters, prefLang, readNotifs ->
        val isLoading = cloud.profileState is SyncState.Loading
        val syncError = listOfNotNull(
            (cloud.profileState as? SyncState.Error)?.message,
            (cloud.savedState as? SyncState.Error)?.message,
            (cloud.appsState as? SyncState.Error)?.message
        ).firstOrNull()

        val loadedProfile = (cloud.profileState as? SyncState.Ready)?.data
        val activeProfile = loadedProfile ?: UserProfile(
            fullName = defaultDisplayName,
            preferredLanguage = prefLang.code
        )
        val needsOnboarding = cloud.profileState is SyncState.Ready && (loadedProfile == null || !loadedProfile.onboardingCompleted)

        val savedIds = (cloud.savedState as? SyncState.Ready)?.data ?: emptySet()
        val apps = (cloud.appsState as? SyncState.Ready)?.data ?: emptyMap()
        val customOpps = (cloud.customOppsState as? SyncState.Ready)?.data ?: emptyList()

        // Merge curated 33 Indian opportunities with live admin-published Firestore entries
        val combinedCatalog = (customOpps + SeedCatalog.allSeedOpportunities)
            .distinctBy { it.id }

        val today = LocalDate.now()
        val allMatched = EligibilityEngine.matchAndRank(activeProfile, combinedCatalog, today)

        val eligibleSchemes = allMatched.count {
            it.opportunity.type == OpportunityType.GOVT_SCHEME && it.result.status != MatchStatus.NOT_ELIGIBLE
        }
        val eligibleScholarships = allMatched.count {
            it.opportunity.type == OpportunityType.SCHOLARSHIP && it.result.status != MatchStatus.NOT_ELIGIBLE
        }
        val eligibleJobs = allMatched.count {
            it.opportunity.type == OpportunityType.JOB && it.result.status != MatchStatus.NOT_ELIGIBLE
        }
        val eligiblePrivate = allMatched.count {
            it.opportunity.type == OpportunityType.PRIVATE_SCHEME && it.result.status != MatchStatus.NOT_ELIGIBLE
        }

        val closingSoon = allMatched
            .filter { m ->
                m.result.status != MatchStatus.NOT_ELIGIBLE &&
                    m.daysUntilDeadline != null && m.daysUntilDeadline in 0..30
            }
            .sortedBy { it.daysUntilDeadline }
            .take(6)

        val queryLower = filters.query.trim().lowercase()
        val filtered = allMatched.filter { m ->
            val o = m.opportunity
            val matchesType = o.type == filters.type
            val matchesLevel = filters.level == null || o.level == filters.level
            val matchesElig = !filters.eligibleOnly || m.result.status == MatchStatus.ELIGIBLE
            val matchesQuery = queryLower.isBlank() ||
                o.titleEn.lowercase().contains(queryLower) ||
                o.titleHi.lowercase().contains(queryLower) ||
                o.providerEn.lowercase().contains(queryLower) ||
                o.sectorTag.lowercase().contains(queryLower) ||
                o.summaryEn.lowercase().contains(queryLower)
            matchesType && matchesLevel && matchesElig && matchesQuery
        }.let { list ->
            when (filters.sort) {
                SortOption.BEST_MATCH -> list
                SortOption.CLOSEST_DEADLINE -> list.sortedBy { it.daysUntilDeadline?.takeIf { d -> d >= 0 } ?: Long.MAX_VALUE }
                SortOption.HIGHEST_BENEFIT -> list.sortedByDescending { it.opportunity.benefitAmountNumeric }
            }
        }

        val notifications = buildSmartNotifications(allMatched, readNotifs)

        DashboardUiState(
            isLoading = isLoading,
            syncError = syncError,
            profile = activeProfile,
            needsOnboarding = needsOnboarding,
            language = prefLang,
            isAdmin = repository.isCurrentUserAdmin(),
            allMatched = allMatched,
            filteredMatches = filtered,
            closingSoon = closingSoon,
            eligibleSchemeCount = eligibleSchemes,
            eligibleScholarshipCount = eligibleScholarships,
            eligibleJobCount = eligibleJobs,
            eligiblePrivateCount = eligiblePrivate,
            savedIds = savedIds,
            applications = apps,
            notifications = notifications,
            selectedType = filters.type,
            selectedLevelFilter = filters.level,
            eligibleOnlyFilter = filters.eligibleOnly,
            searchQuery = filters.query,
            sortOption = filters.sort
        )
    }.stateIn(viewModelScope, SharingStarted.WhileSubscribed(5_000L), DashboardUiState())

    private fun unwrapFirestoreError(error: Throwable, label: String): SyncState.Error {
        val firestoreError = generateSequence(error) { it.cause }
            .filterIsInstance<FirebaseFirestoreException>()
            .firstOrNull()
        if (firestoreError == null && error is CancellationException) throw error
        val root = firestoreError ?: error
        Log.w(VM_TAG, "Error observing $label", root)
        return SyncState.Error(root.message ?: "Failed to sync $label")
    }

    private fun buildSmartNotifications(
        matched: List<MatchedOpportunity>,
        readIds: Set<String>
    ): List<AppNotificationItem> {
        val alerts = mutableListOf<AppNotificationItem>()
        matched.filter { it.result.status == MatchStatus.ELIGIBLE }.forEach { m ->
            val days = m.daysUntilDeadline
            if (days != null && days in 0..14) {
                val id = "deadline_${m.opportunity.id}"
                alerts += AppNotificationItem(
                    id = id,
                    opportunityId = m.opportunity.id,
                    type = "DEADLINE",
                    titleEn = "Closing in $days days: ${m.opportunity.titleEn}",
                    titleHi = "$days दिन शेष: ${m.opportunity.titleHi}",
                    bodyEn = "You are eligible! Apply on official portal before ${m.opportunity.deadlineIso}.",
                    bodyHi = "आप पात्र हैं! ${m.opportunity.deadlineIso} से पहले आधिकारिक पोर्टल पर आवेदन करें।",
                    daysRemaining = days.toInt(),
                    read = id in readIds
                )
            }
        }
        val topMatch = matched.firstOrNull { it.result.status == MatchStatus.ELIGIBLE }
        if (topMatch != null) {
            val id = "top_match_${topMatch.opportunity.id}"
            alerts += AppNotificationItem(
                id = id,
                opportunityId = topMatch.opportunity.id,
                type = "NEW_MATCH",
                titleEn = "Top Match: ${topMatch.opportunity.titleEn}",
                titleHi = "सर्वश्रेष्ठ मिलान: ${topMatch.opportunity.titleHi}",
                bodyEn = topMatch.result.reasonsEn.firstOrNull() ?: topMatch.opportunity.benefitAmountTextEn,
                bodyHi = topMatch.result.reasonsHi.firstOrNull() ?: topMatch.opportunity.benefitAmountTextHi,
                read = id in readIds
            )
        }
        return alerts
    }

    fun selectType(type: OpportunityType) { _selectedType.value = type }
    fun selectLevel(level: OpportunityLevel?) { _selectedLevel.value = level }
    fun toggleEligibleOnly() { _eligibleOnly.value = !_eligibleOnly.value }
    fun updateSearch(query: String) { _searchQuery.value = query }
    fun selectSort(sort: SortOption) { _sortOption.value = sort }
    fun markNotificationRead(id: String) { _readNotificationIds.value = _readNotificationIds.value + id }
    fun clearMessage() { _transientMessage.value = null }
    fun dismissExportDialog() { _exportedJson.value = null }

    fun setLanguage(language: AppLanguage) {
        viewModelScope.launch {
            languagePreferences.setLanguage(language)
            val current = uiState.value.profile
            if (current.onboardingCompleted) {
                repository.saveProfile(current.copy(preferredLanguage = language.code))
            }
        }
    }

    fun saveUserProfile(profile: UserProfile, onComplete: () -> Unit = {}) {
        viewModelScope.launch {
            val normalized = profile.copy(
                preferredLanguage = uiState.value.language.code,
                consentAccepted = true,
                onboardingCompleted = true
            )
            repository.saveProfile(normalized)
                .onSuccess {
                    _transientMessage.value = if (uiState.value.language == AppLanguage.HI) {
                        "प्रोफ़ाइल सहेजी गई — योजनाएँ अपडेट हो गईं!"
                    } else {
                        "Profile saved — matches updated instantly!"
                    }
                    onComplete()
                }
                .onFailure { err ->
                    _transientMessage.value = err.localizedMessage ?: "Failed to save profile"
                }
        }
    }

    fun toggleSaved(opportunity: Opportunity) {
        viewModelScope.launch {
            val isSaved = opportunity.id in uiState.value.savedIds
            repository.toggleSaved(opportunity.id, opportunity.titleEn, isSaved)
                .onFailure { err -> _transientMessage.value = err.localizedMessage ?: "Failed to update saved item" }
        }
    }

    fun toggleDocumentChecked(opportunityId: String, docId: String) {
        viewModelScope.launch {
            val existing = uiState.value.applications[opportunityId]
            val currentChecked = existing?.checkedDocumentIds ?: emptySet()
            val updatedChecked = if (docId in currentChecked) currentChecked - docId else currentChecked + docId
            repository.upsertApplication(
                opportunityId = opportunityId,
                status = existing?.status ?: ApplicationStatus.PLANNING,
                notes = existing?.notes ?: "",
                checkedDocumentIds = updatedChecked,
                appliedOnIso = existing?.appliedOnIso ?: ""
            ).onFailure { err ->
                _transientMessage.value = err.localizedMessage ?: "Failed to update checklist"
            }
        }
    }

    fun updateApplicationStatus(
        opportunityId: String,
        status: ApplicationStatus,
        notes: String? = null
    ) {
        viewModelScope.launch {
            val existing = uiState.value.applications[opportunityId]
            val appliedDate = if (status == ApplicationStatus.APPLIED && existing?.appliedOnIso.isNullOrBlank()) {
                LocalDate.now().toString()
            } else {
                existing?.appliedOnIso ?: ""
            }
            repository.upsertApplication(
                opportunityId = opportunityId,
                status = status,
                notes = notes ?: existing?.notes ?: "",
                checkedDocumentIds = existing?.checkedDocumentIds ?: emptySet(),
                appliedOnIso = appliedDate
            ).onSuccess {
                _transientMessage.value = if (uiState.value.language == AppLanguage.HI) {
                    "आवेदन स्थिति अपडेट हुई: ${status.labelHi}"
                } else {
                    "Application status updated: ${status.labelEn}"
                }
            }.onFailure { err ->
                _transientMessage.value = err.localizedMessage ?: "Failed to update status"
            }
        }
    }

    fun removeApplication(opportunityId: String) {
        viewModelScope.launch {
            repository.deleteApplication(opportunityId)
                .onFailure { err -> _transientMessage.value = err.localizedMessage ?: "Failed to remove tracker" }
        }
    }

    fun publishCustomOpportunity(opportunity: Opportunity, onSuccess: () -> Unit) {
        viewModelScope.launch {
            repository.publishCustomOpportunity(opportunity)
                .onSuccess {
                    _transientMessage.value = "Published live! Matching users will see it immediately."
                    onSuccess()
                }
                .onFailure { err ->
                    _transientMessage.value = err.localizedMessage ?: "Admin permission required to publish."
                }
        }
    }

    fun exportUserData() {
        viewModelScope.launch {
            repository.exportMyDataJson()
                .onSuccess { json -> _exportedJson.value = json }
                .onFailure { err -> _transientMessage.value = err.localizedMessage ?: "Export failed" }
        }
    }

    fun deleteAccountData(onDeleted: () -> Unit) {
        viewModelScope.launch {
            repository.deleteAllUserData()
                .onSuccess { onDeleted() }
                .onFailure { err -> _transientMessage.value = err.localizedMessage ?: "Could not delete data" }
        }
    }

    fun focusChatOnOpportunity(opportunityId: String?) {
        _focusedOpportunityIdForChat.value = opportunityId
    }

    fun clearChat() {
        chatHistory.clear()
        _chatMessages.value = emptyList()
        _chatState.value = AiResponseState.Idle
    }

    fun sendChatMessage(question: String) {
        val trimmed = question.trim()
        if (trimmed.isBlank()) return

        val userMsg = ChatMessage(id = "u_${System.currentTimeMillis()}", fromUser = true, text = trimmed)
        _chatMessages.value = _chatMessages.value + userMsg
        _chatState.value = AiResponseState.Loading

        viewModelScope.launch {
            try {
                val state = uiState.value
                val focused = state.allMatched.firstOrNull { it.opportunity.id == _focusedOpportunityIdForChat.value }
                val reply = aiRepository.streamGroundedAnswer(
                    question = trimmed,
                    language = state.language,
                    focusedOpportunity = focused,
                    topMatches = state.allMatched,
                    chatHistory = chatHistory.toList(),
                    onChunk = { partial ->
                        _chatState.value = AiResponseState.Streaming(partial)
                    }
                )
                if (reply.isNotBlank()) {
                    chatHistory.add(content("user") { text(trimmed) })
                    chatHistory.add(content("model") { text(reply) })
                    _chatMessages.value = _chatMessages.value + ChatMessage(
                        id = "a_${System.currentTimeMillis()}",
                        fromUser = false,
                        text = reply
                    )
                    _chatState.value = AiResponseState.Success(reply)
                } else {
                    _chatState.value = AiResponseState.Error("Mitra returned an empty response. Please try again.")
                }
            } catch (e: TimeoutCancellationException) {
                Log.e(VM_TAG, "AI chat timed out", e)
                _chatState.value = AiResponseState.Error("Response timed out. Please try again.")
            } catch (e: CancellationException) {
                throw e
            } catch (e: Exception) {
                Log.e(VM_TAG, "AI chat failed", e)
                _chatState.value = AiResponseState.Error(e.localizedMessage ?: "Could not reach Mitra AI.")
            }
        }
    }

    fun simplifyOpportunity(opportunity: Opportunity) {
        _simplifyState.value = _simplifyState.value + (opportunity.id to AiResponseState.Loading)
        viewModelScope.launch {
            try {
                val result = aiRepository.streamSimplifyOpportunity(
                    opportunity = opportunity,
                    language = uiState.value.language,
                    onChunk = { partial ->
                        _simplifyState.value = _simplifyState.value + (opportunity.id to AiResponseState.Streaming(partial))
                    }
                )
                if (result.isNotBlank()) {
                    _simplifyState.value = _simplifyState.value + (opportunity.id to AiResponseState.Success(result))
                } else {
                    _simplifyState.value = _simplifyState.value + (opportunity.id to AiResponseState.Error("Empty response"))
                }
            } catch (e: TimeoutCancellationException) {
                Log.e(VM_TAG, "Simplifier timed out", e)
                _simplifyState.value = _simplifyState.value + (opportunity.id to AiResponseState.Error("Request timed out. Please retry."))
            } catch (e: CancellationException) {
                throw e
            } catch (e: Exception) {
                Log.e(VM_TAG, "Simplifier failed", e)
                _simplifyState.value = _simplifyState.value + (opportunity.id to AiResponseState.Error(e.localizedMessage ?: "AI explanation unavailable."))
            }
        }
    }
}
