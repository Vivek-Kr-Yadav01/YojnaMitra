package com.example.ui.screens

import android.content.Intent
import androidx.activity.compose.BackHandler
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ExperimentalLayoutApi
import androidx.compose.foundation.layout.FlowRow
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.WindowInsets
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.safeDrawing
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.ArrowBack
import androidx.compose.material.icons.automirrored.filled.Logout
import androidx.compose.material.icons.filled.AdminPanelSettings
import androidx.compose.material.icons.filled.DeleteForever
import androidx.compose.material.icons.filled.Download
import androidx.compose.material.icons.filled.Edit
import androidx.compose.material.icons.filled.Info
import androidx.compose.material.icons.filled.NotificationsActive
import androidx.compose.material.icons.filled.Science
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.FilterChip
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.material3.TopAppBar
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import com.example.data.i18n.AppStrings
import com.example.domain.engine.EligibilityEngine
import com.example.domain.engine.MatchStatus
import com.example.domain.engine.RuleNode
import com.example.domain.engine.RuleOperator
import com.example.domain.engine.RuleValue
import com.example.domain.model.AppLanguage
import com.example.domain.model.AppNotificationItem
import com.example.domain.model.Opportunity
import com.example.domain.model.OpportunityLevel
import com.example.domain.model.OpportunityType
import com.example.domain.model.UserProfile
import com.example.ui.DashboardUiState
import com.example.ui.components.DisclaimerStrip
import com.example.ui.components.LanguageTogglePill
import com.example.ui.components.MatchStatusBadge
import java.util.UUID

