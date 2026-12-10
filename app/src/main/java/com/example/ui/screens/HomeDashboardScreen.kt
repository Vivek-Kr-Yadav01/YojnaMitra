package com.example.ui.screens

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.AccountBalance
import androidx.compose.material.icons.filled.AutoAwesome
import androidx.compose.material.icons.filled.Close
import androidx.compose.material.icons.filled.Notifications
import androidx.compose.material.icons.filled.School
import androidx.compose.material.icons.filled.Search
import androidx.compose.material.icons.filled.Tune
import androidx.compose.material.icons.filled.VolunteerActivism
import androidx.compose.material.icons.filled.Work
import androidx.compose.material3.Badge
import androidx.compose.material3.BadgedBox
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.FilterChip
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.LinearProgressIndicator
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.OutlinedTextFieldDefaults
import androidx.compose.material3.ScrollableTabRow
import androidx.compose.material3.Surface
import androidx.compose.material3.Tab
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import com.example.data.i18n.AppStrings
import com.example.domain.engine.MatchedOpportunity
import com.example.domain.model.AppLanguage
import com.example.domain.model.Opportunity
import com.example.domain.model.OpportunityLevel
import com.example.domain.model.OpportunityType
import com.example.ui.DashboardUiState
import com.example.ui.SortOption
import com.example.ui.components.DisclaimerStrip
import com.example.ui.components.LanguageTogglePill
import com.example.ui.components.OpportunityCard
import com.example.ui.theme.CivicNavy
import com.example.ui.theme.CivicNavyLight
import com.example.ui.theme.SaffronAccent
import com.example.ui.theme.SevaEmerald

