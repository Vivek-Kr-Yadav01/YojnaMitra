import type {
  AreaTypeCode,
  CasteCode,
  DisabilityTypeCode,
  KnownLanguageCode,
  QualificationCode
} from './profileContract';

export type JobSourceType = 'official' | 'aggregator';

export type JobPostType =
  | 'government'
  | 'private'
  | 'apprenticeship'
  | 'internship'
  | 'defence'
  | 'teaching'
  | 'bank'
  | 'railway'
  | 'police'
  | 'other';

export type JobLevel = 'central' | 'state' | 'private';
export type JobStatus = 'open' | 'closing_soon' | 'expired' | 'upcoming';
export type JobEligibilityConfidence = 'structured' | 'needs_manual_review';

export interface JobFeedEnvelope {
  generated_at: string;
  schema_version: '1.0';
  sources_checked: number;
  total_jobs: number;
  jobs: JobPosting[];
}

export interface JobPosting {
  id: string;
  notification_number?: string | null;
  title: { en: string; hi?: string | null };
  organisation: string;
  department: string;
  source_site: string;
  source_type: JobSourceType;
  post_type: JobPostType;
  level: JobLevel;
  vacancies: number | null;
  vacancies_text?: string | null;
  job_location_states: string[]; // ['all_india'] or state names
  notification_date: string | null;
  application_start: string | null;
  last_date: string | null;
  exam_date?: string | null;
  application_mode: 'online' | 'offline' | 'both';
  application_fee: {
    general?: number | null;
    ews?: number | null;
    obc?: number | null;
    sc?: number | null;
    st?: number | null;
    pwd?: number | null;
    female?: number | null;
    ex_serviceman?: number | null;
    note_en?: string | null;
    note_hi?: string | null;
  };
  salary_or_pay_level: {
    text_en: string;
    text_hi?: string | null;
    min_monthly_inr?: number | null;
    max_monthly_inr?: number | null;
  };
  official_notification_url: string;
  official_apply_url: string;
  source_page_url: string;
  last_verified_at: string;
  status: JobStatus;
  helpline?: { phone?: string | null; email?: string | null } | null;
  apply_steps?: Array<{ step: number; en: string; hi?: string | null }>;
  eligibility: {
    age?: {
      min_age?: number | null;
      max_age?: number | null;
      age_as_on_date?: string | null;
      relaxations?: {
        obc_ncl?: number;
        sc?: number;
        st?: number;
        ews?: number;
        pwd?: Partial<Record<DisabilityTypeCode | 'default', number>>;
        ex_serviceman?: number;
        widow_divorced_women?: number;
        domicile_state_relaxation?: { state: string; years: number } | null;
      };
    };
    qualification?: {
      minimum_level?: QualificationCode | null;
      allowed_streams?: string[];
      minimum_percentage?: number | null;
      cgpa_conversion_formula?: {
        multiplier: number;
        offset?: number;
        label_en?: string;
        label_hi?: string;
      } | null;
      required_certifications?: string[];
      final_year_allowed?: boolean;
    };
    gender?: 'any' | 'male' | 'female' | 'transgender';
    marital_status_allowed?: string[];
    nationality_allowed?: string[];
    category_reservation?: Partial<Record<CasteCode | 'pwd', number>> | null;
    domicile_state_required?: string | null;
    domicile_required_for_category_relaxation?: boolean;
    area_type_required?: AreaTypeCode | null;
    physical_standards?: {
      min_height_cm_male?: number | null;
      min_height_cm_female?: number | null;
      min_weight_kg_male?: number | null;
      min_weight_kg_female?: number | null;
      min_chest_normal_cm_male?: number | null;
      min_chest_expanded_cm_male?: number | null;
      vision_required?: string | null;
      medical_standard_required?: boolean;
    } | null;
    attempts_limit?: {
      exam_name: string;
      general?: number | null;
      ews?: number | null;
      obc?: number | null;
      sc?: number | null;
      st?: number | null;
      pwd_general?: number | null;
    } | null;
    languages_required?: KnownLanguageCode[];
    local_language_required?: boolean;
    other_conditions?: { en?: string; hi?: string };
    documents_required?: string[];
    eligibility_confidence: JobEligibilityConfidence;
  };
}

export type JobEligibilityStatus = 'eligible' | 'maybe' | 'not_eligible' | 'manual_review';

export type ProfileWizardStepKey =
  | 'personal'
  | 'social'
  | 'location'
  | 'education'
  | 'employment'
  | 'household'
  | 'extras';

export interface MissingFieldRef {
  field: string;
  step: ProfileWizardStepKey;
  label: string;
}

export interface JobEvaluationResult {
  jobId: string;
  status: JobEligibilityStatus;
  matchedRules: string[];
  failedRules: string[];
  missingFields: MissingFieldRef[];
  ageCalculationText: string | null;
  effectiveMaxAge: number | null;
  computedAgeOnCutoff: number | null;
  userFeeInr: number | null;
  daysLeft: number | null;
  officialDomainVerified: boolean;
}