@Composable
fun SettingsAndMoreScreen(
    state: DashboardUiState,
    userEmail: String?,
    exportedJson: String?,
    onSelectLanguage: (AppLanguage) -> Unit,
    onEditProfile: () -> Unit,
    onOpenNotifications: () -> Unit,
    onOpenRuleTester: () -> Unit,
    onOpenAdminStudio: () -> Unit,
    onExportData: () -> Unit,
    onDismissExport: () -> Unit,
    onDeleteAccountData: () -> Unit,
    onSignOut: () -> Unit
) {
    val lang = state.language
    val context = LocalContext.current
    var showDeleteConfirm by remember { mutableStateOf(false) }
    var showDisclaimerDialog by remember { mutableStateOf(false) }

    LazyColumn(
        modifier = Modifier
            .fillMaxSize()
            .statusBarsPadding(),
        contentPadding = PaddingValues(16.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp)
    ) {
        item {
            Text(
                text = AppStrings.t(lang, "Profile & Settings", "प्रोफ़ाइल और सेटिंग्स"),
                style = MaterialTheme.typography.headlineSmall,
                fontWeight = FontWeight.Bold
            )
        }

        // Citizen Profile Card
        item {
            Card(
                modifier = Modifier.fillMaxWidth(),
                shape = MaterialTheme.shapes.medium,
                colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface),
                border = BorderStroke(1.dp, MaterialTheme.colorScheme.outline.copy(alpha = 0.4f))
            ) {
                Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Column(modifier = Modifier.weight(1f)) {
                            Text(
                                text = state.profile.fullName.ifBlank { "Citizen" },
                                style = MaterialTheme.typography.titleLarge,
                                fontWeight = FontWeight.Bold
                            )
                            if (!userEmail.isNullOrBlank()) {
                                Text(userEmail, style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
                            }
                        }
                        OutlinedButton(
                            onClick = onEditProfile,
                            modifier = Modifier.testTag("settings_edit_profile_btn")
                        ) {
                            Icon(Icons.Filled.Edit, contentDescription = null)
                            Spacer(Modifier.width(6.dp))
                            Text(AppStrings.t(lang, "Edit", "बदलें"))
                        }
                    }

                    Text(
                        text = listOfNotNull(
                            state.profile.computeAge()?.let { "$it yrs" },
                            state.profile.gender.takeIf { it.isNotBlank() },
                            state.profile.state.takeIf { it.isNotBlank() },
                            state.profile.category.takeIf { it.isNotBlank() },
                            state.profile.highestQualification.takeIf { it.isNotBlank() },
                            state.profile.annualIncome?.let { EligibilityEngine.formatInrEn(it) }
                        ).joinToString(" • "),
                        style = MaterialTheme.typography.bodyMedium,
                        color = MaterialTheme.colorScheme.onSurfaceVariant
                    )
                }
            }
        }

        // Language Row
        item {
            Card(
                modifier = Modifier.fillMaxWidth(),
                shape = MaterialTheme.shapes.medium,
                colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface)
            ) {
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(14.dp),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Text(
                        text = AppStrings.t(lang, "App Language", "ऐप भाषा"),
                        style = MaterialTheme.typography.titleSmall,
                        fontWeight = FontWeight.Bold
                    )
                    LanguageTogglePill(language = lang, onToggle = onSelectLanguage)
                }
            }
        }

        item {
            SettingsActionCard(
                icon = Icons.Filled.NotificationsActive,
                title = AppStrings.t(lang, "Notifications & Deadlines", "सूचनाएँ और अंतिम तिथियाँ"),
                subtitle = AppStrings.t(lang, "${state.notifications.size} active match & deadline alerts", "${state.notifications.size} सक्रिय अलर्ट"),
                onClick = onOpenNotifications
            )
        }

        item {
            SettingsActionCard(
                icon = Icons.Filled.Science,
                title = AppStrings.t(lang, "Eligibility Rule Tester", "पात्रता नियम परीक्षक"),
                subtitle = AppStrings.t(lang, "Test sample citizen profiles (SC student, farmer, widow, B.Tech fresher)", "विभिन्न नागरिक प्रोफ़ाइल पर मिलान जांचें"),
                onClick = onOpenRuleTester,
                testTag = "open_rule_tester_btn"
            )
        }

        if (state.isAdmin) {
            item {
                SettingsActionCard(
                    icon = Icons.Filled.AdminPanelSettings,
                    title = AppStrings.t(lang, "Admin Studio: Publish Scheme Live", "एडमिन स्टूडियो: नई योजना जोड़ें"),
                    subtitle = AppStrings.t(lang, "Add a scheme with JSON rules to Firestore — live without redeploy", "नई योजना सीधे सभी पात्र उपयोगकर्ताओं तक पहुँचाएँ"),
                    onClick = onOpenAdminStudio,
                    testTag = "open_admin_studio_btn"
                )
            }
        }

        // DPDP Act 2023 Data Controls
        item {
            SettingsActionCard(
                icon = Icons.Filled.Download,
                title = AppStrings.t(lang, "Download My Data (DPDP Act)", "मेरा डेटा डाउनलोड करें (DPDP Act)"),
                subtitle = AppStrings.t(lang, "Export your profile, saved items & applications as JSON", "अपनी प्रोफ़ाइल व आवेदन JSON रूप में प्राप्त करें"),
                onClick = onExportData,
                testTag = "export_data_btn"
            )
        }

        item {
            SettingsActionCard(
                icon = Icons.Filled.Info,
                title = AppStrings.t(lang, "Official Disclaimer & Privacy", "आधिकारिक अस्वीकरण और गोपनीयता"),
                subtitle = AppStrings.t(lang, "Not a government app • Zero Aadhaar/bank collection", "गैर-सरकारी ऐप • कोई आधार/बैंक डेटा नहीं"),
                onClick = { showDisclaimerDialog = true }
            )
        }

        item {
            SettingsActionCard(
                icon = Icons.Filled.DeleteForever,
                title = AppStrings.t(lang, "Delete My Account & Data", "मेरा खाता और डेटा हटाएँ"),
                subtitle = AppStrings.t(lang, "Permanently erase all stored profile and tracker records", "सभी सहेजे गए डेटा को स्थायी रूप से मिटाएँ"),
                onClick = { showDeleteConfirm = true },
                isDanger = true,
                testTag = "delete_account_btn"
            )
        }

        item {
            OutlinedButton(
                onClick = onSignOut,
                modifier = Modifier
                    .fillMaxWidth()
                    .height(50.dp)
                    .testTag("sign_out_btn"),
                shape = MaterialTheme.shapes.medium
            ) {
                Icon(Icons.AutoMirrored.Filled.Logout, contentDescription = null)
                Spacer(Modifier.width(8.dp))
                Text(AppStrings.t(lang, "Sign Out", "साइन आउट करें"), fontWeight = FontWeight.Bold)
            }
        }

        item { DisclaimerStrip(language = lang) }
    }

    if (showDeleteConfirm) {
        AlertDialog(
            onDismissRequest = { showDeleteConfirm = false },
            title = { Text(AppStrings.t(lang, "Delete All Data?", "क्या सभी डेटा हटाएँ?")) },
            text = {
                Text(
                    AppStrings.t(
                        lang,
                        "This permanently deletes your YojanaMitra profile, saved schemes, and tracked applications from cloud storage and signs you out.",
                        "यह आपकी प्रोफ़ाइल, सेव की गई योजनाएँ और आवेदन रिकॉर्ड स्थायी रूप से हटा देगा और आपको साइन आउट कर देगा।"
                    )
                )
            },
            confirmButton = {
                Button(
                    onClick = {
                        showDeleteConfirm = false
                        onDeleteAccountData()
                    },
                    colors = ButtonDefaults.buttonColors(containerColor = MaterialTheme.colorScheme.error)
                ) {
                    Text(AppStrings.t(lang, "Delete Permanently", "स्थायी रूप से हटाएँ"))
                }
            },
            dismissButton = {
                TextButton(onClick = { showDeleteConfirm = false }) {
                    Text(AppStrings.t(lang, "Cancel", "रद्द करें"))
                }
            }
        )
    }

    if (showDisclaimerDialog) {
        AlertDialog(
            onDismissRequest = { showDisclaimerDialog = false },
            title = { Text(AppStrings.t(lang, "Important Disclaimer", "महत्वपूर्ण अस्वीकरण")) },
            text = {
                Text(
                    AppStrings.t(
                        lang,
                        "1. YojanaMitra is an independent citizen-help platform and is NOT affiliated with any Central or State Government entity.\n\n2. We NEVER charge money to apply for government schemes or scholarships.\n\n3. DPDP Act 2023 Privacy: We never ask for or store Aadhaar numbers, PAN, bank account numbers, or UPI PINs.\n\n4. Always verify latest official circulars and submit applications only on official .gov.in / .nic.in / partner portals.",
                        "1. योजनामित्र एक स्वतंत्र नागरिक सहायता मंच है और किसी सरकारी विभाग से संबद्ध नहीं है।\n\n2. हम सरकारी योजनाओं या छात्रवृत्ति के लिए कभी कोई शुल्क नहीं लेते।\n\n3. गोपनीयता (DPDP Act 2023): हम कभी आधार नंबर, पैन या बैंक खाता विवरण नहीं माँगते।\n\n4. हमेशा आधिकारिक .gov.in / .nic.in पोर्टल पर ही नवीनतम सूचना सत्यापित कर आवेदन करें।"
                    )
                )
            },
            confirmButton = {
                TextButton(onClick = { showDisclaimerDialog = false }) {
                    Text("OK")
                }
            }
        )
    }

    if (exportedJson != null) {
        AlertDialog(
            onDismissRequest = onDismissExport,
            title = { Text(AppStrings.t(lang, "Your Exported Data (JSON)", "आपका निर्यात किया गया डेटा")) },
            text = {
                Column(modifier = Modifier.verticalScroll(rememberScrollState())) {
                    Text(exportedJson, style = MaterialTheme.typography.bodySmall)
                }
            },
            confirmButton = {
                TextButton(onClick = {
                    val share = Intent(Intent.ACTION_SEND).apply {
                        type = "text/plain"
                        putExtra(Intent.EXTRA_TEXT, exportedJson)
                    }
                    context.startActivity(Intent.createChooser(share, "Share JSON Export"))
                }) {
                    Text(AppStrings.t(lang, "Share / Save", "शेयर करें"))
                }
            },
            dismissButton = {
                TextButton(onClick = onDismissExport) {
                    Text(AppStrings.t(lang, "Close", "बंद करें"))
                }
            }
        )
    }
}

