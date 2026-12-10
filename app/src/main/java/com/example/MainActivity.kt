package com.example

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.WindowInsets
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.navigationBars
import androidx.compose.foundation.layout.padding
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.AutoAwesome
import androidx.compose.material.icons.filled.Checklist
import androidx.compose.material.icons.filled.Explore
import androidx.compose.material.icons.filled.Person
import androidx.compose.material.icons.outlined.AutoAwesome
import androidx.compose.material.icons.outlined.Checklist
import androidx.compose.material.icons.outlined.Explore
import androidx.compose.material.icons.outlined.Person
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.NavigationBar
import androidx.compose.material3.NavigationBarItem
import androidx.compose.material3.Scaffold
import androidx.compose.material3.SnackbarHost
import androidx.compose.material3.SnackbarHostState
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.key
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.testTag
import androidx.credentials.CredentialManager
import androidx.lifecycle.ViewModelProvider.AndroidViewModelFactory.Companion.APPLICATION_KEY
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import androidx.lifecycle.viewmodel.compose.viewModel
import androidx.lifecycle.viewmodel.initializer
import androidx.lifecycle.viewmodel.viewModelFactory
import com.example.data.firebase.YojanaAiRepository
import com.example.data.firebase.YojanaRepository
import com.example.data.firebase.authStateFlow
import com.example.data.firebase.configureAppCheck
import com.example.data.firebase.signOutUser
import com.example.data.i18n.AppStrings
import com.example.data.prefs.LanguagePreferences
import com.example.domain.model.AppLanguage
import com.example.ui.AiResponseState
import com.example.ui.YojanaViewModel
import com.example.ui.screens.AdminStudioScreen
import com.example.ui.screens.AuthWelcomeScreen
import com.example.ui.screens.EligibilityTesterScreen
import com.example.ui.screens.HomeDashboardScreen
import com.example.ui.screens.MitraChatScreen
import com.example.ui.screens.NotificationsScreen
import com.example.ui.screens.OpportunityDetailScreen
import com.example.ui.screens.ProfileWizardScreen
import com.example.ui.screens.SettingsAndMoreScreen
import com.example.ui.screens.TrackerAndSavedScreen
import com.example.ui.theme.YojanaMitraTheme
import com.google.firebase.Firebase
import com.google.firebase.auth.FirebaseUser
import com.google.firebase.auth.auth
import com.google.firebase.firestore.FirebaseFirestore
import kotlinx.coroutines.launch

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)

        // STEP 1: Configure App Check with launch intent BEFORE setContent, ViewModels, or Firebase calls
        configureAppCheck(this, intent)

        enableEdgeToEdge()

        setContent {
            YojanaMitraTheme {
                YojanaAppRoot()
            }
        }
    }
}

private enum class SubScreen {
    NONE,
    DETAIL,
    EDIT_PROFILE,
    NOTIFICATIONS,
    RULE_TESTER,
    ADMIN_STUDIO
}

@Composable
fun YojanaAppRoot() {
    val context = LocalContext.current
    val scope = rememberCoroutineScope()
    val languagePrefs = remember(context) { LanguagePreferences(context.applicationContext) }
    val language by languagePrefs.languageFlow.collectAsStateWithLifecycle(initialValue = AppLanguage.EN)

    val auth = Firebase.auth
    val currentUser by auth.authStateFlow().collectAsStateWithLifecycle(initialValue = auth.currentUser)

    val user = currentUser
    if (user == null) {
        AuthWelcomeScreen(
            language = language,
            onSelectLanguage = { newLang -> scope.launch { languagePrefs.setLanguage(newLang) } },
            onAuthSuccess = {}
        )
    } else {
        // Key composition and ViewModel by uid so sign-out / account switch disposes listeners cleanly
        key(user.uid) {
            YojanaAuthenticatedShell(
                user = user,
                languagePrefs = languagePrefs
            )
        }
    }
}

