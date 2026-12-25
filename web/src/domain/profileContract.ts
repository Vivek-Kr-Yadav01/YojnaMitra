import { computeAge, createEmptyProfile, type AppLanguage, type UserProfile } from './types';

export type GenderCode = 'male' | 'female' | 'transgender' | 'prefer_not_to_say';
export type MaritalStatusCode = 'unmarried' | 'married' | 'widowed' | 'divorced' | 'separated';
export type NationalityCode = 'indian' | 'oci' | 'other';
export type ReligionCode =
  | 'none'
  | 'hindu'
  | 'muslim'
  | 'christian'
  | 'sikh'
  | 'buddhist'
  | 'jain'
  | 'parsi'
  | 'other';
export type DisabilityTypeCode =
  | 'locomotor'
  | 'visual'
  | 'hearing'
  | 'speech'
  | 'intellectual'
  | 'multiple'
  | 'other';

export type CasteCode = 'general' | 'ews' | 'obc' | 'sc' | 'st';
export type ObcListCode = 'central' | 'state';
export type MinorityCommunityCode = 'muslim' | 'christian' | 'sikh' | 'buddhist' | 'jain' | 'parsi';
export type SpecialStatusCode =
  | 'ex_serviceman'
  | 'widow'
  | 'orphan'
  | 'single_mother'
  | 'transgender'
  | 'freedom_fighter_dependent'
  | 'bpl_card_holder'
  | 'none';

export type AreaTypeCode = 'urban' | 'rural';
export type QualificationCode =
  | '8th'
  | '10th'
  | '12th'
  | 'iti'
  | 'diploma'
  | 'graduate'
  | 'post_graduate'
  | 'phd';
export type ScoreModeCode = 'percentage' | 'cgpa';
export type CertificationCode =
  | 'ctet'
  | 'state_tet'
  | 'net'
  | 'gate'
  | 'nursing_reg'
  | 'ccc'
  | 'apprenticeship'
  | 'driving_license'
  | 'other';

export type EmploymentStatusCode =
  | 'student'
  | 'unemployed'
  | 'employed'
  | 'self_employed'
  | 'farmer'
  | 'unorganised_worker';

export type RationCardCode = 'aay' | 'phh' | 'other' | 'none';
export type LandUnitCode = 'acre' | 'hectare' | 'bigha';
export type MedicalStandardCode = 'yes' | 'no' | 'not_sure';
export type KnownLanguageCode =
  | 'hindi'
  | 'english'
  | 'urdu'
  | 'bengali'
  | 'tamil'
  | 'telugu'
  | 'marathi'
  | 'gujarati'
  | 'kannada'
  | 'malayalam'
  | 'punjabi'
  | 'odia'
  | 'assamese';

/**
 * Canonical 7-section citizen profile JSON contract (snake_case keys, language-independent codes).
 */
export interface ExtractedProfilePayload {
  schema_version: '2.0';
  preferred_language: AppLanguage;
  consent_accepted: boolean;
  submitted_at: string | null;

  personal_basics: {
    full_name: string;
    date_of_birth: string;
    age: number | null;
    gender: GenderCode | '';
    marital_status: MaritalStatusCode | '';
    nationality: NationalityCode;
    religion: ReligionCode;
    has_disability: boolean;
    disability_type: DisabilityTypeCode | null;
    disability_percentage: number | null;
    benchmark_disability_40_plus: boolean;
  };

  category_and_social_status: {
    caste: CasteCode | '';
    obc_list: ObcListCode | null;
    obc_creamy_layer: boolean | null;
    is_minority: boolean;
    minority_community: MinorityCommunityCode | null;
    special_statuses: SpecialStatusCode[];
  };

  location: {
    village?: string;
    state: string;
    district: string;
    area_type: AreaTypeCode | '';
    domicile_same_as_current: boolean;
    domicile_state: string;
  };

  education: {
    highest_qualification: QualificationCode | '';
    stream_or_subject: string;
    score_mode: ScoreModeCode;
    percentage: number | null;
    cgpa: number | null;
    passing_year: number | null;
    currently_studying: boolean;
    current_course: string | null;
    current_study_year: string | null;
    certifications: CertificationCode[];
    other_certification: string | null;
  };