@Composable
private fun SettingsActionCard(
    icon: ImageVector,
    title: String,
    subtitle: String,
    onClick: () -> Unit,
    isDanger: Boolean = false,
    testTag: String? = null
) {
    Card(
        modifier = Modifier
            .fillMaxWidth()
            .then(if (testTag != null) Modifier.testTag(testTag) else Modifier)
            .clickable(onClick = onClick),
        shape = MaterialTheme.shapes.medium,
        colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface),
        border = BorderStroke(1.dp, MaterialTheme.colorScheme.outline.copy(alpha = 0.35f))
    ) {
        Row(
            modifier = Modifier.padding(14.dp),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.spacedBy(12.dp)
        ) {
            Icon(
                imageVector = icon,
                contentDescription = null,
                tint = if (isDanger) MaterialTheme.colorScheme.error else MaterialTheme.colorScheme.primary
            )
            Column(modifier = Modifier.weight(1f)) {
                Text(
                    text = title,
                    style = MaterialTheme.typography.titleSmall,
                    color = if (isDanger) MaterialTheme.colorScheme.error else MaterialTheme.colorScheme.onSurface,
                    fontWeight = FontWeight.Bold
                )
                Text(
                    text = subtitle,
                    style = MaterialTheme.typography.bodySmall,
                    color = MaterialTheme.colorScheme.onSurfaceVariant
                )
            }
        }
    }
}

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun NotificationsScreen(
    notifications: List<AppNotificationItem>,
    language: AppLanguage,
    onMarkRead: (String) -> Unit,
    onOpenOpportunity: (String) -> Unit,
    onBack: () -> Unit
) {
    BackHandler(onBack = onBack)
    Scaffold(
        contentWindowInsets = WindowInsets.safeDrawing,
        topBar = {
            TopAppBar(
                title = { Text(AppStrings.t(language, "Notifications", "सूचना केंद्र"), fontWeight = FontWeight.Bold) },
                navigationIcon = {
                    IconButton(onClick = onBack) {
                        Icon(Icons.AutoMirrored.Filled.ArrowBack, contentDescription = "Back")
                    }
                }
            )
        }
    ) { innerPadding ->
        LazyColumn(
            modifier = Modifier
                .fillMaxSize()
                .padding(innerPadding),
            contentPadding = PaddingValues(16.dp),
            verticalArrangement = Arrangement.spacedBy(10.dp)
        ) {
            if (notifications.isEmpty()) {
                item {
                    Text(
                        AppStrings.t(language, "No urgent alerts right now.", "अभी कोई नई सूचना नहीं है।"),
                        style = MaterialTheme.typography.bodyMedium
                    )
                }
            } else {
                items(notifications, key = { it.id }) { notif ->
                    Card(
                        modifier = Modifier
                            .fillMaxWidth()
                            .clickable {
                                onMarkRead(notif.id)
                                onOpenOpportunity(notif.opportunityId)
                            },
                        colors = CardDefaults.cardColors(
                            containerColor = if (notif.read) MaterialTheme.colorScheme.surface
                            else MaterialTheme.colorScheme.secondaryContainer.copy(alpha = 0.45f)
                        )
                    ) {
                        Column(modifier = Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(4.dp)) {
                            Text(
                                text = if (language == AppLanguage.HI) notif.titleHi else notif.titleEn,
                                style = MaterialTheme.typography.titleSmall,
                                fontWeight = FontWeight.Bold
                            )
                            Text(
                                text = if (language == AppLanguage.HI) notif.bodyHi else notif.bodyEn,
                                style = MaterialTheme.typography.bodySmall
                            )
                        }
                    }
                }
            }
        }
    }
}

