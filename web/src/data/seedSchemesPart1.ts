import { all, anyOf, cond, vBool, vList, vNum, vRange, vText } from '../domain/eligibilityEngine';
import type { Opportunity } from '../domain/types';
import { SeedCommonDocs } from './seedCommonDocs';

export const seedSchemesPart1: Opportunity[] = [
  {
    id: 'pm_kisan',
    slug: 'pm-kisan-samman-nidhi',
    type: 'GOVT_SCHEME',
    level: 'CENTRAL',
    titleEn: 'PM-KISAN Samman Nidhi',
    titleHi: 'प्रधानमंत्री किसान सम्मान निधि (PM-KISAN)',
    providerEn: 'Ministry of Agriculture & Farmers Welfare',
    providerHi: 'कृषि एवं किसान कल्याण मंत्रालय',
    stateCodes: ['ALL'],
    sectorTag: 'Agriculture',
    summaryEn:
      'Direct income support of ₹6,000 per year in three equal installments of ₹2,000 directly to landholding farmer families.',
    summaryHi:
      'भूमिधारक किसान परिवारों को प्रति वर्ष ₹6,000 की सीधी आय सहायता (₹2,000 की तीन किस्तों में सीधे बैंक खाते में)।',
    benefitsEn:
      '₹6,000/year Direct Benefit Transfer (₹2,000 every 4 months) for seeds, fertilizers, and farm needs.',
    benefitsHi:
      'बीज, खाद और कृषि आवश्यकताओं के लिए प्रति वर्ष ₹6,000 डीबीटी (हर 4 महीने में ₹2,000)।',
    benefitAmountTextEn: '₹6,000 / year',
    benefitAmountTextHi: '₹6,000 / वर्ष',
    benefitAmountNumeric: 6_000,
    officialUrl: 'https://pmkisan.gov.in',
    sourceUrl: 'https://pmkisan.gov.in',
    applyMode: 'BOTH',
    offlineOfficeInfoEn:
      'Visit your nearest Common Service Centre (CSC) or Village Patwari / Revenue Officer.',
    offlineOfficeInfoHi:
      'नज़दीकी जन सेवा केंद्र (CSC) या ग्राम पटवारी / राजस्व अधिकारी से संपर्क करें।',
    ongoing: true,
    lastVerifiedDate: '2026-11-15',
    needsVerification: true,
    popularityScore: 99,
    rules: all(
      cond('occupation', 'in', vList('Farmer')),
      cond(
        'land_holding_acres',
        'min',
        vNum(0.1),
        'Cultivable agricultural land holding registered',
        'कृषि योग्य भूमि स्वामित्व दर्ज है'
      ),
      cond('annual_income', 'max', vNum(800_000))
    ),
    requiredDocuments: [
      SeedCommonDocs.identityProof,
      SeedCommonDocs.landRecord,
      SeedCommonDocs.bankPassbook
    ],
    applicationSteps: [
      {
        stepNumber: 1,
        titleEn: 'Open PM-KISAN Portal',
        titleHi: 'PM-KISAN पोर्टल खोलें',
        descriptionEn: "Go to pmkisan.gov.in and select 'New Farmer Registration'.",
        descriptionHi: "pmkisan.gov.in पर जाएं और 'New Farmer Registration' चुनें।",
        link: 'https://pmkisan.gov.in'
      },
      {
        stepNumber: 2,
        titleEn: 'Verify Land & e-KYC',
        titleHi: 'भूमि और ई-केवाईसी सत्यापित करें',
        descriptionEn: 'Submit land Khatauni details and complete OTP/biometric e-KYC.',
        descriptionHi: 'खतौनी विवरण दर्ज करें और ओटीपी/बायोमेट्रिक ई-केवाईसी पूरा करें।'
      },
      {
        stepNumber: 3,
        titleEn: 'State Approval & DBT',
        titleHi: 'राज्य सत्यापन और भुगतान',
        descriptionEn: 'After state nodal officer verification, installments arrive via DBT.',
        descriptionHi: 'राज्य नोडल अधिकारी के सत्यापन के बाद किस्त सीधे बैंक खाते में आएगी।'
      }
    ]
  },

  {
    id: 'pmay_gramin',
    slug: 'pm-awas-yojana-gramin',
    type: 'GOVT_SCHEME',
    level: 'CENTRAL',
    titleEn: 'PM Awas Yojana – Gramin (PMAY-G)',
    titleHi: 'प्रधानमंत्री आवास योजना – ग्रामीण (PMAY-G)',
    providerEn: 'Ministry of Rural Development',
    providerHi: 'ग्रामीण विकास मंत्रालय',
    stateCodes: ['ALL'],
    sectorTag: 'Housing',
    summaryEn:
      'Financial assistance to rural homeless families and those living in kutcha/dilapidated houses to build a pucca house with basic amenities.',
    summaryHi:
      'ग्रामीण बेघर और कच्चे मकान में रहने वाले परिवारों को पक्का मकान बनाने हेतु वित्तीय सहायता।',
    benefitsEn:
      '₹1.20 lakh in plains (₹1.30 lakh in hilly/NE states) + 90–95 days MGNREGA wages + ₹12,000 toilet assistance.',
    benefitsHi:
      'मैदानी क्षेत्रों में ₹1.20 लाख (पहाड़ी क्षेत्रों में ₹1.30 लाख) + मनरेगा मजदूरी + ₹12,000 शौचालय सहायता।',
    benefitAmountTextEn: 'Up to ₹1.30 Lakh',
    benefitAmountTextHi: '₹1.30 लाख तक',
    benefitAmountNumeric: 130_000,
    officialUrl: 'https://pmayg.nic.in',
    sourceUrl: 'https://pmayg.nic.in',
    applyMode: 'OFFLINE',
    offlineOfficeInfoEn:
      'Apply via your Gram Panchayat Secretary / Block Development Office (BDO) for Awaas+ survey verification.',
    offlineOfficeInfoHi:
      'आवास+ सर्वेक्षण हेतु अपने ग्राम पंचायत सचिव या ब्लॉक विकास कार्यालय (BDO) से संपर्क करें।',
    ongoing: true,
    lastVerifiedDate: '2026-11-15',
    needsVerification: true,
    popularityScore: 96,
    rules: all(
      cond('area_type', 'equals', vText('Rural')),
      cond('house_ownership', 'in', vList('Kutcha', 'None')),
      cond('annual_income', 'max', vNum(300_000))
    ),
    requiredDocuments: [
      SeedCommonDocs.identityProof,
      SeedCommonDocs.rationCard,
      SeedCommonDocs.bankPassbook,
      SeedCommonDocs.incomeCert
    ],
    applicationSteps: [
      {
        stepNumber: 1,
        titleEn: 'Check Awaas+ / SECC List',
        titleHi: 'आवास+ / SECC सूची जांचें',
        descriptionEn: 'Check beneficiary eligibility at Gram Panchayat or pmayg.nic.in.',
        descriptionHi: 'ग्राम पंचायत या pmayg.nic.in पर पात्रता सूची में नाम जांचें।',
        link: 'https://pmayg.nic.in'
      },
      {
        stepNumber: 2,
        titleEn: 'Gram Sabha Verification',
        titleHi: 'ग्राम सभा सत्यापन',
        descriptionEn: 'Submit kutcha house proof to Gram Panchayat for Gram Sabha approval.',
        descriptionHi: 'कच्चे मकान का विवरण ग्राम पंचायत में जमा करें।'
      },
      {
        stepNumber: 3,
        titleEn: 'Geo-tagged Installments',
        titleHi: 'किस्तों में सहायता',
        descriptionEn: 'Receive construction funds in 3 tranches linked to geo-tagged progress.',
        descriptionHi: 'निर्माण की प्रगति के आधार पर 3 किस्तों में राशि प्राप्त करें।'
      }
    ]
  },

  {
    id: 'pmay_urban',
    slug: 'pm-awas-yojana-urban',
    type: 'GOVT_SCHEME',
    level: 'CENTRAL',
    titleEn: 'PM Awas Yojana – Urban 2.0 (PMAY-U)',
    titleHi: 'प्रधानमंत्री आवास योजना – शहरी 2.0 (PMAY-U)',
    providerEn: 'Ministry of Housing and Urban Affairs',
    providerHi: 'आवासन और शहरी कार्य मंत्रालय',
    stateCodes: ['ALL'],
    sectorTag: 'Housing',
    summaryEn:
      'Affordable housing assistance and interest subsidy for urban EWS, LIG, and MIG families who do not own a pucca house.',
    summaryHi:
      'शहरी ईडब्ल्यूएस, एलआईजी और एमआईजी परिवारों के लिए किफायती पक्का आवास और ब्याज सब्सिडी।',
    benefitsEn:
      'Interest subsidy up to ₹1.80 lakh or Beneficiary-Led Construction assistance up to ₹2.50 lakh.',
    benefitsHi:
      '₹1.80 लाख तक ब्याज सब्सिडी या स्व-निर्माण (BLC) हेतु ₹2.50 लाख तक की सहायता।',
    benefitAmountTextEn: 'Up to ₹2.50 Lakh',
    benefitAmountTextHi: '₹2.50 लाख तक',
    benefitAmountNumeric: 250_000,
    officialUrl: 'https://pmaymis.gov.in',
    sourceUrl: 'https://pmaymis.gov.in',
    applyMode: 'BOTH',
    offlineOfficeInfoEn: 'Visit your Urban Local Body (ULB) / Municipal Office or nearest CSC.',
    offlineOfficeInfoHi: 'नगर निगम / नगर पालिका कार्यालय या नज़दीकी सीएससी पर आवेदन करें।',
    ongoing: true,
    lastVerifiedDate: '2026-11-15',
    needsVerification: true,
    popularityScore: 92,
    rules: all(
      cond('area_type', 'equals', vText('Urban')),
      cond('house_ownership', 'in', vList('Kutcha', 'None')),
      cond('annual_income', 'max', vNum(900_000))
    ),
    requiredDocuments: [
      SeedCommonDocs.identityProof,
      SeedCommonDocs.incomeCert,
      SeedCommonDocs.bankPassbook
    ],
    applicationSteps: [
      {
        stepNumber: 1,
        titleEn: 'Apply on PMAY-U 2.0 Portal',
        titleHi: 'PMAY-U 2.0 पोर्टल पर आवेदन',
        descriptionEn: "Visit pmaymis.gov.in and select 'Apply for PMAY-U 2.0'.",
        descriptionHi: "pmaymis.gov.in पर जाकर 'Apply for PMAY-U 2.0' चुनें।",
        link: 'https://pmaymis.gov.in'
      },
      {
        stepNumber: 2,
        titleEn: 'Select Vertical (BLC / ISS)',
        titleHi: 'श्रेणी चुनें',
        descriptionEn: 'Choose Beneficiary-Led Construction or Interest Subsidy Scheme.',
        descriptionHi: 'अपनी आवश्यकता अनुसार BLC या ब्याज सब्सिडी चुनें।'
      },
      {
        stepNumber: 3,
        titleEn: 'ULB / Bank Verification',
        titleHi: 'सत्यापन',
        descriptionEn: 'Complete verification through municipality or lending bank.',
        descriptionHi: 'नगर पालिका या बैंक द्वारा सत्यापन पूरा कराएँ।'
      }
    ]
  },

  {
    id: 'ayushman_pmjay',
    slug: 'ayushman-bharat-pm-jay',
    type: 'GOVT_SCHEME',
    level: 'CENTRAL',
    titleEn: 'Ayushman Bharat (PM-JAY)',
    titleHi: 'आयुष्मान भारत प्रधानमंत्री जन आरोग्य योजना',
    providerEn: 'National Health Authority (MoHFW)',
    providerHi: 'राष्ट्रीय स्वास्थ्य प्राधिकरण',
    stateCodes: ['ALL'],
    sectorTag: 'Health',
    summaryEn:
      'Cashless health cover of ₹5 lakh per family per year for secondary and tertiary hospitalization across empanelled hospitals. Also covers all senior citizens aged 70+.',
    summaryHi:
      'पंजीकृत अस्पतालों में प्रति परिवार प्रति वर्ष ₹5 लाख तक का निःशुल्क कैशलेस इलाज। 70+ वर्ष के सभी वरिष्ठ नागरिकों के लिए भी उपलब्ध।',
    benefitsEn:
      '₹5,00,000/year cashless hospitalization cover including pre-existing diseases, surgeries, and diagnostics.',
    benefitsHi: '₹5,00,000 प्रति वर्ष कैशलेस अस्पताल भर्ती, ऑपरेशन और जांच सुविधा।',
    benefitAmountTextEn: '₹5 Lakh / year cover',
    benefitAmountTextHi: '₹5 लाख / वर्ष बीमा',
    benefitAmountNumeric: 500_000,
    officialUrl: 'https://beneficiary.nha.gov.in',
    sourceUrl: 'https://pmjay.gov.in',
    applyMode: 'BOTH',
    offlineOfficeInfoEn: 'Visit any empanelled hospital Ayushman Mitra desk or CSC center.',
    offlineOfficeInfoHi: 'पंजीकृत अस्पताल के आयुष्मान मित्र डेस्क या सीएससी केंद्र पर जाएं।',
    ongoing: true,
    lastVerifiedDate: '2026-11-15',
    needsVerification: true,
    popularityScore: 98,
    rules: anyOf(
      cond(
        'bpl_card',
        'equals',
        vBool(true),
        'BPL / SECC priority household qualifies',
        'बीपीएल / प्राथमिकता परिवार पात्र हैं'
      ),
      cond('annual_income', 'max', vNum(250_000)),
      cond(
        'age',
        'min',
        vNum(70),
        'All citizens aged 70+ qualify under Vaya Vandana',
        '70+ वर्ष के सभी वरिष्ठ नागरिक वय वंदना के अंतर्गत पात्र'
      )
    ),
    requiredDocuments: [SeedCommonDocs.identityProof, SeedCommonDocs.rationCard],
    applicationSteps: [
      {
        stepNumber: 1,
        titleEn: 'Check Eligibility Online',
        titleHi: 'ऑनलाइन पात्रता जांचें',
        descriptionEn: 'Visit beneficiary.nha.gov.in and verify mobile OTP.',
        descriptionHi: 'beneficiary.nha.gov.in पर मोबाइल ओटीपी से पात्रता जांचें।',
        link: 'https://beneficiary.nha.gov.in'
      },
      {
        stepNumber: 2,
        titleEn: 'Complete e-KYC',
        titleHi: 'ई-केवाईसी पूरा करें',
        descriptionEn: 'Complete e-KYC to generate your Ayushman Card.',
        descriptionHi: 'आयुष्मान कार्ड बनाने हेतु ई-केवाईसी पूरा करें।'
      },
      {
        stepNumber: 3,
        titleEn: 'Download Ayushman Card',
        titleHi: 'आयुष्मान कार्ड डाउनलोड करें',
        descriptionEn: 'Show the card at any empanelled hospital for cashless care.',
        descriptionHi: 'कैशलेस इलाज हेतु किसी भी सूचीबद्ध अस्पताल में कार्ड दिखाएँ।'
      }
    ]
  },

  {
    id: 'pm_ujjwala',
    slug: 'pm-ujjwala-yojana-2',
    type: 'GOVT_SCHEME',
    level: 'CENTRAL',
    titleEn: 'PM Ujjwala Yojana 2.0 (Free LPG)',
    titleHi: 'प्रधानमंत्री उज्ज्वला योजना 2.0 (निःशुल्क LPG)',
    providerEn: 'Ministry of Petroleum & Natural Gas',
    providerHi: 'पेट्रोलियम एवं प्राकृतिक गैस मंत्रालय',
    stateCodes: ['ALL'],
    sectorTag: 'Women',
    summaryEn:
      'Deposit-free LPG gas connection with first refill and hotplate stove for adult women from low-income / BPL households.',
    summaryHi:
      'कम आय / बीपीएल परिवारों की वयस्क महिलाओं को बिना सिक्योरिटी डिपॉजिट के एलपीजी गैस कनेक्शन, पहला रिफिल और चूल्हा।',
    benefitsEn:
      'Free LPG connection deposit waiver + free first refill + stove + targeted cylinder refill subsidy.',
    benefitsHi: 'निःशुल्क गैस कनेक्शन + पहला रिफिल + गैस चूल्हा + रिफिल सब्सिडी।',
    benefitAmountTextEn: 'Free LPG + Subsidy',
    benefitAmountTextHi: 'निःशुल्क LPG + सब्सिडी',
    benefitAmountNumeric: 5_500,
    officialUrl: 'https://www.pmuy.gov.in',
    sourceUrl: 'https://www.pmuy.gov.in',
    applyMode: 'BOTH',
    offlineOfficeInfoEn: 'Visit your nearest Indane, Bharatgas, or HP Gas distributor.',
    offlineOfficeInfoHi: 'नज़दीकी इंडेन, भारतगैस या एचपी गैस एजेंसी पर आवेदन करें।',
    ongoing: true,
    lastVerifiedDate: '2026-11-15',
    needsVerification: true,
    popularityScore: 91,
    rules: all(
      cond('gender', 'equals', vText('Female')),
      cond('age', 'min', vNum(18)),
      anyOf(
        cond('bpl_card', 'equals', vBool(true)),
        cond('category', 'in', vList('SC', 'ST')),
        cond('annual_income', 'max', vNum(200_000))
      )
    ),
    requiredDocuments: [
      SeedCommonDocs.identityProof,
      SeedCommonDocs.rationCard,
      SeedCommonDocs.bankPassbook
    ],
    applicationSteps: [
      {
        stepNumber: 1,
        titleEn: 'Select Oil Marketing Company',
        titleHi: 'गैस कंपनी चुनें',
        descriptionEn: 'Open pmuy.gov.in and choose Indane, Bharatgas, or HP Gas.',
        descriptionHi: 'pmuy.gov.in पर इंडेन, भारतगैस या एचपी गैस चुनें।',
        link: 'https://www.pmuy.gov.in'
      },
      {
        stepNumber: 2,
        titleEn: 'Submit KYC Form',
        titleHi: 'केवाईसी फॉर्म जमा करें',
        descriptionEn: 'Submit KYC form along with family composition declaration.',
        descriptionHi: 'परिवार विवरण और केवाईसी फॉर्म जमा करें।'
      },
      {
        stepNumber: 3,
        titleEn: 'Connection Delivery',
        titleHi: 'कनेक्शन प्राप्त करें',
        descriptionEn: 'Distributor verifies no existing LPG connection and installs cylinder.',
        descriptionHi: 'एजेंसी सत्यापन के बाद गैस कनेक्शन प्रदान किया जाएगा।'
      }
    ]
  },

  {
    id: 'sukanya_samriddhi',
    slug: 'sukanya-samriddhi-yojana',
    type: 'GOVT_SCHEME',
    level: 'CENTRAL',
    titleEn: 'Sukanya Samriddhi Yojana (SSY)',
    titleHi: 'सुकन्या समृद्धि योजना (SSY)',
    providerEn: 'Ministry of Finance (India Post / Banks)',
    providerHi: 'वित्त मंत्रालय (भारतीय डाक / बैंक)',
    stateCodes: ['ALL'],
    sectorTag: 'Women',
    summaryEn:
      'Government-backed high-interest tax-free savings scheme for parents of a girl child to build a corpus for her higher education and marriage.',
    summaryHi: 'बालिका की उच्च शिक्षा और भविष्य के लिए उच्च ब्याज दर और कर-मुक्त सरकारी बचत योजना।',
    benefitsEn:
      'High sovereign-backed interest (~8.2% p.a., revised quarterly) with EEE tax exemption under Section 80C.',
    benefitsHi:
      'उच्च सरकारी ब्याज दर (~8.2% वार्षिक, तिमाही समीक्षा) और धारा 80C के अंतर्गत पूर्ण कर छूट।',
    benefitAmountTextEn: '~8.2% Tax-Free Yield',
    benefitAmountTextHi: '~8.2% कर-मुक्त ब्याज',
    benefitAmountNumeric: 25_000,
    officialUrl: 'https://www.indiapost.gov.in',
    sourceUrl: 'https://www.nsiindia.gov.in',
    applyMode: 'OFFLINE',
    offlineOfficeInfoEn: 'Open account at any Post Office or authorized public/private bank branch.',
    offlineOfficeInfoHi: 'किसी भी डाकघर या अधिकृत बैंक शाखा में खाता खुलवाएँ।',
    ongoing: true,
    lastVerifiedDate: '2026-11-15',
    needsVerification: true,
    popularityScore: 93,
    rules: anyOf(
      cond(
        'girl_child_in_family',
        'equals',
        vBool(true),
        'Family has a girl child eligible for SSY',
        'परिवार में बालिका होने के कारण पात्र'
      ),
      all(cond('gender', 'equals', vText('Female')), cond('age', 'max', vNum(10)))
    ),
    requiredDocuments: [SeedCommonDocs.ageProof, SeedCommonDocs.identityProof],
    applicationSteps: [
      {
        stepNumber: 1,
        titleEn: 'Visit Post Office / Bank',
        titleHi: 'डाकघर या बैंक जाएं',
        descriptionEn: 'Ask for the Sukanya Samriddhi Account opening form (Form-1).',
        descriptionHi: 'सुकन्या समृद्धि खाता खोलने का फॉर्म प्राप्त करें।'
      },
      {
        stepNumber: 2,
        titleEn: "Submit Girl's Birth Certificate",
        titleHi: 'जन्म प्रमाण पत्र दें',
        descriptionEn: "Attach the girl child's birth certificate (age under 10) and guardian ID.",
        descriptionHi:
          'बालिका (10 वर्ष से कम) का जन्म प्रमाण पत्र और अभिभावक का पहचान पत्र लगाएँ।'
      },
      {
        stepNumber: 3,
        titleEn: 'Initial Deposit',
        titleHi: 'प्रारंभिक जमा',
        descriptionEn: 'Start with as little as ₹250 per year (up to ₹1.5 lakh/year).',
        descriptionHi: 'न्यूनतम ₹250 प्रति वर्ष से खाता शुरू करें।'
      }
    ]
  },

  {
    id: 'atal_pension',
    slug: 'atal-pension-yojana',
    type: 'GOVT_SCHEME',
    level: 'CENTRAL',
    titleEn: 'Atal Pension Yojana (APY)',
    titleHi: 'अटल पेंशन योजना (APY)',
    providerEn: 'PFRDA / Ministry of Finance',
    providerHi: 'पीएफआरडीए / वित्त मंत्रालय',
    stateCodes: ['ALL'],
    sectorTag: 'Pension',
    summaryEn:
      'Guaranteed lifelong monthly pension of ₹1,000 to ₹5,000 after age 60 for unorganized sector workers and non-income-taxpayers aged 18–40.',
    summaryHi:
      '18–40 वर्ष के असंगठित क्षेत्र के कामगारों व गैर-आयकरदाताओं के लिए 60 वर्ष की आयु के बाद ₹1,000 से ₹5,000 मासिक गारंटीड पेंशन।',
    benefitsEn:
      'Guaranteed pension of ₹1,000–₹5,000/month after age 60, continued to spouse, with full corpus returned to nominee.',
    benefitsHi:
      '60 वर्ष बाद ₹1,000–₹5,000 मासिक गारंटीड पेंशन, जीवनसाथी को पेंशन व नॉमिनी को पूरी राशि वापसी।',
    benefitAmountTextEn: '₹1,000–₹5,000 / mo',
    benefitAmountTextHi: '₹1,000–₹5,000 / माह',
    benefitAmountNumeric: 60_000,
    officialUrl: 'https://www.npscra.nsdl.co.in/scheme-details.php',
    sourceUrl: 'https://www.pfrda.org.in',
    applyMode: 'BOTH',
    offlineOfficeInfoEn: 'Enroll through your savings bank branch or net-banking / mobile banking app.',
    offlineOfficeInfoHi: 'अपनी बैंक शाखा या मोबाइल बैंकिंग ऐप से पंजीकरण करें।',
    ongoing: true,
    lastVerifiedDate: '2026-11-15',
    needsVerification: true,
    popularityScore: 88,
    rules: all(cond('age', 'between', vRange(18, 40)), cond('annual_income', 'max', vNum(700_000))),
    requiredDocuments: [SeedCommonDocs.identityProof, SeedCommonDocs.bankPassbook],
    applicationSteps: [
      {
        stepNumber: 1,
        titleEn: 'Select Pension Slab',
        titleHi: 'पेंशन स्लैब चुनें',
        descriptionEn: 'Choose monthly pension goal (₹1k, ₹2k, ₹3k, ₹4k, or ₹5k).',
        descriptionHi: '₹1,000 से ₹5,000 तक अपना पेंशन लक्ष्य चुनें।'
      },
      {
        stepNumber: 2,
        titleEn: 'Activate Auto-Debit',
        titleHi: 'ऑटो-डेबिट सक्रिय करें',
        descriptionEn: 'Link savings account at your bank branch or banking app for auto-debit.',
        descriptionHi: 'बैंक शाखा या ऐप में बचत खाते से ऑटो-डेबिट लिंक करें।'
      }
    ]
  },

  {
    id: 'pm_mudra',
    slug: 'pm-mudra-yojana',
    type: 'GOVT_SCHEME',
    level: 'CENTRAL',
    titleEn: 'PM Mudra Yojana (Business Loan)',
    titleHi: 'प्रधानमंत्री मुद्रा योजना (व्यापार ऋण)',
    providerEn: 'Ministry of Finance (MUDRA)',
    providerHi: 'वित्त मंत्रालय (मुद्रा)',
    stateCodes: ['ALL'],
    sectorTag: 'Business',
    summaryEn:
      'Collateral-free micro and small business loans up to ₹20 lakh (Shishu, Kishore, Tarun, Tarun Plus) for non-farm small enterprises.',
    summaryHi:
      'छोटे व्यापारियों और स्व-रोज़गार के लिए बिना गारंटी ₹20 लाख तक का व्यापार ऋण (शिशु, किशोर, तरुण श्रेणियाँ)।',
    benefitsEn:
      'Collateral-free credit from ₹50,000 (Shishu) up to ₹10–20 lakh (Tarun/Tarun Plus) via JanSamarth portal.',
    benefitsHi: 'जनसमर्थ पोर्टल के माध्यम से ₹50,000 से ₹20 लाख तक बिना गारंटी व्यावसायिक ऋण।',
    benefitAmountTextEn: 'Loan up to ₹20 Lakh',
    benefitAmountTextHi: '₹20 लाख तक ऋण',
    benefitAmountNumeric: 500_000,
    officialUrl: 'https://www.jansamarth.in',
    sourceUrl: 'https://www.mudra.org.in',
    applyMode: 'BOTH',
    offlineOfficeInfoEn: 'Apply at any public/private bank, RRB, or MFI branch.',
    offlineOfficeInfoHi: 'किसी भी बैंक या क्षेत्रीय ग्रामीण बैंक शाखा में आवेदन करें।',
    ongoing: true,
    lastVerifiedDate: '2026-11-15',
    needsVerification: true,
    popularityScore: 90,
    rules: all(
      cond('age', 'between', vRange(18, 65)),
      cond(
        'occupation',
        'in',
        vList('Self-Employed', 'Business Owner', 'Artisan', 'Street Vendor', 'Unemployed')
      )
    ),
    requiredDocuments: [SeedCommonDocs.identityProof, SeedCommonDocs.bankPassbook],
    applicationSteps: [
      {
        stepNumber: 1,
        titleEn: 'Check Eligibility on JanSamarth',
        titleHi: 'जनसमर्थ पर जांचें',
        descriptionEn: 'Register on jansamarth.in and select Business Activity Loan -> PMMY.',
        descriptionHi: 'jansamarth.in पर पंजीकरण कर PMMY चुनें।',
        link: 'https://www.jansamarth.in'
      },
      {
        stepNumber: 2,
        titleEn: 'Submit Business Plan',
        titleHi: 'व्यापार योजना दें',
        descriptionEn: 'Upload quotation/project summary and pick your preferred bank branch.',
        descriptionHi: 'व्यापार विवरण अपलोड करें और अपनी बैंक शाखा चुनें।'
      }
    ]
  },

  {
    id: 'stand_up_india',
    slug: 'stand-up-india-scheme',
    type: 'GOVT_SCHEME',
    level: 'CENTRAL',
    titleEn: 'Stand-Up India Scheme',
    titleHi: 'स्टैंड-अप इंडिया योजना',
    providerEn: 'Department of Financial Services (SIDBI)',
    providerHi: 'वित्तीय सेवा विभाग (सिडबी)',
    stateCodes: ['ALL'],
    sectorTag: 'Business',
    summaryEn:
      'Bank loans between ₹10 lakh and ₹1 crore for SC/ST and women entrepreneurs setting up greenfield enterprises in manufacturing, services, or trading.',
    summaryHi:
      'एससी/एसटी और महिला उद्यमियों को नया व्यवसाय (ग्रीनफील्ड उद्यम) शुरू करने हेतु ₹10 लाख से ₹1 करोड़ तक का बैंक ऋण।',
    benefitsEn:
      'Composite loan (₹10L–₹1Cr) covering up to 85% of project cost with 7-year repayment and RuPay credit card.',
    benefitsHi:
      'परियोजना लागत का 85% तक ऋण (₹10 लाख–₹1 करोड़), 7 वर्ष पुनर्भुगतान अवधि और रूपे कार्ड।',
    benefitAmountTextEn: '₹10 Lakh – ₹1 Crore',
    benefitAmountTextHi: '₹10 लाख – ₹1 करोड़',
    benefitAmountNumeric: 1_000_000,
    officialUrl: 'https://www.standupmitra.in',
    sourceUrl: 'https://www.standupmitra.in',
    applyMode: 'BOTH',
    ongoing: true,
    lastVerifiedDate: '2026-11-15',
    needsVerification: true,
    popularityScore: 82,
    rules: all(
      cond('age', 'min', vNum(18)),
      anyOf(cond('gender', 'equals', vText('Female')), cond('category', 'in', vList('SC', 'ST')))
    ),
    requiredDocuments: [
      SeedCommonDocs.identityProof,
      SeedCommonDocs.casteCert,
      SeedCommonDocs.bankPassbook
    ],
    applicationSteps: [
      {
        stepNumber: 1,
        titleEn: 'Register on StandUpMitra',
        titleHi: 'स्टैंडअप मित्र पर पंजीकरण',
        descriptionEn: 'Create applicant profile on standupmitra.in or JanSamarth.',
        descriptionHi: 'standupmitra.in या जनसमर्थ पर प्रोफ़ाइल बनाएँ।',
        link: 'https://www.standupmitra.in'
      },
      {
        stepNumber: 2,
        titleEn: 'Select Bank Branch & Submit DPR',
        titleHi: 'डीपीआर जमा करें',
        descriptionEn: 'Attach Detailed Project Report for greenfield enterprise.',
        descriptionHi: 'नए व्यवसाय की विस्तृत परियोजना रिपोर्ट (DPR) जमा करें।'
      }
    ]
  },

  {
    id: 'pm_vishwakarma',
    slug: 'pm-vishwakarma-yojana',
    type: 'GOVT_SCHEME',
    level: 'CENTRAL',
    titleEn: 'PM Vishwakarma Yojana',
    titleHi: 'प्रधानमंत्री विश्वकर्मा योजना',
    providerEn: 'Ministry of MSME',
    providerHi: 'सूक्ष्म, लघु और मध्यम उद्यम मंत्रालय',
    stateCodes: ['ALL'],
    sectorTag: 'Business',
    summaryEn:
      'End-to-end support for traditional artisans and craftspeople (18 trades: carpenter, tailor, blacksmith, potter, barber, cobbler, mason, etc.).',
    summaryHi:
      '18 पारंपरिक कारीगरों और शिल्पकारों (बढ़ई, दर्जी, लोहार, कुम्हार, नाई, राजमिस्त्री आदि) के लिए प्रशिक्षण, टूलकिट और सस्ता ऋण।',
    benefitsEn:
      '₹15,000 free toolkit e-voucher + ₹500/day skill training stipend + ₹1–3 lakh loan at 5% concessional interest.',
    benefitsHi: '₹15,000 टूलकिट ई-वाउचर + ₹500/दिन प्रशिक्षण भत्ता + 5% ब्याज पर ₹1–3 लाख तक ऋण।',
    benefitAmountTextEn: '₹15k Toolkit + ₹3L Loan',
    benefitAmountTextHi: '₹15k टूलकिट + ₹3L ऋण',
    benefitAmountNumeric: 115_000,
    officialUrl: 'https://pmvishwakarma.gov.in',
    sourceUrl: 'https://pmvishwakarma.gov.in',
    applyMode: 'BOTH',
    offlineOfficeInfoEn:
      'Free registration via your nearest Common Service Centre (CSC) with biometric verification.',
    offlineOfficeInfoHi: 'नज़दीकी सीएससी (CSC) केंद्र पर निःशुल्क बायोमेट्रिक पंजीकरण कराएँ।',
    ongoing: true,
    lastVerifiedDate: '2026-11-15',
    needsVerification: true,
    popularityScore: 94,
    rules: all(
      cond('age', 'min', vNum(18)),
      cond('occupation', 'in', vList('Artisan', 'Self-Employed', 'Daily Wage'))
    ),
    requiredDocuments: [
      SeedCommonDocs.identityProof,
      SeedCommonDocs.rationCard,
      SeedCommonDocs.bankPassbook
    ],
    applicationSteps: [
      {
        stepNumber: 1,
        titleEn: 'Register at CSC / Portal',
        titleHi: 'सीएससी / पोर्टल पर पंजीकरण',
        descriptionEn: 'Visit CSC or pmvishwakarma.gov.in and choose your artisan trade.',
        descriptionHi: 'सीएससी या pmvishwakarma.gov.in पर अपना कारीगर व्यवसाय चुनें।',
        link: 'https://pmvishwakarma.gov.in'
      },
      {
        stepNumber: 2,
        titleEn: '3-Tier Verification',
        titleHi: 'सत्यापन',
        descriptionEn:
          'Approval by Gram Panchayat/ULB, District Committee, and Screening Committee.',
        descriptionHi: 'ग्राम पंचायत/नगर निकाय और ज़िला समिति द्वारा सत्यापन।'
      },
      {
        stepNumber: 3,
        titleEn: 'Certificate & Toolkit',
        titleHi: 'प्रमाण पत्र और टूलकिट',
        descriptionEn:
          'Complete 5-day training to receive Vishwakarma ID, ₹15k voucher, and loan eligibility.',
        descriptionHi:
          '5 दिन के प्रशिक्षण के बाद प्रमाण पत्र व ₹15,000 टूलकिट वाउचर प्राप्त करें।'
      }
    ]
  }
];