  employment_and_income: {
    employment_status: EmploymentStatusCode | '';
    occupation_sector: string;
    annual_family_income_inr: number | null;
    work_experience_years: number | null;
    work_experience_field: string;
    in_epfo_esic: boolean;
    is_govt_employee: boolean;
  };

  household: {
    family_size: number | null;
    dependents_count: number | null;
    children_count: number | null;
    daughters_count: number | null;
    owns_house: boolean;
    owns_pucca_house: boolean | null;
    ration_card_type: RationCardCode;
    owns_land: boolean;
    land_size: number | null;
    land_unit: LandUnitCode | null;
    has_lpg_connection: boolean;
    has_bank_account: boolean;
  };

  job_specific_extras: {
    height_cm: number | null;
    weight_kg: number | null;
    chest_normal_cm: number | null;
    chest_expanded_cm: number | null;
    vision: string;
    wears_spectacles: boolean | null;
    physical_fitness_met: MedicalStandardCode | null;
    exam_name: string;
    attempts_used: number | null;
    languages_known: KnownLanguageCode[];
    can_read_write_local_language: boolean | null;
  };
}

const DEVANAGARI_DIGITS = '०१२३४५६७८९';

/**
 * Converts Devanagari digits (०-९) to ASCII (0-9) and strips commas/spaces.
 */
export function normalizeIndicDigits(raw: string): string {
  let out = '';
  for (const ch of raw) {
    const idx = DEVANAGARI_DIGITS.indexOf(ch);
    if (idx !== -1) out += String(idx);
    else if (ch !== ',' && ch !== ' ' && ch !== '₹') out += ch;
  }
  return out;
}

export function parseIndicNumber(raw: string): number | null {
  const norm = normalizeIndicDigits(raw).trim();
  if (!norm) return null;
  const num = Number(norm);
  return Number.isFinite(num) ? num : null;
}

export function parseIndicInt(raw: string): number | null {
  const norm = normalizeIndicDigits(raw).trim();
  if (!norm || !/^-?\d+$/.test(norm)) return null;
  const num = Number.parseInt(norm, 10);
  return Number.isFinite(num) ? num : null;
}

/**
 * Formats INR using Indian numbering system (1,80,000) plus Lakh/Crore helper label.
 */
export function formatIndianCurrency(amount: number, lang: AppLanguage): string {
  const formatted = new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0
  }).format(amount);

  if (amount >= 10_000_000) {
    const cr = (amount / 10_000_000).toFixed(2).replace(/\.00$/, '');
    return `${formatted} (${cr} ${lang === 'hi' ? 'करोड़' : 'Crore'})`;
  }
  if (amount >= 100_000) {
    const lakh = (amount / 100_000).toFixed(2).replace(/\.00$/, '');
    return `${formatted} (${lakh} ${lang === 'hi' ? 'लाख' : 'Lakh'})`;
  }
  return formatted;
}

export function createEmptyExtractedProfile(
  lang: AppLanguage = 'en'
): ExtractedProfilePayload {
  return {
    schema_version: '2.0',
    preferred_language: lang,
    consent_accepted: false,
    submitted_at: null,
    personal_basics: {
      full_name: '',
      date_of_birth: '',
      age: null,
      gender: '',
      marital_status: '',
      nationality: 'indian',
      religion: 'none',
      has_disability: false,
      disability_type: null,
      disability_percentage: null,
      benchmark_disability_40_plus: false
    },
    category_and_social_status: {
      caste: '',
      obc_list: null,
      obc_creamy_layer: null,
      is_minority: false,
      minority_community: null,
      special_statuses: []
    },
    location: {
      village: '',
      state: '',
      district: '',
      area_type: '',
      domicile_same_as_current: true,
      domicile_state: ''
    },
    education: {
      highest_qualification: '',
      stream_or_subject: '',
      score_mode: 'percentage',
      percentage: null,
      cgpa: null,
      passing_year: null,
      currently_studying: false,
      current_course: null,
      current_study_year: null,
      certifications: [],
      other_certification: null
    },
    employment_and_income: {
      employment_status: '',
      occupation_sector: '',
      annual_family_income_inr: null,
      work_experience_years: null,
      work_experience_field: '',
      in_epfo_esic: false,
      is_govt_employee: false
    },
    household: {
      family_size: null,
      dependents_count: null,
      children_count: null,
      daughters_count: null,
      owns_house: false,
      owns_pucca_house: null,
      ration_card_type: 'none',
      owns_land: false,
      land_size: null,
      land_unit: null,
      has_lpg_connection: false,
      has_bank_account: true
    },
    job_specific_extras: {
      height_cm: null,
      weight_kg: null,
      chest_normal_cm: null,
      chest_expanded_cm: null,
      vision: '',
      wears_spectacles: null,
      physical_fitness_met: null,
      exam_name: '',
      attempts_used: null,
      languages_known: [],
      can_read_write_local_language: null
    }
  };
}

