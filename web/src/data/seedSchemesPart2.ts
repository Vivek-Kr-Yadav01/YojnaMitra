import { all, anyOf, cond, vBool, vList, vNum, vRange, vText } from '../domain/eligibilityEngine';
import type { Opportunity } from '../domain/types';
import { SeedCommonDocs } from './seedCommonDocs';

export const seedSchemesPart2: Opportunity[] = [
  {
    id: 'pmegp_scheme',
    slug: 'pmegp-employment-generation',
    type: 'GOVT_SCHEME',
    level: 'CENTRAL',
    titleEn: 'PMEGP Subsidy Loan (KVIC)',
    titleHi: 'प्रधानमंत्री रोज़गार सृजन कार्यक्रम (PMEGP)',
    providerEn: 'Ministry of MSME / KVIC',
    providerHi: 'एमएसएमई मंत्रालय / खादी एवं ग्रामोद्योग आयोग',
    stateCodes: ['ALL'],
    sectorTag: 'Business',
    summaryEn:
      'Credit-linked subsidy (15% to 35% margin money grant) for setting up new micro-enterprises in manufacturing (up to ₹50L) or services (up to ₹20L).',
    summaryHi:
      'नया सूक्ष्म उद्योग (निर्माण ₹50 लाख या सेवा ₹20 लाख तक) स्थापित करने हेतु 15% से 35% तक सरकारी सब्सिडी ऋण।',
    benefitsEn:
      '25%–35% subsidy for Rural / SC / ST / OBC / Women / PwD / Minority applicants; 15%–25% for General.',
    benefitsHi: 'ग्रामीण / SC / ST / OBC / महिला / दिव्यांग / अल्पसंख्यक हेतु 25%–35% सब्सिडी।',
    benefitAmountTextEn: 'Up to 35% Subsidy',
    benefitAmountTextHi: '35% तक सब्सिडी',
    benefitAmountNumeric: 350_000,
    officialUrl: 'https://www.kviconline.gov.in/pmegpeportal',
    sourceUrl: 'https://www.kviconline.gov.in/pmegpeportal',
    applyMode: 'ONLINE',
    ongoing: true,
    lastVerifiedDate: '2026-11-15',
    needsVerification: true,
    popularityScore: 85,
    rules: all(
      cond('age', 'min', vNum(18)),
      cond('highest_qualification', 'in', vList('10th', '12th', 'ITI', 'Diploma', 'UG', 'PG', 'PhD'))
    ),
    requiredDocuments: [
      SeedCommonDocs.identityProof,
      SeedCommonDocs.casteCert,
      SeedCommonDocs.marksheet
    ],
    applicationSteps: [
      {
        stepNumber: 1,
        titleEn: 'Apply on KVIC e-Portal',
        titleHi: 'KVIC पोर्टल पर आवेदन',
        descriptionEn: 'Fill PMEGP application form with project report on kviconline.gov.in.',
        descriptionHi: 'kviconline.gov.in पर प्रोजेक्ट रिपोर्ट के साथ आवेदन भरें।',
        link: 'https://www.kviconline.gov.in/pmegpeportal'
      },
      {
        stepNumber: 2,
        titleEn: 'EDP Training & Bank Sanction',
        titleHi: 'ईडीपी प्रशिक्षण और बैंक मंजूरी',
        descriptionEn: 'Complete short Entrepreneurship Development Programme for subsidy release.',
        descriptionHi: 'सब्सिडी प्राप्त करने हेतु संक्षिप्त उद्यमिता प्रशिक्षण पूरा करें।'
      }
    ]
  },

  {
    id: 'pm_svanidhi',
    slug: 'pm-svanidhi-street-vendor',
    type: 'GOVT_SCHEME',
    level: 'CENTRAL',
    titleEn: 'PM SVANidhi (Street Vendor Loan)',
    titleHi: 'पीएम स्वनिधि (रेहड़ी-पटरी विक्रेता ऋण)',
    providerEn: 'Ministry of Housing & Urban Affairs',
    providerHi: 'आवासन और शहरी कार्य मंत्रालय',
    stateCodes: ['ALL'],
    sectorTag: 'Business',
    summaryEn:
      'Collateral-free working capital micro-credit (₹10,000 -> ₹20,000 -> ₹50,000) with 7% interest subsidy and digital cashback for street vendors.',
    summaryHi:
      'रेहड़ी-पटरी और ठेला विक्रेताओं के लिए बिना गारंटी कार्यशील पूंजी ऋण (₹10k, ₹20k, ₹50k), 7% ब्याज सब्सिडी और डिजिटल कैशबैक।',
    benefitsEn:
      '₹10,000 first tranche (scalable to ₹50,000), 7% interest subsidy on timely repayment, up to ₹1,200/yr UPI cashback.',
    benefitsHi:
      'पहली किस्त ₹10,000 (₹50,000 तक), समय पर भुगतान पर 7% ब्याज सब्सिडी और ₹1,200/वर्ष यूपीआई कैशबैक।',
    benefitAmountTextEn: '₹10k–₹50k + 7% Subsidy',
    benefitAmountTextHi: '₹10k–₹50k + 7% सब्सिडी',
    benefitAmountNumeric: 50_000,
    officialUrl: 'https://pmsvanidhi.mohua.gov.in',
    sourceUrl: 'https://pmsvanidhi.mohua.gov.in',
    applyMode: 'BOTH',
    offlineOfficeInfoEn: 'Apply via your Municipal Office (ULB) or nearest CSC.',
    offlineOfficeInfoHi: 'नगर पालिका कार्यालय या सीएससी केंद्र से आवेदन करें।',
    ongoing: true,
    lastVerifiedDate: '2026-11-15',
    needsVerification: true,
    popularityScore: 87,
    rules: all(cond('age', 'min', vNum(18)), cond('occupation', 'equals', vText('Street Vendor'))),
    requiredDocuments: [SeedCommonDocs.identityProof, SeedCommonDocs.bankPassbook],
    applicationSteps: [
      {
        stepNumber: 1,
        titleEn: 'Obtain Vendor Certificate / LoR',
        titleHi: 'विक्रेता प्रमाण पत्र / LoR लें',
        descriptionEn:
          'Apply for Letter of Recommendation from Urban Local Body if you lack a Vending ID.',
        descriptionHi: 'नगर निकाय से विक्रेता पहचान पत्र या अनुशंसा पत्र प्राप्त करें।'
      },
      {
        stepNumber: 2,
        titleEn: 'Submit Online Loan Request',
        titleHi: 'ऑनलाइन ऋण आवेदन करें',
        descriptionEn: 'Apply on pmsvanidhi.mohua.gov.in using mobile OTP.',
        descriptionHi: 'pmsvanidhi.mohua.gov.in पर मोबाइल ओटीपी से आवेदन करें।',
        link: 'https://pmsvanidhi.mohua.gov.in'
      }
    ]
  },

  {
    id: 'pm_mvy',
    slug: 'pm-matru-vandana-yojana',
    type: 'GOVT_SCHEME',
    level: 'CENTRAL',
    titleEn: 'PM Matru Vandana Yojana (PMMVY)',
    titleHi: 'प्रधानमंत्री मातृ वंदना योजना (PMMVY)',
    providerEn: 'Ministry of Women & Child Development',
    providerHi: 'महिला एवं बाल विकास मंत्रालय',
    stateCodes: ['ALL'],
    sectorTag: 'Women',
    summaryEn:
      'Direct maternity cash benefit for pregnant and lactating mothers for nutrition and partial wage compensation.',
    summaryHi: 'गर्भवती और स्तनपान कराने वाली माताओं को पोषण और स्वास्थ्य देखभाल हेतु सीधी नकद सहायता।',
    benefitsEn:
      '₹5,000 in two installments for first child; ₹6,000 in a single installment if second child is a girl.',
    benefitsHi: 'पहले बच्चे पर ₹5,000 (दो किस्तों में); दूसरी संतान बालिका होने पर ₹6,000 एकमुश्त सहायता।',
    benefitAmountTextEn: '₹5,000 – ₹6,000 DBT',
    benefitAmountTextHi: '₹5,000 – ₹6,000 डीबीटी',
    benefitAmountNumeric: 6_000,
    officialUrl: 'https://pmmvy.wcd.gov.in',
    sourceUrl: 'https://pmmvy.wcd.gov.in',
    applyMode: 'BOTH',
    offlineOfficeInfoEn: 'Register at your nearest Anganwadi Centre (AWC) or ASHA health worker.',
    offlineOfficeInfoHi: 'नज़दीकी आंगनवाड़ी केंद्र या आशा कार्यकर्ता के पास पंजीकरण कराएँ।',
    ongoing: true,
    lastVerifiedDate: '2026-11-15',
    needsVerification: true,
    popularityScore: 89,
    rules: all(
      cond('gender', 'equals', vText('Female')),
      cond('age', 'min', vNum(19)),
      cond('pregnant_or_lactating', 'equals', vBool(true)),
      cond('annual_income', 'max', vNum(800_000))
    ),
    requiredDocuments: [
      SeedCommonDocs.identityProof,
      SeedCommonDocs.bankPassbook,
      SeedCommonDocs.incomeCert
    ],
    applicationSteps: [
      {
        stepNumber: 1,
        titleEn: 'Register Pregnancy at Anganwadi',
        titleHi: 'आंगनवाड़ी में पंजीकरण',
        descriptionEn: 'Obtain MCP (Mother & Child Protection) card at Anganwadi or PHC.',
        descriptionHi: 'आंगनवाड़ी या प्राथमिक स्वास्थ्य केंद्र से MCP कार्ड बनवाएँ।'
      },
      {
        stepNumber: 2,
        titleEn: 'Submit PMMVY Form',
        titleHi: 'PMMVY फॉर्म भरें',
        descriptionEn: 'Submit via pmmvy.wcd.gov.in or Anganwadi worker.',
        descriptionHi: 'pmmvy.wcd.gov.in या आंगनवाड़ी कार्यकर्ता के माध्यम से आवेदन करें।',
        link: 'https://pmmvy.wcd.gov.in'
      }
    ]
  },

  {
    id: 'ignoaps_pension',
    slug: 'indira-gandhi-old-age-pension',
    type: 'GOVT_SCHEME',
    level: 'CENTRAL',
    titleEn: 'Indira Gandhi National Old Age Pension',
    titleHi: 'इंदिरा गांधी राष्ट्रीय वृद्धावस्था पेंशन योजना',
    providerEn: 'Ministry of Rural Development (NSAP)',
    providerHi: 'ग्रामीण विकास मंत्रालय (NSAP)',
    stateCodes: ['ALL'],
    sectorTag: 'Pension',
    summaryEn:
      'Monthly social security pension for BPL senior citizens aged 60 and above, topped up by most state governments.',
    summaryHi:
      '60 वर्ष और उससे अधिक आयु के बीपीएल वरिष्ठ नागरिकों के लिए मासिक सामाजिक सुरक्षा पेंशन (राज्य अंशदान सहित)।',
    benefitsEn:
      'Central contribution ₹200/mo (age 60–79) or ₹500/mo (age 80+) plus state top-up (often ₹500–₹2,000/month total).',
    benefitsHi: 'केंद्र व राज्य अंशदान मिलाकर राज्यों के अनुसार ₹500 से ₹2,000 प्रति माह तक पेंशन।',
    benefitAmountTextEn: '₹500–₹2,000 / month',
    benefitAmountTextHi: '₹500–₹2,000 / माह',
    benefitAmountNumeric: 12_000,
    officialUrl: 'https://nsap.nic.in',
    sourceUrl: 'https://nsap.nic.in',
    applyMode: 'BOTH',
    offlineOfficeInfoEn: 'Apply at Gram Panchayat / Block Social Welfare Office or State Pension Portal.',
    offlineOfficeInfoHi: 'ग्राम पंचायत / समाज कल्याण कार्यालय या राज्य पेंशन पोर्टल पर आवेदन करें।',
    ongoing: true,
    lastVerifiedDate: '2026-11-15',
    needsVerification: true,
    popularityScore: 91,
    rules: all(
      cond('age', 'min', vNum(60)),
      anyOf(cond('bpl_card', 'equals', vBool(true)), cond('annual_income', 'max', vNum(100_000)))
    ),
    requiredDocuments: [
      SeedCommonDocs.identityProof,
      SeedCommonDocs.ageProof,
      SeedCommonDocs.rationCard,
      SeedCommonDocs.bankPassbook
    ],
    applicationSteps: [
      {
        stepNumber: 1,
        titleEn: 'Apply via UMANG / State Social Welfare',
        titleHi: 'उमंग या राज्य पोर्टल पर आवेदन',
        descriptionEn: 'Apply via UMANG app, NSAP portal, or local Panchayat/Municipality.',
        descriptionHi: 'उमंग ऐप, NSAP या पंचायत/नगर निकाय में आवेदन जमा करें।',
        link: 'https://nsap.nic.in'
      },
      {
        stepNumber: 2,
        titleEn: 'Social Welfare Verification',
        titleHi: 'सत्यापन और पेंशन प्रारंभ',
        descriptionEn: 'Post age and BPL verification, monthly pension credits via DBT.',
        descriptionHi: 'सत्यापन के बाद पेंशन सीधे बैंक खाते में आने लगेगी।'
      }
    ]
  },

  {
    id: 'ignwps_widow',
    slug: 'indira-gandhi-widow-pension',
    type: 'GOVT_SCHEME',
    level: 'CENTRAL',
    titleEn: 'Indira Gandhi National Widow Pension',
    titleHi: 'इंदिरा गांधी राष्ट्रीय विधवा पेंशन योजना',
    providerEn: 'Ministry of Rural Development (NSAP)',
    providerHi: 'ग्रामीण विकास मंत्रालय (NSAP)',
    stateCodes: ['ALL'],
    sectorTag: 'Women',
    summaryEn:
      'Monthly financial assistance for widows from BPL / low-income households aged 40–79 years (plus state top-ups).',
    summaryHi: '40–79 वर्ष की बीपीएल / कम आय परिवारों की विधवा महिलाओं के लिए मासिक पेंशन सहायता।',
    benefitsEn:
      'Central pension ₹300/month + state top-up (typically ₹500–₹1,500/month total directly in bank account).',
    benefitsHi: 'केंद्र व राज्य सहायता मिलाकर लगभग ₹500–₹1,500 प्रति माह सीधे खाते में।',
    benefitAmountTextEn: '₹500–₹1,500 / month',
    benefitAmountTextHi: '₹500–₹1,500 / माह',
    benefitAmountNumeric: 12_000,
    officialUrl: 'https://nsap.nic.in',
    sourceUrl: 'https://nsap.nic.in',
    applyMode: 'BOTH',
    offlineOfficeInfoEn: 'Apply at Block Social Welfare Office / Gram Panchayat / State e-District.',
    offlineOfficeInfoHi: 'ब्लॉक समाज कल्याण कार्यालय / ग्राम पंचायत / ई-डिस्ट्रिक्ट केंद्र पर आवेदन करें।',
    ongoing: true,
    lastVerifiedDate: '2026-11-15',
    needsVerification: true,
    popularityScore: 88,
    rules: all(
      cond('gender', 'equals', vText('Female')),
      cond('single_woman_or_widow', 'equals', vBool(true)),
      cond('age', 'between', vRange(40, 79)),
      anyOf(cond('bpl_card', 'equals', vBool(true)), cond('annual_income', 'max', vNum(150_000)))
    ),
    requiredDocuments: [
      SeedCommonDocs.identityProof,
      SeedCommonDocs.rationCard,
      SeedCommonDocs.ageProof,
      SeedCommonDocs.bankPassbook
    ],
    applicationSteps: [
      {
        stepNumber: 1,
        titleEn: "Gather Husband's Death Certificate",
        titleHi: 'मृत्यु प्रमाण पत्र संलग्न करें',
        descriptionEn: 'Keep death certificate, BPL card, and bank passbook ready.',
        descriptionHi: 'पति का मृत्यु प्रमाण पत्र, बीपीएल कार्ड और पासबुक तैयार रखें।'
      },
      {
        stepNumber: 2,
        titleEn: 'Submit Application',
        titleHi: 'आवेदन जमा करें',
        descriptionEn: 'Submit through State Social Security Pension portal or Block office.',
        descriptionHi: 'राज्य सामाजिक सुरक्षा पेंशन पोर्टल या ब्लॉक कार्यालय में जमा करें।',
        link: 'https://nsap.nic.in'
      }
    ]
  },

  {
    id: 'pmkvy_4',
    slug: 'pm-kaushal-vikas-yojana-4',
    type: 'GOVT_SCHEME',
    level: 'CENTRAL',
    titleEn: 'PM Kaushal Vikas Yojana (PMKVY 4.0)',
    titleHi: 'प्रधानमंत्री कौशल विकास योजना (PMKVY 4.0)',
    providerEn: 'Ministry of Skill Development & Entrepreneurship',
    providerHi: 'कौशल विकास एवं उद्यमिता मंत्रालय',
    stateCodes: ['ALL'],
    sectorTag: 'Employment',
    summaryEn:
      'Free industry-aligned short-term skill training, NSQF certification, and placement support via Skill India Digital Hub for youth aged 15–45.',
    summaryHi:
      '15–45 वर्ष के युवाओं के लिए स्किल इंडिया डिजिटल हब के माध्यम से निःशुल्क कौशल प्रशिक्षण, प्रमाण पत्र और प्लेसमेंट सहायता।',
    benefitsEn:
      '100% free certified courses in IT, AI, Solar, Healthcare, Electronics, Manufacturing + placement assistance.',
    benefitsHi: 'आईटी, सोलर, हेल्थकेयर, इलेक्ट्रॉनिक्स आदि में निःशुल्क प्रमाणित प्रशिक्षण और रोज़गार सहायता।',
    benefitAmountTextEn: 'Free Training + Cert',
    benefitAmountTextHi: 'निःशुल्क प्रशिक्षण + प्रमाण',
    benefitAmountNumeric: 15_000,
    officialUrl: 'https://www.skillindiadigital.gov.in',
    sourceUrl: 'https://www.skillindiadigital.gov.in',
    applyMode: 'ONLINE',
    ongoing: true,
    lastVerifiedDate: '2026-11-15',
    needsVerification: true,
    popularityScore: 89,
    rules: all(
      cond('age', 'between', vRange(15, 45)),
      cond('occupation', 'in', vList('Student', 'Unemployed', 'Daily Wage', 'Self-Employed', 'Artisan'))
    ),
    requiredDocuments: [SeedCommonDocs.identityProof, SeedCommonDocs.marksheet],
    applicationSteps: [
      {
        stepNumber: 1,
        titleEn: 'Register on Skill India Digital',
        titleHi: 'स्किल इंडिया डिजिटल पर पंजीकरण',
        descriptionEn: 'Sign up on skillindiadigital.gov.in and explore nearby training centers.',
        descriptionHi: 'skillindiadigital.gov.in पर पंजीकरण कर नज़दीकी प्रशिक्षण केंद्र चुनें।',
        link: 'https://www.skillindiadigital.gov.in'
      },
      {
        stepNumber: 2,
        titleEn: 'Complete Course & Assessment',
        titleHi: 'प्रशिक्षण और मूल्यांकन',
        descriptionEn: 'Finish training hours and pass assessment for DigiLocker NSQF certificate.',
        descriptionHi: 'प्रशिक्षण पूरा कर डिजिलॉकर प्रमाण पत्र प्राप्त करें।'
      }
    ]
  },

  {
    id: 'startup_seed_fund',
    slug: 'startup-india-seed-fund',
    type: 'GOVT_SCHEME',
    level: 'CENTRAL',
    titleEn: 'Startup India Seed Fund Scheme',
    titleHi: 'स्टार्टअप इंडिया सीड फंड योजना',
    providerEn: 'DPIIT, Ministry of Commerce & Industry',
    providerHi: 'डीपीआईआईटी, वाणिज्य एवं उद्योग मंत्रालय',
    stateCodes: ['ALL'],
    sectorTag: 'Business',
    summaryEn:
      'Early-stage grants up to ₹20 lakh for proof-of-concept/prototyping and up to ₹50 lakh investment via approved incubators for DPIIT-recognized startups.',
    summaryHi:
      'डीपीआईआईटी मान्यता प्राप्त स्टार्टअप्स को प्रोटोटाइप हेतु ₹20 लाख तक अनुदान और बाज़ार विस्तार हेतु ₹50 लाख तक निवेश।',
    benefitsEn:
      'Up to ₹20 lakh grant for prototype validation + up to ₹50 lakh convertible debentures/debt via incubators.',
    benefitsHi: 'प्रोटोटाइप हेतु ₹20 लाख अनुदान + ₹50 लाख तक सीड निवेश।',
    benefitAmountTextEn: 'Up to ₹50 Lakh Seed',
    benefitAmountTextHi: '₹50 लाख तक सीड फंड',
    benefitAmountNumeric: 2_000_000,
    officialUrl: 'https://seedfund.startupindia.gov.in',
    sourceUrl: 'https://seedfund.startupindia.gov.in',
    applyMode: 'ONLINE',
    ongoing: true,
    lastVerifiedDate: '2026-11-15',
    needsVerification: true,
    popularityScore: 79,
    rules: all(
      cond('age', 'min', vNum(18)),
      cond('occupation', 'in', vList('Business Owner', 'Self-Employed', 'Student', 'Unemployed')),
      cond('highest_qualification', 'in', vList('Diploma', 'UG', 'PG', 'PhD'))
    ),
    requiredDocuments: [SeedCommonDocs.identityProof],
    applicationSteps: [
      {
        stepNumber: 1,
        titleEn: 'Obtain DPIIT Recognition',
        titleHi: 'DPIIT मान्यता प्राप्त करें',
        descriptionEn: 'Register entity on startupindia.gov.in for DPIIT startup certificate.',
        descriptionHi: 'startupindia.gov.in पर स्टार्टअप पंजीकरण पूरा करें।',
        link: 'https://seedfund.startupindia.gov.in'
      },
      {
        stepNumber: 2,
        titleEn: 'Apply to 3 Incubators',
        titleHi: 'इनक्यूबेटर चुनें',
        descriptionEn: 'Submit pitch deck and select up to 3 eligible incubators on the Seed Fund portal.',
        descriptionHi: 'सीड फंड पोर्टल पर पिच डेक के साथ 3 इनक्यूबेटर चुनें।'
      }
    ]
  },

  {
    id: 'mh_ladki_bahin',
    slug: 'maharashtra-majhi-ladki-bahin',
    type: 'GOVT_SCHEME',
    level: 'STATE',
    titleEn: 'Mukhyamantri Majhi Ladki Bahin (Maharashtra)',
    titleHi: 'मुख्यमंत्री माझी लाडकी बहीण योजना (महाराष्ट्र)',
    providerEn: 'Government of Maharashtra (WCD Dept)',
    providerHi: 'महाराष्ट्र शासन (महिला व बाल विकास विभाग)',
    stateCodes: ['Maharashtra'],
    sectorTag: 'Women',
    summaryEn:
      'Monthly direct financial assistance of ₹1,500 to eligible women residents of Maharashtra aged 21–65 from families with annual income up to ₹2.5 lakh.',
    summaryHi:
      'महाराष्ट्र की 21–65 वर्ष की पात्र महिलाओं (पारिवारिक आय ₹2.5 लाख तक) को ₹1,500 प्रति माह सीधी आर्थिक सहायता।',
    benefitsEn:
      "₹1,500 per month (₹18,000/year) transferred directly into beneficiary's Aadhaar-linked bank account.",
    benefitsHi: '₹1,500 प्रति माह (₹18,000 प्रति वर्ष) सीधे बैंक खाते में।',
    benefitAmountTextEn: '₹1,500 / month',
    benefitAmountTextHi: '₹1,500 / माह',
    benefitAmountNumeric: 18_000,
    officialUrl: 'https://ladakibahin.maharashtra.gov.in',
    sourceUrl: 'https://ladakibahin.maharashtra.gov.in',
    applyMode: 'BOTH',
    offlineOfficeInfoEn: 'Apply via Anganwadi Sevika, Setu Kendra, or Gram Sevak in Maharashtra.',
    offlineOfficeInfoHi: 'महाराष्ट्र में आंगनवाड़ी सेविका, सेतु केंद्र या ग्राम सेवक के माध्यम से आवेदन करें।',
    ongoing: true,
    lastVerifiedDate: '2026-11-15',
    needsVerification: true,
    popularityScore: 92,
    rules: all(
      cond('state', 'in', vList('Maharashtra')),
      cond('gender', 'equals', vText('Female')),
      cond('age', 'between', vRange(21, 65)),
      cond('annual_income', 'max', vNum(250_000))
    ),
    requiredDocuments: [
      SeedCommonDocs.identityProof,
      SeedCommonDocs.domicileCert,
      SeedCommonDocs.incomeCert,
      SeedCommonDocs.bankPassbook
    ],
    applicationSteps: [
      {
        stepNumber: 1,
        titleEn: 'Open Official Maharashtra Portal',
        titleHi: 'आधिकारिक पोर्टल खोलें',
        descriptionEn: 'Visit ladakibahin.maharashtra.gov.in and create an applicant login.',
        descriptionHi: 'ladakibahin.maharashtra.gov.in पर लॉगिन बनाएँ।',
        link: 'https://ladakibahin.maharashtra.gov.in'
      },
      {
        stepNumber: 2,
        titleEn: 'Upload Domicile & Income Proof',
        titleHi: 'प्रमाण पत्र अपलोड करें',
        descriptionEn: 'Upload Maharashtra domicile (or 15-year proof), income/ration card, and submit.',
        descriptionHi: 'निवास व आय प्रमाण पत्र अपलोड कर आवेदन सबमिट करें।'
      }
    ]
  },

  {
    id: 'up_kanya_sumangala',
    slug: 'up-kanya-sumangala-yojana',
    type: 'GOVT_SCHEME',
    level: 'STATE',
    titleEn: 'UP Kanya Sumangala Yojana',
    titleHi: 'उत्तर प्रदेश कन्या सुमंगला योजना',
    providerEn: 'Government of Uttar Pradesh (WCD Dept)',
    providerHi: 'उत्तर प्रदेश सरकार (महिला कल्याण विभाग)',
    stateCodes: ['Uttar Pradesh'],
    sectorTag: 'Women',
    summaryEn:
      'Conditional cash transfer of ₹25,000 across 6 milestone stages from birth to degree/diploma admission for girls in Uttar Pradesh.',
    summaryHi:
      'उत्तर प्रदेश की बालिकाओं को जन्म से स्नातक/डिप्लोमा प्रवेश तक 6 चरणों में कुल ₹25,000 की आर्थिक सहायता।',
    benefitsEn:
      'Total ₹25,000 across birth, vaccination, Class 1, Class 6, Class 9, and UG/Diploma admission.',
    benefitsHi: 'जन्म, टीकाकरण, कक्षा 1, 6, 9 और स्नातक/डिप्लोमा प्रवेश पर कुल ₹25,000 सहायता।',
    benefitAmountTextEn: '₹25,000 (6 stages)',
    benefitAmountTextHi: '₹25,000 (6 चरण)',
    benefitAmountNumeric: 25_000,
    officialUrl: 'https://mksy.up.gov.in',
    sourceUrl: 'https://mksy.up.gov.in',
    applyMode: 'ONLINE',
    ongoing: true,
    lastVerifiedDate: '2026-11-15',
    needsVerification: true,
    popularityScore: 90,
    rules: all(
      cond('state', 'in', vList('Uttar Pradesh')),
      cond('annual_income', 'max', vNum(300_000)),
      anyOf(
        cond('girl_child_in_family', 'equals', vBool(true)),
        all(cond('gender', 'equals', vText('Female')), cond('currently_studying', 'equals', vBool(true)))
      )
    ),
    requiredDocuments: [
      SeedCommonDocs.identityProof,
      SeedCommonDocs.domicileCert,
      SeedCommonDocs.incomeCert,
      SeedCommonDocs.bankPassbook
    ],
    applicationSteps: [
      {
        stepNumber: 1,
        titleEn: 'Register on MKSY Portal',
        titleHi: 'MKSY पोर्टल पर पंजीकरण',
        descriptionEn: 'Visit mksy.up.gov.in and register as Citizen Service Portal user.',
        descriptionHi: 'mksy.up.gov.in पर नागरिक पंजीकरण करें।',
        link: 'https://mksy.up.gov.in'
      },
      {
        stepNumber: 2,
        titleEn: 'Select Milestone Stage',
        titleHi: 'चरण चुनें',
        descriptionEn: 'Choose the applicable stage (birth to degree admission) and upload proof.',
        descriptionHi: 'लागू चरण चुनें और आवश्यक दस्तावेज अपलोड करें।'
      }
    ]
  }
];
