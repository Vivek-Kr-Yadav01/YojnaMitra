package com.example.ui.screens

import androidx.activity.compose.BackHandler
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ExperimentalLayoutApi
import androidx.compose.foundation.layout.FlowRow
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.WindowInsets
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.safeDrawing
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.ArrowBack
import androidx.compose.material.icons.automirrored.filled.ArrowForward
import androidx.compose.material.icons.filled.Check
import androidx.compose.material3.Button
import androidx.compose.material3.Checkbox
import androidx.compose.material3.DropdownMenuItem
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.ExposedDropdownMenuBox
import androidx.compose.material3.ExposedDropdownMenuDefaults
import androidx.compose.material3.FilterChip
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.LinearProgressIndicator
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.MenuAnchorType
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Surface
import androidx.compose.material3.Switch
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.material3.TopAppBar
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
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.unit.dp
import com.example.data.i18n.AppStrings
import com.example.data.seed.IndiaMasterData
import com.example.domain.model.AppLanguage
import com.example.domain.model.UserProfile
import com.example.ui.components.LanguageTogglePill

@OptIn(ExperimentalMaterial3Api::class, ExperimentalLayoutApi::class)
@Composable
fun ProfileWizardScreen(
    initialProfile: UserProfile,
    language: AppLanguage,
    isFirstTimeOnboarding: Boolean,
    onLanguageChange: (AppLanguage) -> Unit,
    onSaveProfile: (UserProfile) -> Unit,
    onCancel: (() -> Unit)? = null
) {
    var step by remember { mutableIntStateOf(0) }
    val totalSteps = 5

    // Editable profile fields
    var fullName by remember(initialProfile) { mutableStateOf(initialProfile.fullName) }
    var dobIso by remember(initialProfile) { mutableStateOf(initialProfile.dobIso.ifBlank { "2002-01-15" }) }
    var gender by remember(initialProfile) { mutableStateOf(initialProfile.gender.ifBlank { "Female" }) }
    var state by remember(initialProfile) { mutableStateOf(initialProfile.state.ifBlank { "Uttar Pradesh" }) }
    var district by remember(initialProfile) { mutableStateOf(initialProfile.district) }
    var areaType by remember(initialProfile) { mutableStateOf(initialProfile.areaType) }
    var category by remember(initialProfile) { mutableStateOf(initialProfile.category.ifBlank { "General" }) }
    var minorityStatus by remember(initialProfile) { mutableStateOf(initialProfile.minorityStatus ?: false) }
    var hasDisability by remember(initialProfile) { mutableStateOf(initialProfile.hasDisability ?: false) }
    var disabilityPercent by remember(initialProfile) { mutableStateOf(initialProfile.disabilityPercent?.toString() ?: "") }
    var singleWomanOrWidow by remember(initialProfile) { mutableStateOf(initialProfile.singleWomanOrWidow ?: false) }
    var annualIncome by remember(initialProfile) { mutableStateOf(initialProfile.annualIncome ?: 180_000L) }
    var bplCard by remember(initialProfile) { mutableStateOf(initialProfile.bplCard ?: false) }
    var rationCardType by remember(initialProfile) { mutableStateOf(initialProfile.rationCardType) }
    var houseOwnership by remember(initialProfile) { mutableStateOf(initialProfile.houseOwnership) }
    var landHoldingText by remember(initialProfile) { mutableStateOf(initialProfile.landHoldingAcres?.toString() ?: "") }
    var highestQualification by remember(initialProfile) { mutableStateOf(initialProfile.highestQualification.ifBlank { "12th" }) }
    var educationStream by remember(initialProfile) { mutableStateOf(initialProfile.educationStream) }
    var lastExamPercentText by remember(initialProfile) { mutableStateOf(initialProfile.lastExamPercent?.toString() ?: "") }
    var currentlyStudying by remember(initialProfile) { mutableStateOf(initialProfile.currentlyStudying ?: false) }
    var occupation by remember(initialProfile) { mutableStateOf(initialProfile.occupation.ifBlank { "Student" }) }
    var preferredJobSector by remember(initialProfile) { mutableStateOf(initialProfile.preferredJobSector.ifBlank { "Both" }) }
    var pregnantOrLactating by remember(initialProfile) { mutableStateOf(initialProfile.pregnantOrLactating ?: false) }
    var girlChildInFamily by remember(initialProfile) { mutableStateOf(initialProfile.girlChildInFamily ?: false) }
    var seniorCitizenInFamily by remember(initialProfile) { mutableStateOf(initialProfile.seniorCitizenInFamily ?: false) }
    var consentChecked by remember(initialProfile) { mutableStateOf(initialProfile.consentAccepted || !isFirstTimeOnboarding) }
    var validationError by remember { mutableStateOf<String?>(null) }

    BackHandler(enabled = step > 0 || onCancel != null) {
        if (step > 0) step-- else onCancel?.invoke()
    }

    fun buildUpdatedProfile(): UserProfile = initialProfile.copy(
        fullName = fullName.trim().ifBlank { "Citizen" },
        dobIso = dobIso.trim(),
        gender = gender,
        state = state,
        district = district.trim(),
        areaType = areaType,
        preferredLanguage = language.code,
        category = category,
        minorityStatus = minorityStatus,
        hasDisability = hasDisability,
        disabilityPercent = if (hasDisability) disabilityPercent.toIntOrNull()?.coerceIn(0, 100) ?: 40 else null,
        singleWomanOrWidow = singleWomanOrWidow,
        annualIncome = annualIncome,
        bplCard = bplCard,
        rationCardType = rationCardType,
        houseOwnership = houseOwnership,
        landHoldingAcres = landHoldingText.toDoubleOrNull()?.coerceAtLeast(0.0),
        highestQualification = highestQualification,
        educationStream = educationStream,
        lastExamPercent = lastExamPercentText.toDoubleOrNull()?.coerceIn(0.0, 100.0),
        currentlyStudying = currentlyStudying,
        occupation = occupation,
        preferredJobSector = preferredJobSector,
        pregnantOrLactating = pregnantOrLactating,
        girlChildInFamily = girlChildInFamily,
        seniorCitizenInFamily = seniorCitizenInFamily,
        consentAccepted = consentChecked,
        onboardingCompleted = true
    )

    Scaffold(
        contentWindowInsets = WindowInsets.safeDrawing,
        topBar = {
            TopAppBar(
                title = {
                    Text(
                        text = AppStrings.t(
                            language,
                            if (isFirstTimeOnboarding) "Set Up Your Profile" else "Edit Profile",
                            if (isFirstTimeOnboarding) "अपनी प्रोफ़ाइल बनाएँ" else "प्रोफ़ाइल संपादित करें"
                        ),
                        fontWeight = FontWeight.Bold
                    )
                },
                navigationIcon = {
                    if (step > 0 || onCancel != null) {
                        IconButton(onClick = { if (step > 0) step-- else onCancel?.invoke() }) {
                            Icon(Icons.AutoMirrored.Filled.ArrowBack, contentDescription = "Back")
                        }
                    }
                },
                actions = {
                    LanguageTogglePill(
                        language = language,
                        onToggle = onLanguageChange,
                        modifier = Modifier.padding(end = 12.dp)
                    )
                }
            )
        }
    ) { innerPadding ->
        Column(
            modifier = Modifier
                .fillMaxSize()
                .padding(innerPadding)
                .widthIn(max = 600.dp)
                .padding(horizontal = 20.dp)
        ) {
            // Step Progress Indicator
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Text(
                    text = AppStrings.t(language, "Step ${step + 1} of $totalSteps", "चरण ${step + 1} / $totalSteps"),
                    style = MaterialTheme.typography.labelLarge,
                    color = MaterialTheme.colorScheme.primary,
                    fontWeight = FontWeight.Bold
                )
                Text(
                    text = AppStrings.t(language, "* Required for matching", "* पात्रता मिलान हेतु आवश्यक"),
                    style = MaterialTheme.typography.labelSmall,
                    color = MaterialTheme.colorScheme.onSurfaceVariant
                )
            }
            Spacer(Modifier.height(6.dp))
            LinearProgressIndicator(
                progress = { (step + 1) / totalSteps.toFloat() },
                modifier = Modifier
                    .fillMaxWidth()
                    .height(8.dp),
                color = MaterialTheme.colorScheme.secondary,
                trackColor = MaterialTheme.colorScheme.surfaceVariant
            )

            Spacer(Modifier.height(16.dp))

            Column(
                modifier = Modifier
                    .weight(1f)
                    .verticalScroll(rememberScrollState()),
                verticalArrangement = Arrangement.spacedBy(14.dp)
            ) {
                when (step) {
                    0 -> {
                        StepTitle(
                            AppStrings.t(language, "1. Personal Details", "1. व्यक्तिगत विवरण"),
                            AppStrings.t(language, "Used to compute exact age and state-level scheme eligibility.", "सटीक आयु और राज्य स्तरीय योजनाओं के मिलान के लिए।")
                        )
                        OutlinedTextField(
                            value = fullName,
                            onValueChange = { fullName = it },
                            label = { Text(AppStrings.t(language, "Full Name *", "पूरा नाम *")) },
                            singleLine = true,
                            modifier = Modifier.fillMaxWidth().testTag("wizard_fullname_input")
                        )
                        OutlinedTextField(
                            value = dobIso,
                            onValueChange = { dobIso = it },
                            label = { Text(AppStrings.t(language, "Date of Birth (YYYY-MM-DD) *", "जन्म तिथि (YYYY-MM-DD) *")) },
                            placeholder = { Text("2002-05-14") },
                            singleLine = true,
                            modifier = Modifier.fillMaxWidth().testTag("wizard_dob_input")
                        )
                        ChipGroupField(
                            label = AppStrings.t(language, "Gender *", "लिंग *"),
                            options = IndiaMasterData.genders,
                            selected = gender,
                            onSelect = { gender = it }
                        )
                        StateDropdownField(
                            label = AppStrings.t(language, "State / UT *", "राज्य / केंद्र शासित प्रदेश *"),
                            selectedState = state,
                            onSelect = {
                                state = it
                                district = IndiaMasterData.districtsFor(it).firstOrNull().orEmpty()
                            }
                        )
                        OutlinedTextField(
                            value = district,
                            onValueChange = { district = it },
                            label = { Text(AppStrings.t(language, "District (optional)", "ज़िला (वैकल्पिक)")) },
                            singleLine = true,
                            modifier = Modifier.fillMaxWidth()
                        )
                        ChipGroupField(
                            label = AppStrings.t(language, "Area Type (unlocks PMAY-G / PMAY-U)", "क्षेत्र का प्रकार (ग्रामीण / शहरी)"),
                            options = IndiaMasterData.areaTypes,
                            selected = areaType,
                            onSelect = { areaType = it }
                        )
                    }

                    1 -> {
                        StepTitle(
                            AppStrings.t(language, "2. Social & Category Details", "2. सामाजिक और श्रेणी विवरण"),
                            AppStrings.t(language, "Unlocks reserved scholarships, Stand-Up India, and special pensions.", "छात्रवृत्ति, स्टैंड-अप इंडिया और विशेष पेंशन अनलॉक करने के लिए।")
                        )
                        ChipGroupField(
                            label = AppStrings.t(language, "Social Category *", "सामाजिक श्रेणी *"),
                            options = IndiaMasterData.categories,
                            selected = category,
                            onSelect = { category = it }
                        )
                        ToggleOptionRow(
                            title = AppStrings.t(language, "Notified Minority Community", "अधिसूचित अल्पसंख्यक समुदाय"),
                            checked = minorityStatus,
                            onCheckedChange = { minorityStatus = it }
                        )
                        ToggleOptionRow(
                            title = AppStrings.t(language, "Person with Disability (Divyangjan)", "दिव्यांगजन (40% या अधिक)"),
                            checked = hasDisability,
                            onCheckedChange = { hasDisability = it }
                        )
                        if (hasDisability) {
                            OutlinedTextField(
                                value = disabilityPercent,
                                onValueChange = { disabilityPercent = it.filter { c -> c.isDigit() }.take(3) },
                                label = { Text(AppStrings.t(language, "Disability % (e.g., 40)", "दिव्यांगता प्रतिशत (उदा. 40)")) },
                                keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Number),
                                singleLine = true,
                                modifier = Modifier.fillMaxWidth()
                            )
                        }
                        if (gender == "Female") {
                            ToggleOptionRow(
                                title = AppStrings.t(language, "Widow / Single Woman", "विधवा / एकल महिला"),
                                checked = singleWomanOrWidow,
                                onCheckedChange = { singleWomanOrWidow = it }
                            )
                        }
                    }

                    2 -> {
                        StepTitle(
                            AppStrings.t(language, "3. Family Income & Housing", "3. पारिवारिक आय और आवास"),
                            AppStrings.t(language, "Most schemes and scholarships check annual family income.", "अधिकांश योजनाएँ वार्षिक पारिवारिक आय की जांच करती हैं।")
                        )
                        Text(
                            text = AppStrings.t(language, "Annual Family Income *", "वार्षिक पारिवारिक आय *"),
                            style = MaterialTheme.typography.titleSmall,
                            fontWeight = FontWeight.Bold
                        )
                        FlowRow(
                            horizontalArrangement = Arrangement.spacedBy(8.dp),
                            verticalArrangement = Arrangement.spacedBy(8.dp)
                        ) {
                            IndiaMasterData.incomeSlabs.forEach { slab ->
                                val selected = annualIncome == slab.representativeInr
                                FilterChip(
                                    selected = selected,
                                    onClick = { annualIncome = slab.representativeInr },
                                    label = { Text(if (language == AppLanguage.HI) slab.labelHi else slab.labelEn) }
                                )
                            }
                        }
                        ToggleOptionRow(
                            title = AppStrings.t(language, "BPL / Antyodaya Ration Card Holder", "बीपीएल / अंत्योदय राशन कार्ड धारक"),
                            checked = bplCard,
                            onCheckedChange = { bplCard = it }
                        )
                        ChipGroupField(
                            label = AppStrings.t(language, "Ration Card Type (optional)", "राशन कार्ड प्रकार (वैकल्पिक)"),
                            options = IndiaMasterData.rationCardTypes,
                            selected = rationCardType,
                            onSelect = { rationCardType = it }
                        )
                        ChipGroupField(
                            label = AppStrings.t(language, "Current House Type (optional)", "वर्तमान मकान का प्रकार (वैकल्पिक)"),
                            options = IndiaMasterData.houseOwnershipOptions,
                            selected = houseOwnership,
                            onSelect = { houseOwnership = it }
                        )
                    }

                    3 -> {
                        StepTitle(
                            AppStrings.t(language, "4. Education Details", "4. शिक्षा विवरण"),
                            AppStrings.t(language, "Matches scholarships, apprenticeships, SSC/RRB/IBPS, and tech jobs.", "छात्रवृत्ति, अप्रेंटिसशिप और सरकारी/निजी नौकरियों के लिए।")
                        )
                        ChipGroupField(
                            label = AppStrings.t(language, "Highest Qualification *", "उच्चतम शिक्षा *"),
                            options = IndiaMasterData.qualifications,
                            selected = highestQualification,
                            onSelect = { highestQualification = it }
                        )
                        ToggleOptionRow(
                            title = AppStrings.t(language, "Currently Studying (School / College)", "वर्तमान में पढ़ाई कर रहे हैं"),
                            checked = currentlyStudying,
                            onCheckedChange = { currentlyStudying = it }
                        )
                        ChipGroupField(
                            label = AppStrings.t(language, "Stream (optional)", "विषय / स्ट्रीम (वैकल्पिक)"),
                            options = IndiaMasterData.educationStreams,
                            selected = educationStream,
                            onSelect = { educationStream = it }
                        )
                        OutlinedTextField(
                            value = lastExamPercentText,
                            onValueChange = { lastExamPercentText = it.filter { c -> c.isDigit() || c == '.' }.take(5) },
                            label = { Text(AppStrings.t(language, "Last Exam Percentage % (optional)", "पिछली परीक्षा के अंक % (वैकल्पिक)")) },
                            placeholder = { Text("75") },
                            keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Decimal),
                            singleLine = true,
                            modifier = Modifier.fillMaxWidth()
                        )
                    }

                    else -> {
                        StepTitle(
                            AppStrings.t(language, "5. Occupation & Household", "5. व्यवसाय और परिवार"),
                            AppStrings.t(language, "Unlocks PM-KISAN, PM Vishwakarma, SVANidhi, Mudra, and maternal benefits.", "किसान, विश्वकर्मा, स्वनिधि, मुद्रा और परिवार योजनाओं के लिए।")
                        )
                        ChipGroupField(
                            label = AppStrings.t(language, "Primary Occupation", "मुख्य व्यवसाय"),
                            options = IndiaMasterData.occupations,
                            selected = occupation,
                            onSelect = { occupation = it }
                        )
                        if (occupation == "Farmer") {
                            OutlinedTextField(
                                value = landHoldingText,
                                onValueChange = { landHoldingText = it.filter { c -> c.isDigit() || c == '.' }.take(6) },
                                label = { Text(AppStrings.t(language, "Agricultural Land (acres)", "कृषि भूमि (एकड़ में)")) },
                                placeholder = { Text("2.0") },
                                keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Decimal),
                                singleLine = true,
                                modifier = Modifier.fillMaxWidth()
                            )
                        }
                        ChipGroupField(
                            label = AppStrings.t(language, "Preferred Job Sector", "पसंदीदा नौकरी क्षेत्र"),
                            options = IndiaMasterData.jobSectors,
                            selected = preferredJobSector,
                            onSelect = { preferredJobSector = it }
                        )
                        if (gender == "Female") {
                            ToggleOptionRow(
                                title = AppStrings.t(language, "Pregnant or Lactating Mother", "गर्भवती या स्तनपान कराने वाली माता"),
                                checked = pregnantOrLactating,
                                onCheckedChange = { pregnantOrLactating = it }
                            )
                        }
                        ToggleOptionRow(
                            title = AppStrings.t(language, "Girl Child in Family (under 18)", "परिवार में बालिका (18 वर्ष से कम)"),
                            checked = girlChildInFamily,
                            onCheckedChange = { girlChildInFamily = it }
                        )
                        ToggleOptionRow(
                            title = AppStrings.t(language, "Senior Citizen in Family (60+)", "परिवार में वरिष्ठ नागरिक (60+)"),
                            checked = seniorCitizenInFamily,
                            onCheckedChange = { seniorCitizenInFamily = it }
                        )

                        // DPDP Act 2023 Explicit Consent Checkbox
                        Surface(
                            color = MaterialTheme.colorScheme.surfaceVariant.copy(alpha = 0.65f),
                            shape = RoundedCornerShape(14.dp),
                            border = BorderStroke(1.dp, MaterialTheme.colorScheme.outline.copy(alpha = 0.4f))
                        ) {
                            Row(
                                modifier = Modifier.padding(12.dp),
                                verticalAlignment = Alignment.CenterVertically
                            ) {
                                Checkbox(
                                    checked = consentChecked,
                                    onCheckedChange = { consentChecked = it },
                                    modifier = Modifier.testTag("dpdp_consent_checkbox")
                                )
                                Spacer(Modifier.width(6.dp))
                                Text(
                                    text = AppStrings.dpdpPrivacyPledge(language),
                                    style = MaterialTheme.typography.bodySmall,
                                    color = MaterialTheme.colorScheme.onSurface
                                )
                            }
                        }
                    }
                }

                if (validationError != null) {
                    Text(
                        text = validationError.orEmpty(),
                        color = MaterialTheme.colorScheme.error,
                        style = MaterialTheme.typography.bodySmall,
                        fontWeight = FontWeight.SemiBold
                    )
                }

                Spacer(Modifier.height(12.dp))
            }

            // Bottom Wizard Navigation Bar
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(vertical = 12.dp),
                horizontalArrangement = Arrangement.spacedBy(12.dp),
                verticalAlignment = Alignment.CenterVertically
            ) {
                if (step > 0) {
                    OutlinedButton(
                        onClick = {
                            validationError = null
                            step--
                        },
                        modifier = Modifier.height(52.dp)
                    ) {
                        Text(AppStrings.t(language, "Back", "पीछे"))
                    }
                }
                if (step in 1..3) {
                    TextButton(
                        onClick = {
                            validationError = null
                            step++
                        },
                        modifier = Modifier.height(52.dp)
                    ) {
                        Text(AppStrings.t(language, "Skip", "छोड़ें"))
                    }
                }
                Button(
                    onClick = {
                        validationError = null
                        if (step == 0) {
                            if (fullName.isBlank()) {
                                validationError = AppStrings.t(language, "Please enter your name.", "कृपया अपना नाम दर्ज करें।")
                                return@Button
                            }
                            if (buildUpdatedProfile().computeAge() == null) {
                                validationError = AppStrings.t(language, "Enter valid DOB as YYYY-MM-DD (e.g. 2002-05-14).", "सही जन्म तिथि YYYY-MM-DD में लिखें।")
                                return@Button
                            }
                        }
                        if (step < totalSteps - 1) {
                            step++
                        } else {
                            if (!consentChecked) {
                                validationError = AppStrings.t(language, "Please accept the DPDP privacy consent to continue.", "आगे बढ़ने के लिए गोपनीयता सहमति स्वीकार करें।")
                                return@Button
                            }
                            onSaveProfile(buildUpdatedProfile())
                        }
                    },
                    modifier = Modifier
                        .weight(1f)
                        .height(52.dp)
                        .testTag("wizard_next_or_save_button"),
                    shape = MaterialTheme.shapes.medium
                ) {
                    Text(
                        text = if (step < totalSteps - 1) {
                            AppStrings.t(language, "Next", "आगे बढ़ें")
                        } else {
                            AppStrings.t(language, "Show My Matches", "मेरी योजनाएँ देखें")
                        },
                        style = MaterialTheme.typography.titleSmall,
                        fontWeight = FontWeight.Bold
                    )
                    Spacer(Modifier.width(6.dp))
                    Icon(
                        imageVector = if (step < totalSteps - 1) Icons.AutoMirrored.Filled.ArrowForward else Icons.Filled.Check,
                        contentDescription = null
                    )
                }
            }
        }
    }
}