/**
 * Backward-compatible migration: loads an old UserProfile into the new 7-section contract.
 */
export function migrateLegacyToExtracted(legacy: UserProfile): ExtractedProfilePayload {
  const base = createEmptyExtractedProfile(legacy.preferredLanguage || 'en');

  const genderMap: Record<string, GenderCode> = {
    male: 'male',
    female: 'female',
    transgender: 'transgender'
  };
  const maritalMap: Record<string, MaritalStatusCode> = {
    single: 'unmarried',
    unmarried: 'unmarried',
    married: 'married',
    widowed: 'widowed',
    divorced: 'divorced',
    separated: 'separated'
  };
  const casteMap: Record<string, CasteCode> = {
    general: 'general',
    ews: 'ews',
    obc: 'obc',
    sc: 'sc',
    st: 'st'
  };
  const qualMap: Record<string, QualificationCode> = {
    'below 10th': '8th',
    '8th': '8th',
    '10th': '10th',
    '12th': '12th',
    iti: 'iti',
    diploma: 'diploma',
    ug: 'graduate',
    graduate: 'graduate',
    pg: 'post_graduate',
    'post-graduate': 'post_graduate',
    phd: 'phd'
  };
  const empMap: Record<string, EmploymentStatusCode> = {
    student: 'student',
    unemployed: 'unemployed',
    farmer: 'farmer',
    'self-employed': 'self_employed',
    'business owner': 'self_employed',
    artisan: 'unorganised_worker',
    'street vendor': 'unorganised_worker',
    'daily wage': 'unorganised_worker',
    'salaried-govt': 'employed',
    'salaried-private': 'employed',
    homemaker: 'unemployed',
    retired: 'unemployed'
  };
  const rationMap: Record<string, RationCardCode> = {
    aay: 'aay',
    phh: 'phh',
    bpl: 'phh',
    other: 'other',
    none: 'none'
  };

  const specialStatuses: SpecialStatusCode[] = [];
  if (legacy.exServiceman) specialStatuses.push('ex_serviceman');
  if (legacy.singleWomanOrWidow) specialStatuses.push('widow');
  if (legacy.orphan) specialStatuses.push('orphan');
  if (legacy.bplCard) specialStatuses.push('bpl_card_holder');
  if (legacy.gender.toLowerCase() === 'transgender') specialStatuses.push('transgender');

  const ownsHouse = legacy.houseOwnership === 'Pucca' || legacy.houseOwnership === 'Kutcha';
  const ownsPucca =
    legacy.houseOwnership === 'Pucca' ? true : legacy.houseOwnership === 'Kutcha' ? false : null;
  const ownsLand = legacy.landHoldingAcres !== null && legacy.landHoldingAcres > 0;

  return {
    ...base,
    consent_accepted: legacy.consentAccepted,
    personal_basics: {
      ...base.personal_basics,
      full_name: legacy.fullName,
      date_of_birth: legacy.dobIso,
      age: computeAge(legacy.dobIso),
      gender: genderMap[legacy.gender.toLowerCase()] ?? '',
      marital_status: maritalMap[legacy.maritalStatus.toLowerCase()] ?? '',
      religion: (legacy.religion.toLowerCase() as ReligionCode) || 'none',
      has_disability: legacy.hasDisability ?? false,
      disability_type: legacy.hasDisability ? 'other' : null,
      disability_percentage: legacy.disabilityPercent,
      benchmark_disability_40_plus:
        (legacy.hasDisability ?? false) && (legacy.disabilityPercent ?? 0) >= 40
    },
    category_and_social_status: {
      ...base.category_and_social_status,
      caste: casteMap[legacy.category.toLowerCase()] ?? '',
      obc_list: legacy.category.toLowerCase() === 'obc' ? 'central' : null,
      obc_creamy_layer: legacy.category.toLowerCase() === 'obc' ? false : null,
      is_minority: legacy.minorityStatus ?? false,
      special_statuses: specialStatuses
    },
    location: {
      ...base.location,
      village: legacy.village ?? '',
      state: legacy.state,
      district: legacy.district,
      area_type:
        legacy.areaType.toLowerCase() === 'urban'
          ? 'urban'
          : legacy.areaType.toLowerCase() === 'rural'
          ? 'rural'
          : '',
      domicile_same_as_current: true,
      domicile_state: legacy.state
    },
    education: {
      ...base.education,
      highest_qualification: qualMap[legacy.highestQualification.toLowerCase()] ?? '',
      stream_or_subject: legacy.educationStream,
      percentage: legacy.lastExamPercent,
      currently_studying: legacy.currentlyStudying ?? false
    },
    employment_and_income: {
      ...base.employment_and_income,
      employment_status: empMap[legacy.occupation.toLowerCase()] ?? '',
      occupation_sector: legacy.occupation,
      annual_family_income_inr: legacy.annualIncome,
      work_experience_years: legacy.experienceYears,
      is_govt_employee: legacy.occupation === 'Salaried-Govt'
    },
    household: {
      ...base.household,
      daughters_count: legacy.girlChildInFamily ? 1 : null,
      owns_house: ownsHouse,
      owns_pucca_house: ownsPucca,
      ration_card_type: rationMap[legacy.rationCardType.toLowerCase()] ?? (legacy.bplCard ? 'phh' : 'none'),
      owns_land: ownsLand,
      land_size: ownsLand ? legacy.landHoldingAcres : null,
      land_unit: ownsLand ? 'acre' : null
    }
  };
}

