package com.example.ui.components

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Bookmark
import androidx.compose.material.icons.filled.CheckCircle
import androidx.compose.material.icons.filled.Info
import androidx.compose.material.icons.filled.Schedule
import androidx.compose.material.icons.outlined.BookmarkBorder
import androidx.compose.material.icons.outlined.Cancel
import androidx.compose.material.icons.outlined.HelpOutline
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.minimumInteractiveComponentSize
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import com.example.data.i18n.AppStrings
import com.example.domain.engine.MatchStatus
import com.example.domain.engine.MatchedOpportunity
import com.example.domain.model.AppLanguage
import com.example.domain.model.OpportunityLevel
import com.example.ui.theme.EligibleGreen
import com.example.ui.theme.EligibleGreenBg
import com.example.ui.theme.IneligibleRed
import com.example.ui.theme.IneligibleRedBg
import com.example.ui.theme.PossibleAmber
import com.example.ui.theme.PossibleAmberBg

@Composable
fun MatchStatusBadge(
    status: MatchStatus,
    language: AppLanguage,
    modifier: Modifier = Modifier
) {
    val (bg, fg, icon, text) = when (status) {
        MatchStatus.ELIGIBLE -> Quad(
            EligibleGreenBg, EligibleGreen, Icons.Filled.CheckCircle, AppStrings.eligibleBadge(language)
        )
        MatchStatus.POSSIBLY_ELIGIBLE -> Quad(
            PossibleAmberBg, PossibleAmber, Icons.Outlined.HelpOutline, AppStrings.possiblyEligibleBadge(language)
        )
        MatchStatus.NOT_ELIGIBLE -> Quad(
            IneligibleRedBg, IneligibleRed, Icons.Outlined.Cancel, AppStrings.notEligibleBadge(language)
        )
    }

    Surface(
        modifier = modifier,
        color = bg,
        shape = RoundedCornerShape(999.dp)
    ) {
        Row(
            modifier = Modifier.padding(horizontal = 10.dp, vertical = 4.dp),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.spacedBy(4.dp)
        ) {
            Icon(icon, contentDescription = null, tint = fg, modifier = Modifier.size(14.dp))
            Text(
                text = text,
                style = MaterialTheme.typography.labelSmall,
                color = fg,
                fontWeight = FontWeight.Bold
            )
        }
    }
}

private data class Quad<A, B, C, D>(val a: A, val b: B, val c: C, val d: D)

@Composable
fun LanguageTogglePill(
    language: AppLanguage,
    onToggle: (AppLanguage) -> Unit,
    modifier: Modifier = Modifier,
    darkSurface: Boolean = false
) {
    val containerColor = if (darkSurface) Color.White.copy(alpha = 0.14f) else MaterialTheme.colorScheme.surfaceVariant
    Surface(
        modifier = modifier
            .clip(RoundedCornerShape(999.dp))
            .testTag("language_toggle_pill"),
        color = containerColor,
        shape = RoundedCornerShape(999.dp)
    ) {
        Row(
            modifier = Modifier.padding(3.dp),
            verticalAlignment = Alignment.CenterVertically
        ) {
            listOf(AppLanguage.EN to "EN", AppLanguage.HI to "हिं").forEach { (lang, label) ->
                val selected = language == lang
                val pillBg = if (selected) {
                    if (darkSurface) Color.White else MaterialTheme.colorScheme.primary
                } else Color.Transparent
                val textColor = if (selected) {
                    if (darkSurface) MaterialTheme.colorScheme.primary else MaterialTheme.colorScheme.onPrimary
                } else {
                    if (darkSurface) Color.White.copy(alpha = 0.85f) else MaterialTheme.colorScheme.onSurfaceVariant
                }
                Box(
                    modifier = Modifier
                        .clip(RoundedCornerShape(999.dp))
                        .background(pillBg)
                        .clickable { onToggle(lang) }
                        .padding(horizontal = 12.dp, vertical = 6.dp)
                        .testTag("lang_btn_${lang.code}"),
                    contentAlignment = Alignment.Center
                ) {
                    Text(
                        text = label,
                        style = MaterialTheme.typography.labelMedium,
                        color = textColor,
                        fontWeight = FontWeight.Bold
                    )
                }
            }
        }
    }
}