@OptIn(ExperimentalMaterial3Api::class, ExperimentalLayoutApi::class)
@Composable
fun EligibilityTesterScreen(
    catalog: List<Opportunity>,
    language: AppLanguage,
    onOpenOpportunity: (String) -> Unit,
    onBack: () -> Unit
) {
    BackHandler(onBack = onBack)

    val presets = remember {
        listOf(
            "SC Girl Student (12th, UP, ₹1.5L)" to UserProfile(
                fullName = "Riya", dobIso = "2007-04-10", gender = "Female", state = "Uttar Pradesh",
                areaType = "Rural", category = "SC", annualIncome = 150_000L, highestQualification = "12th",
                lastExamPercent = 84.0, currentlyStudying = true, occupation = "Student", girlChildInFamily = true
            ),
            "Farmer (Maharashtra, 2 acres)" to UserProfile(
                fullName = "Ramesh", dobIso = "1986-08-20", gender = "Male", state = "Maharashtra",
                areaType = "Rural", category = "OBC", annualIncome = 180_000L, landHoldingAcres = 2.0,
                houseOwnership = "Kutcha", highestQualification = "10th", occupation = "Farmer"
            ),
            "Senior Widow (Bihar, BPL, 65y)" to UserProfile(
                fullName = "Shanti Devi", dobIso = "1961-02-12", gender = "Female", state = "Bihar",
                areaType = "Rural", category = "EWS", annualIncome = 75_000L, bplCard = true,
                singleWomanOrWidow = true, houseOwnership = "Kutcha", highestQualification = "Below 10th", occupation = "Homemaker"
            ),
            "B.Tech Fresher (Karnataka, 22y)" to UserProfile(
                fullName = "Karthik", dobIso = "2004-06-05", gender = "Male", state = "Karnataka",
                areaType = "Urban", category = "General", annualIncome = 600_000L, highestQualification = "UG",
                educationStream = "Engineering", occupation = "Unemployed", currentlyStudying = false
            )
        )
    }

    var selectedPresetIdx by remember { mutableStateOf(0) }
    val activeProfile = presets[selectedPresetIdx].second
    val results = remember(selectedPresetIdx, catalog) {
        EligibilityEngine.matchAndRank(activeProfile, catalog)
            .filter { it.result.status == MatchStatus.ELIGIBLE }
    }

    Scaffold(
        contentWindowInsets = WindowInsets.safeDrawing,
        topBar = {
            TopAppBar(
                title = { Text(AppStrings.t(language, "Eligibility Rule Tester", "पात्रता नियम परीक्षक"), fontWeight = FontWeight.Bold) },
                navigationIcon = {
                    IconButton(onClick = onBack) {
                        Icon(Icons.AutoMirrored.Filled.ArrowBack, contentDescription = "Back")
                    }
                }
            )
        }
    ) { innerPadding ->
        LazyColumn(
            modifier = Modifier
                .fillMaxSize()
                .padding(innerPadding),
            contentPadding = PaddingValues(16.dp),
            verticalArrangement = Arrangement.spacedBy(10.dp)
        ) {
            item {
                Text(
                    AppStrings.t(language, "Select a benchmark Indian citizen profile:", "मानक नागरिक प्रोफ़ाइल चुनें:"),
                    style = MaterialTheme.typography.titleSmall,
                    fontWeight = FontWeight.Bold
                )
                Spacer(Modifier.height(6.dp))
                FlowRow(horizontalArrangement = Arrangement.spacedBy(8.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
                    presets.forEachIndexed { index, (label, _) ->
                        FilterChip(
                            selected = selectedPresetIdx == index,
                            onClick = { selectedPresetIdx = index },
                            label = { Text(label) }
                        )
                    }
                }
                Spacer(Modifier.height(8.dp))
                Text(
                    text = AppStrings.t(language, "${results.size} deterministic ELIGIBLE matches:", "${results.size} पूर्ण पात्र योजनाएँ:"),
                    style = MaterialTheme.typography.titleMedium,
                    fontWeight = FontWeight.Bold
                )
            }

            items(results, key = { it.opportunity.id }) { m ->
                Card(
                    modifier = Modifier
                        .fillMaxWidth()
                        .clickable { onOpenOpportunity(m.opportunity.id) },
                    colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface),
                    border = BorderStroke(1.dp, MaterialTheme.colorScheme.outline.copy(alpha = 0.35f))
                ) {
                    Column(modifier = Modifier.padding(12.dp), verticalArrangement = Arrangement.spacedBy(4.dp)) {
                        Row(horizontalArrangement = Arrangement.SpaceBetween, modifier = Modifier.fillMaxWidth()) {
                            Text(m.opportunity.localizedTitle(language), style = MaterialTheme.typography.titleSmall, fontWeight = FontWeight.Bold, modifier = Modifier.weight(1f))
                            MatchStatusBadge(status = m.result.status, language = language)
                        }
                        val firstReason = (if (language == AppLanguage.HI) m.result.reasonsHi else m.result.reasonsEn).firstOrNull().orEmpty()
                        if (firstReason.isNotBlank()) {
                            Text("✔ $firstReason", style = MaterialTheme.typography.bodySmall)
                        }
                    }
                }
            }
        }
    }
}

