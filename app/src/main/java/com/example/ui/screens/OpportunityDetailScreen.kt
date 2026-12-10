package com.example.ui.screens

import android.content.Intent
import android.net.Uri
import androidx.activity.compose.BackHandler
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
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
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.safeDrawing
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.ArrowBack
import androidx.compose.material.icons.automirrored.filled.OpenInNew
import androidx.compose.material.icons.filled.AutoAwesome
import androidx.compose.material.icons.filled.Bookmark
import androidx.compose.material.icons.filled.CheckCircle
import androidx.compose.material.icons.filled.Share
import androidx.compose.material.icons.filled.Verified
import androidx.compose.material.icons.filled.WorkOutline
import androidx.compose.material.icons.outlined.BookmarkBorder
import androidx.compose.material.icons.outlined.Cancel
import androidx.compose.material.icons.outlined.HelpOutline
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.Checkbox
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.FilterChip
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.material3.TopAppBar
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import com.example.data.i18n.AppStrings
import com.example.domain.engine.EligibilityEngine
import com.example.domain.engine.MatchStatus
import com.example.domain.engine.MatchedOpportunity
import com.example.domain.model.AppLanguage
import com.example.domain.model.ApplicationStatus
import com.example.domain.model.TrackedApplication
import com.example.ui.AiResponseState
import com.example.ui.components.DisclaimerStrip
import com.example.ui.components.MatchStatusBadge
import com.example.ui.theme.EligibleGreen
import com.example.ui.theme.EligibleGreenBg
import com.example.ui.theme.IneligibleRed
import com.example.ui.theme.IneligibleRedBg
import com.example.ui.theme.PossibleAmber
import com.example.ui.theme.PossibleAmberBg
import com.example.ui.theme.SevaEmerald

