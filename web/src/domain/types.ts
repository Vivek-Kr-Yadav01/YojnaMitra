import type { ExtractedProfilePayload } from './profileContract';

export type AppLanguage = 'en' | 'hi';

export type OpportunityType = 'GOVT_SCHEME' | 'SCHOLARSHIP' | 'JOB' | 'PRIVATE_SCHEME';
export type OpportunityLevel = 'CENTRAL' | 'STATE' | 'PRIVATE';
export type ApplyMode = 'ONLINE' | 'OFFLINE' | 'BOTH';

export type ApplicationStatus = 'PLANNING' | 'APPLIED' | 'UNDER_REVIEW' | 'APPROVED' | 'REJECTED';

export const APPLICATION_STATUS_META: Record<
  ApplicationStatus,
  { labelEn: string; labelHi: string }
> = {
  PLANNING: { labelEn: 'Planning', labelHi: 'योजना बना रहे हैं' },
  APPLIED: { labelEn: 'Applied', labelHi: 'आवेदन किया' },
  UNDER_REVIEW: { labelEn: 'Under Review', labelHi: 'समीक्षाधीन' },
  APPROVED: { labelEn: 'Approved', labelHi: 'स्वीकृत' },
  REJECTED: { labelEn: 'Rejected', labelHi: 'अस्वीकृत' }
};

export interface RequiredDocument {
  id: string;
  nameEn: string;
  nameHi: string;
  howToGetEn: string;
  howToGetHi: string;
  howToGetUrl?: string;
}

export interface ApplicationStep {
  stepNumber: number;
  titleEn: string;
  titleHi: string;
  descriptionEn: string;
  descriptionHi: string;
  link?: string;
}

export interface JobDetails {
  salaryRange: string;
  vacancies: string;
  qualificationText: string;
  ageLimitText: string;
  examPattern: string;
  applicationFee: string;
  selectionProcess: string;
  location: string;
  notificationPdfUrl?: string;
}

export type RuleOperator = 'equals' | 'in' | 'not_in' | 'min' | 'max' | 'between' | 'exists';

export type RuleValue =
  | { kind: 'text'; value: string }
  | { kind: 'number'; value: number }
  | { kind: 'bool'; value: boolean }
  | { kind: 'textList'; values: string[] }
  | { kind: 'range'; min: number; max: number };

export type RuleNode =
  | { kind: 'all'; rules: RuleNode[] }
  | { kind: 'any'; rules: RuleNode[] }
  | {
      kind: 'condition';
      field: string;
      op: RuleOperator;
      value: RuleValue;
      labelEn?: string;
      labelHi?: string;
    };

export interface Opportunity {
  id: string;
  slug: string;
  type: OpportunityType;
  level: OpportunityLevel;
  titleEn: string;
  titleHi: string;
  providerEn: string;
  providerHi: string;
  stateCodes: string[];
  sectorTag: string;
  summaryEn: string;
  summaryHi: string;
  benefitsEn: string;
  benefitsHi: string;
  benefitAmountTextEn: string;
  benefitAmountTextHi: string;
  benefitAmountNumeric: number;
  officialUrl: string;
  sourceUrl: string;
  applyMode: ApplyMode;
  offlineOfficeInfoEn?: string;
  offlineOfficeInfoHi?: string;
  deadlineIso?: string | null;
  ongoing: boolean;
  lastVerifiedDate: string;
  needsVerification: boolean;
  popularityScore: number;
  rules: RuleNode;
  requiredDocuments: RequiredDocument[];
  applicationSteps: ApplicationStep[];
  jobDetails?: JobDetails;
  customAdded?: boolean;
}

export interface UserProfile {
  fullName: string;
  dobIso: string;
  gender: string;
  village?: string;
  state: string;
  district: string;
  areaType: string;
  mobile: string;
  preferredLanguage: AppLanguage;

  category: string;
  minorityStatus: boolean | null;
  religion: string;
  hasDisability: boolean | null;
  disabilityPercent: number | null;
  maritalStatus: string;
  singleWomanOrWidow: boolean | null;
  exServiceman: boolean | null;
  orphan: boolean | null;

  annualIncome: number | null;
  rationCardType: string;
  bplCard: boolean | null;
  landHoldingAcres: number | null;
  houseOwnership: string;

  highestQualification: string;
  educationStream: string;
  lastExamPercent: number | null;
  currentlyStudying: boolean | null;
  institutionType: string;
  hosteller: boolean | null;

  occupation: string;
  skills: string[];
  experienceYears: number | null;
  preferredJobSector: string;

  pregnantOrLactating: boolean | null;
  girlChildInFamily: boolean | null;
  seniorCitizenInFamily: boolean | null;

  consentAccepted: boolean;
  onboardingCompleted: boolean;
  extractedProfile?: ExtractedProfilePayload;
}

