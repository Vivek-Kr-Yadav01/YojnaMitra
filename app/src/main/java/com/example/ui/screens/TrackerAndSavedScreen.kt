package com.example.ui.screens

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ExperimentalLayoutApi
import androidx.compose.foundation.layout.FlowRow
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.DeleteOutline
import androidx.compose.material.icons.filled.EditNote
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.FilterChip
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Surface
import androidx.compose.material3.Tab
import androidx.compose.material3.TabRow
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import com.example.data.i18n.AppStrings
import com.example.domain.model.AppLanguage
import com.example.domain.model.ApplicationStatus
import com.example.domain.model.Opportunity
import com.example.ui.DashboardUiState
import com.example.ui.components.OpportunityCard

@OptIn(ExperimentalLayoutApi::class)
@Composable
fun TrackerAndSavedScreen(
    state: DashboardUiState,
    onOpportunityClick: (String) -> Unit,
    onToggleSave: (Opportunity) -> Unit,
    onUpdateApplication: (String, ApplicationStatus, String?) -> Unit,
    onRemoveApplication: (String) -> Unit
) {
    val lang = state.language
    var selectedTab by remember { mutableIntStateOf(0) }
    var editingNoteOppId by remember { mutableStateOf<String?>(null) }
    var noteDraft by remember { mutableStateOf("") }

    val matchedById = remember(state.allMatched) { state.allMatched.associateBy { it.opportunity.id } }
    val trackedEntries = state.applications.values.toList()
    val savedMatches = state.allMatched.filter { it.opportunity.id in state.savedIds }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .statusBarsPadding()
    ) {
        Text(
            text = AppStrings.t(lang, "My Applications & Saved", "मेरे आवेदन और सेव की गई योजनाएँ"),
            style = MaterialTheme.typography.headlineSmall,
            fontWeight = FontWeight.Bold,
            modifier = Modifier.padding(horizontal = 16.dp, vertical = 14.dp)
        )

        TabRow(selectedTabIndex = selectedTab) {
            Tab(
                selected = selectedTab == 0,
                onClick = { selectedTab = 0 },
                modifier = Modifier.testTag("tracker_tab_applications"),
                text = {
                    Text(
                        "${AppStrings.t(lang, "Applications", "आवेदन")} (${trackedEntries.size})",
                        fontWeight = FontWeight.Bold
                    )
                }
            )
            Tab(
                selected = selectedTab == 1,
                onClick = { selectedTab = 1 },
                modifier = Modifier.testTag("tracker_tab_saved"),
                text = {
                    Text(
                        "${AppStrings.t(lang, "Saved", "सेव")} (${savedMatches.size})",
                        fontWeight = FontWeight.Bold
                    )
                }
            )
        }

        LazyColumn(
            modifier = Modifier.fillMaxSize(),
            contentPadding = PaddingValues(16.dp),
            verticalArrangement = Arrangement.spacedBy(12.dp)
        ) {
            if (selectedTab == 0) {
                if (trackedEntries.isEmpty()) {
                    item {
                        EmptyTrackerCard(
                            title = AppStrings.t(lang, "No applications tracked yet", "अभी कोई आवेदन ट्रैक नहीं है"),
                            body = AppStrings.t(
                                lang,
                                "Open any scheme, scholarship, or job and tick documents or choose a status (Planning / Applied) to track progress here.",
                                "किसी भी योजना या नौकरी को खोलकर दस्तावेज़ टिक करें या स्थिति (योजना / आवेदन किया) चुनें।"
                            )
                        )
                    }
                } else {
                    items(trackedEntries, key = { it.opportunityId }) { app ->
                        val matched = matchedById[app.opportunityId]
                        if (matched != null) {
                            val opp = matched.opportunity
                            Card(
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .clickable { onOpportunityClick(opp.id) },
                                shape = MaterialTheme.shapes.medium,
                                colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface),
                                border = BorderStroke(1.dp, MaterialTheme.colorScheme.outline.copy(alpha = 0.4f))
                            ) {
                                Column(
                                    modifier = Modifier.padding(14.dp),
                                    verticalArrangement = Arrangement.spacedBy(8.dp)
                                ) {
                                    Row(
                                        modifier = Modifier.fillMaxWidth(),
                                        horizontalArrangement = Arrangement.SpaceBetween,
                                        verticalAlignment = Alignment.CenterVertically
                                    ) {
                                        Text(
                                            text = opp.localizedTitle(lang),
                                            style = MaterialTheme.typography.titleMedium,
                                            fontWeight = FontWeight.Bold,
                                            modifier = Modifier.weight(1f)
                                        )
                                        IconButton(onClick = {
                                            editingNoteOppId = opp.id
                                            noteDraft = app.notes
                                        }) {
                                            Icon(Icons.Filled.EditNote, contentDescription = "Edit notes")
                                        }
                                        IconButton(onClick = { onRemoveApplication(opp.id) }) {
                                            Icon(Icons.Filled.DeleteOutline, contentDescription = "Remove tracker")
                                        }
                                    }

                                    Text(
                                        text = AppStrings.t(
                                            lang,
                                            "Documents ready: ${app.checkedDocumentIds.size}/${opp.requiredDocuments.size}" +
                                                if (app.appliedOnIso.isNotBlank()) " • Applied ${app.appliedOnIso}" else "",
                                            "तैयार दस्तावेज़: ${app.checkedDocumentIds.size}/${opp.requiredDocuments.size}" +
                                                if (app.appliedOnIso.isNotBlank()) " • आवेदन तिथि ${app.appliedOnIso}" else ""
                                        ),
                                        style = MaterialTheme.typography.bodySmall,
                                        color = MaterialTheme.colorScheme.onSurfaceVariant
                                    )

                                    if (app.notes.isNotBlank()) {
                                        Surface(
                                            color = MaterialTheme.colorScheme.surfaceVariant.copy(alpha = 0.6f),
                                            shape = RoundedCornerShape(8.dp)
                                        ) {
                                            Text(
                                                text = app.notes,
                                                style = MaterialTheme.typography.bodySmall,
                                                modifier = Modifier.padding(8.dp)
                                            )
                                        }
                                    }

                                    FlowRow(
                                        horizontalArrangement = Arrangement.spacedBy(6.dp),
                                        verticalArrangement = Arrangement.spacedBy(4.dp)
                                    ) {
                                        ApplicationStatus.entries.forEach { st ->
                                            FilterChip(
                                                selected = app.status == st,
                                                onClick = { onUpdateApplication(opp.id, st, app.notes) },
                                                label = { Text(if (lang == AppLanguage.HI) st.labelHi else st.labelEn) }
                                            )
                                        }
                                    }
                                }
                            }
                        }
                    }
                }
            } else {
                if (savedMatches.isEmpty()) {
                    item {
                        EmptyTrackerCard(
                            title = AppStrings.t(lang, "No saved schemes yet", "अभी कोई योजना सेव नहीं है"),
                            body = AppStrings.t(
                                lang,
                                "Tap the bookmark icon on any scheme, scholarship, or job to save it for quick offline access.",
                                "त्वरित ऑफ़लाइन एक्सेस के लिए किसी भी योजना पर बुकमार्क आइकन दबाएँ।"
                            )
                        )
                    }
                } else {
                    items(savedMatches, key = { it.opportunity.id }) { matched ->
                        OpportunityCard(
                            matched = matched,
                            language = lang,
                            isSaved = true,
                            onClick = { onOpportunityClick(matched.opportunity.id) },
                            onToggleSave = { onToggleSave(matched.opportunity) }
                        )
                    }
                }
            }
        }
    }

    editingNoteOppId?.let { targetId ->
        val existingApp = state.applications[targetId]
        AlertDialog(
            onDismissRequest = { editingNoteOppId = null },
            title = { Text(AppStrings.t(lang, "Application Notes", "आवेदन नोट्स")) },
            text = {
                OutlinedTextField(
                    value = noteDraft,
                    onValueChange = { noteDraft = it.take(500) },
                    label = { Text(AppStrings.t(lang, "Application ID, CSC receipt, or reminder", "आवेदन संख्या, रसीद या रिमाइंडर")) },
                    minLines = 3,
                    modifier = Modifier.fillMaxWidth()
                )
            },
            confirmButton = {
                TextButton(onClick = {
                    onUpdateApplication(targetId, existingApp?.status ?: ApplicationStatus.PLANNING, noteDraft)
                    editingNoteOppId = null
                }) {
                    Text(AppStrings.t(lang, "Save", "सहेजें"))
                }
            },
            dismissButton = {
                TextButton(onClick = { editingNoteOppId = null }) {
                    Text(AppStrings.t(lang, "Cancel", "रद्द करें"))
                }
            }
        )
    }
}

@Composable
private fun EmptyTrackerCard(title: String, body: String) {
    Card(
        modifier = Modifier.fillMaxWidth(),
        shape = MaterialTheme.shapes.medium,
        colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface)
    ) {
        Column(
            modifier = Modifier
                .fillMaxWidth()
                .padding(24.dp),
            horizontalAlignment = Alignment.CenterHorizontally,
            verticalArrangement = Arrangement.spacedBy(8.dp)
        ) {
            Text(title, style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.Bold)
            Spacer(Modifier.height(2.dp))
            Text(body, style = MaterialTheme.typography.bodyMedium, color = MaterialTheme.colorScheme.onSurfaceVariant)
        }
    }
}
