import type { AppLanguage } from '../domain/types';

export function t(lang: AppLanguage, en: string, hi: string): string {
  return lang === 'hi' ? hi : en;
}

export const AppStrings = {
  t,
  appTagline: (lang: AppLanguage) =>
    t(
      lang,
      'Every Government Scheme, Scholarship & Job You Qualify For — In One Place',
      'आपके लिए हर सरकारी योजना, छात्रवृत्ति और नौकरी — एक ही जगह'
    ),
  dpdpPrivacyPledge: (lang: AppLanguage) =>
    t(
      lang,
      'Privacy First (DPDP Act 2023): We NEVER ask for your Aadhaar number, bank details, or fees. Always apply only on official portals.',
      'गोपनीयता प्रथम (DPDP Act 2023): हम कभी आपका आधार नंबर, बैंक विवरण या कोई शुल्क नहीं माँगते। आवेदन हमेशा आधिकारिक पोर्टल पर ही करें।'
    ),
  disclaimerBanner: (lang: AppLanguage) =>
    t(
      lang,
      'Not a government app. YojanaMitra never charges fees to apply for government schemes. Always verify and apply on official portals.',
      'यह कोई सरकारी वेबसाइट या ऐप नहीं है। हम सरकारी योजनाओं के लिए कोई शुल्क नहीं लेते। हमेशा आधिकारिक पोर्टल पर ही आवेदन करें।'
    ),
  eligibleBadge: (lang: AppLanguage) => t(lang, 'Eligible', 'पात्र हैं'),
  possiblyEligibleBadge: (lang: AppLanguage) => t(lang, 'Possibly Eligible', 'संभावित पात्र'),
  notEligibleBadge: (lang: AppLanguage) => t(lang, 'Not Eligible', 'अपात्र'),

  navHome: (lang: AppLanguage) => t(lang, 'Discover', 'खोजें'),
  navApplications: (lang: AppLanguage) => t(lang, 'Tracker', 'आवेदन'),
  navMitraAi: (lang: AppLanguage) => t(lang, 'Mitra AI', 'मित्र AI'),
  navMore: (lang: AppLanguage) => t(lang, 'Profile', 'प्रोफ़ाइल'),

  tabGovtSchemes: (lang: AppLanguage) => t(lang, 'Govt Schemes', 'सरकारी योजनाएँ'),
  tabScholarships: (lang: AppLanguage) => t(lang, 'Scholarships', 'छात्रवृत्ति'),
  tabJobs: (lang: AppLanguage) => t(lang, 'Jobs', 'नौकरियाँ'),
  tabPrivateCsr: (lang: AppLanguage) => t(lang, 'Private / CSR', 'निजी / CSR'),

  chooseLanguage: (lang: AppLanguage) =>
    t(lang, 'Choose Your Language / भाषा चुनें', 'अपनी भाषा चुनें / Choose Language'),

  completeProfileNudge: (lang: AppLanguage, missingCount: number) =>
    t(
      lang,
      `Answer ${missingCount} more optional questions to unlock even more accurate scheme matches`,
      `अधिक सटीक योजनाओं को अनलॉक करने के लिए ${missingCount} और वैकल्पिक प्रश्न भरें`
    ),

  whyYouQualify: (lang: AppLanguage) => t(lang, 'Why You Qualify', 'आप क्यों पात्र हैं'),
  whatsMissing: (lang: AppLanguage) => t(lang, "What's Missing to Confirm", 'पुष्टि के लिए शेष जानकारी'),
  whyNotEligible: (lang: AppLanguage) => t(lang, 'Eligibility Gap', 'पात्रता अंतर'),
  requiredDocuments: (lang: AppLanguage) => t(lang, 'Required Documents Checklist', 'आवश्यक दस्तावेज़ सूची'),
  howToApply: (lang: AppLanguage) => t(lang, 'Step-by-Step Application Guide', 'आवेदन करने की चरणबद्ध विधि'),
  officialApplyButton: (lang: AppLanguage) => t(lang, 'Apply on Official Portal', 'आधिकारिक पोर्टल पर आवेदन करें'),
  shareWhatsapp: (lang: AppLanguage) => t(lang, 'Share', 'शेयर करें'),
  saveAction: (lang: AppLanguage) => t(lang, 'Save', 'सेव करें'),
  savedAction: (lang: AppLanguage) => t(lang, 'Saved', 'सेव किया गया'),
  markApplied: (lang: AppLanguage) => t(lang, 'Track Application', 'आवेदन ट्रैक करें'),
  verifyNotice: (lang: AppLanguage, date: string) =>
    t(
      lang,
      `Last reviewed: ${date} • Please verify latest circular on official portal`,
      `अंतिम समीक्षा: ${date} • कृपया आधिकारिक पोर्टल पर नवीनतम सूचना अवश्य जांचें`
    )
};