@Composable
fun OpportunityCard(
    matched: MatchedOpportunity,
    language: AppLanguage,
    isSaved: Boolean,
    onClick: () -> Unit,
    onToggleSave: () -> Unit,
    modifier: Modifier = Modifier
) {
    val opp = matched.opportunity
    val levelLabel = when (opp.level) {
        OpportunityLevel.CENTRAL -> AppStrings.t(language, "Central Govt", "केंद्र सरकार")
        OpportunityLevel.STATE -> opp.stateCodes.firstOrNull()?.takeIf { it != "ALL" } ?: AppStrings.t(language, "State Govt", "राज्य सरकार")
        OpportunityLevel.PRIVATE -> AppStrings.t(language, "Private / CSR", "निजी / CSR")
    }

    Card(
        modifier = modifier
            .fillMaxWidth()
            .clickable(onClick = onClick)
            .testTag("opportunity_card_${opp.id}"),
        shape = MaterialTheme.shapes.medium,
        colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface),
        elevation = CardDefaults.cardElevation(defaultElevation = 1.dp),
        border = BorderStroke(1.dp, MaterialTheme.colorScheme.outline.copy(alpha = 0.4f))
    ) {
        Column(modifier = Modifier.padding(16.dp)) {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Row(
                    horizontalArrangement = Arrangement.spacedBy(8.dp),
                    verticalAlignment = Alignment.CenterVertically,
                    modifier = Modifier.weight(1f)
                ) {
                    MatchStatusBadge(status = matched.result.status, language = language)
                    Surface(
                        color = MaterialTheme.colorScheme.primaryContainer.copy(alpha = 0.65f),
                        shape = RoundedCornerShape(999.dp)
                    ) {
                        Text(
                            text = levelLabel,
                            style = MaterialTheme.typography.labelSmall,
                            color = MaterialTheme.colorScheme.onPrimaryContainer,
                            modifier = Modifier.padding(horizontal = 8.dp, vertical = 4.dp),
                            maxLines = 1,
                            overflow = TextOverflow.Ellipsis
                        )
                    }
                }
                IconButton(
                    onClick = onToggleSave,
                    modifier = Modifier
                        .minimumInteractiveComponentSize()
                        .testTag("save_btn_${opp.id}")
                ) {
                    Icon(
                        imageVector = if (isSaved) Icons.Filled.Bookmark else Icons.Outlined.BookmarkBorder,
                        contentDescription = if (isSaved) AppStrings.savedAction(language) else AppStrings.saveAction(language),
                        tint = if (isSaved) MaterialTheme.colorScheme.secondary else MaterialTheme.colorScheme.onSurfaceVariant
                    )
                }
            }

            Spacer(Modifier.height(6.dp))

            Text(
                text = opp.localizedTitle(language),
                style = MaterialTheme.typography.titleMedium,
                color = MaterialTheme.colorScheme.onSurface,
                fontWeight = FontWeight.Bold,
                maxLines = 2,
                overflow = TextOverflow.Ellipsis
            )

            Text(
                text = opp.localizedProvider(language),
                style = MaterialTheme.typography.bodySmall,
                color = MaterialTheme.colorScheme.onSurfaceVariant,
                maxLines = 1,
                overflow = TextOverflow.Ellipsis
            )

            Spacer(Modifier.height(10.dp))

            // Benefit highlight & deadline row
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Surface(
                    color = MaterialTheme.colorScheme.secondaryContainer,
                    shape = RoundedCornerShape(10.dp)
                ) {
                    Text(
                        text = opp.localizedBenefitAmount(language),
                        style = MaterialTheme.typography.labelMedium,
                        color = MaterialTheme.colorScheme.onSecondaryContainer,
                        fontWeight = FontWeight.Bold,
                        modifier = Modifier.padding(horizontal = 10.dp, vertical = 5.dp)
                    )
                }

                val deadlineLabel = when {
                    matched.daysUntilDeadline != null && matched.daysUntilDeadline in 0..30 ->
                        AppStrings.t(language, "${matched.daysUntilDeadline}d left", "${matched.daysUntilDeadline} दिन शेष")
                    opp.deadlineIso != null -> opp.deadlineIso
                    else -> AppStrings.t(language, "Open Year-Round", "साल भर खुला")
                }
                Row(verticalAlignment = Alignment.CenterVertically) {
                    Icon(
                        Icons.Filled.Schedule,
                        contentDescription = null,
                        modifier = Modifier.size(14.dp),
                        tint = if (matched.daysUntilDeadline != null && matched.daysUntilDeadline in 0..7)
                            IneligibleRed else MaterialTheme.colorScheme.onSurfaceVariant
                    )
                    Spacer(Modifier.width(4.dp))
                    Text(
                        text = deadlineLabel,
                        style = MaterialTheme.typography.labelSmall,
                        color = if (matched.daysUntilDeadline != null && matched.daysUntilDeadline in 0..7)
                            IneligibleRed else MaterialTheme.colorScheme.onSurfaceVariant,
                        fontWeight = if (matched.daysUntilDeadline != null && matched.daysUntilDeadline in 0..7)
                            FontWeight.Bold else FontWeight.Medium
                    )
                }
            }

            // Deterministic reason preview
            val previewLine = when (matched.result.status) {
                MatchStatus.ELIGIBLE -> {
                    val reasons = if (language == AppLanguage.HI) matched.result.reasonsHi else matched.result.reasonsEn
                    reasons.firstOrNull()?.let { "✔ $it" }
                }
                MatchStatus.POSSIBLY_ELIGIBLE -> {
                    val field = matched.result.missingFields.firstOrNull()
                    if (field != null) {
                        AppStrings.t(
                            language,
                            "Add ${com.example.domain.engine.EligibilityEngine.fieldDisplayEn(field)} to confirm eligibility",
                            "पुष्टि के लिए ${com.example.domain.engine.EligibilityEngine.fieldDisplayHi(field)} जोड़ें"
                        )
                    } else null
                }
                MatchStatus.NOT_ELIGIBLE -> {
                    val fails = if (language == AppLanguage.HI) matched.result.failedReasonsHi else matched.result.failedReasonsEn
                    fails.firstOrNull()
                }
            }

            if (!previewLine.isNullOrBlank()) {
                Spacer(Modifier.height(10.dp))
                val lineColor = when (matched.result.status) {
                    MatchStatus.ELIGIBLE -> EligibleGreen
                    MatchStatus.POSSIBLY_ELIGIBLE -> PossibleAmber
                    MatchStatus.NOT_ELIGIBLE -> IneligibleRed
                }
                Text(
                    text = previewLine,
                    style = MaterialTheme.typography.bodySmall,
                    color = lineColor,
                    maxLines = 2,
                    overflow = TextOverflow.Ellipsis,
                    fontWeight = FontWeight.Medium
                )
            }
        }
    }
}