@Composable
private fun StepTitle(title: String, subtitle: String) {
    Column(verticalArrangement = Arrangement.spacedBy(2.dp)) {
        Text(text = title, style = MaterialTheme.typography.titleLarge, fontWeight = FontWeight.Bold)
        Text(text = subtitle, style = MaterialTheme.typography.bodyMedium, color = MaterialTheme.colorScheme.onSurfaceVariant)
    }
}

@OptIn(ExperimentalLayoutApi::class)
@Composable
private fun ChipGroupField(
    label: String,
    options: List<String>,
    selected: String,
    onSelect: (String) -> Unit
) {
    Column(verticalArrangement = Arrangement.spacedBy(6.dp)) {
        Text(text = label, style = MaterialTheme.typography.titleSmall, fontWeight = FontWeight.Bold)
        FlowRow(
            horizontalArrangement = Arrangement.spacedBy(8.dp),
            verticalArrangement = Arrangement.spacedBy(6.dp)
        ) {
            options.forEach { opt ->
                FilterChip(
                    selected = selected.equals(opt, ignoreCase = true),
                    onClick = { onSelect(opt) },
                    label = { Text(opt) }
                )
            }
        }
    }
}

@Composable
private fun ToggleOptionRow(
    title: String,
    checked: Boolean,
    onCheckedChange: (Boolean) -> Unit
) {
    Surface(
        shape = RoundedCornerShape(12.dp),
        color = MaterialTheme.colorScheme.surface,
        border = BorderStroke(1.dp, MaterialTheme.colorScheme.outline.copy(alpha = 0.4f))
    ) {
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .padding(horizontal = 14.dp, vertical = 10.dp),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically
        ) {
            Text(
                text = title,
                style = MaterialTheme.typography.bodyMedium,
                modifier = Modifier.weight(1f)
            )
            Switch(checked = checked, onCheckedChange = onCheckedChange)
        }
    }
}

@OptIn(ExperimentalMaterial3Api::class)
@Composable
private fun StateDropdownField(
    label: String,
    selectedState: String,
    onSelect: (String) -> Unit
) {
    var expanded by remember { mutableStateOf(false) }
    ExposedDropdownMenuBox(
        expanded = expanded,
        onExpandedChange = { expanded = !expanded }
    ) {
        OutlinedTextField(
            value = selectedState,
            onValueChange = {},
            readOnly = true,
            label = { Text(label) },
            trailingIcon = { ExposedDropdownMenuDefaults.TrailingIcon(expanded = expanded) },
            modifier = Modifier
                .fillMaxWidth()
                .menuAnchor(MenuAnchorType.PrimaryNotEditable)
        )
        ExposedDropdownMenu(
            expanded = expanded,
            onDismissRequest = { expanded = false }
        ) {
            IndiaMasterData.states.forEach { st ->
                DropdownMenuItem(
                    text = { Text(st) },
                    onClick = {
                        onSelect(st)
                        expanded = false
                    }
                )
            }
        }
    }
}
