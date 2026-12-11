import { parseIsoDate, type AppLanguage } from './types';
import type {
  CasteCode,
  ExtractedProfilePayload,
  QualificationCode
} from './profileContract';
import type {
  JobEvaluationResult,
  JobPosting,
  MissingFieldRef,
  ProfileWizardStepKey
} from './jobTypes';

const OFFICIAL_DOMAIN_SUFFIXES = ['.gov.in', '.nic.in', '.gov', '.res.in'];

const VERIFIED_STATUTORY_DOMAINS = new Set([
  'ibps.in',
  'sbi.co.in',
  'rbi.org.in',
  'opportunities.rbi.org.in',
  'nabard.org',
  'nta.ac.in',
  'exams.nta.ac.in',
  'agnipathvayu.cdac.in',
  'agniveernavy.cdac.in',
  'upsc.gov.in',
  'upsconline.nic.in',
  'ssc.gov.in',
  'ncs.gov.in',
  'rrbapply.gov.in',
  'indianrailways.gov.in',
  'indiapost.gov.in',
  'joinindianarmy.nic.in',
  'joinindiannavy.gov.in',
  'drdo.gov.in',
  'isro.gov.in',
  'apprenticeshipindia.gov.in',
  'pminternship.mca.gov.in',
  'employmentnews.gov.in',
  'rozgarmela.gov.in',
  'uppsc.up.nic.in',
  'upsssc.gov.in',
  'uppbpb.gov.in',
  'bpsc.bih.nic.in',
  'rectt.bsf.gov.in'
]);

/**
 * Verifies whether a URL belongs to an official Indian government or statutory recruitment domain.
 * Unknown domains and third-party aggregators always return false.
 */
export function isVerifiedOfficialDomain(rawUrl: string | null | undefined): boolean {
  if (!rawUrl || typeof rawUrl !== 'string') return false;
  try {
    const parsed = new URL(rawUrl.trim());
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') return false;
    const host = parsed.hostname.toLowerCase().replace(/^www\./, '');
    if (!host) return false;
    if (OFFICIAL_DOMAIN_SUFFIXES.some((suffix) => host.endsWith(suffix))) {
      return true;
    }
    if (VERIFIED_STATUTORY_DOMAINS.has(host)) {
      return true;
    }
    for (const allowed of VERIFIED_STATUTORY_DOMAINS) {
      if (host.endsWith(`.${allowed}`)) return true;
    }
    return false;
  } catch {
    return false;
  }
}

/**
 * Maps Details Extraction wizard section keys to 0-based ProfileWizardScreen step indexes.
 */
export const PROFILE_STEP_INDEX: Record<ProfileWizardStepKey, number> = {
  personal: 0,
  social: 1,
  location: 2,
  education: 3,
  employment: 4,
  household: 5,
  extras: 6
};

/**
 * Computes whole completed years between a date of birth and an explicit cut-off date.
 */
export function computeAgeOnDate(
  dobIso: string | null | undefined,
  cutoffIso: string | null | undefined
): number | null {
  if (!dobIso || !cutoffIso) return null;
  const dob = parseIsoDate(dobIso);
  const cutoff = parseIsoDate(cutoffIso);
  if (!dob || !cutoff) return null;
  let years = cutoff.getUTCFullYear() - dob.getUTCFullYear();
  const monthDiff = cutoff.getUTCMonth() - dob.getUTCMonth();
  if (monthDiff < 0 || (monthDiff === 0 && cutoff.getUTCDate() < dob.getUTCDate())) {
    years -= 1;
  }
  return years >= 0 ? years : null;
}

/**
 * Computes remaining whole calendar days until the application last date (negative if expired).
 */
export function computeDaysLeft(
  lastDateIso: string | null | undefined,
  referenceDate: Date = new Date()
): number | null {
  if (!lastDateIso) return null;
  const deadline = parseIsoDate(lastDateIso);
  if (!deadline) return null;
  const refUtc = Date.UTC(
    referenceDate.getFullYear(),
    referenceDate.getMonth(),
    referenceDate.getDate()
  );
  const deadlineUtc = Date.UTC(
    deadline.getUTCFullYear(),
    deadline.getUTCMonth(),
    deadline.getUTCDate()
  );
  return Math.round((deadlineUtc - refUtc) / (1000 * 60 * 60 * 24));
}

function normalizeToken(value: string | null | undefined): string {
  return (value ?? '')
    .trim()
    .toLowerCase()
    .replace(/&/g, 'and')
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '');
}

export function getEffectiveDomicileState(profile: ExtractedProfilePayload): string {
  const loc = profile.location;
  if (loc.domicile_same_as_current) {
    return (loc.domicile_state || loc.state || '').trim();
  }
  return (loc.domicile_state || '').trim();
}

function qualifiesForCategoryRelaxation(
  profile: ExtractedProfilePayload,
  job: JobPosting
): { applies: boolean; obcPendingInfo: boolean; reasonNonApplicable?: 'creamy_layer' | 'obc_state_list' | 'domicile_mismatch' } {
  const caste = profile.category_and_social_status.caste;
  if (!caste || caste === 'general') {
    return { applies: false, obcPendingInfo: false };
  }

  // State job domicile check for reserved category relaxation
  if (job.level === 'state' || job.eligibility.domicile_required_for_category_relaxation) {
    const targetState =
      job.eligibility.domicile_state_required ||
      (job.job_location_states[0] && job.job_location_states[0] !== 'all_india'
        ? job.job_location_states[0]
        : null);
    if (targetState) {
      const userDomicile = getEffectiveDomicileState(profile);
      if (!userDomicile) {
        return { applies: false, obcPendingInfo: true };
      }
      if (normalizeToken(userDomicile) !== normalizeToken(targetState)) {
        return { applies: false, obcPendingInfo: false, reasonNonApplicable: 'domicile_mismatch' };
      }
    }
  }

  if (caste === 'obc') {
    const { obc_creamy_layer, obc_list } = profile.category_and_social_status;
    if (obc_creamy_layer === true) {
      return { applies: false, obcPendingInfo: false, reasonNonApplicable: 'creamy_layer' };
    }
    if (obc_creamy_layer === null) {
      return { applies: false, obcPendingInfo: true };
    }
    if (job.level === 'central') {
      if (obc_list === 'state') {
        return { applies: false, obcPendingInfo: false, reasonNonApplicable: 'obc_state_list' };
      }
      if (obc_list === null) {
        return { applies: false, obcPendingInfo: true };
      }
    }
  }

  return { applies: true, obcPendingInfo: false };
}

