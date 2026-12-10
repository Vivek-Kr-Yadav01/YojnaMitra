import { all, cond, vBool, vList, vNum, vRange, vText } from '../domain/eligibilityEngine';
import type { Opportunity } from '../domain/types';
import { SeedCommonDocs } from './seedCommonDocs';

export const seedScholarshipsAndJobs: Opportunity[] = [
  {
    id: 'pms_sc_scholarship',
    slug: 'post-matric-scholarship-sc',
    type: 'SCHOLARSHIP',
    level: 'CENTRAL',
    titleEn: 'Post-Matric Scholarship for SC Students',
    titleHi: 'अनुसूचित जाति (SC) पोस्ट-मैट्रिक छात्रवृत्ति',
    providerEn: 'Ministry of Social Justice & Empowerment',
    providerHi: 'सामाजिक न्याय एवं अधिकारिता मंत्रालय',
    stateCodes: ['ALL'],
    sectorTag: 'Education',
    summaryEn:
      'Tuition fee reimbursement and academic allowance for Scheduled Caste students studying post-Class 10 (11th, 12th, ITI, Diploma, UG, PG, PhD).',
    summaryHi:
      'कक्षा 10 के बाद (11वीं, 12वीं, आईटीआई, डिप्लोमा, स्नातक, स्नातकोत्तर) पढ़ने वाले अनुसूचित जाति के छात्रों को शुल्क प्रतिपूर्ति व भत्ता।',
    benefitsEn:
      'Full compulsory non-refundable tuition fees + academic allowance (₹2,500–₹13,500/year).',
    benefitsHi: 'अनिवार्य ट्यूशन शुल्क की पूर्ण प्रतिपूर्ति + ₹2,500 से ₹13,500 वार्षिक शैक्षणिक भत्ता।',
    benefitAmountTextEn: 'Full Fees + ₹13.5k/yr',
    benefitAmountTextHi: 'पूरी फीस + ₹13.5k/वर्ष',
    benefitAmountNumeric: 45_000,
    officialUrl: 'https://scholarships.gov.in',
    sourceUrl: 'https://socialjustice.gov.in',
    applyMode: 'ONLINE',
    deadlineIso: '2026-12-31',
    ongoing: false,
    lastVerifiedDate: '2026-11-15',
    needsVerification: true,
    popularityScore: 95,
    rules: all(
      cond('category', 'in', vList('SC')),
      cond('annual_income', 'max', vNum(250_000)),
      cond('highest_qualification', 'in', vList('10th', '12th', 'ITI', 'Diploma', 'UG', 'PG')),
      cond('currently_studying', 'equals', vBool(true))
    ),
    requiredDocuments: [
      SeedCommonDocs.casteCert,
      SeedCommonDocs.incomeCert,
      SeedCommonDocs.marksheet,
      SeedCommonDocs.bankPassbook
    ],
    applicationSteps: [
      {
        stepNumber: 1,
        titleEn: 'OTR on NSP / State Portal',
        titleHi: 'NSP / राज्य पोर्टल पर OTR',
        descriptionEn:
          'Complete One-Time Registration on scholarships.gov.in or your State Scholarship Portal.',
        descriptionHi: 'scholarships.gov.in या राज्य छात्रवृत्ति पोर्टल पर पंजीकरण करें।',
        link: 'https://scholarships.gov.in'
      },
      {
        stepNumber: 2,
        titleEn: 'Institute Verification',
        titleHi: 'संस्थान सत्यापन',
        descriptionEn: 'Submit fee receipt and bonafide for school/college nodal officer verification.',
        descriptionHi: 'फीस रसीद और बोनाफाइड जमा कर कॉलेज से सत्यापन कराएँ।'
      }
    ]
  },

  {
    id: 'pre_matric_minority',
    slug: 'pre-matric-scholarship-minorities',
    type: 'SCHOLARSHIP',
    level: 'CENTRAL',
    titleEn: 'Pre-Matric Scholarship for Minorities',
    titleHi: 'अल्पसंख्यक प्री-मैट्रिक छात्रवृत्ति',
    providerEn: 'Ministry of Minority Affairs (NSP)',
    providerHi: 'अल्पसंख्यक कार्य मंत्रालय (NSP)',
    stateCodes: ['ALL'],
    sectorTag: 'Education',
    summaryEn:
      'Scholarship for Class 9–10 students from notified minority communities with family income up to ₹1 lakh and at least 50% marks.',
    summaryHi:
      'अधिसूचित अल्पसंख्यक समुदायों के कक्षा 9–10 के छात्रों (आय ₹1 लाख तक, न्यूनतम 50% अंक) के लिए छात्रवृत्ति।',
    benefitsEn:
      'Admission fee + tuition fee + maintenance allowance (up to ₹6,000–₹10,000/year for hostellers).',
    benefitsHi: 'प्रवेश व ट्यूशन शुल्क + भरण-पोषण भत्ता (₹6,000 से ₹10,000 प्रति वर्ष तक)।',
    benefitAmountTextEn: 'Up to ₹10,000 / year',
    benefitAmountTextHi: '₹10,000 / वर्ष तक',
    benefitAmountNumeric: 10_000,
    officialUrl: 'https://scholarships.gov.in',
    sourceUrl: 'https://minorityaffairs.gov.in',
    applyMode: 'ONLINE',
    deadlineIso: '2026-12-20',
    ongoing: false,
    lastVerifiedDate: '2026-11-15',
    needsVerification: true,
    popularityScore: 84,
    rules: all(
      cond('minority_status', 'equals', vBool(true)),
      cond('annual_income', 'max', vNum(100_000)),
      cond('highest_qualification', 'in', vList('Below 10th', '10th')),
      cond('currently_studying', 'equals', vBool(true))
    ),
    requiredDocuments: [SeedCommonDocs.incomeCert, SeedCommonDocs.marksheet, SeedCommonDocs.bankPassbook],
    applicationSteps: [
      {
        stepNumber: 1,
        titleEn: 'Apply on National Scholarship Portal',
        titleHi: 'NSP पर आवेदन करें',
        descriptionEn: 'Log in to scholarships.gov.in and select Ministry of Minority Affairs.',
        descriptionHi: 'scholarships.gov.in पर लॉगिन कर अल्पसंख्यक कार्य मंत्रालय चुनें।',
        link: 'https://scholarships.gov.in'
      },
      {
        stepNumber: 2,
        titleEn: 'School Verification',
        titleHi: 'स्कूल सत्यापन',
        descriptionEn: 'Upload self-declared minority community form and marksheet for verification.',
        descriptionHi: 'अल्पसंख्यक स्व-घोषणा और अंकपत्र अपलोड करें।'
      }
    ]
  },

  {
    id: 'csss_college',
    slug: 'central-sector-scholarship-college',
    type: 'SCHOLARSHIP',
    level: 'CENTRAL',
    titleEn: 'Central Sector Scholarship (College & Univ.)',
    titleHi: 'केंद्रीय क्षेत्र कॉलेज एवं विश्वविद्यालय छात्रवृत्ति',
    providerEn: 'Dept. of Higher Education (MoE)',
    providerHi: 'उच्च शिक्षा विभाग (शिक्षा मंत्रालय)',
    stateCodes: ['ALL'],
    sectorTag: 'Education',
    summaryEn:
      'Merit-cum-means scholarship for meritorious Class 12 graduates (above 80th percentile) pursuing regular UG/PG courses with family income up to ₹4.5 lakh.',
    summaryHi:
      'कक्षा 12 में 80वें पर्सेंटाइल से अधिक अंक पाने वाले मेधावी स्नातक/स्नातकोत्तर छात्रों (आय ₹4.5 लाख तक) के लिए छात्रवृत्ति।',
    benefitsEn:
      '₹12,000/year for first 3 years of graduation and ₹20,000/year for 4th/5th year and PG courses.',
    benefitsHi: 'स्नातक के प्रथम 3 वर्ष ₹12,000/वर्ष और 4थे/5वें वर्ष व पीजी हेतु ₹20,000/वर्ष।',
    benefitAmountTextEn: '₹12,000–₹20,000 / yr',
    benefitAmountTextHi: '₹12,000–₹20,000 / वर्ष',
    benefitAmountNumeric: 20_000,
    officialUrl: 'https://scholarships.gov.in',
    sourceUrl: 'https://www.education.gov.in',
    applyMode: 'ONLINE',
    deadlineIso: '2026-12-25',
    ongoing: false,
    lastVerifiedDate: '2026-11-15',
    needsVerification: true,
    popularityScore: 92,
    rules: all(
      cond('annual_income', 'max', vNum(450_000)),
      cond('highest_qualification', 'in', vList('12th', 'UG')),
      cond('currently_studying', 'equals', vBool(true)),
      cond('last_exam_percent', 'min', vNum(80))
    ),
    requiredDocuments: [SeedCommonDocs.marksheet, SeedCommonDocs.incomeCert, SeedCommonDocs.bankPassbook],
    applicationSteps: [
      {
        stepNumber: 1,
        titleEn: 'Register OTR on NSP',
        titleHi: 'NSP पर OTR बनाएँ',
        descriptionEn: 'Complete Aadhaar-based face authentication OTR on scholarships.gov.in.',
        descriptionHi: 'scholarships.gov.in पर वन-टाइम रजिस्ट्रेशन पूरा करें।',
        link: 'https://scholarships.gov.in'
      },
      {
        stepNumber: 2,
        titleEn: 'Submit 12th Board Roll Number',
        titleHi: '12वीं रोल नंबर दर्ज करें',
        descriptionEn: 'Portal verifies top 20th percentile merit status automatically.',
        descriptionHi: 'पोर्टल मेरिट सूची स्वतः सत्यापित करेगा।'
      }
    ]
  },

  {
    id: 'pm_yasasvi',
    slug: 'pm-yasasvi-scholarship',
    type: 'SCHOLARSHIP',
    level: 'CENTRAL',
    titleEn: 'PM-YASASVI Top Class Education Scheme',
    titleHi: 'पीएम यशस्वी टॉप क्लास छात्रवृत्ति (OBC/EBC/DNT)',
    providerEn: 'Ministry of Social Justice & Empowerment',
    providerHi: 'सामाजिक न्याय एवं अधिकारिता मंत्रालय',
    stateCodes: ['ALL'],
    sectorTag: 'Education',
    summaryEn:
      'Tuition fee, hostel, and books/laptop support for meritorious OBC, EBC, and DNT students in Class 9–12 and notified Top Class colleges.',
    summaryHi:
      'ओबीसी, ईबीसी और डीएनटी वर्ग के मेधावी छात्रों को कक्षा 9–12 और शीर्ष कॉलेजों में फीस, हॉस्टल व लैपटॉप सहायता।',
    benefitsEn:
      'Up to ₹75,000/yr (Class 9–10) and ₹1,25,000/yr (Class 11–12), or full fees + ₹45,000 laptop grant in Top Class colleges.',
    benefitsHi:
      'कक्षा 9–10 हेतु ₹75,000/वर्ष, कक्षा 11–12 हेतु ₹1.25 लाख/वर्ष या कॉलेज फीस + लैपटॉप सहायता।',
    benefitAmountTextEn: 'Up to ₹1.25 Lakh / yr',
    benefitAmountTextHi: '₹1.25 लाख / वर्ष तक',
    benefitAmountNumeric: 125_000,
    officialUrl: 'https://scholarships.gov.in',
    sourceUrl: 'https://yet.nta.ac.in',
    applyMode: 'ONLINE',
    deadlineIso: '2026-12-28',
    ongoing: false,
    lastVerifiedDate: '2026-11-15',
    needsVerification: true,
    popularityScore: 90,
    rules: all(
      cond('category', 'in', vList('OBC', 'EWS')),
      cond('annual_income', 'max', vNum(250_000)),
      cond('currently_studying', 'equals', vBool(true))
    ),
    requiredDocuments: [
      SeedCommonDocs.casteCert,
      SeedCommonDocs.incomeCert,
      SeedCommonDocs.marksheet,
      SeedCommonDocs.bankPassbook
    ],
    applicationSteps: [
      {
        stepNumber: 1,
        titleEn: 'Apply via NSP',
        titleHi: 'NSP पर आवेदन करें',
        descriptionEn: 'Log in to scholarships.gov.in and select PM-YASASVI scheme.',
        descriptionHi: 'scholarships.gov.in पर PM-YASASVI चुनें।',
        link: 'https://scholarships.gov.in'
      },
      {
        stepNumber: 2,
        titleEn: 'Merit Selection & Verification',
        titleHi: 'मेरिट चयन व सत्यापन',
        descriptionEn: 'Upload income, OBC/EBC certificate, and previous marksheet.',
        descriptionHi: 'आय, जाति प्रमाण पत्र व अंकपत्र अपलोड करें।'
      }
    ]
  },

  {
    id: 'aicte_pragati',
    slug: 'aicte-pragati-scholarship-girls',
    type: 'SCHOLARSHIP',
    level: 'CENTRAL',
    titleEn: 'AICTE Pragati Scholarship for Girls',
    titleHi: 'AICTE प्रगति बालिका तकनीकी छात्रवृत्ति',
    providerEn: 'All India Council for Technical Education',
    providerHi: 'अखिल भारतीय तकनीकी शिक्षा परिषद (AICTE)',
    stateCodes: ['ALL'],
    sectorTag: 'Education',
    summaryEn:
      'Annual scholarship of ₹50,000 for girl students admitted to first/second year of AICTE-approved Technical Degree or Diploma courses.',
    summaryHi:
      'AICTE मान्यता प्राप्त तकनीकी डिग्री या डिप्लोमा पाठ्यक्रमों में पढ़ने वाली छात्राओं के लिए ₹50,000 प्रति वर्ष छात्रवृत्ति।',
    benefitsEn:
      '₹50,000 per year for every year of study (up to 4 years) towards tuition, computer, books, and software.',
    benefitsHi: 'ट्यूशन फीस, कंप्यूटर और पुस्तकों हेतु प्रति वर्ष ₹50,000 (अधिकतम 4 वर्ष तक)।',
    benefitAmountTextEn: '₹50,000 / year',
    benefitAmountTextHi: '₹50,000 / वर्ष',
    benefitAmountNumeric: 50_000,
    officialUrl: 'https://scholarships.gov.in',
    sourceUrl: 'https://www.aicte-india.org/schemes/students-development-schemes/Pragati',
    applyMode: 'ONLINE',
    deadlineIso: '2026-12-18',
    ongoing: false,
    lastVerifiedDate: '2026-11-15',
    needsVerification: true,
    popularityScore: 91,
    rules: all(
      cond('gender', 'equals', vText('Female')),
      cond('annual_income', 'max', vNum(800_000)),
      cond('currently_studying', 'equals', vBool(true)),
      cond('highest_qualification', 'in', vList('12th', 'Diploma', 'UG'))
    ),
    requiredDocuments: [SeedCommonDocs.marksheet, SeedCommonDocs.incomeCert, SeedCommonDocs.bankPassbook],
    applicationSteps: [
      {
        stepNumber: 1,
        titleEn: 'Apply on NSP under AICTE',
        titleHi: 'NSP पर AICTE चुनें',
        descriptionEn: 'Select AICTE Pragati Scholarship on scholarships.gov.in.',
        descriptionHi: 'scholarships.gov.in पर AICTE प्रगति छात्रवृत्ति चुनें।',
        link: 'https://scholarships.gov.in'
      },
      {
        stepNumber: 2,
        titleEn: 'Upload Admission Letter',
        titleHi: 'प्रवेश पत्र अपलोड करें',
        descriptionEn:
          'Attach AICTE college admission letter, tuition receipt, and family income certificate.',
        descriptionHi: 'कॉलेज प्रवेश पत्र, फीस रसीद व आय प्रमाण पत्र संलग्न करें।'
      }
    ]
  },

  {
    id: 'aicte_saksham',
    slug: 'aicte-saksham-scholarship-pwd',
    type: 'SCHOLARSHIP',
    level: 'CENTRAL',
    titleEn: 'AICTE Saksham Scholarship (Divyangjan)',
    titleHi: 'AICTE सक्षम दिव्यांग छात्रवृत्ति',
    providerEn: 'All India Council for Technical Education',
    providerHi: 'अखिल भारतीय तकनीकी शिक्षा परिषद (AICTE)',
    stateCodes: ['ALL'],
    sectorTag: 'Education',
    summaryEn:
      '₹50,000/year scholarship for specially-abled students (40%+ disability) enrolled in AICTE-approved Technical Degree or Diploma programs.',
    summaryHi:
      'AICTE मान्यता प्राप्त तकनीकी डिग्री या डिप्लोमा में अध्ययनरत दिव्यांग (40%+) छात्रों को ₹50,000 प्रति वर्ष छात्रवृत्ति।',
    benefitsEn:
      '₹50,000/year for all eligible Divyangjan technical students with family income up to ₹8 lakh.',
    benefitsHi: '₹8 लाख तक पारिवारिक आय वाले सभी पात्र दिव्यांग तकनीकी छात्रों को ₹50,000/वर्ष।',
    benefitAmountTextEn: '₹50,000 / year',
    benefitAmountTextHi: '₹50,000 / वर्ष',
    benefitAmountNumeric: 50_000,
    officialUrl: 'https://scholarships.gov.in',
    sourceUrl: 'https://www.aicte-india.org/schemes/students-development-schemes/Saksham',
    applyMode: 'ONLINE',
    deadlineIso: '2026-12-22',
    ongoing: false,
    lastVerifiedDate: '2026-11-15',
    needsVerification: true,
    popularityScore: 86,
    rules: all(
      cond('has_disability', 'equals', vBool(true)),
      cond('disability_percent', 'min', vNum(40)),
      cond('annual_income', 'max', vNum(800_000)),
      cond('currently_studying', 'equals', vBool(true))
    ),
    requiredDocuments: [
      SeedCommonDocs.disabilityCert,
      SeedCommonDocs.incomeCert,
      SeedCommonDocs.marksheet,
      SeedCommonDocs.bankPassbook
    ],
    applicationSteps: [
      {
        stepNumber: 1,
        titleEn: 'Apply on NSP Portal',
        titleHi: 'NSP पोर्टल पर आवेदन',
        descriptionEn: 'Apply under AICTE Saksham on scholarships.gov.in.',
        descriptionHi: 'scholarships.gov.in पर AICTE सक्षम छात्रवृत्ति के लिए आवेदन करें।',
        link: 'https://scholarships.gov.in'
      },
      {
        stepNumber: 2,
        titleEn: 'Upload UDID Certificate',
        titleHi: 'UDID प्रमाण पत्र अपलोड करें',
        descriptionEn: 'Upload 40%+ disability certificate and college bonafide.',
        descriptionHi: '40%+ दिव्यांगता प्रमाण पत्र और कॉलेज बोनाफाइड अपलोड करें।'
      }
    ]
  },

  {
    id: 'nmmss_school',
    slug: 'national-means-cum-merit-scholarship',
    type: 'SCHOLARSHIP',
    level: 'CENTRAL',
    titleEn: 'National Means-cum-Merit Scholarship (NMMSS)',
    titleHi: 'राष्ट्रीय आय सह मेधा छात्रवृत्ति (NMMSS)',
    providerEn: 'Dept. of School Education & Literacy',
    providerHi: 'स्कूल शिक्षा और साक्षरता विभाग',
    stateCodes: ['ALL'],
    sectorTag: 'Education',
    summaryEn:
      '₹12,000/year scholarship from Class 9 to 12 for meritorious students from economically weaker sections studying in Government/Aided schools.',
    summaryHi:
      'सरकारी/सहायता प्राप्त विद्यालयों के मेधावी छात्रों (आय ₹3.5 लाख तक) को कक्षा 9 से 12 तक ₹12,000 प्रति वर्ष।',
    benefitsEn:
      "₹12,000 per annum (₹1,000/month) directly into student's bank account from Class IX to XII.",
    benefitsHi: 'कक्षा 9 से 12 तक ₹12,000 प्रति वर्ष सीधे छात्र के खाते में।',
    benefitAmountTextEn: '₹12,000 / year',
    benefitAmountTextHi: '₹12,000 / वर्ष',
    benefitAmountNumeric: 12_000,
    officialUrl: 'https://scholarships.gov.in',
    sourceUrl: 'https://dsel.education.gov.in/scheme/nmmss',
    applyMode: 'ONLINE',
    deadlineIso: '2026-12-16',
    ongoing: false,
    lastVerifiedDate: '2026-11-15',
    needsVerification: true,
    popularityScore: 85,
    rules: all(
      cond('annual_income', 'max', vNum(350_000)),
      cond('highest_qualification', 'in', vList('Below 10th', '10th')),
      cond('currently_studying', 'equals', vBool(true)),
      cond('last_exam_percent', 'min', vNum(55))
    ),
    requiredDocuments: [SeedCommonDocs.incomeCert, SeedCommonDocs.marksheet, SeedCommonDocs.bankPassbook],
    applicationSteps: [
      {
        stepNumber: 1,
        titleEn: 'Appear in State NMMSS Exam',
        titleHi: 'राज्य NMMSS परीक्षा दें',
        descriptionEn: 'Qualify state-level MAT/SAT exam in Class 8.',
        descriptionHi: 'कक्षा 8 में राज्य स्तरीय NMMSS परीक्षा उत्तीर्ण करें।'
      },
      {
        stepNumber: 2,
        titleEn: 'Claim Scholarship on NSP',
        titleHi: 'NSP पर दावा करें',
        descriptionEn: 'Register on scholarships.gov.in after selection for DBT payout.',
        descriptionHi: 'चयन के बाद scholarships.gov.in पर पंजीकरण करें।',
        link: 'https://scholarships.gov.in'
      }
    ]
  },

  {
    id: 'reliance_ug_csr',
    slug: 'reliance-foundation-ug-scholarship',
    type: 'PRIVATE_SCHEME',
    level: 'PRIVATE',
    titleEn: 'Reliance Foundation UG Scholarship (CSR)',
    titleHi: 'रिलायंस फाउंडेशन स्नातक छात्रवृत्ति (CSR)',
    providerEn: 'Reliance Foundation (Private CSR)',
    providerHi: 'रिलायंस फाउंडेशन (निजी CSR)',
    stateCodes: ['ALL'],
    sectorTag: 'Education',
    summaryEn:
      'Merit-cum-means private CSR scholarship supporting 5,000 first-year undergraduate students across all streams in India with up to ₹2 lakh.',
    summaryHi:
      'भारत में सभी संकायों के 5,000 प्रथम-वर्ष स्नातक छात्रों को ₹2 लाख तक की निजी सीएसआर छात्रवृत्ति।',
    benefitsEn:
      'Up to ₹2,00,000 over the duration of undergraduate degree + alumni mentoring network.',
    benefitsHi: 'स्नातक पाठ्यक्रम की अवधि में ₹2,00,000 तक सहायता + मेंटरशिप।',
    benefitAmountTextEn: 'Up to ₹2 Lakh Grant',
    benefitAmountTextHi: '₹2 लाख तक अनुदान',
    benefitAmountNumeric: 50_000,
    officialUrl: 'https://www.scholarships.reliancefoundation.org',
    sourceUrl: 'https://www.scholarships.reliancefoundation.org',
    applyMode: 'ONLINE',
    deadlineIso: '2026-12-30',
    ongoing: false,
    lastVerifiedDate: '2026-11-15',
    needsVerification: true,
    popularityScore: 88,
    rules: all(
      cond('annual_income', 'max', vNum(1_500_000)),
      cond('highest_qualification', 'in', vList('12th', 'UG')),
      cond('currently_studying', 'equals', vBool(true)),
      cond('last_exam_percent', 'min', vNum(60))
    ),
    requiredDocuments: [SeedCommonDocs.marksheet, SeedCommonDocs.incomeCert, SeedCommonDocs.identityProof],
    applicationSteps: [
      {
        stepNumber: 1,
        titleEn: 'Fill Online Application',
        titleHi: 'ऑनलाइन आवेदन भरें',
        descriptionEn: 'Submit 12th marks, income proof, and college admission details.',
        descriptionHi: '12वीं अंकपत्र, आय प्रमाण और कॉलेज प्रवेश विवरण भरें।',
        link: 'https://www.scholarships.reliancefoundation.org'
      },
      {
        stepNumber: 2,
        titleEn: 'Online Aptitude Test',
        titleHi: 'ऑनलाइन एप्टीट्यूड टेस्ट',
        descriptionEn: 'Take the 60-minute online aptitude test to finalize selection.',
        descriptionHi: 'चयन हेतु 60 मिनट का ऑनलाइन एप्टीट्यूड टेस्ट दें।'
      }
    ]
  },

  {
    id: 'tata_trusts_csr',
    slug: 'tata-trusts-higher-education-grant',
    type: 'PRIVATE_SCHEME',
    level: 'PRIVATE',
    titleEn: 'Tata Trusts Higher Education Grant (CSR)',
    titleHi: 'टाटा ट्रस्ट्स उच्च शिक्षा अनुदान (CSR)',
    providerEn: 'Tata Trusts (Private CSR)',
    providerHi: 'टाटा ट्रस्ट्स (निजी CSR)',
    stateCodes: ['ALL'],
    sectorTag: 'Education',
    summaryEn:
      'Need-based tuition fee assistance from Tata Trusts for meritorious Indian students enrolled in Medical, Healthcare, and Professional UG/PG degrees.',
    summaryHi:
      'मेडिकल, हेल्थकेयर व व्यावसायिक स्नातक/स्नातकोत्तर पाठ्यक्रमों के मेधावी छात्रों को टाटा ट्रस्ट्स से फीस सहायता।',
    benefitsEn: '30% to 80% tuition fee waiver grant directly remitted to the educational institution.',
    benefitsHi: 'शिक्षण संस्थान को सीधे 30% से 80% ट्यूशन फीस अनुदान।',
    benefitAmountTextEn: '30%–80% Fee Grant',
    benefitAmountTextHi: '30%–80% फीस अनुदान',
    benefitAmountNumeric: 75_000,
    officialUrl: 'https://www.tatatrusts.org/our-work/individual-grants-programme/education-grants',
    sourceUrl: 'https://www.tatatrusts.org',
    applyMode: 'ONLINE',
    ongoing: true,
    lastVerifiedDate: '2026-11-15',
    needsVerification: true,
    popularityScore: 83,
    rules: all(
      cond('annual_income', 'max', vNum(600_000)),
      cond('highest_qualification', 'in', vList('12th', 'UG', 'PG')),
      cond('currently_studying', 'equals', vBool(true)),
      cond('last_exam_percent', 'min', vNum(60))
    ),
    requiredDocuments: [SeedCommonDocs.marksheet, SeedCommonDocs.incomeCert, SeedCommonDocs.identityProof],
    applicationSteps: [
      {
        stepNumber: 1,
        titleEn: 'Check Open Grant Window',
        titleHi: 'आवेदन विंडो जांचें',
        descriptionEn: 'Visit Tata Trusts Individual Grants portal during active cycle.',
        descriptionHi: 'टाटा ट्रस्ट्स पोर्टल पर सक्रिय आवेदन अवधि जांचें।',
        link: 'https://www.tatatrusts.org/our-work/individual-grants-programme/education-grants'
      },
      {
        stepNumber: 2,
        titleEn: 'Upload Fee Receipt & Statement',
        titleHi: 'दस्तावेज़ अपलोड करें',
        descriptionEn: 'Submit college fee structure, marksheets, and statement of purpose.',
        descriptionHi: 'फीस रसीद, अंकपत्र और उद्देश्य विवरण अपलोड करें।'
      }
    ]
  },

  {
    id: 'naps_apprenticeship',
    slug: 'national-apprenticeship-naps',
    type: 'JOB',
    level: 'CENTRAL',
    titleEn: 'National Apprenticeship (NAPS / NATS)',
    titleHi: 'राष्ट्रीय प्रशिक्षुता योजना (NAPS अप्रेंटिसशिप)',
    providerEn: 'Ministry of Skill Development (Apprenticeship India)',
    providerHi: 'कौशल विकास मंत्रालय (अप्रेंटिसशिप इंडिया)',
    stateCodes: ['ALL'],
    sectorTag: 'Employment',
    summaryEn:
      'Paid on-the-job apprenticeship opportunities across 40,000+ PSUs, Railways, Banks, and private companies for ITI, Diploma, 12th, and Graduate youth.',
    summaryHi:
      'आईटीआई, डिप्लोमा, 12वीं व स्नातक युवाओं के लिए पीएसयू, रेलवे, बैंक और निजी कंपनियों में सवेतन अप्रेंटिसशिप।',
    benefitsEn:
      'Monthly stipend ₹7,000–₹15,000 (with Govt DBT share) + National Apprenticeship Certificate.',
    benefitsHi:
      '₹7,000–₹15,000 मासिक स्टाइपेंड (सरकारी डीबीटी सहित) + राष्ट्रीय अप्रेंटिसशिप प्रमाण पत्र।',
    benefitAmountTextEn: '₹7k–₹15k / mo Stipend',
    benefitAmountTextHi: '₹7k–₹15k / माह स्टाइपेंड',
    benefitAmountNumeric: 120_000,
    officialUrl: 'https://www.apprenticeshipindia.gov.in',
    sourceUrl: 'https://www.apprenticeshipindia.gov.in',
    applyMode: 'ONLINE',
    ongoing: true,
    lastVerifiedDate: '2026-11-15',
    needsVerification: true,
    popularityScore: 91,
    rules: all(
      cond('age', 'between', vRange(18, 28)),
      cond('highest_qualification', 'in', vList('10th', '12th', 'ITI', 'Diploma', 'UG'))
    ),
    requiredDocuments: [
      SeedCommonDocs.identityProof,
      SeedCommonDocs.marksheet,
      SeedCommonDocs.bankPassbook
    ],
    applicationSteps: [
      {
        stepNumber: 1,
        titleEn: 'Register Candidate Profile',
        titleHi: 'उम्मीदवार पंजीकरण करें',
        descriptionEn: 'Create profile and complete e-KYC on apprenticeshipindia.gov.in.',
        descriptionHi: 'apprenticeshipindia.gov.in पर प्रोफ़ाइल और ई-केवाईसी पूरा करें।',
        link: 'https://www.apprenticeshipindia.gov.in'
      },
      {
        stepNumber: 2,
        titleEn: 'Apply to Open Establishments',
        titleHi: 'रिक्तियों के लिए आवेदन',
        descriptionEn: 'Filter by district/trade and apply directly to PSU/private openings.',
        descriptionHi: 'ज़िले और ट्रेड के अनुसार रिक्तियों में आवेदन करें।'
      }
    ],
    jobDetails: {
      salaryRange: '₹7,000 – ₹15,000 / month stipend',
      vacancies: '50,000+ active seats across India',
      qualificationText: '10th / 12th / ITI / Diploma / Graduate',
      ageLimitText: '18 – 28 years (relaxation for SC/ST/OBC/PwD)',
      examPattern: 'Direct merit shortlisting & interview (no written exam for most trades)',
      applicationFee: '₹0 (Free)',
      selectionProcess: 'Qualification merit -> Document Verification -> Contract Signing',
      location: 'All India (State & District-wise)'
    }
  },

  {
    id: 'ssc_cgl_job',
    slug: 'ssc-cgl-recruitment',
    type: 'JOB',
    level: 'CENTRAL',
    titleEn: 'SSC CGL (Combined Graduate Level)',
    titleHi: 'SSC CGL (संयुक्त स्नातक स्तरीय भर्ती)',
    providerEn: 'Staff Selection Commission (Govt. of India)',
    providerHi: 'कर्मचारी चयन आयोग (भारत सरकार)',
    stateCodes: ['ALL'],
    sectorTag: 'Employment',
    summaryEn:
      'Central Government Group B & C officer/inspector recruitment across Income Tax, CBI, MEA, Customs, and Central Ministries.',
    summaryHi:
      'आयकर, सीबीआई, विदेश मंत्रालय, कस्टम व केंद्रीय मंत्रालयों में ग्रुप B और C अधिकारी/इंस्पेक्टर भर्ती।',
    benefitsEn:
      'Pay Level 4 to 8 (₹25,500 – ₹1,51,100 basic + DA/HRA/TA, gross ~₹45,000–₹85,000/month).',
    benefitsHi: 'वेतन स्तर 4 से 8 (लगभग ₹45,000–₹85,000 प्रति माह सकल वेतन + भत्ते)।',
    benefitAmountTextEn: '₹45k–₹85k / month',
    benefitAmountTextHi: '₹45k–₹85k / माह',
    benefitAmountNumeric: 720_000,
    officialUrl: 'https://ssc.gov.in',
    sourceUrl: 'https://ssc.gov.in',
    applyMode: 'ONLINE',
    deadlineIso: '2026-12-24',
    ongoing: false,
    lastVerifiedDate: '2026-11-15',
    needsVerification: true,
    popularityScore: 97,
    rules: all(
      cond('age', 'between', vRange(18, 32)),
      cond('highest_qualification', 'in', vList('UG', 'PG', 'PhD'))
    ),
    requiredDocuments: [SeedCommonDocs.identityProof, SeedCommonDocs.marksheet, SeedCommonDocs.casteCert],
    applicationSteps: [
      {
        stepNumber: 1,
        titleEn: 'Complete SSC OTR',
        titleHi: 'SSC OTR पूरा करें',
        descriptionEn: 'Register One-Time Registration on ssc.gov.in.',
        descriptionHi: 'ssc.gov.in पर वन-टाइम रजिस्ट्रेशन करें।',
        link: 'https://ssc.gov.in'
      },
      {
        stepNumber: 2,
        titleEn: 'Submit CGL Form & Live Photo',
        titleHi: 'फॉर्म और लाइव फोटो जमा करें',
        descriptionEn: 'Select exam city preferences and pay fee (Free for Women/SC/ST/PwD).',
        descriptionHi: 'परीक्षा शहर चुनें और शुल्क जमा करें (महिला/SC/ST/दिव्यांग हेतु निःशुल्क)।'
      }
    ],
    jobDetails: {
      salaryRange: '₹45,000 – ₹85,000 / month (Pay Level 4–8)',
      vacancies: '~14,000 – 17,000+ (check annual notification)',
      qualificationText: "Bachelor's Degree in any discipline from recognized university",
      ageLimitText: '18 – 30/32 years (+3 yrs OBC, +5 yrs SC/ST, +10 yrs PwD)',
      examPattern: 'Tier-I CBT (100 Qs, 60 min) + Tier-II CBT (Maths, Reasoning, English, GA, Computer)',
      applicationFee: '₹100 (₹0 for Women, SC, ST, PwD, ESM)',
      selectionProcess: 'Tier-I (Qualifying) -> Tier-II Merit -> Document Verification',
      location: 'All India Central Govt Offices',
      notificationPdfUrl: 'https://ssc.gov.in'
    }
  },

  {
    id: 'rrb_ntpc_job',
    slug: 'rrb-ntpc-railways',
    type: 'JOB',
    level: 'CENTRAL',
    titleEn: 'RRB NTPC (Indian Railways)',
    titleHi: 'RRB NTPC (भारतीय रेलवे भर्ती)',
    providerEn: 'Railway Recruitment Boards (Indian Railways)',
    providerHi: 'रेलवे भर्ती बोर्ड (भारतीय रेलवे)',
    stateCodes: ['ALL'],
    sectorTag: 'Employment',
    summaryEn:
      'Non-Technical Popular Categories recruitment for Station Master, Goods Train Manager, Ticket Clerk, and Junior Account Assistant.',
    summaryHi:
      'स्टेशन मास्टर, ट्रेन मैनेजर, टिकट क्लर्क व जूनियर अकाउंट असिस्टेंट पदों हेतु भारतीय रेलवे भर्ती।',
    benefitsEn:
      'Pay Level 2 to 6 (₹19,900 – ₹35,400 basic + Railway allowances, medical & travel passes).',
    benefitsHi: 'वेतन स्तर 2 से 6 + रेलवे भत्ते, चिकित्सा सुविधा और यात्रा पास।',
    benefitAmountTextEn: '₹32k–₹60k / month',
    benefitAmountTextHi: '₹32k–₹60k / माह',
    benefitAmountNumeric: 500_000,
    officialUrl: 'https://www.rrbapply.gov.in',
    sourceUrl: 'https://indianrailways.gov.in',
    applyMode: 'ONLINE',
    deadlineIso: '2026-12-15',
    ongoing: false,
    lastVerifiedDate: '2026-11-15',
    needsVerification: true,
    popularityScore: 96,
    rules: all(
      cond('age', 'between', vRange(18, 33)),
      cond('highest_qualification', 'in', vList('12th', 'Diploma', 'UG', 'PG', 'PhD'))
    ),
    requiredDocuments: [SeedCommonDocs.identityProof, SeedCommonDocs.marksheet, SeedCommonDocs.casteCert],
    applicationSteps: [
      {
        stepNumber: 1,
        titleEn: 'Create RRB Account',
        titleHi: 'RRB खाता बनाएँ',
        descriptionEn: 'Register at rrbapply.gov.in and pick one RRB zone.',
        descriptionHi: 'rrbapply.gov.in पर पंजीकरण कर एक आरआरबी ज़ोन चुनें।',
        link: 'https://www.rrbapply.gov.in'
      },
      {
        stepNumber: 2,
        titleEn: 'Apply & Download Admit Card',
        titleHi: 'आवेदन और प्रवेश पत्र',
        descriptionEn: 'Complete fee payment (partial refund after CBT-1 attendance).',
        descriptionHi: 'शुल्क जमा करें (CBT-1 में उपस्थित होने पर आंशिक रिफंड)।'
      }
    ],
    jobDetails: {
      salaryRange: '₹32,000 – ₹60,000 / month (7th CPC Level 2–6)',
      vacancies: '~11,500+ Graduate & 12th level posts',
      qualificationText: '12th Pass (Undergraduate posts) / Graduation (Graduate posts)',
      ageLimitText: '18 – 30 yrs (12th), 18 – 33 yrs (Graduate) + category relaxations',
      examPattern: 'CBT-1 (100 Qs: GA, Maths, Reasoning) + CBT-2 (120 Qs) + Skill/Typing Test',
      applicationFee: '₹500 General/OBC (₹400 refunded after CBT-1); ₹250 SC/ST/Women/EBC (full refund)',
      selectionProcess: 'CBT-1 -> CBT-2 -> Typing/CBAT -> DV & Medical',
      location: 'All India Railway Zones',
      notificationPdfUrl: 'https://www.rrbapply.gov.in'
    }
  },

  {
    id: 'ibps_po_job',
    slug: 'ibps-po-bank-recruitment',
    type: 'JOB',
    level: 'CENTRAL',
    titleEn: 'IBPS PO (Public Sector Bank Officer)',
    titleHi: 'IBPS PO (सरकारी बैंक प्रोबेशनरी ऑफिसर)',
    providerEn: 'Institute of Banking Personnel Selection',
    providerHi: 'बैंकिंग कार्मिक चयन संस्थान (IBPS)',
    stateCodes: ['ALL'],
    sectorTag: 'Employment',
    summaryEn:
      'Scale-I Management Trainee / Probationary Officer recruitment across 11 Public Sector Banks in India.',
    summaryHi:
      'भारत के 11 सार्वजनिक क्षेत्र के बैंकों में स्केल-I प्रोबेशनरी ऑफिसर / मैनेजमेंट ट्रेनी भर्ती।',
    benefitsEn:
      'Starting gross salary ~₹65,000–₹72,000/month + leased accommodation, medical & pension perks.',
    benefitsHi: 'प्रारंभिक वेतन लगभग ₹65,000–₹72,000/माह + आवास भत्ता और चिकित्सा सुविधा।',
    benefitAmountTextEn: '₹65k–₹72k / month',
    benefitAmountTextHi: '₹65k–₹72k / माह',
    benefitAmountNumeric: 800_000,
    officialUrl: 'https://www.ibps.in',
    sourceUrl: 'https://www.ibps.in',
    applyMode: 'ONLINE',
    deadlineIso: '2026-12-27',
    ongoing: false,
    lastVerifiedDate: '2026-11-15',
    needsVerification: true,
    popularityScore: 91,
    rules: all(
      cond('age', 'between', vRange(20, 30)),
      cond('highest_qualification', 'in', vList('UG', 'PG', 'PhD'))
    ),
    requiredDocuments: [SeedCommonDocs.identityProof, SeedCommonDocs.marksheet, SeedCommonDocs.casteCert],
    applicationSteps: [
      {
        stepNumber: 1,
        titleEn: 'Register on IBPS Portal',
        titleHi: 'IBPS पोर्टल पर पंजीकरण',
        descriptionEn: 'Open ibps.in -> CRP PO/MT and complete online registration.',
        descriptionHi: 'ibps.in पर CRP PO/MT के तहत पंजीकरण करें।',
        link: 'https://www.ibps.in'
      },
      {
        stepNumber: 2,
        titleEn: 'Upload Handwritten Declaration',
        titleHi: 'स्व-हस्तलिखित घोषणा अपलोड करें',
        descriptionEn: 'Upload photo, signature, left thumb impression, and declaration.',
        descriptionHi: 'फोटो, हस्ताक्षर और हस्तलिखित घोषणा अपलोड करें।'
      }
    ],
    jobDetails: {
      salaryRange: '₹65,000 – ₹72,000 / month + Bank perks',
      vacancies: '~4,000 – 5,500+ across 11 PSBs',
      qualificationText: 'Graduation in any discipline from a recognized university',
      ageLimitText: '20 – 30 years (+3 OBC, +5 SC/ST, +10 PwD)',
      examPattern: 'Prelims (100 Qs, 60 min) -> Mains (Objective + Descriptive) -> Interview',
      applicationFee: '₹850 (General/OBC/EWS), ₹175 (SC/ST/PwD)',
      selectionProcess: 'Prelims -> Mains (80% weight) -> Interview (20% weight)',
      location: 'All India Public Sector Bank Branches',
      notificationPdfUrl: 'https://www.ibps.in'
    }
  },

  {
    id: 'ncs_tech_fresher_job',
    slug: 'ncs-private-tech-fresher-hiring',
    type: 'JOB',
    level: 'PRIVATE',
    titleEn: 'Graduate Engineer / Tech Fresher Hiring (NCS)',
    titleHi: 'ग्रेजुएट इंजीनियर / टेक फ्रेशर भर्ती (NCS पोर्टल)',
    providerEn: 'National Career Service & Verified IT Employers',
    providerHi: 'नेशनल करियर सर्विस एवं निजी आईटी नियोक्ता',
    stateCodes: ['ALL'],
    sectorTag: 'Employment',
    summaryEn:
      'Verified entry-level software, QA, data analyst, and engineering roles listed through National Career Service (NCS) for B.Tech / BCA / MCA / Diploma freshers.',
    summaryHi:
      'B.Tech / BCA / MCA / डिप्लोमा फ्रेशर्स के लिए नेशनल करियर सर्विस (NCS) पर सत्यापित सॉफ्टवेयर और इंजीनियरिंग नौकरियाँ।',
    benefitsEn:
      '₹3.5 – ₹7.5 LPA starting CTC with PF, health insurance, and upskilling allowance across Bengaluru, Pune, Hyderabad, Noida.',
    benefitsHi:
      '₹3.5 – ₹7.5 लाख वार्षिक पैकेज, पीएफ और स्वास्थ्य बीमा (बेंगलुरु, पुणे, हैदराबाद, नोएडा)।',
    benefitAmountTextEn: '₹3.5 – ₹7.5 LPA',
    benefitAmountTextHi: '₹3.5 – ₹7.5 लाख/वर्ष',
    benefitAmountNumeric: 450_000,
    officialUrl: 'https://www.ncs.gov.in',
    sourceUrl: 'https://www.ncs.gov.in',
    applyMode: 'ONLINE',
    deadlineIso: '2026-12-29',
    ongoing: false,
    lastVerifiedDate: '2026-11-15',
    needsVerification: true,
    popularityScore: 88,
    rules: all(
      cond('age', 'between', vRange(20, 30)),
      cond('highest_qualification', 'in', vList('Diploma', 'UG', 'PG')),
      cond('education_stream', 'in', vList('Engineering', 'Science', 'Vocational', 'General'))
    ),
    requiredDocuments: [SeedCommonDocs.identityProof, SeedCommonDocs.marksheet],
    applicationSteps: [
      {
        stepNumber: 1,
        titleEn: 'Register as Job Seeker on NCS',
        titleHi: 'NCS पर जॉब सीकर पंजीकरण',
        descriptionEn:
          'Visit ncs.gov.in, create a free verified job seeker profile, and add technical skills.',
        descriptionHi: 'ncs.gov.in पर निःशुल्क जॉब सीकर प्रोफ़ाइल बनाएँ और कौशल जोड़ें।',
        link: 'https://www.ncs.gov.in'
      },
      {
        stepNumber: 2,
        titleEn: 'Apply to Verified Employers',
        titleHi: 'सत्यापित नियोक्ताओं को आवेदन',
        descriptionEn: 'Filter by IT/Software fresher roles and attend online coding/aptitude rounds.',
        descriptionHi: 'आईटी/सॉफ्टवेयर फ्रेशर पद चुनें और ऑनलाइन टेस्ट दें।'
      }
    ],
    jobDetails: {
      salaryRange: '₹3.5 – ₹7.5 LPA (Fresher)',
      vacancies: '2,500+ active private IT/Engineering openings on NCS',
      qualificationText: 'B.E. / B.Tech / BCA / B.Sc (CS/IT) / MCA / Diploma',
      ageLimitText: '20 – 30 years',
      examPattern: 'Online Coding / Aptitude Assessment -> Technical Interview -> HR Round',
      applicationFee: '₹0 (Never pay money for private job interviews!)',
      selectionProcess: 'Resume Screening -> Aptitude/Coding Test -> Interview',
      location: 'Bengaluru, Pune, Hyderabad, Chennai, NCR, Remote'
    }
  }
];