@Composable
fun HomeDashboardScreen(
    state: DashboardUiState,
    onSelectLanguage: (AppLanguage) -> Unit,
    onSelectType: (OpportunityType) -> Unit,
    onSelectLevel: (OpportunityLevel?) -> Unit,
    onToggleEligibleOnly: () -> Unit,
    onSearchChange: (String) -> Unit,
    onSelectSort: (SortOption) -> Unit,
    onOpportunityClick: (String) -> Unit,
    onToggleSave: (Opportunity) -> Unit,
    onEditProfileClick: () -> Unit,
    onNotificationsClick: () -> Unit,
    onOpenMitraAi: () -> Unit
) {
    val lang = state.language
    val unreadNotifs = state.notifications.count { !it.read }
    val completeness = state.profile.completenessPercent()
    val missingOpt = state.profile.missingOptionalCount()

    LazyColumn(
        modifier = Modifier
            .fillMaxSize()
            .background(MaterialTheme.colorScheme.background),
        contentPadding = PaddingValues(bottom = 24.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp)
    ) {
        // 1. Warm Civic Navy Hero Header
        item {
            Box(
                modifier = Modifier
                    .fillMaxWidth()
                    .background(
                        Brush.verticalGradient(listOf(CivicNavy, CivicNavyLight))
                    )
                    .statusBarsPadding()
                    .padding(horizontal = 18.dp, vertical = 16.dp)
            ) {
                Column(verticalArrangement = Arrangement.spacedBy(14.dp)) {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Column(modifier = Modifier.weight(1f)) {
                            Text(
                                text = AppStrings.t(
                                    lang,
                                    "Namaste, ${state.profile.fullName.ifBlank { "Citizen" }}",
                                    "नमस्ते, ${state.profile.fullName.ifBlank { "नागरिक" }}"
                                ),
                                style = MaterialTheme.typography.titleLarge,
                                color = Color.White,
                                fontWeight = FontWeight.Bold,
                                maxLines = 1,
                                overflow = TextOverflow.Ellipsis
                            )
                            Text(
                                text = listOfNotNull(
                                    state.profile.state.takeIf { it.isNotBlank() },
                                    state.profile.category.takeIf { it.isNotBlank() },
                                    state.profile.occupation.takeIf { it.isNotBlank() }
                                ).joinToString(" • ").ifBlank {
                                    AppStrings.t(lang, "Complete profile for exact matches", "सटीक मिलान के लिए प्रोफ़ाइल भरें")
                                },
                                style = MaterialTheme.typography.bodySmall,
                                color = Color.White.copy(alpha = 0.8f)
                            )
                        }

                        Row(
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.spacedBy(6.dp)
                        ) {
                            LanguageTogglePill(
                                language = lang,
                                onToggle = onSelectLanguage,
                                darkSurface = true
                            )
                            IconButton(
                                onClick = onNotificationsClick,
                                modifier = Modifier.testTag("notifications_bell_btn")
                            ) {
                                BadgedBox(
                                    badge = {
                                        if (unreadNotifs > 0) {
                                            Badge(containerColor = SaffronAccent) {
                                                Text("$unreadNotifs", color = Color.White)
                                            }
                                        }
                                    }
                                ) {
                                    Icon(
                                        Icons.Filled.Notifications,
                                        contentDescription = AppStrings.t(lang, "Notifications", "सूचनाएँ"),
                                        tint = Color.White
                                    )
                                }
                            }
                        }
                    }

                    // Summary Metrics Strip: Eligible Schemes, Scholarships, Jobs
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.spacedBy(10.dp)
                    ) {
                        SummaryMetricTile(
                            count = state.eligibleSchemeCount,
                            label = AppStrings.t(lang, "Schemes", "योजनाएँ"),
                            icon = Icons.Filled.AccountBalance,
                            accent = Color(0xFFFBBF24),
                            onClick = { onSelectType(OpportunityType.GOVT_SCHEME) },
                            modifier = Modifier.weight(1f)
                        )
                        SummaryMetricTile(
                            count = state.eligibleScholarshipCount,
                            label = AppStrings.t(lang, "Scholarships", "छात्रवृत्ति"),
                            icon = Icons.Filled.School,
                            accent = Color(0xFF6EE7B7),
                            onClick = { onSelectType(OpportunityType.SCHOLARSHIP) },
                            modifier = Modifier.weight(1f)
                        )
                        SummaryMetricTile(
                            count = state.eligibleJobCount,
                            label = AppStrings.t(lang, "Jobs", "नौकरियाँ"),
                            icon = Icons.Filled.Work,
                            accent = Color(0xFF93C5FD),
                            onClick = { onSelectType(OpportunityType.JOB) },
                            modifier = Modifier.weight(1f)
                        )
                    }

                    // Profile Completeness Meter & Nudge
                    if (completeness < 95) {
                        Surface(
                            modifier = Modifier
                                .fillMaxWidth()
                                .clip(RoundedCornerShape(14.dp))
                                .clickable(onClick = onEditProfileClick)
                                .testTag("profile_completeness_card"),
                            color = Color.White.copy(alpha = 0.12f),
                            border = BorderStroke(1.dp, Color.White.copy(alpha = 0.2f)),
                            shape = RoundedCornerShape(14.dp)
                        ) {
                            Column(
                                modifier = Modifier.padding(12.dp),
                                verticalArrangement = Arrangement.spacedBy(6.dp)
                            ) {
                                Row(
                                    modifier = Modifier.fillMaxWidth(),
                                    horizontalArrangement = Arrangement.SpaceBetween
                                ) {
                                    Text(
                                        text = AppStrings.t(lang, "Profile Strength: $completeness%", "प्रोफ़ाइल पूर्णता: $completeness%"),
                                        style = MaterialTheme.typography.labelMedium,
                                        color = Color.White,
                                        fontWeight = FontWeight.Bold
                                    )
                                    Text(
                                        text = AppStrings.t(lang, "Update ->", "अपडेट करें ->"),
                                        style = MaterialTheme.typography.labelSmall,
                                        color = Color(0xFFFCD34D),
                                        fontWeight = FontWeight.Bold
                                    )
                                }
                                LinearProgressIndicator(
                                    progress = { completeness / 100f },
                                    modifier = Modifier
                                        .fillMaxWidth()
                                        .height(6.dp)
                                        .clip(CircleShape),
                                    color = Color(0xFFFBBF24),
                                    trackColor = Color.White.copy(alpha = 0.2f)
                                )
                                if (missingOpt > 0) {
                                    Text(
                                        text = AppStrings.completeProfileNudge(lang, missingOpt),
                                        style = MaterialTheme.typography.bodySmall,
                                        color = Color.White.copy(alpha = 0.85f)
                                    )
                                }
                            }
                        }
                    }
                }
            }
        }

        // 2. Closing Soon Strip
        if (state.closingSoon.isNotEmpty()) {
            item {
                Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    Row(
                        modifier = Modifier
                            .fillMaxWidth()
                            .padding(horizontal = 16.dp),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Text(
                            text = AppStrings.t(lang, "Closing Soon", "जल्द बंद होने वाली"),
                            style = MaterialTheme.typography.titleMedium,
                            fontWeight = FontWeight.Bold
                        )
                        Surface(
                            color = MaterialTheme.colorScheme.secondaryContainer,
                            shape = RoundedCornerShape(999.dp)
                        ) {
                            Text(
                                text = AppStrings.t(lang, "Action Needed", "शीघ्र आवेदन करें"),
                                style = MaterialTheme.typography.labelSmall,
                                color = MaterialTheme.colorScheme.onSecondaryContainer,
                                modifier = Modifier.padding(horizontal = 8.dp, vertical = 3.dp)
                            )
                        }
                    }
                    LazyRow(
                        contentPadding = PaddingValues(horizontal = 16.dp),
                        horizontalArrangement = Arrangement.spacedBy(10.dp)
                    ) {
                        items(state.closingSoon, key = { "closing_${it.opportunity.id}" }) { item ->
                            ClosingSoonMiniCard(
                                matched = item,
                                language = lang,
                                onClick = { onOpportunityClick(item.opportunity.id) }
                            )
                        }
                    }
                }
            }
        }

        // 3. Category Tabs
        item {
            val tabs = listOf(
                Triple(OpportunityType.GOVT_SCHEME, AppStrings.tabGovtSchemes(lang), Icons.Filled.AccountBalance),
                Triple(OpportunityType.SCHOLARSHIP, AppStrings.tabScholarships(lang), Icons.Filled.School),
                Triple(OpportunityType.JOB, AppStrings.tabJobs(lang), Icons.Filled.Work),
                Triple(OpportunityType.PRIVATE_SCHEME, AppStrings.tabPrivateCsr(lang), Icons.Filled.VolunteerActivism)
            )
            val selectedIndex = tabs.indexOfFirst { it.first == state.selectedType }.coerceAtLeast(0)
            ScrollableTabRow(
                selectedTabIndex = selectedIndex,
                edgePadding = 16.dp,
                containerColor = MaterialTheme.colorScheme.background
            ) {
                tabs.forEach { (type, label, icon) ->
                    Tab(
                        selected = state.selectedType == type,
                        onClick = { onSelectType(type) },
                        modifier = Modifier.testTag("tab_${type.wireName}"),
                        text = {
                            Row(
                                verticalAlignment = Alignment.CenterVertically,
                                horizontalArrangement = Arrangement.spacedBy(6.dp)
                            ) {
                                Icon(icon, contentDescription = null, modifier = Modifier.size(16.dp))
                                Text(label, fontWeight = FontWeight.Bold)
                            }
                        }
                    )
                }
            }
        }

        // 4. Search Bar & Filter Chips
        item {
            Column(
                modifier = Modifier.padding(horizontal = 16.dp),
                verticalArrangement = Arrangement.spacedBy(10.dp)
            ) {
                OutlinedTextField(
                    value = state.searchQuery,
                    onValueChange = onSearchChange,
                    placeholder = {
                        Text(
                            AppStrings.t(
                                lang,
                                "Search PM-KISAN, scholarship, SSC, farmer...",
                                "योजना, छात्रवृत्ति या नौकरी खोजें..."
                            )
                        )
                    },
                    leadingIcon = { Icon(Icons.Filled.Search, contentDescription = null) },
                    trailingIcon = {
                        if (state.searchQuery.isNotBlank()) {
                            IconButton(onClick = { onSearchChange("") }) {
                                Icon(Icons.Filled.Close, contentDescription = "Clear search")
                            }
                        }
                    },
                    singleLine = true,
                    shape = RoundedCornerShape(14.dp),
                    colors = OutlinedTextFieldDefaults.colors(
                        focusedContainerColor = MaterialTheme.colorScheme.surface,
                        unfocusedContainerColor = MaterialTheme.colorScheme.surface
                    ),
                    modifier = Modifier
                        .fillMaxWidth()
                        .testTag("search_opportunities_input")
                )

                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .horizontalScroll(rememberScrollState()),
                    horizontalArrangement = Arrangement.spacedBy(8.dp),
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    FilterChip(
                        selected = state.eligibleOnlyFilter,
                        onClick = onToggleEligibleOnly,
                        label = { Text(AppStrings.t(lang, "Eligible Only", "केवल पात्र")) },
                        modifier = Modifier.testTag("filter_eligible_only")
                    )
                    FilterChip(
                        selected = state.selectedLevelFilter == OpportunityLevel.CENTRAL,
                        onClick = {
                            onSelectLevel(
                                if (state.selectedLevelFilter == OpportunityLevel.CENTRAL) null else OpportunityLevel.CENTRAL
                            )
                        },
                        label = { Text(AppStrings.t(lang, "Central", "केंद्र")) }
                    )
                    FilterChip(
                        selected = state.selectedLevelFilter == OpportunityLevel.STATE,
                        onClick = {
                            onSelectLevel(
                                if (state.selectedLevelFilter == OpportunityLevel.STATE) null else OpportunityLevel.STATE
                            )
                        },
                        label = { Text(AppStrings.t(lang, "State", "राज्य")) }
                    )
                    FilterChip(
                        selected = state.sortOption == SortOption.HIGHEST_BENEFIT,
                        onClick = {
                            onSelectSort(
                                if (state.sortOption == SortOption.HIGHEST_BENEFIT) SortOption.BEST_MATCH
                                else SortOption.HIGHEST_BENEFIT
                            )
                        },
                        leadingIcon = { Icon(Icons.Filled.Tune, contentDescription = null, modifier = Modifier.size(15.dp)) },
                        label = { Text(AppStrings.t(lang, "Highest Benefit", "अधिकतम लाभ")) }
                    )
                }
            }
        }

        // 5. Mitra AI Quick Help Callout
        item {
            Card(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(horizontal = 16.dp)
                    .clickable(onClick = onOpenMitraAi)
                    .testTag("home_mitra_ai_banner"),
                shape = MaterialTheme.shapes.medium,
                colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.tertiaryContainer.copy(alpha = 0.5f)),
                border = BorderStroke(1.dp, SevaEmerald.copy(alpha = 0.3f))
            ) {
                Row(
                    modifier = Modifier.padding(14.dp),
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(12.dp)
                ) {
                    Box(
                        modifier = Modifier
                            .size(40.dp)
                            .clip(CircleShape)
                            .background(SevaEmerald),
                        contentAlignment = Alignment.Center
                    ) {
                        Icon(Icons.Filled.AutoAwesome, contentDescription = null, tint = Color.White, modifier = Modifier.size(20.dp))
                    }
                    Column(modifier = Modifier.weight(1f)) {
                        Text(
                            text = AppStrings.t(lang, "Confused about documents or rules?", "दस्तावेज़ या नियमों में उलझन है?"),
                            style = MaterialTheme.typography.titleSmall,
                            fontWeight = FontWeight.Bold
                        )
                        Text(
                            text = AppStrings.t(lang, "Ask Mitra AI to explain any scheme in simple Hindi or English.", "किसी भी योजना को सरल हिंदी या अंग्रेज़ी में समझें।"),
                            style = MaterialTheme.typography.bodySmall,
                            color = MaterialTheme.colorScheme.onSurfaceVariant
                        )
                    }
                }
            }
        }

        // 6. Opportunity List
        if (state.filteredMatches.isEmpty()) {
            item {
                Card(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(horizontal = 16.dp),
                    colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface)
                ) {
                    Column(
                        modifier = Modifier
                            .fillMaxWidth()
                            .padding(24.dp),
                        horizontalAlignment = Alignment.CenterHorizontally,
                        verticalArrangement = Arrangement.spacedBy(8.dp)
                    ) {
                        Text(
                            text = AppStrings.t(lang, "No matches for current filters", "इस फ़िल्टर के लिए कोई मिलान नहीं"),
                            style = MaterialTheme.typography.titleMedium,
                            fontWeight = FontWeight.Bold
                        )
                        Text(
                            text = AppStrings.t(lang, "Try turning off 'Eligible Only' or clearing search.", "'केवल पात्र' फ़िल्टर हटाएँ या खोज साफ़ करें।"),
                            style = MaterialTheme.typography.bodySmall,
                            color = MaterialTheme.colorScheme.onSurfaceVariant
                        )
                    }
                }
            }
        } else {
            items(state.filteredMatches, key = { it.opportunity.id }) { matched ->
                OpportunityCard(
                    matched = matched,
                    language = lang,
                    isSaved = matched.opportunity.id in state.savedIds,
                    onClick = { onOpportunityClick(matched.opportunity.id) },
                    onToggleSave = { onToggleSave(matched.opportunity) },
                    modifier = Modifier.padding(horizontal = 16.dp)
                )
            }
        }

        // 7. Non-government transparent disclaimer at bottom
        item {
            DisclaimerStrip(
                language = lang,
                modifier = Modifier.padding(horizontal = 16.dp, vertical = 4.dp)
            )
        }
    }
}