/**
 * Resolves the applicable application fee in INR for the user's profile.
 */
export function computeUserApplicationFee(
  profile: ExtractedProfilePayload,
  job: JobPosting
): number | null {
  const fee = job.application_fee;
  if (!fee) return null;

  const candidates: number[] = [];
  if (profile.personal_basics.has_disability && profile.personal_basics.benchmark_disability_40_plus && fee.pwd != null) {
    candidates.push(fee.pwd);
  }
  if (profile.personal_basics.gender === 'female' && fee.female != null) {
    candidates.push(fee.female);
  }
  if (profile.category_and_social_status.special_statuses.includes('ex_serviceman') && fee.ex_serviceman != null) {
    candidates.push(fee.ex_serviceman);
  }

  const caste = profile.category_and_social_status.caste;
  const catQual = qualifiesForCategoryRelaxation(profile, job);
  if (caste === 'sc' && catQual.applies && fee.sc != null) candidates.push(fee.sc);
  else if (caste === 'st' && catQual.applies && fee.st != null) candidates.push(fee.st);
  else if (caste === 'obc' && catQual.applies && fee.obc != null) candidates.push(fee.obc);
  else if (caste === 'ews' && catQual.applies && fee.ews != null) candidates.push(fee.ews);
  else if (fee.general != null) candidates.push(fee.general);

  if (candidates.length === 0) return fee.general ?? null;
  return Math.min(...candidates);
}

const GENERAL_QUAL_RANK: Record<QualificationCode, number> = {
  '8th': 1,
  '10th': 2,
  '12th': 3,
  iti: 2, // ITI after 10th does not substitute 12th academic unless ITI specifically allowed
  diploma: 4, // Diploma satisfies up to 12th/diploma
  graduate: 5,
  post_graduate: 6,
  phd: 7
};

const STREAM_SYNONYMS: Record<string, string[]> = {
  engineering: ['engineering', 'btech', 'b_tech', 'be', 'b_e', 'polytechnic', 'diploma', 'mechanical', 'electrical', 'electronics', 'civil', 'computer', 'cse', 'it'],
  b_tech: ['engineering', 'btech', 'b_tech', 'be', 'b_e', 'computer', 'cse', 'mechanical', 'electrical', 'electronics', 'civil'],
  computer_science: ['computer', 'cse', 'it', 'information_technology', 'mca', 'bca', 'software', 'data_science'],
  science: ['science', 'bsc', 'b_sc', 'msc', 'm_sc', 'pcm', 'pcb', 'physics', 'chemistry', 'maths', 'mathematics', 'biology', 'biotech'],
  physics: ['physics', 'pcm', 'science', 'bsc', 'b_sc', 'msc', 'm_sc'],
  mathematics: ['mathematics', 'maths', 'pcm', 'science', 'bsc', 'b_sc', 'statistics'],
  commerce: ['commerce', 'bcom', 'b_com', 'mcom', 'm_com', 'accounting', 'finance', 'ca', 'icwa', 'bba', 'mba'],
  arts: ['arts', 'ba', 'b_a', 'ma', 'm_a', 'humanities', 'history', 'political', 'sociology', 'economics', 'hindi', 'english'],
  nursing: ['nursing', 'gnm', 'anm', 'bsc_nursing', 'b_sc_nursing'],
  medical: ['mbbs', 'bds', 'bams', 'bhms', 'medical', 'pharma', 'b_pharma'],
  education: ['bed', 'b_ed', 'deled', 'd_el_ed', 'btc', 'education', 'teaching'],
  law: ['law', 'llb', 'llm', 'ba_llb']
};

function matchesAllowedStreams(userStreamRaw: string, allowedStreams: string[]): boolean {
  const userNorm = normalizeToken(userStreamRaw);
  if (!userNorm) return false;
  const userWords = userNorm.split('_').filter(Boolean);

  for (const allowed of allowedStreams) {
    const allowedNorm = normalizeToken(allowed);
    if (!allowedNorm) continue;
    if (userNorm.includes(allowedNorm) || allowedNorm.includes(userNorm)) return true;

    const syns = STREAM_SYNONYMS[allowedNorm];
    if (syns && syns.some((s) => userNorm.includes(s) || userWords.includes(s))) {
      return true;
    }
    // Reverse synonym lookup
    for (const [key, list] of Object.entries(STREAM_SYNONYMS)) {
      if (allowedNorm.includes(key) || list.includes(allowedNorm)) {
        if (list.some((s) => userNorm.includes(s) || userWords.includes(s))) {
          return true;
        }
      }
    }
  }
  return false;
}

function meetsQualificationLevel(
  userQual: QualificationCode,
  requiredQual: QualificationCode,
  streamOrSubject: string
): boolean {
  if (requiredQual === 'iti') {
    if (userQual === 'iti' || userQual === 'diploma') return true;
    if (
      (userQual === 'graduate' || userQual === 'post_graduate') &&
      matchesAllowedStreams(streamOrSubject, ['engineering', 'b_tech'])
    ) {
      return true;
    }
    return false;
  }
  if (requiredQual === 'diploma') {
    return userQual === 'diploma' || userQual === 'graduate' || userQual === 'post_graduate' || userQual === 'phd';
  }
  return GENERAL_QUAL_RANK[userQual] >= GENERAL_QUAL_RANK[requiredQual];
}