@OptIn(ExperimentalMaterial3Api::class, ExperimentalLayoutApi::class)
@Composable
fun OpportunityDetailScreen(
    matched: MatchedOpportunity,
    language: AppLanguage,
    isSaved: Boolean,
    trackedApp: TrackedApplication?,
    simplifyState: AiResponseState,
    onBack: () -> Unit,
    onToggleSave: () -> Unit,
    onToggleDocument: (String) -> Unit,
    onUpdateStatus: (ApplicationStatus) -> Unit,
    onEditProfile: () -> Unit,
    onRequestSimplify: () -> Unit,
    onAskMitraAi: () -> Unit
) {
    BackHandler(onBack = onBack)

    val context = LocalContext.current
    val opp = matched.opportunity
    val result = matched.result
    val checkedDocs = trackedApp?.checkedDocumentIds ?: emptySet()

    fun openExternalUrl(url: String) {
        if (url.isBlank()) return
        try {
            context.startActivity(Intent(Intent.ACTION_VIEW, Uri.parse(url)))
        } catch (_: Exception) {
        }
    }

    fun shareOpportunity() {
        val text = buildString {
            appendLine("${opp.localizedTitle(language)} — YojanaMitra")
            appendLine("${AppStrings.t(language, "Benefit", "लाभ")}: ${opp.localizedBenefitAmount(language)}")
            appendLine(opp.localizedSummary(language))
            appendLine("${AppStrings.t(language, "Official Portal", "आधिकारिक पोर्टल")}: ${opp.officialUrl}")
            appendLine(AppStrings.t(language, "(Free info via YojanaMitra — Always apply only on official portals)", "(योजनामित्र द्वारा निःशुल्क जानकारी — आवेदन केवल आधिकारिक पोर्टल पर करें)"))
        }
        val shareIntent = Intent(Intent.ACTION_SEND).apply {
            type = "text/plain"
            putExtra(Intent.EXTRA_TEXT, text)
        }
        context.startActivity(Intent.createChooser(shareIntent, AppStrings.shareWhatsapp(language)))
    }

    Scaffold(
        contentWindowInsets = WindowInsets.safeDrawing,
        topBar = {
            TopAppBar(
                title = {
                    Text(
                        text = opp.sectorTag,
                        style = MaterialTheme.typography.titleMedium,
                        fontWeight = FontWeight.Bold
                    )
                },
                navigationIcon = {
                    IconButton(onClick = onBack, modifier = Modifier.testTag("detail_back_btn")) {
                        Icon(Icons.AutoMirrored.Filled.ArrowBack, contentDescription = "Back")
                    }
                },
                actions = {
                    IconButton(onClick = ::shareOpportunity, modifier = Modifier.testTag("detail_share_btn")) {
                        Icon(Icons.Filled.Share, contentDescription = AppStrings.shareWhatsapp(language))
                    }
                    IconButton(onClick = onToggleSave, modifier = Modifier.testTag("detail_save_btn")) {
                        Icon(
                            imageVector = if (isSaved) Icons.Filled.Bookmark else Icons.Outlined.BookmarkBorder,
                            contentDescription = AppStrings.saveAction(language),
                            tint = if (isSaved) MaterialTheme.colorScheme.secondary else MaterialTheme.colorScheme.onSurface
                        )
                    }
                }
            )
        },
        bottomBar = {
            Surface(
                tonalElevation = 4.dp,
                shadowElevation = 8.dp,
                color = MaterialTheme.colorScheme.surface
            ) {
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .navigationBarsPadding()
                        .padding(horizontal = 16.dp, vertical = 12.dp),
                    horizontalArrangement = Arrangement.spacedBy(10.dp),
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    OutlinedButton(
                        onClick = onAskMitraAi,
                        modifier = Modifier
                            .height(50.dp)
                            .testTag("detail_ask_mitra_btn"),
                        shape = MaterialTheme.shapes.medium
                    ) {
                        Icon(Icons.Filled.AutoAwesome, contentDescription = null, modifier = Modifier.size(18.dp))
                        Spacer(Modifier.width(6.dp))
                        Text(AppStrings.t(language, "Ask AI", "AI से पूछें"), fontWeight = FontWeight.Bold)
                    }
                    Button(
                        onClick = { openExternalUrl(opp.officialUrl) },
                        modifier = Modifier
                            .weight(1f)
                            .height(50.dp)
                            .testTag("detail_official_apply_btn"),
                        shape = MaterialTheme.shapes.medium,
                        colors = ButtonDefaults.buttonColors(containerColor = MaterialTheme.colorScheme.primary)
                    ) {
                        Text(
                            text = AppStrings.officialApplyButton(language),
                            fontWeight = FontWeight.Bold
                        )
                        Spacer(Modifier.width(6.dp))
                        Icon(Icons.AutoMirrored.Filled.OpenInNew, contentDescription = null, modifier = Modifier.size(18.dp))
                    }
                }
            }
        }
    ) { innerPadding ->
        LazyColumn(
            modifier = Modifier
                .fillMaxSize()
                .padding(innerPadding),
            contentPadding = PaddingValues(16.dp),
            verticalArrangement = Arrangement.spacedBy(14.dp)
        ) {
            // 1. Header & Benefit Callout
            item {
                Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    Row(
                        horizontalArrangement = Arrangement.spacedBy(8.dp),
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        MatchStatusBadge(status = result.status, language = language)
                        Surface(
                            color = MaterialTheme.colorScheme.secondaryContainer,
                            shape = RoundedCornerShape(999.dp)
                        ) {
                            Text(
                                text = opp.localizedBenefitAmount(language),
                                style = MaterialTheme.typography.labelMedium,
                                color = MaterialTheme.colorScheme.onSecondaryContainer,
                                fontWeight = FontWeight.Bold,
                                modifier = Modifier.padding(horizontal = 10.dp, vertical = 4.dp)
                            )
                        }
                    }

                    Text(
                        text = opp.localizedTitle(language),
                        style = MaterialTheme.typography.headlineSmall,
                        fontWeight = FontWeight.Bold
                    )
                    Text(
                        text = opp.localizedProvider(language),
                        style = MaterialTheme.typography.bodyMedium,
                        color = MaterialTheme.colorScheme.onSurfaceVariant
                    )
                    Text(
                        text = opp.localizedSummary(language),
                        style = MaterialTheme.typography.bodyLarge
                    )

                    // Benefit details box
                    Surface(
                        color = MaterialTheme.colorScheme.primaryContainer.copy(alpha = 0.45f),
                        shape = MaterialTheme.shapes.medium,
                        modifier = Modifier.fillMaxWidth()
                    ) {
                        Column(modifier = Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(4.dp)) {
                            Text(
                                text = AppStrings.t(language, "Key Benefits", "मुख्य लाभ"),
                                style = MaterialTheme.typography.labelLarge,
                                color = MaterialTheme.colorScheme.primary,
                                fontWeight = FontWeight.Bold
                            )
                            Text(
                                text = opp.localizedBenefits(language),
                                style = MaterialTheme.typography.bodyMedium
                            )
                        }
                    }
                }
            }

            // 2. Deterministic Eligibility Explanation Card
            item {
                val (cardBg, accentColor, headerTitle) = when (result.status) {
                    MatchStatus.ELIGIBLE -> Triple(EligibleGreenBg, EligibleGreen, AppStrings.whyYouQualify(language))
                    MatchStatus.POSSIBLY_ELIGIBLE -> Triple(PossibleAmberBg, PossibleAmber, AppStrings.whatsMissing(language))
                    MatchStatus.NOT_ELIGIBLE -> Triple(IneligibleRedBg, IneligibleRed, AppStrings.whyNotEligible(language))
                }

                Card(
                    modifier = Modifier.fillMaxWidth(),
                    shape = MaterialTheme.shapes.medium,
                    colors = CardDefaults.cardColors(containerColor = cardBg),
                    border = BorderStroke(1.dp, accentColor.copy(alpha = 0.35f))
                ) {
                    Column(
                        modifier = Modifier.padding(14.dp),
                        verticalArrangement = Arrangement.spacedBy(8.dp)
                    ) {
                        Text(
                            text = headerTitle,
                            style = MaterialTheme.typography.titleMedium,
                            color = accentColor,
                            fontWeight = FontWeight.Bold
                        )

                        val passReasons = if (language == AppLanguage.HI) result.reasonsHi else result.reasonsEn
                        passReasons.forEach { reason ->
                            Row(horizontalArrangement = Arrangement.spacedBy(8.dp), verticalAlignment = Alignment.Top) {
                                Icon(Icons.Filled.CheckCircle, contentDescription = null, tint = EligibleGreen, modifier = Modifier.size(18.dp))
                                Text(reason, style = MaterialTheme.typography.bodyMedium, color = MaterialTheme.colorScheme.onSurface)
                            }
                        }

                        if (result.missingFields.isNotEmpty()) {
                            result.missingFields.forEach { field ->
                                val label = if (language == AppLanguage.HI) EligibilityEngine.fieldDisplayHi(field) else EligibilityEngine.fieldDisplayEn(field)
                                Row(horizontalArrangement = Arrangement.spacedBy(8.dp), verticalAlignment = Alignment.Top) {
                                    Icon(Icons.Outlined.HelpOutline, contentDescription = null, tint = PossibleAmber, modifier = Modifier.size(18.dp))
                                    Text(
                                        AppStrings.t(language, "Missing profile field: $label", "प्रोफ़ाइल में अधूरा: $label"),
                                        style = MaterialTheme.typography.bodyMedium
                                    )
                                }
                            }
                            TextButton(onClick = onEditProfile) {
                                Text(AppStrings.t(language, "Update Profile to Confirm ->", "पुष्टि के लिए प्रोफ़ाइल भरें ->"), fontWeight = FontWeight.Bold)
                            }
                        }

                        val failReasons = if (language == AppLanguage.HI) result.failedReasonsHi else result.failedReasonsEn
                        failReasons.forEach { reason ->
                            Row(horizontalArrangement = Arrangement.spacedBy(8.dp), verticalAlignment = Alignment.Top) {
                                Icon(Icons.Outlined.Cancel, contentDescription = null, tint = IneligibleRed, modifier = Modifier.size(18.dp))
                                Text(reason, style = MaterialTheme.typography.bodyMedium, color = MaterialTheme.colorScheme.onSurface)
                            }
                        }
                    }
                }
            }

            // 3. Grounded AI Simple Explanation Card
            item {
                Card(
                    modifier = Modifier.fillMaxWidth(),
                    shape = MaterialTheme.shapes.medium,
                    colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface),
                    border = BorderStroke(1.dp, SevaEmerald.copy(alpha = 0.4f))
                ) {
                    Column(modifier = Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.SpaceBetween,
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Row(horizontalArrangement = Arrangement.spacedBy(8.dp), verticalAlignment = Alignment.CenterVertically) {
                                Icon(Icons.Filled.AutoAwesome, contentDescription = null, tint = SevaEmerald, modifier = Modifier.size(20.dp))
                                Text(
                                    text = AppStrings.t(language, "Explain in Simple Words", "सरल भाषा में समझें"),
                                    style = MaterialTheme.typography.titleSmall,
                                    fontWeight = FontWeight.Bold
                                )
                            }
                            if (simplifyState is AiResponseState.Idle || simplifyState is AiResponseState.Error) {
                                TextButton(
                                    onClick = onRequestSimplify,
                                    modifier = Modifier.testTag("detail_ai_simplify_btn")
                                ) {
                                    Text(AppStrings.t(language, "Simplify", "सरल करें"), fontWeight = FontWeight.Bold)
                                }
                            }
                        }

                        when (simplifyState) {
                            AiResponseState.Idle -> {
                                Text(
                                    text = AppStrings.t(
                                        language,
                                        "Tap Simplify for a quick 4-point explanation generated strictly from this scheme's verified data.",
                                        "इस योजना के सत्यापित विवरण से 4 आसान बिंदुओं में समझने के लिए 'सरल करें' दबाएँ।"
                                    ),
                                    style = MaterialTheme.typography.bodySmall,
                                    color = MaterialTheme.colorScheme.onSurfaceVariant
                                )
                            }
                            AiResponseState.Loading -> {
                                Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                                    CircularProgressIndicator(modifier = Modifier.size(18.dp), strokeWidth = 2.dp)
                                    Text(AppStrings.t(language, "Simplifying...", "सरल बना रहे हैं..."), style = MaterialTheme.typography.bodySmall)
                                }
                            }
                            is AiResponseState.Streaming -> {
                                Text(simplifyState.text, style = MaterialTheme.typography.bodyMedium)
                            }
                            is AiResponseState.Success -> {
                                Text(simplifyState.text, style = MaterialTheme.typography.bodyMedium)
                            }
                            is AiResponseState.Error -> {
                                Text(
                                    text = simplifyState.message,
                                    style = MaterialTheme.typography.bodySmall,
                                    color = MaterialTheme.colorScheme.error
                                )
                            }
                        }
                    }
                }
            }

            // 4. Jobs Specific Detail Card
            opp.jobDetails?.let { jd ->
                item {
                    Card(
                        modifier = Modifier.fillMaxWidth(),
                        shape = MaterialTheme.shapes.medium,
                        colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface),
                        border = BorderStroke(1.dp, MaterialTheme.colorScheme.outline.copy(alpha = 0.4f))
                    ) {
                        Column(modifier = Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                            Row(horizontalArrangement = Arrangement.spacedBy(8.dp), verticalAlignment = Alignment.CenterVertically) {
                                Icon(Icons.Filled.WorkOutline, contentDescription = null, tint = MaterialTheme.colorScheme.primary)
                                Text(
                                    text = AppStrings.t(language, "Recruitment & Exam Details", "भर्ती एवं परीक्षा विवरण"),
                                    style = MaterialTheme.typography.titleMedium,
                                    fontWeight = FontWeight.Bold
                                )
                            }
                            JobInfoRow(AppStrings.t(language, "Salary / Stipend", "वेतन / स्टाइपेंड"), jd.salaryRange)
                            JobInfoRow(AppStrings.t(language, "Vacancies", "रिक्तियाँ"), jd.vacancies)
                            JobInfoRow(AppStrings.t(language, "Qualification", "योग्यता"), jd.qualificationText)
                            JobInfoRow(AppStrings.t(language, "Age Limit", "आयु सीमा"), jd.ageLimitText)
                            JobInfoRow(AppStrings.t(language, "Application Fee", "आवेदन शुल्क"), jd.applicationFee)
                            JobInfoRow(AppStrings.t(language, "Exam Pattern", "परीक्षा पैटर्न"), jd.examPattern)
                            JobInfoRow(AppStrings.t(language, "Selection Process", "चयन प्रक्रिया"), jd.selectionProcess)
                            JobInfoRow(AppStrings.t(language, "Location", "स्थान"), jd.location)
                        }
                    }
                }
            }

            // 5. Application Status Tracker Strip
            item {
                Card(
                    modifier = Modifier.fillMaxWidth(),
                    shape = MaterialTheme.shapes.medium,
                    colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface),
                    border = BorderStroke(1.dp, MaterialTheme.colorScheme.outline.copy(alpha = 0.4f))
                ) {
                    Column(modifier = Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                        Text(
                            text = AppStrings.markApplied(language),
                            style = MaterialTheme.typography.titleMedium,
                            fontWeight = FontWeight.Bold
                        )
                        FlowRow(
                            horizontalArrangement = Arrangement.spacedBy(8.dp),
                            verticalArrangement = Arrangement.spacedBy(6.dp)
                        ) {
                            ApplicationStatus.entries.forEach { st ->
                                val selected = trackedApp?.status == st
                                FilterChip(
                                    selected = selected,
                                    onClick = { onUpdateStatus(st) },
                                    label = { Text(if (language == AppLanguage.HI) st.labelHi else st.labelEn) },
                                    modifier = Modifier.testTag("status_chip_${st.wireName}")
                                )
                            }
                        }
                    }
                }
            }

            // 6. Interactive Document Checklist
            if (opp.requiredDocuments.isNotEmpty()) {
                item {
                    Text(
                        text = AppStrings.requiredDocuments(language),
                        style = MaterialTheme.typography.titleMedium,
                        fontWeight = FontWeight.Bold
                    )
                }
                items(opp.requiredDocuments, key = { it.id }) { doc ->
                    val isChecked = doc.id in checkedDocs
                    Card(
                        modifier = Modifier
                            .fillMaxWidth()
                            .clickable { onToggleDocument(doc.id) },
                        shape = RoundedCornerShape(12.dp),
                        colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface),
                        border = BorderStroke(1.dp, MaterialTheme.colorScheme.outline.copy(alpha = 0.35f))
                    ) {
                        Row(
                            modifier = Modifier.padding(12.dp),
                            verticalAlignment = Alignment.Top
                        ) {
                            Checkbox(
                                checked = isChecked,
                                onCheckedChange = { onToggleDocument(doc.id) },
                                modifier = Modifier.testTag("doc_check_${doc.id}")
                            )
                            Column(modifier = Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(3.dp)) {
                                Text(
                                    text = if (language == AppLanguage.HI) doc.nameHi else doc.nameEn,
                                    style = MaterialTheme.typography.titleSmall,
                                    fontWeight = FontWeight.SemiBold
                                )
                                Text(
                                    text = if (language == AppLanguage.HI) doc.howToGetHi else doc.howToGetEn,
                                    style = MaterialTheme.typography.bodySmall,
                                    color = MaterialTheme.colorScheme.onSurfaceVariant
                                )
                                if (doc.howToGetUrl.isNotBlank()) {
                                    Text(
                                        text = AppStrings.t(language, "How to get ->", "कैसे बनवाएँ ->"),
                                        style = MaterialTheme.typography.labelMedium,
                                        color = MaterialTheme.colorScheme.primary,
                                        fontWeight = FontWeight.Bold,
                                        modifier = Modifier
                                            .padding(top = 2.dp)
                                            .clickable { openExternalUrl(doc.howToGetUrl) }
                                    )
                                }
                            }
                        }
                    }
                }
            }

            // 7. Numbered Step-by-Step Application Guide
            if (opp.applicationSteps.isNotEmpty()) {
                item {
                    Text(
                        text = AppStrings.howToApply(language),
                        style = MaterialTheme.typography.titleMedium,
                        fontWeight = FontWeight.Bold
                    )
                }
                items(opp.applicationSteps, key = { it.stepNumber }) { step ->
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.spacedBy(12.dp),
                        verticalAlignment = Alignment.Top
                    ) {
                        Box(
                            modifier = Modifier
                                .size(30.dp)
                                .clip(CircleShape)
                                .background(MaterialTheme.colorScheme.primary),
                            contentAlignment = Alignment.Center
                        ) {
                            Text(
                                text = "${step.stepNumber}",
                                style = MaterialTheme.typography.labelMedium,
                                color = Color.White,
                                fontWeight = FontWeight.Bold
                            )
                        }
                        Column(modifier = Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(2.dp)) {
                            Text(
                                text = if (language == AppLanguage.HI) step.titleHi else step.titleEn,
                                style = MaterialTheme.typography.titleSmall,
                                fontWeight = FontWeight.Bold
                            )
                            Text(
                                text = if (language == AppLanguage.HI) step.descriptionHi else step.descriptionEn,
                                style = MaterialTheme.typography.bodyMedium,
                                color = MaterialTheme.colorScheme.onSurfaceVariant
                            )
                        }
                    }
                }
            }

            // 8. Offline Office Info + Last Verified & Source Link
            item {
                val offline = opp.localizedOfflineInfo(language)
                Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
                    if (offline.isNotBlank()) {
                        Surface(
                            color = MaterialTheme.colorScheme.surfaceVariant,
                            shape = RoundedCornerShape(12.dp),
                            modifier = Modifier.fillMaxWidth()
                        ) {
                            Column(modifier = Modifier.padding(12.dp)) {
                                Text(
                                    text = AppStrings.t(language, "Offline Application Desk", "ऑफ़लाइन आवेदन केंद्र"),
                                    style = MaterialTheme.typography.labelLarge,
                                    fontWeight = FontWeight.Bold
                                )
                                Text(offline, style = MaterialTheme.typography.bodySmall)
                            }
                        }
                    }

                    Row(
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.spacedBy(6.dp)
                    ) {
                        Icon(Icons.Filled.Verified, contentDescription = null, tint = SevaEmerald, modifier = Modifier.size(16.dp))
                        Text(
                            text = AppStrings.verifyNotice(language, opp.lastVerifiedDate),
                            style = MaterialTheme.typography.bodySmall,
                            color = MaterialTheme.colorScheme.onSurfaceVariant
                        )
                    }
                    Text(
                        text = "${AppStrings.t(language, "Source", "स्रोत")}: ${opp.sourceUrl}",
                        style = MaterialTheme.typography.labelMedium,
                        color = MaterialTheme.colorScheme.primary,
                        modifier = Modifier.clickable { openExternalUrl(opp.sourceUrl) }
                    )

                    DisclaimerStrip(language = language)
                }
            }
        }
    }
}

@Composable
private fun JobInfoRow(label: String, value: String) {
    Column(verticalArrangement = Arrangement.spacedBy(2.dp)) {
        Text(label, style = MaterialTheme.typography.labelMedium, color = MaterialTheme.colorScheme.onSurfaceVariant)
        Text(value, style = MaterialTheme.typography.bodyMedium, fontWeight = FontWeight.Medium)
        HorizontalDivider(color = MaterialTheme.colorScheme.outline.copy(alpha = 0.25f), modifier = Modifier.padding(top = 4.dp))
    }
}