@Composable
private fun SummaryMetricTile(
    count: Int,
    label: String,
    icon: ImageVector,
    accent: Color,
    onClick: () -> Unit,
    modifier: Modifier = Modifier
) {
    Surface(
        modifier = modifier
            .clip(RoundedCornerShape(14.dp))
            .clickable(onClick = onClick),
        color = Color.White.copy(alpha = 0.12f),
        shape = RoundedCornerShape(14.dp),
        border = BorderStroke(1.dp, Color.White.copy(alpha = 0.16f))
    ) {
        Column(
            modifier = Modifier.padding(horizontal = 10.dp, vertical = 12.dp),
            verticalArrangement = Arrangement.spacedBy(4.dp)
        ) {
            Icon(icon, contentDescription = null, tint = accent, modifier = Modifier.size(18.dp))
            Text(
                text = "$count",
                style = MaterialTheme.typography.headlineSmall,
                color = Color.White,
                fontWeight = FontWeight.Bold
            )
            Text(
                text = label,
                style = MaterialTheme.typography.labelSmall,
                color = Color.White.copy(alpha = 0.85f),
                maxLines = 1,
                overflow = TextOverflow.Ellipsis
            )
        }
    }
}

@Composable
private fun ClosingSoonMiniCard(
    matched: MatchedOpportunity,
    language: AppLanguage,
    onClick: () -> Unit
) {
    val opp = matched.opportunity
    Card(
        modifier = Modifier
            .width(235.dp)
            .clickable(onClick = onClick),
        shape = MaterialTheme.shapes.medium,
        colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface),
        border = BorderStroke(1.dp, SaffronAccent.copy(alpha = 0.4f))
    ) {
        Column(
            modifier = Modifier.padding(14.dp),
            verticalArrangement = Arrangement.spacedBy(6.dp)
        ) {
            Surface(
                color = MaterialTheme.colorScheme.secondaryContainer,
                shape = RoundedCornerShape(999.dp)
            ) {
                Text(
                    text = AppStrings.t(
                        language,
                        "${matched.daysUntilDeadline ?: 0} days left • ${opp.deadlineIso}",
                        "${matched.daysUntilDeadline ?: 0} दिन शेष"
                    ),
                    style = MaterialTheme.typography.labelSmall,
                    color = MaterialTheme.colorScheme.onSecondaryContainer,
                    fontWeight = FontWeight.Bold,
                    modifier = Modifier.padding(horizontal = 8.dp, vertical = 3.dp)
                )
            }
            Text(
                text = opp.localizedTitle(language),
                style = MaterialTheme.typography.titleSmall,
                fontWeight = FontWeight.Bold,
                maxLines = 2,
                overflow = TextOverflow.Ellipsis
            )
            Text(
                text = opp.localizedBenefitAmount(language),
                style = MaterialTheme.typography.labelMedium,
                color = SevaEmerald,
                fontWeight = FontWeight.Bold
            )
        }
    }
}