@Composable
fun DisclaimerStrip(language: AppLanguage, modifier: Modifier = Modifier) {
    Surface(
        modifier = modifier.fillMaxWidth(),
        color = MaterialTheme.colorScheme.surfaceVariant.copy(alpha = 0.7f),
        shape = RoundedCornerShape(12.dp),
        border = BorderStroke(1.dp, MaterialTheme.colorScheme.outline.copy(alpha = 0.35f))
    ) {
        Row(
            modifier = Modifier.padding(12.dp),
            verticalAlignment = Alignment.Top,
            horizontalArrangement = Arrangement.spacedBy(10.dp)
        ) {
            Box(
                modifier = Modifier
                    .size(28.dp)
                    .clip(CircleShape)
                    .background(MaterialTheme.colorScheme.primary.copy(alpha = 0.12f)),
                contentAlignment = Alignment.Center
            ) {
                Icon(
                    Icons.Filled.Info,
                    contentDescription = null,
                    tint = MaterialTheme.colorScheme.primary,
                    modifier = Modifier.size(16.dp)
                )
            }
            Text(
                text = AppStrings.disclaimerBanner(language),
                style = MaterialTheme.typography.bodySmall,
                color = MaterialTheme.colorScheme.onSurfaceVariant
            )
        }
    }
}
