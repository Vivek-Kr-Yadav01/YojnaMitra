package com.example.data.i18n

import com.example.domain.model.AppLanguage

/**
 * Centralized bilingual (English + Hindi) UI string dictionary.
 * Structure ready for additional Indian languages (Marathi, Tamil, Bengali, Telugu, etc.).
 */
object AppStrings {
    fun t(lang: AppLanguage, en: String, hi: String): String =
        if (lang == AppLanguage.HI) hi else en

    fun appTagline(lang: AppLanguage) = t(
        lang,
        "Every Government Scheme, Scholarship & Job You Qualify For — In One Place",
        "आपके लिए हर सरकारी योजना, छात्रवृत्ति और नौकरी — एक ही जगह"
    )

    fun dpdpPrivacyPledge(lang: AppLanguage) = t(
        lang,
        "Privacy First (DPDP Act 2023): We NEVER ask for your Aadhaar number, bank details, or fees. Always apply only on official portals.",
        "गोपनीयता प्रथम (DPDP Act 2023): हम कभी आपका आधार नंबर, बैंक विवरण या कोई शुल्क नहीं माँगते। आवेदन हमेशा आधिकारिक पोर्टल पर ही करें।"
    )

    fun disclaimerBanner(lang: AppLanguage) = t(
        lang,
        "Not a government app. YojanaMitra never charges fees to apply for government schemes. Always verify and apply on official portals.",
        "यह कोई सरकारी वेबसाइट या ऐप नहीं है। हम सरकारी योजनाओं के लिए कोई शुल्क नहीं लेते। हमेशा आधिकारिक पोर्टल पर ही आवेदन करें।"
    )

    fun eligibleBadge(lang: AppLanguage) = t(lang, "Eligible", "पात्र हैं")
    fun possiblyEligibleBadge(lang: AppLanguage) = t(lang, "Possibly Eligible", "संभावित पात्र")
    fun notEligibleBadge(lang: AppLanguage) = t(lang, "Not Eligible", "अपात्र")

    fun navHome(lang: AppLanguage) = t(lang, "Discover", "खोजें")
    fun navApplications(lang: AppLanguage) = t(lang, "Tracker", "आवेदन")
    fun navMitraAi(lang: AppLanguage) = t(lang, "Mitra AI", "मित्र AI")
    fun navMore(lang: AppLanguage) = t(lang, "Profile", "प्रोफ़ाइल")

    fun tabGovtSchemes(lang: AppLanguage) = t(lang, "Govt Schemes", "सरकारी योजनाएँ")
    fun tabScholarships(lang: AppLanguage) = t(lang, "Scholarships", "छात्रवृत्ति")
    fun tabJobs(lang: AppLanguage) = t(lang, "Jobs", "नौकरियाँ")
    fun tabPrivateCsr(lang: AppLanguage) = t(lang, "Private / CSR", "निजी / CSR")

    fun signInWithGoogle(lang: AppLanguage) = t(lang, "Continue with Google", "Google के साथ जारी रखें")
    fun chooseLanguage(lang: AppLanguage) = t(lang, "Choose Your Language / भाषा चुनें", "अपनी भाषा चुनें / Choose Language")

    fun completeProfileNudge(lang: AppLanguage, missingCount: Int) = t(
        lang,
        "Answer $missingCount more optional questions to unlock even more accurate scheme matches",
        "अधिक सटीक योजनाओं को अनलॉक करने के लिए $missingCount और वैकल्पिक प्रश्न भरें"
    )

    fun whyYouQualify(lang: AppLanguage) = t(lang, "Why You Qualify", "आप क्यों पात्र हैं")
    fun whatsMissing(lang: AppLanguage) = t(lang, "What's Missing to Confirm", "पुष्टि के लिए शेष जानकारी")
    fun whyNotEligible(lang: AppLanguage) = t(lang, "Eligibility Gap", "पात्रता अंतर")
    fun requiredDocuments(lang: AppLanguage) = t(lang, "Required Documents Checklist", "आवश्यक दस्तावेज़ सूची")
    fun howToApply(lang: AppLanguage) = t(lang, "Step-by-Step Application Guide", "आवेदन करने की चरणबद्ध विधि")
    fun officialApplyButton(lang: AppLanguage) = t(lang, "Apply on Official Portal", "आधिकारिक पोर्टल पर आवेदन करें")
    fun shareWhatsapp(lang: AppLanguage) = t(lang, "Share", "शेयर करें")
    fun saveAction(lang: AppLanguage) = t(lang, "Save", "सेव करें")
    fun savedAction(lang: AppLanguage) = t(lang, "Saved", "सेव किया गया")
    fun markApplied(lang: AppLanguage) = t(lang, "Track Application", "आवेदन ट्रैक करें")
    fun verifyNotice(lang: AppLanguage, date: String) = t(
        lang,
        "Last reviewed: $date • Please verify latest circular on official portal",
        "अंतिम समीक्षा: $date • कृपया आधिकारिक पोर्टल पर नवीनतम सूचना अवश्य जांचें"
    )
}