function isOneStepBelowForCurrentStudy(
  userQual: QualificationCode | '',
  requiredQual: QualificationCode,
  currentCourse: string | null
): boolean {
  const courseNorm = normalizeToken(currentCourse);
  if (!userQual) {
    return Boolean(courseNorm);
  }
  if (requiredQual === 'graduate' && ['12th', 'diploma', 'iti'].includes(userQual)) return true;
  if (requiredQual === 'post_graduate' && userQual === 'graduate') return true;
  if (requiredQual === 'phd' && userQual === 'post_graduate') return true;
  if (requiredQual === 'diploma' && ['10th', '12th', 'iti'].includes(userQual)) return true;
  if (requiredQual === 'iti' && ['8th', '10th', '12th'].includes(userQual)) return true;
  if (requiredQual === '12th' && userQual === '10th') return true;
  return false;
}

function isFinalYearExplicit(
  currentStudyYear: string | null,
  currentCourse: string | null
): boolean {
  const yr = (currentStudyYear ?? '').trim().toLowerCase();
  const course = (currentCourse ?? '').trim().toLowerCase();
  if (!yr) return false;
  if (/(final|last|अंतिम|appearing)/i.test(yr)) return true;
  if (/(4th|fourth|7th\s*sem|8th\s*sem|6th\s*sem|5th\s*sem)/i.test(yr)) return true;
  // 3rd year counts as final year for 3-year degrees (not 4-year BTech/BE/MBBS)
  if (/(3rd|third)/i.test(yr) && !/(b\.?\s*tech|b\.?\s*e\b|mbbs|b\.?\s*arch|5\s*year)/i.test(course)) {
    return true;
  }
  // 2nd year counts as final year for 2-year PG / ITI / D.El.Ed
  if (/(2nd|second)/i.test(yr) && /(m\.?\s*a\b|m\.?\s*sc|m\.?\s*com|m\.?\s*tech|mba|mca|iti|b\.?\s*ed|d\.?\s*el\.?\s*ed|master)/i.test(course)) {
    return true;
  }
  return false;
}

const CERT_ALIASES: Record<string, string[]> = {
  b_ed: ['b_ed', 'bed', 'b_ed_degree', 'education', 'deled', 'd_el_ed', 'btc'],
  ctet: ['ctet'],
  state_tet: ['state_tet', 'uptet', 'btet', 'tet', 'stet'],
  net: ['net', 'ugc_net', 'csir_net'],
  gate: ['gate'],
  nursing_reg: ['nursing_reg', 'gnm', 'anm', 'inc', 'nursing'],
  ccc: ['ccc', 'o_level', 'dca', 'pgdca'],
  apprenticeship: ['apprenticeship', 'nac'],
  driving_license: ['driving_license', 'lmv', 'hmv', 'dl']
};

function hasCertification(profile: ExtractedProfilePayload, requiredCert: string): boolean {
  const reqNorm = normalizeToken(requiredCert);
  const owned = new Set(profile.education.certifications.map((c) => normalizeToken(c)));
  const freeTexts = [
    normalizeToken(profile.education.other_certification),
    normalizeToken(profile.education.stream_or_subject),
    normalizeToken(profile.education.current_course)
  ].filter(Boolean);

  if (owned.has(reqNorm)) return true;
  if (freeTexts.some((t) => t.includes(reqNorm))) return true;

  const aliases = CERT_ALIASES[reqNorm] ?? [reqNorm];
  for (const alias of aliases) {
    if (owned.has(alias)) return true;
    if (freeTexts.some((t) => t.includes(alias))) return true;
  }
  return false;
}

const QUAL_LABELS: Record<QualificationCode, { en: string; hi: string }> = {
  '8th': { en: '8th Pass', hi: '8वीं पास' },
  '10th': { en: '10th Pass', hi: '10वीं पास' },
  '12th': { en: '12th Pass', hi: '12वीं पास' },
  iti: { en: 'ITI', hi: 'ITI' },
  diploma: { en: 'Diploma', hi: 'डिप्लोमा' },
  graduate: { en: 'Graduate', hi: 'स्नातक (Graduate)' },
  post_graduate: { en: 'Post-Graduate', hi: 'परास्नातक (Post-Graduate)' },
  phd: { en: 'PhD', hi: 'पीएचडी (PhD)' }
};

function txt(lang: AppLanguage, en: string, hi: string): string {
  return lang === 'hi' ? hi : en;
}

function addMissing(list: MissingFieldRef[], item: MissingFieldRef): void {
  if (!list.some((existing) => existing.field === item.field)) {
    list.push(item);
  }
}

/**
 * Deterministic browser-side eligibility evaluator comparing a citizen's 7-section profile
 * against a structured job notification. Never guesses on needs_manual_review postings.
 */