@Composable
private fun YojanaAuthenticatedShell(
    user: FirebaseUser,
    languagePrefs: LanguagePreferences
) {
    val context = LocalContext.current
    val scope = rememberCoroutineScope()
    val credentialManager = remember(context) { CredentialManager.create(context) }

    val viewModel: YojanaViewModel = viewModel(
        key = user.uid,
        factory = viewModelFactory {
            initializer {
                val app = checkNotNull(this[APPLICATION_KEY]) {
                    "APPLICATION_KEY missing from CreationExtras"
                }
                // Always obtain Firestore using the provisioned custom database ID
                val dbId = app.getString(R.string.firestore_database_id)
                val db = FirebaseFirestore.getInstance(dbId)
                YojanaViewModel(
                    repository = YojanaRepository(db),
                    aiRepository = YojanaAiRepository(),
                    languagePreferences = languagePrefs,
                    currentUserId = user.uid,
                    defaultDisplayName = user.displayName.orEmpty()
                )
            }
        }
    )

    val state by viewModel.uiState.collectAsStateWithLifecycle()
    val chatMessages by viewModel.chatMessages.collectAsStateWithLifecycle()
    val chatState by viewModel.chatState.collectAsStateWithLifecycle()
    val focusedOppId by viewModel.focusedOpportunityIdForChat.collectAsStateWithLifecycle()
    val simplifyStates by viewModel.simplifyState.collectAsStateWithLifecycle()
    val transientMsg by viewModel.transientMessage.collectAsStateWithLifecycle()
    val exportedJson by viewModel.exportedJson.collectAsStateWithLifecycle()

    val snackbarHostState = remember { SnackbarHostState() }
    LaunchedEffect(transientMsg) {
        if (!transientMsg.isNullOrBlank()) {
            snackbarHostState.showSnackbar(transientMsg.orEmpty())
            viewModel.clearMessage()
        }
    }

    var bottomTab by remember { mutableIntStateOf(0) }
    var subScreen by remember { mutableStateOf(SubScreen.NONE) }
    var selectedOpportunityId by remember { mutableStateOf<String?>(null) }

    if (state.isLoading) {
        Box(modifier = Modifier.fillMaxSize(), contentAlignment = Alignment.Center) {
            CircularProgressIndicator()
        }
        return
    }

    // First-time onboarding wizard
    if (state.needsOnboarding) {
        ProfileWizardScreen(
            initialProfile = state.profile,
            language = state.language,
            isFirstTimeOnboarding = true,
            onLanguageChange = viewModel::setLanguage,
            onSaveProfile = { updated -> viewModel.saveUserProfile(updated) }
        )
        return
    }

    // Secondary / Sub-screens (each implements BackHandler internally)
    when (subScreen) {
        SubScreen.DETAIL -> {
            val matched = state.allMatched.firstOrNull { it.opportunity.id == selectedOpportunityId }
            if (matched != null) {
                OpportunityDetailScreen(
                    matched = matched,
                    language = state.language,
                    isSaved = matched.opportunity.id in state.savedIds,
                    trackedApp = state.applications[matched.opportunity.id],
                    simplifyState = simplifyStates[matched.opportunity.id] ?: AiResponseState.Idle,
                    onBack = { subScreen = SubScreen.NONE },
                    onToggleSave = { viewModel.toggleSaved(matched.opportunity) },
                    onToggleDocument = { docId -> viewModel.toggleDocumentChecked(matched.opportunity.id, docId) },
                    onUpdateStatus = { st -> viewModel.updateApplicationStatus(matched.opportunity.id, st) },
                    onEditProfile = { subScreen = SubScreen.EDIT_PROFILE },
                    onRequestSimplify = { viewModel.simplifyOpportunity(matched.opportunity) },
                    onAskMitraAi = {
                        viewModel.focusChatOnOpportunity(matched.opportunity.id)
                        subScreen = SubScreen.NONE
                        bottomTab = 2
                    }
                )
                return
            } else {
                subScreen = SubScreen.NONE
            }
        }

        SubScreen.EDIT_PROFILE -> {
            ProfileWizardScreen(
                initialProfile = state.profile,
                language = state.language,
                isFirstTimeOnboarding = false,
                onLanguageChange = viewModel::setLanguage,
                onSaveProfile = { updated ->
                    viewModel.saveUserProfile(updated) { subScreen = SubScreen.NONE }
                },
                onCancel = { subScreen = SubScreen.NONE }
            )
            return
        }

        SubScreen.NOTIFICATIONS -> {
            NotificationsScreen(
                notifications = state.notifications,
                language = state.language,
                onMarkRead = viewModel::markNotificationRead,
                onOpenOpportunity = { oppId ->
                    selectedOpportunityId = oppId
                    subScreen = SubScreen.DETAIL
                },
                onBack = { subScreen = SubScreen.NONE }
            )
            return
        }

        SubScreen.RULE_TESTER -> {
            EligibilityTesterScreen(
                catalog = state.allMatched.map { it.opportunity },
                language = state.language,
                onOpenOpportunity = { oppId ->
                    selectedOpportunityId = oppId
                    subScreen = SubScreen.DETAIL
                },
                onBack = { subScreen = SubScreen.NONE }
            )
            return
        }

        SubScreen.ADMIN_STUDIO -> {
            AdminStudioScreen(
                language = state.language,
                onPublish = { opp ->
                    viewModel.publishCustomOpportunity(opp) { subScreen = SubScreen.NONE }
                },
                onBack = { subScreen = SubScreen.NONE }
            )
            return
        }

        SubScreen.NONE -> Unit
    }

    val lang = state.language
    Scaffold(
        snackbarHost = { SnackbarHost(snackbarHostState) },
        contentWindowInsets = WindowInsets(0, 0, 0, 0),
        bottomBar = {
            NavigationBar(
                windowInsets = WindowInsets.navigationBars,
                containerColor = MaterialTheme.colorScheme.surface
            ) {
                NavigationBarItem(
                    selected = bottomTab == 0,
                    onClick = { bottomTab = 0 },
                    icon = {
                        Icon(
                            if (bottomTab == 0) Icons.Filled.Explore else Icons.Outlined.Explore,
                            contentDescription = AppStrings.navHome(lang)
                        )
                    },
                    label = { Text(AppStrings.navHome(lang)) },
                    modifier = Modifier.testTag("nav_discover")
                )
                NavigationBarItem(
                    selected = bottomTab == 1,
                    onClick = { bottomTab = 1 },
                    icon = {
                        Icon(
                            if (bottomTab == 1) Icons.Filled.Checklist else Icons.Outlined.Checklist,
                            contentDescription = AppStrings.navApplications(lang)
                        )
                    },
                    label = { Text(AppStrings.navApplications(lang)) },
                    modifier = Modifier.testTag("nav_tracker")
                )
                NavigationBarItem(
                    selected = bottomTab == 2,
                    onClick = { bottomTab = 2 },
                    icon = {
                        Icon(
                            if (bottomTab == 2) Icons.Filled.AutoAwesome else Icons.Outlined.AutoAwesome,
                            contentDescription = AppStrings.navMitraAi(lang)
                        )
                    },
                    label = { Text(AppStrings.navMitraAi(lang)) },
                    modifier = Modifier.testTag("nav_mitra_ai")
                )
                NavigationBarItem(
                    selected = bottomTab == 3,
                    onClick = { bottomTab = 3 },
                    icon = {
                        Icon(
                            if (bottomTab == 3) Icons.Filled.Person else Icons.Outlined.Person,
                            contentDescription = AppStrings.navMore(lang)
                        )
                    },
                    label = { Text(AppStrings.navMore(lang)) },
                    modifier = Modifier.testTag("nav_profile")
                )
            }
        }
    ) { innerPadding ->
        Box(modifier = Modifier.padding(innerPadding)) {
            when (bottomTab) {
                0 -> HomeDashboardScreen(
                    state = state,
                    onSelectLanguage = viewModel::setLanguage,
                    onSelectType = viewModel::selectType,
                    onSelectLevel = viewModel::selectLevel,
                    onToggleEligibleOnly = viewModel::toggleEligibleOnly,
                    onSearchChange = viewModel::updateSearch,
                    onSelectSort = viewModel::selectSort,
                    onOpportunityClick = { oppId ->
                        selectedOpportunityId = oppId
                        subScreen = SubScreen.DETAIL
                    },
                    onToggleSave = viewModel::toggleSaved,
                    onEditProfileClick = { subScreen = SubScreen.EDIT_PROFILE },
                    onNotificationsClick = { subScreen = SubScreen.NOTIFICATIONS },
                    onOpenMitraAi = { bottomTab = 2 }
                )

                1 -> TrackerAndSavedScreen(
                    state = state,
                    onOpportunityClick = { oppId ->
                        selectedOpportunityId = oppId
                        subScreen = SubScreen.DETAIL
                    },
                    onToggleSave = viewModel::toggleSaved,
                    onUpdateApplication = viewModel::updateApplicationStatus,
                    onRemoveApplication = viewModel::removeApplication
                )

                2 -> MitraChatScreen(
                    language = lang,
                    messages = chatMessages,
                    chatState = chatState,
                    focusedOpportunity = state.allMatched.firstOrNull { it.opportunity.id == focusedOppId },
                    onClearFocus = { viewModel.focusChatOnOpportunity(null) },
                    onSendMessage = viewModel::sendChatMessage,
                    onClearChat = viewModel::clearChat
                )

                else -> SettingsAndMoreScreen(
                    state = state,
                    userEmail = user.email,
                    exportedJson = exportedJson,
                    onSelectLanguage = viewModel::setLanguage,
                    onEditProfile = { subScreen = SubScreen.EDIT_PROFILE },
                    onOpenNotifications = { subScreen = SubScreen.NOTIFICATIONS },
                    onOpenRuleTester = { subScreen = SubScreen.RULE_TESTER },
                    onOpenAdminStudio = { subScreen = SubScreen.ADMIN_STUDIO },
                    onExportData = viewModel::exportUserData,
                    onDismissExport = viewModel::dismissExportDialog,
                    onDeleteAccountData = {
                        viewModel.deleteAccountData {
                            signOutUser(credentialManager, scope)
                        }
                    },
                    onSignOut = {
                        signOutUser(credentialManager, scope)
                    }
                )
            }
        }
    }
}