export function createEmptyProfile(overrides: Partial<UserProfile> = {}): UserProfile {
  return {
    fullName: '',
    dobIso: '',
    gender: '',
    village: '',
    state: '',
    district: '',
    areaType: '',
    mobile: '',
    preferredLanguage: 'en',
    category: '',
    minorityStatus: null,
    religion: '',
    hasDisability: null,
    disabilityPercent: null,
    maritalStatus: '',
    singleWomanOrWidow: null,
    exServiceman: null,
    orphan: null,
    annualIncome: null,
    rationCardType: '',
    bplCard: null,
    landHoldingAcres: null,
    houseOwnership: '',
    highestQualification: '',
    educationStream: '',
    lastExamPercent: null,
    currentlyStudying: null,
    institutionType: '',
    hosteller: null,
    occupation: '',
    skills: [],
    experienceYears: null,
    preferredJobSector: '',
    pregnantOrLactating: null,
    girlChildInFamily: null,
    seniorCitizenInFamily: null,
    consentAccepted: false,
    onboardingCompleted: false,
    ...overrides
  };
}

export function parseIsoDate(iso: string): Date | null {
  const trimmed = iso.trim();
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(trimmed);
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const dt = new Date(year, month - 1, day);
  if (
    dt.getFullYear() !== year ||
    dt.getMonth() !== month - 1 ||
    dt.getDate() !== day
  ) {
    return null;
  }
  return dt;
}

export function computeAge(dobIso: string, referenceDate: Date = new Date()): number | null {
  if (!dobIso.trim()) return null;
  const dob = parseIsoDate(dobIso);
  if (!dob) return null;
  const ref = new Date(referenceDate.getFullYear(), referenceDate.getMonth(), referenceDate.getDate());
  if (dob > ref) return null;
  let age = ref.getFullYear() - dob.getFullYear();
  const mDiff = ref.getMonth() - dob.getMonth();
  if (mDiff < 0 || (mDiff === 0 && ref.getDate() < dob.getDate())) {
    age--;
  }
  return age;
}

export function computeCompletenessPercent(profile: UserProfile): number {
  const checks = [
    profile.fullName.trim().length > 0,
    profile.dobIso.trim().length > 0,
    profile.gender.trim().length > 0,
    profile.state.trim().length > 0,
    profile.district.trim().length > 0,
    profile.areaType.trim().length > 0,
    profile.category.trim().length > 0,
    profile.annualIncome !== null,
    profile.highestQualification.trim().length > 0,
    profile.occupation.trim().length > 0,
    profile.currentlyStudying !== null,
    profile.bplCard !== null || profile.rationCardType.trim().length > 0,
    profile.hasDisability !== null,
    profile.minorityStatus !== null,
    profile.houseOwnership.trim().length > 0,
    profile.landHoldingAcres !== null || profile.occupation !== 'Farmer'
  ];
  const completed = checks.filter(Boolean).length;
  return Math.max(0, Math.min(100, Math.floor((completed * 100) / checks.length)));
}

export function computeMissingOptionalCount(profile: UserProfile): number {
  const optionals = [
    profile.areaType.trim().length > 0,
    profile.occupation.trim().length > 0,
    profile.currentlyStudying !== null,
    profile.bplCard !== null,
    profile.hasDisability !== null,
    profile.minorityStatus !== null,
    profile.houseOwnership.trim().length > 0,
    profile.singleWomanOrWidow !== null,
    profile.girlChildInFamily !== null
  ];
  return optionals.filter((v) => !v).length;
}

export type MatchStatus = 'ELIGIBLE' | 'POSSIBLY_ELIGIBLE' | 'NOT_ELIGIBLE';

export interface EligibilityResult {
  opportunityId: string;
  status: MatchStatus;
  reasonsEn: string[];
  reasonsHi: string[];
  missingFields: string[];
  failedReasonsEn: string[];
  failedReasonsHi: string[];
}

export interface MatchedOpportunity {
  opportunity: Opportunity;
  result: EligibilityResult;
  daysUntilDeadline: number | null;
}

export interface TrackedApplication {
  opportunityId: string;
  status: ApplicationStatus;
  notes: string;
  checkedDocumentIds: string[];
  appliedOnIso: string;
}

export interface AppNotificationItem {
  id: string;
  opportunityId: string;
  type: 'DEADLINE' | 'NEW_MATCH' | 'UPDATE';
  titleEn: string;
  titleHi: string;
  bodyEn: string;
  bodyHi: string;
  daysRemaining?: number;
  read: boolean;
}

export function localizedTitle(opp: Opportunity, lang: AppLanguage): string {
  return lang === 'hi' ? opp.titleHi : opp.titleEn;
}
export function localizedProvider(opp: Opportunity, lang: AppLanguage): string {
  return lang === 'hi' ? opp.providerHi : opp.providerEn;
}
export function localizedSummary(opp: Opportunity, lang: AppLanguage): string {
  return lang === 'hi' ? opp.summaryHi : opp.summaryEn;
}
export function localizedBenefits(opp: Opportunity, lang: AppLanguage): string {
  return lang === 'hi' ? opp.benefitsHi : opp.benefitsEn;
}
export function localizedBenefitAmount(opp: Opportunity, lang: AppLanguage): string {
  return lang === 'hi' ? opp.benefitAmountTextHi : opp.benefitAmountTextEn;
}
export function localizedOfflineInfo(opp: Opportunity, lang: AppLanguage): string {
  return (lang === 'hi' ? opp.offlineOfficeInfoHi : opp.offlineOfficeInfoEn) ?? '';
}