export function evaluateJobEligibility(
  profile: ExtractedProfilePayload,
  job: JobPosting,
  lang: AppLanguage = 'en',
  referenceDate: Date = new Date()
): JobEvaluationResult {
  const matchedRules: string[] = [];
  const failedRules: string[] = [];
  const missingFields: MissingFieldRef[] = [];

  const officialDomainVerified =
    isVerifiedOfficialDomain(job.official_notification_url) &&
    isVerifiedOfficialDomain(job.official_apply_url || job.official_notification_url);

  const daysLeft = computeDaysLeft(job.last_date, referenceDate);
  const userFeeInr = computeUserApplicationFee(profile, job);
  const elig = job.eligibility;

  // 1. Pre-compute age calculation for transparency (useful even on manual review jobs)
  const cutoffIso =
    elig.age?.age_as_on_date ||
    job.last_date ||
    referenceDate.toISOString().slice(0, 10);
  const computedAgeOnCutoff = computeAgeOnDate(profile.personal_basics.date_of_birth, cutoffIso);

  let effectiveMaxAge: number | null = elig.age?.max_age ?? null;
  let ageCalculationText: string | null = null;

  // Handle needs_manual_review strictly without guessing Eligible / Not Eligible
  if (elig.eligibility_confidence === 'needs_manual_review') {
    if (computedAgeOnCutoff !== null && elig.age?.max_age != null) {
      ageCalculationText = txt(
        lang,
        `Indicative max age ${elig.age.max_age}; your age on ${cutoffIso}: ${computedAgeOnCutoff} yrs (confirm full rules in official notification)`,
        `संभावित अधिकतम आयु ${elig.age.max_age}; ${cutoffIso} को आपकी आयु: ${computedAgeOnCutoff} वर्ष (सटीक नियम आधिकारिक अधिसूचना में देखें)`
      );
    }
    return {
      jobId: job.id,
      status: 'manual_review',
      matchedRules: [
        txt(
          lang,
          'Eligibility not auto-checked: read the official notification',
          'पात्रता स्वतः जाँची नहीं गई: आधिकारिक अधिसूचना पढ़ें'
        )
      ],
      failedRules: [],
      missingFields: [],
      ageCalculationText,
      effectiveMaxAge,
      computedAgeOnCutoff,
      userFeeInr,
      daysLeft,
      officialDomainVerified
    };
  }

  // 2. Nationality
  if (elig.nationality_allowed && elig.nationality_allowed.length > 0) {
    const userNat = profile.personal_basics.nationality || 'indian';
    if (!elig.nationality_allowed.includes(userNat)) {
      failedRules.push(
        txt(
          lang,
          `Nationality requirement not met (allowed: ${elig.nationality_allowed.join(', ')})`,
          `राष्ट्रीयता पात्रता पूरी नहीं (अनुमत: ${elig.nationality_allowed.join(', ')})`
        )
      );
    } else {
      matchedRules.push(txt(lang, 'Nationality verified (Indian)', 'राष्ट्रीयता मान्य (भारतीय)'));
    }
  }

  // 3. Gender
  if (elig.gender && elig.gender !== 'any') {
    const g = profile.personal_basics.gender;
    if (!g || g === 'prefer_not_to_say') {
      addMissing(missingFields, {
        field: 'personal_basics.gender',
        step: 'personal',
        label: txt(lang, 'Gender', 'लिंग')
      });
    } else if (g !== elig.gender) {
      failedRules.push(
        txt(
          lang,
          `Open only for ${elig.gender} candidates`,
          `यह भर्ती केवल ${elig.gender === 'female' ? 'महिला' : elig.gender === 'male' ? 'पुरुष' : 'ट्रांसजेंडर'} उम्मीदवारों के लिए है`
        )
      );
    } else {
      matchedRules.push(txt(lang, 'Gender criterion matched', 'लिंग मानदंड मान्य'));
    }
  }

  // 4. Marital status
  if (elig.marital_status_allowed && elig.marital_status_allowed.length > 0) {
    const ms = profile.personal_basics.marital_status;
    if (!ms) {
      addMissing(missingFields, {
        field: 'personal_basics.marital_status',
        step: 'personal',
        label: txt(lang, 'Marital status', 'वैवाहिक स्थिति')
      });
    } else if (!elig.marital_status_allowed.includes(ms)) {
      failedRules.push(
        txt(
          lang,
          `Requires marital status: ${elig.marital_status_allowed.join(' / ')}`,
          `आवश्यक वैवाहिक स्थिति: ${elig.marital_status_allowed.join(' / ')}`
        )
      );
    } else {
      matchedRules.push(txt(lang, 'Marital status criterion matched', 'वैवाहिक स्थिति मान्य'));
    }
  }

  // 5. Domicile & Area Type
  const userDomicile = getEffectiveDomicileState(profile);
  if (elig.domicile_state_required) {
    if (!userDomicile) {
      addMissing(missingFields, {
        field: 'location.domicile_state',
        step: 'location',
        label: txt(lang, 'Domicile / resident state', 'निवास / अधिवास राज्य')
      });
    } else if (normalizeToken(userDomicile) !== normalizeToken(elig.domicile_state_required)) {
      failedRules.push(
        txt(
          lang,
          `Requires domicile of ${elig.domicile_state_required} (your domicile: ${userDomicile})`,
          `${elig.domicile_state_required} का निवास प्रमाण आवश्यक (आपका निवास: ${userDomicile})`
        )
      );
    } else {
      matchedRules.push(
        txt(
          lang,
          `Domicile matched (${elig.domicile_state_required})`,
          `निवास राज्य मान्य (${elig.domicile_state_required})`
        )
      );
    }
  } else if (profile.location.state) {
    // General location match acknowledgement for non-restricted jobs
    if (
      job.job_location_states.includes('all_india') ||
      job.job_location_states.some((s) => normalizeToken(s) === normalizeToken(profile.location.state))
    ) {
      matchedRules.push(
        txt(
          lang,
          job.job_location_states.includes('all_india') ? 'All-India open posting' : `Available in ${profile.location.state}`,
          job.job_location_states.includes('all_india') ? 'अखिल भारतीय भर्ती' : `${profile.location.state} में उपलब्ध`
        )
      );
    }
  } else {
    addMissing(missingFields, {
      field: 'location.state',
      step: 'location',
      label: txt(lang, 'Current state', 'वर्तमान राज्य')
    });
  }

  if (elig.area_type_required) {
    if (!profile.location.area_type) {
      addMissing(missingFields, {
        field: 'location.area_type',
        step: 'location',
        label: txt(lang, 'Area type (Urban/Rural)', 'क्षेत्र प्रकार (शहरी/ग्रामीण)')
      });
    } else if (profile.location.area_type !== elig.area_type_required) {
      failedRules.push(
        txt(
          lang,
          `Only for ${elig.area_type_required} area residents`,
          `केवल ${elig.area_type_required === 'rural' ? 'ग्रामीण' : 'शहरी'} क्षेत्र के निवासियों के लिए`
        )
      );
    }
  }

  // 6. Age on cutoff date + agreed relaxation stacking rules
  if (elig.age && (elig.age.min_age != null || elig.age.max_age != null)) {
    if (!profile.personal_basics.date_of_birth || computedAgeOnCutoff === null) {
      addMissing(missingFields, {
        field: 'personal_basics.date_of_birth',
        step: 'personal',
        label: txt(lang, 'Date of birth', 'जन्म तिथि')
      });
    } else {
      const caste = profile.category_and_social_status.caste;
      if (!caste) {
        addMissing(missingFields, {
          field: 'category_and_social_status.caste',
          step: 'social',
          label: txt(lang, 'Caste category', 'जाति श्रेणी')
        });
      }

      const rel = elig.age.relaxations ?? {};
      const catCheck = qualifiesForCategoryRelaxation(profile, job);

      // Compute individual relaxation buckets
      let categoryBonus = 0;
      let categoryLabelEn = '';
      let categoryLabelHi = '';

      if (catCheck.applies) {
        if (caste === 'sc' && (rel.sc ?? 0) > 0) {
          categoryBonus = rel.sc ?? 0;
          categoryLabelEn = 'SC';
          categoryLabelHi = 'SC';
        } else if (caste === 'st' && (rel.st ?? 0) > 0) {
          categoryBonus = rel.st ?? 0;
          categoryLabelEn = 'ST';
          categoryLabelHi = 'ST';
        } else if (caste === 'obc' && (rel.obc_ncl ?? 0) > 0) {
          categoryBonus = rel.obc_ncl ?? 0;
          categoryLabelEn = 'OBC-NCL';
          categoryLabelHi = 'OBC-NCL';
        } else if (caste === 'ews' && (rel.ews ?? 0) > 0) {
          categoryBonus = rel.ews ?? 0;
          categoryLabelEn = 'EWS';
          categoryLabelHi = 'EWS';
        }
      }

      // Non-stacking special statuses (widow / divorced women / state domicile special relaxation)
      const isWidowOrDivorced =
        profile.category_and_social_status.special_statuses.includes('widow') ||
        (profile.personal_basics.gender === 'female' &&
          ['widowed', 'divorced', 'separated'].includes(profile.personal_basics.marital_status));
      const widowBonus = isWidowOrDivorced ? (rel.widow_divorced_women ?? 0) : 0;

      let domicileBonus = 0;
      if (
        rel.domicile_state_relaxation &&
        userDomicile &&
        normalizeToken(userDomicile) === normalizeToken(rel.domicile_state_relaxation.state)
      ) {
        domicileBonus = rel.domicile_state_relaxation.years;
      }

      // Take HIGHEST of Category, Widow/Divorced, and Domicile relaxation (do not stack)
      let primaryBonus = categoryBonus;
      let primaryLabelEn = categoryLabelEn;
      let primaryLabelHi = categoryLabelHi;

      if (widowBonus > primaryBonus) {
        primaryBonus = widowBonus;
        primaryLabelEn = 'Widow/Divorced';
        primaryLabelHi = 'विधवा/तलाकशुदा';
      }
      if (domicileBonus > primaryBonus) {
        primaryBonus = domicileBonus;
        primaryLabelEn = `${rel.domicile_state_relaxation?.state} domicile`;
        primaryLabelHi = `${rel.domicile_state_relaxation?.state} निवास`;
      }

      // Stacking Bucket 2: PwD benchmark >= 40% (stacks with SC/ST/OBC)
      let pwdBonus = 0;
      if (profile.personal_basics.has_disability && profile.personal_basics.benchmark_disability_40_plus && rel.pwd) {
        const dtype = profile.personal_basics.disability_type ?? 'default';
        pwdBonus = rel.pwd[dtype] ?? rel.pwd.default ?? 0;
      }

      // Stacking Bucket 3: Ex-Serviceman (stacks with SC/ST/OBC)
      const isExServiceman = profile.category_and_social_status.special_statuses.includes('ex_serviceman');
      const esmBonus = isExServiceman ? (rel.ex_serviceman ?? 0) : 0;

      const totalRelaxation = primaryBonus + pwdBonus + esmBonus;
      effectiveMaxAge = elig.age.max_age != null ? elig.age.max_age + totalRelaxation : null;

      // Check if missing OBC/PwD details would decide borderline age
      if (elig.age.max_age != null && computedAgeOnCutoff > elig.age.max_age) {
        if (catCheck.obcPendingInfo && (rel.obc_ncl ?? 0) > 0) {
          if (profile.category_and_social_status.obc_creamy_layer === null) {
            addMissing(missingFields, {
              field: 'category_and_social_status.obc_creamy_layer',
              step: 'social',
              label: txt(lang, 'OBC creamy layer status', 'OBC क्रीमी लेयर स्थिति')
            });
          }
          if (job.level === 'central' && profile.category_and_social_status.obc_list === null) {
            addMissing(missingFields, {
              field: 'category_and_social_status.obc_list',
              step: 'social',
              label: txt(lang, 'OBC list type (Central/State)', 'OBC सूची (केंद्रीय/राज्य)')
            });
          }
        }
        if (
          profile.personal_basics.has_disability &&
          profile.personal_basics.disability_percentage === null &&
          rel.pwd
        ) {
          addMissing(missingFields, {
            field: 'personal_basics.disability_percentage',
            step: 'personal',
            label: txt(lang, 'Disability percentage', 'दिव्यांगता प्रतिशत')
          });
        }
      }

      // Build human-readable age calculation breakdown
      if (effectiveMaxAge !== null && elig.age.max_age != null) {
        const partsEn: string[] = [`Max age ${elig.age.max_age}`];
        const partsHi: string[] = [`अधिकतम आयु ${elig.age.max_age}`];
        if (primaryBonus > 0) {
          partsEn.push(`+ ${primaryBonus} (${primaryLabelEn})`);
          partsHi.push(`+ ${primaryBonus} (${primaryLabelHi})`);
        }
        if (pwdBonus > 0) {
          partsEn.push(`+ ${pwdBonus} (PwD 40%+)`);
          partsHi.push(`+ ${pwdBonus} (दिव्यांग 40%+)`);
        }
        if (esmBonus > 0) {
          partsEn.push(`+ ${esmBonus} (ESM)`);
          partsHi.push(`+ ${esmBonus} (भूतपूर्व सैनिक)`);
        }
        const eqEn = totalRelaxation > 0 ? ` = ${effectiveMaxAge}` : '';
        const eqHi = totalRelaxation > 0 ? ` = ${effectiveMaxAge}` : '';
        ageCalculationText = txt(
          lang,
          `${partsEn.join(' ')}${eqEn} yrs; your age on ${cutoffIso}: ${computedAgeOnCutoff} yrs`,
          `${partsHi.join(' ')}${eqHi} वर्ष; ${cutoffIso} को आपकी आयु: ${computedAgeOnCutoff} वर्ष`
        );
      } else if (elig.age.min_age != null) {
        ageCalculationText = txt(
          lang,
          `Min age ${elig.age.min_age} yrs; your age on ${cutoffIso}: ${computedAgeOnCutoff} yrs`,
          `न्यूनतम आयु ${elig.age.min_age} वर्ष; ${cutoffIso} को आपकी आयु: ${computedAgeOnCutoff} वर्ष`
        );
      }

      if (elig.age.min_age != null && computedAgeOnCutoff < elig.age.min_age) {
        failedRules.push(
          txt(
            lang,
            `Below minimum age (${computedAgeOnCutoff} < ${elig.age.min_age} as on ${cutoffIso})`,
            `न्यूनतम आयु से कम (${cutoffIso} को ${computedAgeOnCutoff} वर्ष, आवश्यक ${elig.age.min_age} वर्ष)`
          )
        );
      } else if (effectiveMaxAge != null && computedAgeOnCutoff > effectiveMaxAge) {
        let extraReasonEn = '';
        let extraReasonHi = '';
        if (catCheck.reasonNonApplicable === 'creamy_layer') {
          extraReasonEn = ' (OBC creamy layer ineligible for relaxation)';
          extraReasonHi = ' (OBC क्रीमी लेयर को आयु छूट लागू नहीं)';
        } else if (catCheck.reasonNonApplicable === 'obc_state_list') {
          extraReasonEn = ' (State-only OBC treated as General for Central jobs)';
          extraReasonHi = ' (केंद्रीय नौकरी में राज्य-सीमित OBC को सामान्य माना जाता है)';
        } else if (catCheck.reasonNonApplicable === 'domicile_mismatch') {
          extraReasonEn = ' (Category relaxation limited to state domicile holders)';
          extraReasonHi = ' (आयु छूट केवल राज्य के मूल निवासियों के लिए लागू)';
        }
        if (
          profile.personal_basics.has_disability &&
          profile.personal_basics.disability_percentage !== null &&
          !profile.personal_basics.benchmark_disability_40_plus
        ) {
          extraReasonEn += ' (Disability < 40% benchmark)';
          extraReasonHi += ' (दिव्यांगता 40% मानक से कम)';
        }
        failedRules.push(
          txt(
            lang,
            `Exceeds max age limit: ${ageCalculationText}${extraReasonEn}`,
            `अधिकतम आयु सीमा से अधिक: ${ageCalculationText}${extraReasonHi}`
          )
        );
      } else if (ageCalculationText) {
        matchedRules.push(ageCalculationText);
      }
    }
  }

  // 7. Education, Stream, Score, Final-year, Certifications
  const qualRule = elig.qualification;
  if (qualRule) {
    const userQual = profile.education.highest_qualification;
    let qualPassedViaFinalYear = false;

    if (qualRule.minimum_level) {
      if (!userQual) {
        addMissing(missingFields, {
          field: 'education.highest_qualification',
          step: 'education',
          label: txt(lang, 'Highest qualification', 'उच्चतम शैक्षिक योग्यता')
        });
      } else {
        const directPass = meetsQualificationLevel(
          userQual,
          qualRule.minimum_level,
          profile.education.stream_or_subject
        );

        if (directPass) {
          matchedRules.push(
            txt(
              lang,
              `Qualification met (${QUAL_LABELS[qualRule.minimum_level].en} or higher)`,
              `योग्यता पूर्ण (${QUAL_LABELS[qualRule.minimum_level].hi} या अधिक)`
            )
          );
        } else if (
          profile.education.currently_studying &&
          isOneStepBelowForCurrentStudy(
            userQual,
            qualRule.minimum_level,
            profile.education.current_course
          )
        ) {
          const explicitFinal = isFinalYearExplicit(
            profile.education.current_study_year,
            profile.education.current_course
          );
          if (explicitFinal && qualRule.final_year_allowed) {
            qualPassedViaFinalYear = true;
            matchedRules.push(
              txt(
                lang,
                `Final-year appearing candidate eligible for ${QUAL_LABELS[qualRule.minimum_level].en}`,
                `अंतिम वर्ष में अध्ययनरत उम्मीदवार ${QUAL_LABELS[qualRule.minimum_level].hi} हेतु पात्र`
              )
            );
          } else {
            addMissing(missingFields, {
              field: 'education.current_study_year',
              step: 'education',
              label: txt(
                lang,
                `Currently studying toward ${QUAL_LABELS[qualRule.minimum_level].en}: confirm final-year completion before cut-off`,
                `वर्तमान में ${QUAL_LABELS[qualRule.minimum_level].hi} हेतु अध्ययनरत: अंतिम वर्ष स्थिति की पुष्टि करें`
              )
            });
          }
        } else {
          failedRules.push(
            txt(
              lang,
              `Requires minimum ${QUAL_LABELS[qualRule.minimum_level].en} (yours: ${QUAL_LABELS[userQual].en})`,
              `न्यूनतम ${QUAL_LABELS[qualRule.minimum_level].hi} आवश्यक (आपकी योग्यता: ${QUAL_LABELS[userQual].hi})`
            )
          );
        }
      }
    }

    // Stream / Subject check
    if (qualRule.allowed_streams && qualRule.allowed_streams.length > 0) {
      const candidateStream = qualPassedViaFinalYear
        ? profile.education.current_course || profile.education.stream_or_subject
        : profile.education.stream_or_subject;
      if (!candidateStream.trim()) {
        addMissing(missingFields, {
          field: 'education.stream_or_subject',
          step: 'education',
          label: txt(lang, 'Stream / subject', 'विषय / संकाय')
        });
      } else if (!matchesAllowedStreams(candidateStream, qualRule.allowed_streams)) {
        failedRules.push(
          txt(
            lang,
            `Requires stream: ${qualRule.allowed_streams.join(' / ')} (yours: ${candidateStream})`,
            `आवश्यक विषय: ${qualRule.allowed_streams.join(' / ')} (आपका: ${candidateStream})`
          )
        );
      } else {
        matchedRules.push(
          txt(lang, `Stream matched (${candidateStream})`, `विषय मान्य (${candidateStream})`)
        );
      }
    }

    // Minimum percentage / CGPA check
    if (qualRule.minimum_percentage != null) {
      if (profile.education.score_mode === 'percentage') {
        if (profile.education.percentage === null) {
          addMissing(missingFields, {
            field: 'education.percentage',
            step: 'education',
            label: txt(lang, 'Percentage marks (%)', 'प्रतिशत अंक (%)')
          });
        } else if (profile.education.percentage < qualRule.minimum_percentage) {
          failedRules.push(
            txt(
              lang,
              `Minimum ${qualRule.minimum_percentage}% marks required (yours: ${profile.education.percentage}%)`,
              `न्यूनतम ${qualRule.minimum_percentage}% अंक आवश्यक (आपके: ${profile.education.percentage}%)`
            )
          );
        } else {
          matchedRules.push(
            txt(
              lang,
              `Minimum marks met (${profile.education.percentage}% >= ${qualRule.minimum_percentage}%)`,
              `न्यूनतम अंक मान्य (${profile.education.percentage}% >= ${qualRule.minimum_percentage}%)`
            )
          );
        }
      } else {
        // score_mode === 'cgpa'
        if (profile.education.cgpa === null) {
          addMissing(missingFields, {
            field: 'education.cgpa',
            step: 'education',
            label: txt(lang, 'CGPA score', 'CGPA अंक')
          });
        } else if (qualRule.cgpa_conversion_formula) {
          const { multiplier, offset = 0 } = qualRule.cgpa_conversion_formula;
          const converted = Number((profile.education.cgpa * multiplier + offset).toFixed(2));
          if (converted < qualRule.minimum_percentage) {
            failedRules.push(
              txt(
                lang,
                `Converted CGPA ${converted}% is below minimum ${qualRule.minimum_percentage}%`,
                `परिवर्तित CGPA ${converted}% न्यूनतम ${qualRule.minimum_percentage}% से कम है`
              )
            );
          } else {
            matchedRules.push(
              txt(
                lang,
                `CGPA ${profile.education.cgpa} (~${converted}%) meets ${qualRule.minimum_percentage}% requirement`,
                `CGPA ${profile.education.cgpa} (~${converted}%) न्यूनतम ${qualRule.minimum_percentage}% मानक पूरा करता है`
              )
            );
          }
        } else {
          // Agreed Rule #3: return 'maybe' if job gives no conversion formula
          addMissing(missingFields, {
            field: 'education.percentage',
            step: 'education',
            label: txt(
              lang,
              `Percentage marks (${qualRule.minimum_percentage}% min required; switch to % mode using your university CGPA formula)`,
              `प्रतिशत अंक (${qualRule.minimum_percentage}% आवश्यक; विश्वविद्यालय सूत्र से % दर्ज करें)`
            )
          });
        }
      }
    }

    // Required certifications
    if (qualRule.required_certifications && qualRule.required_certifications.length > 0) {
      const missingCerts = qualRule.required_certifications.filter((c) => !hasCertification(profile, c));
      if (missingCerts.length > 0) {
        failedRules.push(
          txt(
            lang,
            `Missing required certification(s): ${missingCerts.join(', ')}`,
            `आवश्यक प्रमाणपत्र उपलब्ध नहीं: ${missingCerts.join(', ')}`
          )
        );
      } else {
        matchedRules.push(
          txt(
            lang,
            `Certification met (${qualRule.required_certifications.join(', ')})`,
            `प्रमाणपत्र मान्य (${qualRule.required_certifications.join(', ')})`
          )
        );
      }
    }
  }

  // 8. Physical standards (optional section #7 — missing returns 'maybe')
  const phys = elig.physical_standards;
  if (phys) {
    const isFemale = profile.personal_basics.gender === 'female';
    const minHeight = isFemale
      ? (phys.min_height_cm_female ?? phys.min_height_cm_male)
      : (phys.min_height_cm_male ?? phys.min_height_cm_female);

    if (minHeight != null) {
      const h = profile.job_specific_extras.height_cm;
      if (h === null) {
        addMissing(missingFields, {
          field: 'job_specific_extras.height_cm',
          step: 'extras',
          label: txt(lang, 'Height (cm)', 'ऊँचाई (सेमी)')
        });
      } else if (h < minHeight) {
        failedRules.push(
          txt(
            lang,
            `Minimum height ${minHeight} cm required (yours: ${h} cm)`,
            `न्यूनतम ऊँचाई ${minHeight} सेमी आवश्यक (आपकी: ${h} सेमी)`
          )
        );
      } else {
        matchedRules.push(
          txt(lang, `Height criterion met (${h} cm >= ${minHeight} cm)`, `ऊँचाई मान्य (${h} सेमी >= ${minHeight} सेमी)`)
        );
      }
    }

    const minWeight = isFemale
      ? (phys.min_weight_kg_female ?? phys.min_weight_kg_male)
      : (phys.min_weight_kg_male ?? phys.min_weight_kg_female);

    if (minWeight != null) {
      const w = profile.job_specific_extras.weight_kg;
      if (w === null) {
        addMissing(missingFields, {
          field: 'job_specific_extras.weight_kg',
          step: 'extras',
          label: txt(lang, 'Weight (kg)', 'वज़न (किग्रा)')
        });
      } else if (w < minWeight) {
        failedRules.push(
          txt(
            lang,
            `Minimum weight ${minWeight} kg required (yours: ${w} kg)`,
            `न्यूनतम वज़न ${minWeight} किग्रा आवश्यक (आपका: ${w} किग्रा)`
          )
        );
      }
    }

    if (!isFemale && (phys.min_chest_normal_cm_male != null || phys.min_chest_expanded_cm_male != null)) {
      const cn = profile.job_specific_extras.chest_normal_cm;
      const ce = profile.job_specific_extras.chest_expanded_cm;
      if (cn === null || ce === null) {
        addMissing(missingFields, {
          field: 'job_specific_extras.chest_normal_cm',
          step: 'extras',
          label: txt(lang, 'Chest measurement (normal & expanded cm)', 'सीना माप (सामान्य और फुलाकर सेमी)')
        });
      } else {
        if (phys.min_chest_normal_cm_male != null && cn < phys.min_chest_normal_cm_male) {
          failedRules.push(
            txt(
              lang,
              `Minimum normal chest ${phys.min_chest_normal_cm_male} cm required (yours: ${cn} cm)`,
              `न्यूनतम सामान्य सीना ${phys.min_chest_normal_cm_male} सेमी आवश्यक (आपका: ${cn} सेमी)`
            )
          );
        } else if (phys.min_chest_expanded_cm_male != null && ce < phys.min_chest_expanded_cm_male) {
          failedRules.push(
            txt(
              lang,
              `Minimum expanded chest ${phys.min_chest_expanded_cm_male} cm required (yours: ${ce} cm)`,
              `फुलाकर न्यूनतम सीना ${phys.min_chest_expanded_cm_male} सेमी आवश्यक (आपका: ${ce} सेमी)`
            )
          );
        } else {
          matchedRules.push(
            txt(lang, 'Chest measurement criterion met', 'सीना माप मानदंड मान्य')
          );
        }
      }
    }

    if (phys.medical_standard_required) {
      const fit = profile.job_specific_extras.physical_fitness_met;
      if (fit === null || fit === 'not_sure') {
        addMissing(missingFields, {
          field: 'job_specific_extras.physical_fitness_met',
          step: 'extras',
          label: txt(lang, 'Medical & physical fitness confirmation', 'शारीरिक/चिकित्सा फिटनेस स्थिति')
        });
      } else if (fit === 'no') {
        failedRules.push(
          txt(
            lang,
            'Does not meet required medical/physical standards',
            'निर्धारित चिकित्सा / शारीरिक मानक पूरे नहीं'
          )
        );
      } else {
        matchedRules.push(
          txt(lang, 'Medical fitness standard confirmed', 'चिकित्सा फिटनेस मानक पुष्ट')
        );
      }
    }
  }

  // 9. Attempts limit (optional section #7 — missing returns 'maybe')
  if (elig.attempts_limit) {
    const caste: CasteCode | '' = profile.category_and_social_status.caste;
    const catCheck = qualifiesForCategoryRelaxation(profile, job);
    let maxAttempts: number | null | undefined = elig.attempts_limit.general;

    if (
      profile.personal_basics.has_disability &&
      profile.personal_basics.benchmark_disability_40_plus &&
      elig.attempts_limit.pwd_general !== undefined
    ) {
      if (caste === 'sc' || caste === 'st') {
        maxAttempts = elig.attempts_limit[caste] ?? null;
      } else {
        maxAttempts = elig.attempts_limit.pwd_general;
      }
    } else if (catCheck.applies && caste && caste !== 'general') {
      maxAttempts = elig.attempts_limit[caste];
    }

    if (maxAttempts !== null && maxAttempts !== undefined) {
      const used = profile.job_specific_extras.attempts_used;
      if (used === null) {
        addMissing(missingFields, {
          field: 'job_specific_extras.attempts_used',
          step: 'extras',
          label: txt(
            lang,
            `Attempts already used for ${elig.attempts_limit.exam_name}`,
            `${elig.attempts_limit.exam_name} में अब तक उपयोग किए गए प्रयास`
          )
        });
      } else if (used >= maxAttempts) {
        failedRules.push(
          txt(
            lang,
            `Attempt limit reached (${used}/${maxAttempts} used for ${elig.attempts_limit.exam_name})`,
            `प्रयास सीमा समाप्त (${elig.attempts_limit.exam_name}: ${used}/${maxAttempts} उपयोग)`
          )
        );
      } else {
        matchedRules.push(
          txt(
            lang,
            `${maxAttempts - used} attempt(s) remaining (${used}/${maxAttempts} used)`,
            `${maxAttempts - used} प्रयास शेष (${used}/${maxAttempts} उपयोग)`
          )
        );
      }
    } else if (caste === 'sc' || caste === 'st') {
      matchedRules.push(
        txt(lang, 'Unlimited attempts available for SC/ST category', 'SC/ST श्रेणी के लिए असीमित प्रयास उपलब्ध')
      );
    }
  }

  // 10. Languages & local state language requirement
  if (elig.languages_required && elig.languages_required.length > 0) {
    const known = profile.job_specific_extras.languages_known;
    if (!known || known.length === 0) {
      addMissing(missingFields, {
        field: 'job_specific_extras.languages_known',
        step: 'extras',
        label: txt(lang, 'Languages known', 'ज्ञात भाषाएँ')
      });
    } else {
      const missingLangs = elig.languages_required.filter((l) => !known.includes(l));
      if (missingLangs.length > 0) {
        failedRules.push(
          txt(
            lang,
            `Requires language(s): ${missingLangs.join(', ')}`,
            `आवश्यक भाषा(एँ): ${missingLangs.join(', ')}`
          )
        );
      }
    }
  }

  if (elig.local_language_required) {
    const canReadWrite = profile.job_specific_extras.can_read_write_local_language;
    if (canReadWrite === null) {
      addMissing(missingFields, {
        field: 'job_specific_extras.can_read_write_local_language',
        step: 'extras',
        label: txt(lang, 'Local state language proficiency (read/write)', 'स्थानीय राज्य भाषा पढ़ना/लिखना')
      });
    } else if (!canReadWrite) {
      failedRules.push(
        txt(
          lang,
          'Requires proficiency in reading/writing local state language',
          'स्थानीय राज्य भाषा पढ़ना व लिखना आवश्यक है'
        )
      );
    } else {
      matchedRules.push(
        txt(lang, 'Local language requirement met', 'स्थानीय भाषा मानदंड पूर्ण')
      );
    }
  }

  // Never mark Eligible unless every checkable rule passed and zero fields are missing
  let status: JobEvaluationResult['status'];
  if (failedRules.length > 0) {
    status = 'not_eligible';
  } else if (missingFields.length > 0) {
    status = 'maybe';
  } else {
    status = 'eligible';
  }

  return {
    jobId: job.id,
    status,
    matchedRules,
    failedRules,
    missingFields,
    ageCalculationText,
    effectiveMaxAge,
    computedAgeOnCutoff,
    userFeeInr,
    daysLeft,
    officialDomainVerified
  };
}