@OptIn(ExperimentalMaterial3Api::class, ExperimentalLayoutApi::class)
@Composable
fun AdminStudioScreen(
    language: AppLanguage,
    onPublish: (Opportunity) -> Unit,
    onBack: () -> Unit
) {
    BackHandler(onBack = onBack)

    var titleEn by remember { mutableStateOf("") }
    var titleHi by remember { mutableStateOf("") }
    var providerEn by remember { mutableStateOf("") }
    var summaryEn by remember { mutableStateOf("") }
    var benefitsEn by remember { mutableStateOf("") }
    var benefitShort by remember { mutableStateOf("") }
    var officialUrl by remember { mutableStateOf("https://myscheme.gov.in") }
    var selectedType by remember { mutableStateOf(OpportunityType.GOVT_SCHEME) }
    var selectedLevel by remember { mutableStateOf(OpportunityLevel.CENTRAL) }
    var maxIncomeText by remember { mutableStateOf("250000") }
    var stateFilter by remember { mutableStateOf("ALL") }
    var errorText by remember { mutableStateOf<String?>(null) }

    Scaffold(
        contentWindowInsets = WindowInsets.safeDrawing,
        topBar = {
            TopAppBar(
                title = { Text("Admin Studio • Publish Live", fontWeight = FontWeight.Bold) },
                navigationIcon = {
                    IconButton(onClick = onBack) {
                        Icon(Icons.AutoMirrored.Filled.ArrowBack, contentDescription = "Back")
                    }
                }
            )
        }
    ) { innerPadding ->
        Column(
            modifier = Modifier
                .fillMaxSize()
                .padding(innerPadding)
                .verticalScroll(rememberScrollState())
                .padding(16.dp),
            verticalArrangement = Arrangement.spacedBy(12.dp)
        ) {
            Text(
                "Add a new scheme, scholarship, or job with deterministic rules. Published items sync via Firestore to all eligible users immediately without redeploying.",
                style = MaterialTheme.typography.bodySmall,
                color = MaterialTheme.colorScheme.onSurfaceVariant
            )

            FlowRow(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                OpportunityType.entries.forEach { t ->
                    FilterChip(selected = selectedType == t, onClick = { selectedType = t }, label = { Text(t.wireName) })
                }
            }
            FlowRow(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                OpportunityLevel.entries.forEach { l ->
                    FilterChip(selected = selectedLevel == l, onClick = { selectedLevel = l }, label = { Text(l.wireName) })
                }
            }

            OutlinedTextField(value = titleEn, onValueChange = { titleEn = it }, label = { Text("Title (English) *") }, modifier = Modifier.fillMaxWidth())
            OutlinedTextField(value = titleHi, onValueChange = { titleHi = it }, label = { Text("Title (Hindi)") }, modifier = Modifier.fillMaxWidth())
            OutlinedTextField(value = providerEn, onValueChange = { providerEn = it }, label = { Text("Ministry / Provider *") }, modifier = Modifier.fillMaxWidth())
            OutlinedTextField(value = summaryEn, onValueChange = { summaryEn = it }, label = { Text("Summary *") }, minLines = 2, modifier = Modifier.fillMaxWidth())
            OutlinedTextField(value = benefitsEn, onValueChange = { benefitsEn = it }, label = { Text("Benefits *") }, modifier = Modifier.fillMaxWidth())
            OutlinedTextField(value = benefitShort, onValueChange = { benefitShort = it }, label = { Text("Short Benefit Badge (e.g., ₹25,000/yr) *") }, modifier = Modifier.fillMaxWidth())
            OutlinedTextField(value = officialUrl, onValueChange = { officialUrl = it }, label = { Text("Official Portal URL *") }, modifier = Modifier.fillMaxWidth())
            OutlinedTextField(value = maxIncomeText, onValueChange = { maxIncomeText = it.filter { c -> c.isDigit() } }, label = { Text("Max Annual Income Rule (INR, optional)") }, modifier = Modifier.fillMaxWidth())
            OutlinedTextField(value = stateFilter, onValueChange = { stateFilter = it }, label = { Text("State Rule (ALL or exact state name)") }, modifier = Modifier.fillMaxWidth())

            if (errorText != null) {
                Text(errorText.orEmpty(), color = MaterialTheme.colorScheme.error, style = MaterialTheme.typography.bodySmall)
            }

            Button(
                onClick = {
                    if (titleEn.trim().length < 3 || providerEn.trim().length < 2 || summaryEn.trim().length < 5 || benefitsEn.trim().length < 2) {
                        errorText = "Please fill in Title, Provider, Summary, and Benefits."
                        return@Button
                    }
                    val ruleList = mutableListOf<RuleNode>()
                    maxIncomeText.toDoubleOrNull()?.let { maxInc ->
                        ruleList += RuleNode.Condition("annual_income", RuleOperator.MAX, RuleValue.NumberVal(maxInc))
                    }
                    val st = stateFilter.trim().ifBlank { "ALL" }
                    ruleList += RuleNode.Condition("state", RuleOperator.IN, RuleValue.TextList(listOf(st)))

                    val opp = Opportunity(
                        id = "custom_${UUID.randomUUID().toString().take(8)}",
                        slug = titleEn.lowercase().replace(Regex("[^a-z0-9]+"), "-"),
                        type = selectedType,
                        level = selectedLevel,
                        titleEn = titleEn.trim(),
                        titleHi = titleHi.trim().ifBlank { titleEn.trim() },
                        providerEn = providerEn.trim(),
                        providerHi = providerEn.trim(),
                        stateCodes = listOf(st),
                        sectorTag = "Custom",
                        summaryEn = summaryEn.trim(),
                        summaryHi = summaryEn.trim(),
                        benefitsEn = benefitsEn.trim(),
                        benefitsHi = benefitsEn.trim(),
                        benefitAmountTextEn = benefitShort.trim().ifBlank { "Check details" },
                        benefitAmountTextHi = benefitShort.trim().ifBlank { "विवरण देखें" },
                        benefitAmountNumeric = 25_000L,
                        officialUrl = officialUrl.trim(),
                        sourceUrl = officialUrl.trim(),
                        rules = RuleNode.All(ruleList),
                        customAdded = true
                    )
                    onPublish(opp)
                },
                modifier = Modifier
                    .fillMaxWidth()
                    .height(52.dp)
                    .testTag("admin_publish_btn")
            ) {
                Text("Publish Live to Firestore", fontWeight = FontWeight.Bold)
            }
        }
    }
}