/**
 * Projects the 7-section ExtractedProfilePayload back onto UserProfile so EligibilityEngine works seamlessly.
 */
export function extractedToLegacyUserProfile(
  payload: ExtractedProfilePayload,
  existing?: Partial<UserProfile>
): UserProfile {
  const genderToLegacy: Record<string, string> = {
    male: 'Male',
    female: 'Female',
    transgender: 'Transgender',
    prefer_not_to_say: ''
  };
  const maritalToLegacy: Record<string, string> = {
    unmarried: 'Single',
    married: 'Married',
    widowed: 'Widowed',
    divorced: 'Divorced',
    separated: 'Divorced'
  };
  const casteToLegacy: Record<string, string> = {
    general: 'General',
    ews: 'EWS',
    obc: 'OBC',
    sc: 'SC',
    st: 'ST'
  };
  const qualToLegacy: Record<string, string> = {
    '8th': 'Below 10th',
    '10th': '10th',
    '12th': '12th',
    iti: 'ITI',
    diploma: 'Diploma',
    graduate: 'UG',
    post_graduate: 'PG',
    phd: 'PhD'
  };
  const empToLegacy: Record<string, string> = {
    student: 'Student',
    unemployed: 'Unemployed',
    employed: payload.employment_and_income.is_govt_employee
      ? 'Salaried-Govt'
      : 'Salaried-Private',
    self_employed: 'Self-Employed',
    farmer: 'Farmer',
    unorganised_worker: 'Daily Wage'
  };

  // Preserve granular legacy occupations (Artisan, Street Vendor, Business Owner, Homemaker) if sector matches
  const sectorRaw = payload.employment_and_income.occupation_sector.trim();
  const knownSpecificOccupations = ['Artisan', 'Street Vendor', 'Business Owner', 'Homemaker', 'Retired'];
  const matchedSpecific = knownSpecificOccupations.find(
    (occ) => occ.toLowerCase() === sectorRaw.toLowerCase()
  );

  // Convert land size to acres for EligibilityEngine
  let landAcres: number | null = null;
  if (payload.household.owns_land && payload.household.land_size !== null) {
    const rawSize = payload.household.land_size;
    if (payload.household.land_unit === 'hectare') landAcres = Number((rawSize * 2.47105).toFixed(2));
    else if (payload.household.land_unit === 'bigha') landAcres = Number((rawSize * 0.625).toFixed(2));
    else landAcres = rawSize;
  }

  // Convert CGPA to approximate percentage if percentage not explicitly provided
  const effectivePercent =
    payload.education.score_mode === 'percentage'
      ? payload.education.percentage
      : payload.education.cgpa !== null
      ? Number((payload.education.cgpa * 9.5).toFixed(1))
      : null;

  const special = new Set(payload.category_and_social_status.special_statuses);
  const rationMap: Record<RationCardCode, string> = {
    aay: 'AAY',
    phh: 'PHH',
    other: 'None',
    none: 'None'
  };

  const houseOwnership = !payload.household.owns_house
    ? 'None'
    : payload.household.owns_pucca_house
    ? 'Pucca'
    : 'Kutcha';

  const hasBpl =
    special.has('bpl_card_holder') ||
    payload.household.ration_card_type === 'aay' ||
    payload.household.ration_card_type === 'phh';

  const rawStream = payload.education.stream_or_subject.trim().toLowerCase();
  const normalizedStream = /b\.?tech|b\.?e\.?|cse|ece|mech|civil|it\b|eng/.test(rawStream)
    ? 'Engineering'
    : /mbbs|bds|bams|bhms|nurs|pharm|med/.test(rawStream)
    ? 'Medical'
    : /b\.?sc|pcm|pcb|math|phys|chem|bio|sci/.test(rawStream)
    ? 'Science'
    : /b\.?com|bba|m\.?com|account|comm/.test(rawStream)
    ? 'Commerce'
    : /b\.?a\b|m\.?a\b|hist|pol|art|humanit/.test(rawStream)
    ? 'Arts'
    : /iti|voc|diploma|poly/.test(rawStream)
    ? 'Vocational'
    : rawStream
    ? 'General'
    : '';

  return createEmptyProfile({
    ...existing,
    fullName: payload.personal_basics.full_name.trim() || existing?.fullName || 'Citizen',
    dobIso: payload.personal_basics.date_of_birth,
    gender: genderToLegacy[payload.personal_basics.gender] ?? '',
    maritalStatus: maritalToLegacy[payload.personal_basics.marital_status] ?? '',
    religion: payload.personal_basics.religion === 'none' ? '' : payload.personal_basics.religion,
    hasDisability: payload.personal_basics.has_disability,
    disabilityPercent: payload.personal_basics.has_disability
      ? payload.personal_basics.disability_percentage
      : null,

    category: casteToLegacy[payload.category_and_social_status.caste] ?? '',
    minorityStatus: payload.category_and_social_status.is_minority,
    exServiceman: special.has('ex_serviceman'),
    orphan: special.has('orphan'),
    singleWomanOrWidow:
      special.has('widow') ||
      special.has('single_mother') ||
      payload.personal_basics.marital_status === 'widowed',

    village: payload.location.village ?? '',
    state: payload.location.state,
    district: payload.location.district,
    areaType:
      payload.location.area_type === 'urban'
        ? 'Urban'
        : payload.location.area_type === 'rural'
        ? 'Rural'
        : '',

    highestQualification: qualToLegacy[payload.education.highest_qualification] ?? '',
    educationStream: normalizedStream,
    lastExamPercent: effectivePercent,
    currentlyStudying: payload.education.currently_studying,

    occupation:
      matchedSpecific ?? empToLegacy[payload.employment_and_income.employment_status] ?? '',
    annualIncome: payload.employment_and_income.annual_family_income_inr,
    experienceYears: payload.employment_and_income.work_experience_years,

    bplCard: hasBpl,
    rationCardType: rationMap[payload.household.ration_card_type],
    houseOwnership,
    landHoldingAcres: landAcres,
    girlChildInFamily:
      payload.household.daughters_count !== null
        ? payload.household.daughters_count > 0
        : existing?.girlChildInFamily ?? false,

    preferredLanguage: payload.preferred_language,
    consentAccepted: payload.consent_accepted,
    onboardingCompleted: true,
    extractedProfile: payload
  });
}
