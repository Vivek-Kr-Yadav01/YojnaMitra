import {
  ArrowLeft,
  ArrowRight,
  BookmarkCheck,
  Check,
  ChevronDown,
  Copy,
  Edit3,
  ShieldCheck
} from 'lucide-react';
import { useEffect, useId, useRef, useState, type FormEvent } from 'react';
import { LanguageTogglePill } from '../components/YojanaComponents';
import { IndiaMasterData } from '../data/indiaMasterData';
import {
  extractedToLegacyUserProfile,
  formatIndianCurrency,
  migrateLegacyToExtracted,
  normalizeIndicDigits,
  parseIndicInt,
  parseIndicNumber,
  type AreaTypeCode,
  type CasteCode,
  type CertificationCode,
  type DisabilityTypeCode,
  type EmploymentStatusCode,
  type ExtractedProfilePayload,
  type GenderCode,
  type KnownLanguageCode,
  type LandUnitCode,
  type MaritalStatusCode,
  type MedicalStandardCode,
  type MinorityCommunityCode,
  type NationalityCode,
  type ObcListCode,
  type QualificationCode,
  type RationCardCode,
  type ReligionCode,
  type SpecialStatusCode
} from '../domain/profileContract';
import { computeAge, type AppLanguage, type UserProfile } from '../domain/types';
import { tr } from '../i18n';

const DRAFT_STORAGE_KEY = 'yojanamitra_profile_draft_v2';
const TOTAL_STEPS = 8; // 7 data sections + 1 final review & consent step

function loadInitialExtracted(initialProfile: UserProfile, lang: AppLanguage): ExtractedProfilePayload {
  try {
    const rawDraft = localStorage.getItem(DRAFT_STORAGE_KEY);
    if (rawDraft) {
      const parsed = JSON.parse(rawDraft) as ExtractedProfilePayload;
      if (parsed && parsed.schema_version === '2.0' && parsed.personal_basics) {
        return { ...parsed, preferred_language: lang };
      }
    }
  } catch {
    // ignore corrupt draft
  }
  if (initialProfile.extractedProfile) {
    return {
      ...initialProfile.extractedProfile,
      preferred_language: lang
    };
  }
  return migrateLegacyToExtracted({ ...initialProfile, preferredLanguage: lang });
}

export function ProfileWizardScreen({
  initialProfile,
  language,
  isFirstTimeOnboarding,
  initialStep = 0,
  onLanguageChange,
  onSaveProfile,
  onSaveLater,
  onCancel
}: {
  initialProfile: UserProfile;
  language: AppLanguage;
  isFirstTimeOnboarding: boolean;
  initialStep?: number;
  onLanguageChange: (lang: AppLanguage) => void;
  onSaveProfile: (profile: UserProfile) => void;
  onSaveLater?: () => void;
  onCancel?: () => void;
}) {
  const safeInitialStep = Math.max(0, Math.min(TOTAL_STEPS - 1, initialStep));
  const [step, setStep] = useState(safeInitialStep);
  const [data, setData] = useState<ExtractedProfilePayload>(() =>
    loadInitialExtracted(initialProfile, language)
  );
  const [extrasExpanded, setExtrasExpanded] = useState(safeInitialStep === 6);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [copiedJson, setCopiedJson] = useState(false);
  const headingRef = useRef<HTMLHeadingElement>(null);

  // Sync preferred_language inside payload when header toggle switches
  useEffect(() => {
    setData((prev) => ({ ...prev, preferred_language: language }));
  }, [language]);

  // Autosave draft to localStorage on every update
  useEffect(() => {
    try {
      localStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(data));
    } catch {
      // ignore quota error
    }
  }, [data]);

  // Move focus to step heading when changing steps (accessibility)
  useEffect(() => {
    headingRef.current?.focus();
  }, [step]);

  const pb = data.personal_basics;
  const cat = data.category_and_social_status;
  const loc = data.location;
  const edu = data.education;
  const emp = data.employment_and_income;
  const hh = data.household;
  const ext = data.job_specific_extras;

  const computedAge = computeAge(pb.date_of_birth);
  const currentYear = new Date().getFullYear();

  function clearError(key: string) {
    setErrors((prev) => {
      if (!(key in prev)) return prev;
      const copy = { ...prev };
      delete copy[key];
      return copy;
    });
  }

  function validateStep(targetStep: number): Record<string, string> {
    const nextErrors: Record<string, string> = {};

    if (targetStep === 0) {
      if (!pb.date_of_birth.trim()) {
        nextErrors.dob = tr(language, 'validation.dobRequired');
      } else {
        const age = computeAge(pb.date_of_birth);
        if (age === null || age < 5 || age > 110) {
          nextErrors.dob = tr(language, 'validation.dobInvalid');
        }
      }
      if (!pb.gender) {
        nextErrors.gender = tr(language, 'validation.genderRequired');
      }
      if (pb.has_disability) {
        if (
          pb.disability_percentage !== null &&
          (pb.disability_percentage < 0 || pb.disability_percentage > 100)
        ) {
          nextErrors.disabilityPercent = tr(language, 'validation.disabilityPercentRange');
        }
      }
    }

    if (targetStep === 1) {
      if (!cat.caste) {
        nextErrors.caste = tr(language, 'validation.casteRequired');
      }
      if (cat.caste === 'obc' && !cat.obc_list) {
        nextErrors.obcList = tr(language, 'validation.obcListRequired');
      }
    }

    if (targetStep === 2) {
      if (!loc.state) {
        nextErrors.state = tr(language, 'validation.stateRequired');
      }
      if (!loc.district) {
        nextErrors.district = tr(language, 'validation.districtRequired');
      }
    }

    if (targetStep === 3) {
      if (!edu.highest_qualification) {
        nextErrors.qualification = tr(language, 'validation.qualificationRequired');
      }
      if (edu.score_mode === 'percentage' && edu.percentage !== null) {
        if (edu.percentage < 0 || edu.percentage > 100) {
          nextErrors.score = tr(language, 'validation.percentageRange');
        }
      }
      if (edu.score_mode === 'cgpa' && edu.cgpa !== null) {
        if (edu.cgpa < 0 || edu.cgpa > 10) {
          nextErrors.score = tr(language, 'validation.cgpaRange');
        }
      }
      if (edu.passing_year !== null) {
        if (edu.passing_year < 1960 || edu.passing_year > currentYear) {
          nextErrors.passingYear = tr(language, 'validation.passingYearInvalid', {
            maxYear: currentYear
          });
        }
      }
      if (edu.currently_studying && !edu.current_course?.trim()) {
        nextErrors.currentCourse = tr(language, 'validation.courseRequired');
      }
    }

    if (targetStep === 4) {
      if (emp.annual_family_income_inr === null) {
        nextErrors.income = tr(language, 'validation.incomeRequired');
      } else if (emp.annual_family_income_inr < 0) {
        nextErrors.income = tr(language, 'validation.incomeInvalid');
      }
    }

    if (targetStep === 5) {
      if (
        hh.children_count !== null &&
        hh.daughters_count !== null &&
        hh.daughters_count > hh.children_count
      ) {
        nextErrors.daughtersCount = tr(language, 'validation.daughtersExceedChildren');
      }
      if (
        hh.family_size !== null &&
        hh.dependents_count !== null &&
        hh.dependents_count >= hh.family_size
      ) {
        nextErrors.dependentsCount = tr(language, 'validation.dependentsExceedFamily');
      }
      if (hh.owns_land && hh.land_size !== null && hh.land_size <= 0) {
        nextErrors.landSize = tr(language, 'validation.landSizeInvalid');
      }
    }

    if (targetStep === 7) {
      if (!data.consent_accepted) {
        nextErrors.consent = tr(language, 'privacy.consentError');
      }
    }

    return nextErrors;
  }

  function buildFinalPayload(): ExtractedProfilePayload {
    const age = computeAge(pb.date_of_birth);
    return {
      ...data,
      preferred_language: language,
      submitted_at: new Date().toISOString(),
      personal_basics: {
        ...pb,
        age,
        benchmark_disability_40_plus:
          pb.has_disability && (pb.disability_percentage ?? 0) >= 40
      },
      location: {
        ...loc,
        domicile_state: loc.domicile_same_as_current ? loc.state : loc.domicile_state
      }
    };
  }

  function handleNextOrSubmit(e: FormEvent) {
    e.preventDefault();
    const stepErrors = validateStep(step);
    setErrors(stepErrors);

    if (Object.keys(stepErrors).length > 0) {
      const firstKey = Object.keys(stepErrors)[0];
      document.getElementById(`field-${firstKey}`)?.focus();
      return;
    }

    if (step < TOTAL_STEPS - 1) {
      setStep((s) => s + 1);
      return;
    }

    // Validate mandatory sections before final submit in case user jumped via Review
    for (const s of [0, 1, 2, 3, 4]) {
      const eMap = validateStep(s);
      if (Object.keys(eMap).length > 0) {
        setStep(s);
        setErrors(eMap);
        return;
      }
    }

    const finalPayload = buildFinalPayload();
    const projectedLegacy = extractedToLegacyUserProfile(finalPayload, initialProfile);
    onSaveProfile(projectedLegacy);
  }

  function handleSaveLater() {
    try {
      localStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(data));
    } catch {
      // ignore
    }
    onSaveLater?.();
  }

  const districts = loc.state ? IndiaMasterData.districtsFor(loc.state) : [];

  return (
    <div style={{ minBlockSize: '100dvb', background: 'var(--bg)' }}>
      {/* Sticky Header with visible Language Toggle on every step */}
      <header
        style={{
          position: 'sticky',
          insetBlockStart: 0,
          zIndex: 20,
          background: 'var(--surface)',
          borderBlockEnd: '1px solid var(--outline)',
          padding: '12px 16px'
        }}
      >
        <div
          style={{
            maxInlineSize: 720,
            marginInline: 'auto',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 12,
            flexWrap: 'wrap'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            {(step > 0 || onCancel) && (
              <button
                type="button"
                className="icon-btn"
                aria-label={tr(language, 'common.back')}
                onClick={() => {
                  setErrors({});
                  if (step > 0) setStep((s) => s - 1);
                  else onCancel?.();
                }}
              >
                <ArrowLeft size={20} aria-hidden="true" />
              </button>
            )}
            <h1 className="font-display" style={{ fontSize: '1.15rem', fontWeight: 800 }}>
              {tr(language, isFirstTimeOnboarding ? 'header.setupTitle' : 'header.editTitle')}
            </h1>
          </div>
          <LanguageTogglePill language={language} onToggle={onLanguageChange} />
        </div>
      </header>

      <main style={{ maxInlineSize: 720, marginInline: 'auto', padding: '16px 16px 40px' }}>
        {/* Progress Header */}
        <div style={{ marginBottom: 16 }}>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: 8,
              marginBottom: 6,
              flexWrap: 'wrap'
            }}
          >
            <span style={{ fontWeight: 700, color: 'var(--primary)', fontSize: '0.94rem' }}>
              {tr(language, 'common.stepOf', { current: step + 1, total: TOTAL_STEPS })}
            </span>
            <span style={{ fontSize: '0.84rem', color: 'var(--ink-secondary)' }}>
              {tr(language, 'common.requiredLegend')}
            </span>
          </div>
          <progress
            value={step + 1}
            max={TOTAL_STEPS}
            aria-label={tr(language, 'common.progressLabel')}
            style={{ width: '100%', height: 8, accentColor: 'var(--saffron)' }}
          />
          <div
            className="chip-row"
            style={{ marginTop: 10 }}
            role="navigation"
            aria-label={tr(language, 'common.progressLabel')}
          >
            {Array.from({ length: TOTAL_STEPS }).map((_, idx) => (
              <button
                key={idx}
                type="button"
                className="filter-chip"
                aria-current={step === idx ? 'step' : undefined}
                aria-pressed={step === idx}
                onClick={() => {
                  setErrors({});
                  setStep(idx);
                }}
                style={{ minBlockSize: 36, padding: '4px 12px', fontSize: '0.82rem' }}
              >
                {idx + 1}
              </button>
            ))}
          </div>
        </div>

        <form onSubmit={handleNextOrSubmit} noValidate style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {/* STEP 1: PERSONAL BASICS */}
          {step === 0 && (
            <>
              <StepHeading
                refEl={headingRef}
                title={tr(language, 'steps.personal.title')}
                subtitle={tr(language, 'steps.personal.subtitle')}
              />
              <PrivacyHint text={tr(language, 'privacy.fieldWhy.personal')} />

              <div className="field-group">
                <label className="field-label" htmlFor="field-fullName">
                  {tr(language, 'fields.fullName.label')}{' '}
                  <OptionalBadge text={tr(language, 'common.optionalTag')} />
                </label>
                <input
                  id="field-fullName"
                  type="text"
                  className="text-input"
                  autoComplete="name"
                  placeholder={tr(language, 'fields.fullName.placeholder')}
                  value={pb.full_name}
                  onChange={(e) =>
                    setData((p) => ({
                      ...p,
                      personal_basics: { ...p.personal_basics, full_name: e.target.value }
                    }))
                  }
                />
                <span className="field-hint">{tr(language, 'fields.fullName.helper')}</span>
              </div>

              <div className="field-group">
                <label className="field-label" htmlFor="field-dob">
                  {tr(language, 'fields.dob.label')} *
                </label>
                <input
                  id="field-dob"
                  type="date"
                  required
                  aria-invalid={Boolean(errors.dob)}
                  aria-describedby={errors.dob ? 'err-dob' : 'hint-dob'}
                  className="text-input"
                  value={pb.date_of_birth}
                  onChange={(e) => {
                    const dob = e.target.value;
                    clearError('dob');
                    setData((p) => ({
                      ...p,
                      personal_basics: {
                        ...p.personal_basics,
                        date_of_birth: dob,
                        age: computeAge(dob)
                      }
                    }));
                  }}
                />
                <span id="hint-dob" className="field-hint">
                  {tr(language, 'fields.dob.helper')}
                </span>
                {computedAge !== null && (
                  <span className="badge-pill badge-eligible" style={{ alignSelf: 'flex-start', marginTop: 4 }}>
                    {tr(language, 'fields.dob.ageDisplay', { age: computedAge })}
                  </span>
                )}
                {errors.dob && (
                  <span id="err-dob" className="field-error" role="alert">
                    {errors.dob}
                  </span>
                )}
              </div>

              <ChipGroup<GenderCode>
                id="field-gender"
                legend={`${tr(language, 'fields.gender.label')} *`}
                options={['male', 'female', 'transgender', 'prefer_not_to_say']}
                selected={pb.gender}
                getLabel={(code) => tr(language, `options.gender.${code}`)}
                error={errors.gender}
                onSelect={(gender) => {
                  clearError('gender');
                  setData((p) => ({
                    ...p,
                    personal_basics: { ...p.personal_basics, gender }
                  }));
                }}
              />

              <ChipGroup<MaritalStatusCode>
                legend={tr(language, 'fields.maritalStatus.label')}
                options={['unmarried', 'married', 'widowed', 'divorced', 'separated']}
                selected={pb.marital_status}
                getLabel={(code) => tr(language, `options.marital_status.${code}`)}
                onSelect={(marital_status) =>
                  setData((p) => ({
                    ...p,
                    personal_basics: { ...p.personal_basics, marital_status }
                  }))
                }
              />

              <ChipGroup<NationalityCode>
                legend={tr(language, 'fields.nationality.label')}
                options={['indian', 'oci', 'other']}
                selected={pb.nationality}
                getLabel={(code) => tr(language, `options.nationality.${code}`)}
                onSelect={(nationality) =>
                  setData((p) => ({
                    ...p,
                    personal_basics: { ...p.personal_basics, nationality }
                  }))
                }
              />

              <div className="field-group">
                <label className="field-label" htmlFor="field-religion">
                  {tr(language, 'fields.religion.label')}{' '}
                  <OptionalBadge text={tr(language, 'common.optionalTag')} />
                </label>
                <select
                  id="field-religion"
                  className="select-input"
                  value={pb.religion}
                  onChange={(e) =>
                    setData((p) => ({
                      ...p,
                      personal_basics: {
                        ...p.personal_basics,
                        religion: e.target.value as ReligionCode
                      }
                    }))
                  }
                >
                  {(
                    ['none', 'hindu', 'muslim', 'christian', 'sikh', 'buddhist', 'jain', 'parsi', 'other'] as ReligionCode[]
                  ).map((code) => (
                    <option key={code} value={code}>
                      {tr(language, `options.religion.${code}`)}
                    </option>
                  ))}
                </select>
                <span className="field-hint">{tr(language, 'fields.religion.helper')}</span>
              </div>

              <BooleanChips
                legend={tr(language, 'fields.hasDisability.label')}
                yesLabel={tr(language, 'common.yes')}
                noLabel={tr(language, 'common.no')}
                value={pb.has_disability}
                onChange={(has_disability) => {
                  clearError('disabilityPercent');
                  setData((p) => ({
                    ...p,
                    personal_basics: {
                      ...p.personal_basics,
                      has_disability,
                      disability_type: has_disability ? p.personal_basics.disability_type ?? 'locomotor' : null,
                      disability_percentage: has_disability ? p.personal_basics.disability_percentage : null,
                      benchmark_disability_40_plus:
                        has_disability && (p.personal_basics.disability_percentage ?? 0) >= 40
                    }
                  }));
                }}
              />

              {pb.has_disability && (
                <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                  <div className="field-group">
                    <label className="field-label" htmlFor="field-disability-type">
                      {tr(language, 'fields.disabilityType.label')}
                    </label>
                    <select
                      id="field-disability-type"
                      className="select-input"
                      value={pb.disability_type ?? 'locomotor'}
                      onChange={(e) =>
                        setData((p) => ({
                          ...p,
                          personal_basics: {
                            ...p.personal_basics,
                            disability_type: e.target.value as DisabilityTypeCode
                          }
                        }))
                      }
                    >
                      {(
                        ['locomotor', 'visual', 'hearing', 'speech', 'intellectual', 'multiple', 'other'] as DisabilityTypeCode[]
                      ).map((code) => (
                        <option key={code} value={code}>
                          {tr(language, `options.disability_type.${code}`)}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="field-group">
                    <label className="field-label" htmlFor="field-disabilityPercent">
                      {tr(language, 'fields.disabilityPercent.label')}
                    </label>
                    <input
                      id="field-disabilityPercent"
                      type="text"
                      inputMode="numeric"
                      className="text-input"
                      placeholder={tr(language, 'fields.disabilityPercent.placeholder')}
                      aria-invalid={Boolean(errors.disabilityPercent)}
                      value={pb.disability_percentage ?? ''}
                      onChange={(e) => {
                        clearError('disabilityPercent');
                        const pct = parseIndicInt(e.target.value);
                        setData((p) => ({
                          ...p,
                          personal_basics: {
                            ...p.personal_basics,
                            disability_percentage: pct,
                            benchmark_disability_40_plus: pct !== null && pct >= 40
                          }
                        }));
                      }}
                    />
                    {pb.disability_percentage !== null && (
                      <span
                        className={`badge-pill ${
                          pb.disability_percentage >= 40 ? 'badge-eligible' : 'badge-possibly'
                        }`}
                        style={{ alignSelf: 'flex-start', marginTop: 4 }}
                      >
                        {pb.disability_percentage >= 40
                          ? tr(language, 'fields.disabilityPercent.benchmarkMet')
                          : tr(language, 'fields.disabilityPercent.benchmarkNotMet')}
                      </span>
                    )}
                    {errors.disabilityPercent && (
                      <span className="field-error" role="alert">
                        {errors.disabilityPercent}
                      </span>
                    )}
                  </div>
                </div>
              )}
            </>
          )}

          {/* STEP 2: CATEGORY & SOCIAL STATUS */}
          {step === 1 && (
            <>
              <StepHeading
                refEl={headingRef}
                title={tr(language, 'steps.social.title')}
                subtitle={tr(language, 'steps.social.subtitle')}
              />
              <PrivacyHint text={tr(language, 'privacy.fieldWhy.social')} />

              <ChipGroup<CasteCode>
                id="field-caste"
                legend={`${tr(language, 'fields.casteCategory.label')} *`}
                options={['general', 'ews', 'obc', 'sc', 'st']}
                selected={cat.caste}
                getLabel={(code) => tr(language, `options.caste.${code}`)}
                error={errors.caste}
                onSelect={(caste) => {
                  clearError('caste');
                  clearError('obcList');
                  setData((p) => ({
                    ...p,
                    category_and_social_status: {
                      ...p.category_and_social_status,
                      caste,
                      obc_list: caste === 'obc' ? p.category_and_social_status.obc_list ?? 'central' : null,
                      obc_creamy_layer:
                        caste === 'obc' ? p.category_and_social_status.obc_creamy_layer ?? false : null
                    }
                  }));
                }}
              />

              {cat.caste === 'obc' && (
                <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                  <ChipGroup<ObcListCode>
                    id="field-obcList"
                    legend={`${tr(language, 'fields.obcListType.label')} *`}
                    options={['central', 'state']}
                    selected={cat.obc_list ?? ''}
                    getLabel={(code) => tr(language, `options.obc_list.${code}`)}
                    error={errors.obcList}
                    onSelect={(obc_list) => {
                      clearError('obcList');
                      setData((p) => ({
                        ...p,
                        category_and_social_status: {
                          ...p.category_and_social_status,
                          obc_list
                        }
                      }));
                    }}
                  />

                  <BooleanChips
                    legend={tr(language, 'fields.obcCreamyLayer.label')}
                    helper={tr(language, 'fields.obcCreamyLayer.helper')}
                    yesLabel={tr(language, 'common.yes')}
                    noLabel={tr(language, 'common.no')}
                    value={cat.obc_creamy_layer ?? false}
                    onChange={(obc_creamy_layer) =>
                      setData((p) => ({
                        ...p,
                        category_and_social_status: {
                          ...p.category_and_social_status,
                          obc_creamy_layer
                        }
                      }))
                    }
                  />
                </div>
              )}

              <BooleanChips
                legend={tr(language, 'fields.minorityStatus.label')}
                yesLabel={tr(language, 'common.yes')}
                noLabel={tr(language, 'common.no')}
                value={cat.is_minority}
                onChange={(is_minority) =>
                  setData((p) => ({
                    ...p,
                    category_and_social_status: {
                      ...p.category_and_social_status,
                      is_minority,
                      minority_community: is_minority
                        ? p.category_and_social_status.minority_community ?? 'muslim'
                        : null
                    }
                  }))
                }
              />

              {cat.is_minority && (
                <ChipGroup<MinorityCommunityCode>
                  legend={tr(language, 'fields.minorityCommunity.label')}
                  options={['muslim', 'christian', 'sikh', 'buddhist', 'jain', 'parsi']}
                  selected={cat.minority_community ?? ''}
                  getLabel={(code) => tr(language, `options.minority_community.${code}`)}
                  onSelect={(minority_community) =>
                    setData((p) => ({
                      ...p,
                      category_and_social_status: {
                        ...p.category_and_social_status,
                        minority_community
                      }
                    }))
                  }
                />
              )}

              <MultiChipGroup<SpecialStatusCode>
                legend={tr(language, 'fields.specialStatus.label')}
                options={[
                  'ex_serviceman',
                  'widow',
                  'orphan',
                  'single_mother',
                  'transgender',
                  'freedom_fighter_dependent',
                  'bpl_card_holder',
                  'none'
                ]}
                selected={cat.special_statuses}
                getLabel={(code) => tr(language, `options.special_status.${code}`)}
                onToggle={(code) =>
                  setData((p) => {
                    const prev = p.category_and_social_status.special_statuses;
                    let next: SpecialStatusCode[];
                    if (code === 'none') {
                      next = prev.includes('none') ? [] : ['none'];
                    } else {
                      const withoutNone = prev.filter((x) => x !== 'none');
                      next = withoutNone.includes(code)
                        ? withoutNone.filter((x) => x !== code)
                        : [...withoutNone, code];
                    }
                    return {
                      ...p,
                      category_and_social_status: {
                        ...p.category_and_social_status,
                        special_statuses: next
                      }
                    };
                  })
                }
              />
            </>
          )}

          {/* STEP 3: LOCATION */}
          {step === 2 && (
            <>
              <StepHeading
                refEl={headingRef}
                title={tr(language, 'steps.location.title')}
                subtitle={tr(language, 'steps.location.subtitle')}
              />
              <PrivacyHint text={tr(language, 'privacy.fieldWhy.location')} />

              <div className="field-group">
                <label className="field-label" htmlFor="field-state">
                  {tr(language, 'fields.state.label')} *
                </label>
                <select
                  id="field-state"
                  required
                  className="select-input"
                  aria-invalid={Boolean(errors.state)}
                  value={loc.state}
                  onChange={(e) => {
                    const nextState = e.target.value;
                    clearError('state');
                    clearError('district');
                    const firstDistrict = nextState ? IndiaMasterData.districtsFor(nextState)[0] ?? '' : '';
                    setData((p) => ({
                      ...p,
                      location: {
                        ...p.location,
                        state: nextState,
                        district: firstDistrict,
                        domicile_state: p.location.domicile_same_as_current
                          ? nextState
                          : p.location.domicile_state
                      }
                    }));
                  }}
                >
                  <option value="">{tr(language, 'common.selectOption')}</option>
                  {IndiaMasterData.states.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
                {errors.state && (
                  <span className="field-error" role="alert">
                    {errors.state}
                  </span>
                )}
              </div>

              <div className="field-group">
                <label className="field-label" htmlFor="field-district">
                  {tr(language, 'fields.district.label')} *
                </label>
                <select
                  id="field-district"
                  required
                  disabled={!loc.state}
                  className="select-input"
                  aria-invalid={Boolean(errors.district)}
                  value={loc.district}
                  onChange={(e) => {
                    clearError('district');
                    setData((p) => ({
                      ...p,
                      location: { ...p.location, district: e.target.value }
                    }));
                  }}
                >
                  <option value="">{tr(language, 'common.selectOption')}</option>
                  {districts.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
                {errors.district && (
                  <span className="field-error" role="alert">
                    {errors.district}
                  </span>
                )}
              </div>

              <ChipGroup<AreaTypeCode>
                legend={tr(language, 'fields.areaType.label')}
                options={['urban', 'rural']}
                selected={loc.area_type}
                getLabel={(code) => tr(language, `options.area_type.${code}`)}
                onSelect={(area_type) =>
                  setData((p) => ({ ...p, location: { ...p.location, area_type } }))
                }
              />

              <label
                htmlFor="field-domicile-same"
                className="card"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 12,
                  padding: '12px 14px',
                  cursor: 'pointer'
                }}
              >
                <input
                  id="field-domicile-same"
                  type="checkbox"
                  checked={loc.domicile_same_as_current}
                  onChange={(e) => {
                    const same = e.target.checked;
                    setData((p) => ({
                      ...p,
                      location: {
                        ...p.location,
                        domicile_same_as_current: same,
                        domicile_state: same ? p.location.state : p.location.domicile_state
                      }
                    }));
                  }}
                  style={{ width: 22, height: 22, accentColor: 'var(--primary)', flexShrink: 0 }}
                />
                <span style={{ fontWeight: 600 }}>
                  {tr(language, 'fields.domicileSameAsCurrent.label')}
                </span>
              </label>

              {!loc.domicile_same_as_current && (
                <div className="field-group">
                  <label className="field-label" htmlFor="field-domicile-state">
                    {tr(language, 'fields.domicileState.label')}
                  </label>
                  <select
                    id="field-domicile-state"
                    className="select-input"
                    value={loc.domicile_state}
                    onChange={(e) =>
                      setData((p) => ({
                        ...p,
                        location: { ...p.location, domicile_state: e.target.value }
                      }))
                    }
                  >
                    <option value="">{tr(language, 'common.selectOption')}</option>
                    {IndiaMasterData.states.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>
              )}
            </>
          )}

          {/* STEP 4: EDUCATION */}
          {step === 3 && (
            <>
              <StepHeading
                refEl={headingRef}
                title={tr(language, 'steps.education.title')}
                subtitle={tr(language, 'steps.education.subtitle')}
              />
              <PrivacyHint text={tr(language, 'privacy.fieldWhy.education')} />

              <ChipGroup<QualificationCode>
                id="field-qualification"
                legend={`${tr(language, 'fields.highestQualification.label')} *`}
                options={['8th', '10th', '12th', 'iti', 'diploma', 'graduate', 'post_graduate', 'phd']}
                selected={edu.highest_qualification}
                getLabel={(code) => tr(language, `options.qualification.${code}`)}
                error={errors.qualification}
                onSelect={(highest_qualification) => {
                  clearError('qualification');
                  setData((p) => ({
                    ...p,
                    education: { ...p.education, highest_qualification }
                  }));
                }}
              />

              <div className="field-group">
                <label className="field-label" htmlFor="field-stream">
                  {tr(language, 'fields.stream.label')}
                </label>
                <input
                  id="field-stream"
                  type="text"
                  list="stream-suggestions"
                  className="text-input"
                  placeholder={tr(language, 'fields.stream.placeholder')}
                  value={edu.stream_or_subject}
                  onChange={(e) =>
                    setData((p) => ({
                      ...p,
                      education: { ...p.education, stream_or_subject: e.target.value }
                    }))
                  }
                />
                <datalist id="stream-suggestions">
                  {IndiaMasterData.streamSuggestions.map((s) => (
                    <option key={s} value={s} />
                  ))}
                </datalist>
              </div>

              <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                <ChipGroup<'percentage' | 'cgpa'>
                  legend={tr(language, 'fields.scoreMode.label')}
                  options={['percentage', 'cgpa']}
                  selected={edu.score_mode}
                  getLabel={(m) =>
                    tr(
                      language,
                      m === 'percentage' ? 'fields.scoreMode.percentage' : 'fields.scoreMode.cgpa'
                    )
                  }
                  onSelect={(score_mode) => {
                    clearError('score');
                    setData((p) => ({
                      ...p,
                      education: { ...p.education, score_mode }
                    }));
                  }}
                />

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 12 }}>
                  <div className="field-group">
                    <label className="field-label" htmlFor="field-score">
                      {tr(
                        language,
                        edu.score_mode === 'percentage'
                          ? 'fields.scoreValue.labelPercentage'
                          : 'fields.scoreValue.labelCgpa'
                      )}
                    </label>
                    <input
                      id="field-score"
                      type="text"
                      inputMode="decimal"
                      className="text-input"
                      aria-invalid={Boolean(errors.score)}
                      placeholder={tr(
                        language,
                        edu.score_mode === 'percentage'
                          ? 'fields.scoreValue.placeholderPercentage'
                          : 'fields.scoreValue.placeholderCgpa'
                      )}
                      value={
                        edu.score_mode === 'percentage'
                          ? edu.percentage ?? ''
                          : edu.cgpa ?? ''
                      }
                      onChange={(e) => {
                        clearError('score');
                        const val = parseIndicNumber(e.target.value);
                        setData((p) => ({
                          ...p,
                          education: {
                            ...p.education,
                            percentage: p.education.score_mode === 'percentage' ? val : p.education.percentage,
                            cgpa: p.education.score_mode === 'cgpa' ? val : p.education.cgpa
                          }
                        }));
                      }}
                    />
                    {errors.score && (
                      <span className="field-error" role="alert">
                        {errors.score}
                      </span>
                    )}
                  </div>

                  <div className="field-group">
                    <label className="field-label" htmlFor="field-passingYear">
                      {tr(language, 'fields.passingYear.label')}
                    </label>
                    <input
                      id="field-passingYear"
                      type="text"
                      inputMode="numeric"
                      className="text-input"
                      aria-invalid={Boolean(errors.passingYear)}
                      placeholder={tr(language, 'fields.passingYear.placeholder')}
                      value={edu.passing_year ?? ''}
                      onChange={(e) => {
                        clearError('passingYear');
                        const yr = parseIndicInt(e.target.value);
                        setData((p) => ({
                          ...p,
                          education: { ...p.education, passing_year: yr }
                        }));
                      }}
                    />
                    {errors.passingYear && (
                      <span className="field-error" role="alert">
                        {errors.passingYear}
                      </span>
                    )}
                  </div>
                </div>
              </div>

              <BooleanChips
                legend={tr(language, 'fields.currentlyStudying.label')}
                yesLabel={tr(language, 'common.yes')}
                noLabel={tr(language, 'common.no')}
                value={edu.currently_studying}
                onChange={(currently_studying) => {
                  clearError('currentCourse');
                  setData((p) => ({
                    ...p,
                    education: {
                      ...p.education,
                      currently_studying,
                      current_course: currently_studying ? p.education.current_course ?? '' : null,
                      current_study_year: currently_studying
                        ? p.education.current_study_year ?? ''
                        : null
                    }
                  }));
                }}
              />

              {edu.currently_studying && (
                <div className="card" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: 12 }}>
                  <div className="field-group">
                    <label className="field-label" htmlFor="field-currentCourse">
                      {tr(language, 'fields.currentCourse.label')} *
                    </label>
                    <input
                      id="field-currentCourse"
                      type="text"
                      className="text-input"
                      aria-invalid={Boolean(errors.currentCourse)}
                      placeholder={tr(language, 'fields.currentCourse.placeholder')}
                      value={edu.current_course ?? ''}
                      onChange={(e) => {
                        clearError('currentCourse');
                        setData((p) => ({
                          ...p,
                          education: { ...p.education, current_course: e.target.value }
                        }));
                      }}
                    />
                    {errors.currentCourse && (
                      <span className="field-error" role="alert">
                        {errors.currentCourse}
                      </span>
                    )}
                  </div>
                  <div className="field-group">
                    <label className="field-label" htmlFor="field-currentYear">
                      {tr(language, 'fields.currentStudyYear.label')}
                    </label>
                    <input
                      id="field-currentYear"
                      type="text"
                      className="text-input"
                      placeholder={tr(language, 'fields.currentStudyYear.placeholder')}
                      value={edu.current_study_year ?? ''}
                      onChange={(e) =>
                        setData((p) => ({
                          ...p,
                          education: { ...p.education, current_study_year: e.target.value }
                        }))
                      }
                    />
                  </div>
                </div>
              )}

              <MultiChipGroup<CertificationCode>
                legend={tr(language, 'fields.certifications.label')}
                options={[
                  'ctet',
                  'state_tet',
                  'net',
                  'gate',
                  'nursing_reg',
                  'ccc',
                  'apprenticeship',
                  'driving_license',
                  'other'
                ]}
                selected={edu.certifications}
                getLabel={(code) => tr(language, `options.certifications.${code}`)}
                onToggle={(code) =>
                  setData((p) => {
                    const prev = p.education.certifications;
                    const next = prev.includes(code)
                      ? prev.filter((x) => x !== code)
                      : [...prev, code];
                    return {
                      ...p,
                      education: {
                        ...p.education,
                        certifications: next,
                        other_certification: next.includes('other')
                          ? p.education.other_certification ?? ''
                          : null
                      }
                    };
                  })
                }
              />

              {edu.certifications.includes('other') && (
                <div className="field-group">
                  <label className="field-label" htmlFor="field-otherCert">
                    {tr(language, 'fields.otherCertification.label')}
                  </label>
                  <input
                    id="field-otherCert"
                    type="text"
                    className="text-input"
                    placeholder={tr(language, 'fields.otherCertification.placeholder')}
                    value={edu.other_certification ?? ''}
                    onChange={(e) =>
                      setData((p) => ({
                        ...p,
                        education: { ...p.education, other_certification: e.target.value }
                      }))
                    }
                  />
                </div>
              )}
            </>
          )}

          {/* STEP 5: EMPLOYMENT & INCOME */}
          {step === 4 && (
            <>
              <StepHeading
                refEl={headingRef}
                title={tr(language, 'steps.employment.title')}
                subtitle={tr(language, 'steps.employment.subtitle')}
              />
              <PrivacyHint text={tr(language, 'privacy.fieldWhy.income')} />

              <ChipGroup<EmploymentStatusCode>
                legend={tr(language, 'fields.employmentStatus.label')}
                options={[
                  'student',
                  'unemployed',
                  'employed',
                  'self_employed',
                  'farmer',
                  'unorganised_worker'
                ]}
                selected={emp.employment_status}
                getLabel={(code) => tr(language, `options.employment_status.${code}`)}
                onSelect={(employment_status) =>
                  setData((p) => ({
                    ...p,
                    employment_and_income: { ...p.employment_and_income, employment_status }
                  }))
                }
              />

              <div className="field-group">
                <label className="field-label" htmlFor="field-occupationSector">
                  {tr(language, 'fields.occupationSector.label')}
                </label>
                <input
                  id="field-occupationSector"
                  type="text"
                  className="text-input"
                  placeholder={tr(language, 'fields.occupationSector.placeholder')}
                  value={emp.occupation_sector}
                  onChange={(e) =>
                    setData((p) => ({
                      ...p,
                      employment_and_income: {
                        ...p.employment_and_income,
                        occupation_sector: e.target.value
                      }
                    }))
                  }
                />
              </div>

              <div className="field-group">
                <label className="field-label" htmlFor="field-income">
                  {tr(language, 'fields.annualIncome.label')} *
                </label>
                <input
                  id="field-income"
                  type="text"
                  inputMode="numeric"
                  required
                  className="text-input"
                  aria-invalid={Boolean(errors.income)}
                  placeholder={tr(language, 'fields.annualIncome.placeholder')}
                  value={emp.annual_family_income_inr ?? ''}
                  onChange={(e) => {
                    clearError('income');
                    const parsed = parseIndicInt(e.target.value);
                    setData((p) => ({
                      ...p,
                      employment_and_income: {
                        ...p.employment_and_income,
                        annual_family_income_inr: parsed
                      }
                    }));
                  }}
                />
                <span className="field-hint">{tr(language, 'fields.annualIncome.helper')}</span>
                {emp.annual_family_income_inr !== null && (
                  <span className="badge-pill badge-eligible" style={{ alignSelf: 'flex-start', marginTop: 4 }}>
                    {tr(language, 'fields.annualIncome.formatted', {
                      formatted: formatIndianCurrency(emp.annual_family_income_inr, language)
                    })}
                  </span>
                )}
                <div className="chip-row" style={{ marginTop: 6 }}>
                  {IndiaMasterData.incomeSlabs.map((slab) => (
                    <button
                      key={slab.representativeInr}
                      type="button"
                      className="filter-chip"
                      aria-pressed={emp.annual_family_income_inr === slab.representativeInr}
                      onClick={() => {
                        clearError('income');
                        setData((p) => ({
                          ...p,
                          employment_and_income: {
                            ...p.employment_and_income,
                            annual_family_income_inr: slab.representativeInr
                          }
                        }));
                      }}
                    >
                      {language === 'hi' ? slab.labelHi : slab.labelEn}
                    </button>
                  ))}
                </div>
                {errors.income && (
                  <span className="field-error" role="alert">
                    {errors.income}
                  </span>
                )}
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 12 }}>
                <div className="field-group">
                  <label className="field-label" htmlFor="field-expYears">
                    {tr(language, 'fields.workExperienceYears.label')}
                  </label>
                  <input
                    id="field-expYears"
                    type="text"
                    inputMode="numeric"
                    className="text-input"
                    placeholder={tr(language, 'fields.workExperienceYears.placeholder')}
                    value={emp.work_experience_years ?? ''}
                    onChange={(e) => {
                      const yrs = parseIndicInt(e.target.value);
                      setData((p) => ({
                        ...p,
                        employment_and_income: {
                          ...p.employment_and_income,
                          work_experience_years: yrs
                        }
                      }));
                    }}
                  />
                </div>
                <div className="field-group">
                  <label className="field-label" htmlFor="field-expField">
                    {tr(language, 'fields.workExperienceField.label')}
                  </label>
                  <input
                    id="field-expField"
                    type="text"
                    className="text-input"
                    placeholder={tr(language, 'fields.workExperienceField.placeholder')}
                    value={emp.work_experience_field}
                    onChange={(e) =>
                      setData((p) => ({
                        ...p,
                        employment_and_income: {
                          ...p.employment_and_income,
                          work_experience_field: e.target.value
                        }
                      }))
                    }
                  />
                </div>
              </div>

              <BooleanChips
                legend={tr(language, 'fields.inEpfoEsic.label')}
                yesLabel={tr(language, 'common.yes')}
                noLabel={tr(language, 'common.no')}
                value={emp.in_epfo_esic}
                onChange={(in_epfo_esic) =>
                  setData((p) => ({
                    ...p,
                    employment_and_income: { ...p.employment_and_income, in_epfo_esic }
                  }))
                }
              />

              <BooleanChips
                legend={tr(language, 'fields.isGovtEmployee.label')}
                yesLabel={tr(language, 'common.yes')}
                noLabel={tr(language, 'common.no')}
                value={emp.is_govt_employee}
                onChange={(is_govt_employee) =>
                  setData((p) => ({
                    ...p,
                    employment_and_income: { ...p.employment_and_income, is_govt_employee }
                  }))
                }
              />
            </>
          )}

          {/* STEP 6: HOUSEHOLD */}
          {step === 5 && (
            <>
              <StepHeading
                refEl={headingRef}
                title={tr(language, 'steps.household.title')}
                subtitle={tr(language, 'steps.household.subtitle')}
              />
              <PrivacyHint text={tr(language, 'privacy.fieldWhy.household')} />

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 12 }}>
                <div className="field-group">
                  <label className="field-label" htmlFor="field-familySize">
                    {tr(language, 'fields.familySize.label')}
                  </label>
                  <input
                    id="field-familySize"
                    type="text"
                    inputMode="numeric"
                    className="text-input"
                    placeholder={tr(language, 'fields.familySize.placeholder')}
                    value={hh.family_size ?? ''}
                    onChange={(e) => {
                      clearError('dependentsCount');
                      setData((p) => ({
                        ...p,
                        household: { ...p.household, family_size: parseIndicInt(e.target.value) }
                      }));
                    }}
                  />
                </div>

                <div className="field-group">
                  <label className="field-label" htmlFor="field-dependentsCount">
                    {tr(language, 'fields.dependentsCount.label')}
                  </label>
                  <input
                    id="field-dependentsCount"
                    type="text"
                    inputMode="numeric"
                    className="text-input"
                    aria-invalid={Boolean(errors.dependentsCount)}
                    placeholder={tr(language, 'fields.dependentsCount.placeholder')}
                    value={hh.dependents_count ?? ''}
                    onChange={(e) => {
                      clearError('dependentsCount');
                      setData((p) => ({
                        ...p,
                        household: {
                          ...p.household,
                          dependents_count: parseIndicInt(e.target.value)
                        }
                      }));
                    }}
                  />
                  {errors.dependentsCount && (
                    <span className="field-error" role="alert">
                      {errors.dependentsCount}
                    </span>
                  )}
                </div>

                <div className="field-group">
                  <label className="field-label" htmlFor="field-childrenCount">
                    {tr(language, 'fields.childrenCount.label')}
                  </label>
                  <input
                    id="field-childrenCount"
                    type="text"
                    inputMode="numeric"
                    className="text-input"
                    placeholder={tr(language, 'fields.childrenCount.placeholder')}
                    value={hh.children_count ?? ''}
                    onChange={(e) => {
                      clearError('daughtersCount');
                      setData((p) => ({
                        ...p,
                        household: { ...p.household, children_count: parseIndicInt(e.target.value) }
                      }));
                    }}
                  />
                </div>

                <div className="field-group">
                  <label className="field-label" htmlFor="field-daughtersCount">
                    {tr(language, 'fields.daughtersCount.label')}
                  </label>
                  <input
                    id="field-daughtersCount"
                    type="text"
                    inputMode="numeric"
                    className="text-input"
                    aria-invalid={Boolean(errors.daughtersCount)}
                    placeholder={tr(language, 'fields.daughtersCount.placeholder')}
                    value={hh.daughters_count ?? ''}
                    onChange={(e) => {
                      clearError('daughtersCount');
                      setData((p) => ({
                        ...p,
                        household: {
                          ...p.household,
                          daughters_count: parseIndicInt(e.target.value)
                        }
                      }));
                    }}
                  />
                  {errors.daughtersCount && (
                    <span className="field-error" role="alert">
                      {errors.daughtersCount}
                    </span>
                  )}
                </div>
              </div>

              <BooleanChips
                legend={tr(language, 'fields.ownsHouse.label')}
                yesLabel={tr(language, 'common.yes')}
                noLabel={tr(language, 'common.no')}
                value={hh.owns_house}
                onChange={(owns_house) =>
                  setData((p) => ({
                    ...p,
                    household: {
                      ...p.household,
                      owns_house,
                      owns_pucca_house: owns_house ? p.household.owns_pucca_house ?? false : null
                    }
                  }))
                }
              />

              {hh.owns_house && (
                <BooleanChips
                  legend={tr(language, 'fields.ownsPuccaHouse.label')}
                  yesLabel={tr(language, 'common.yes')}
                  noLabel={tr(language, 'common.no')}
                  value={hh.owns_pucca_house ?? false}
                  onChange={(owns_pucca_house) =>
                    setData((p) => ({
                      ...p,
                      household: { ...p.household, owns_pucca_house }
                    }))
                  }
                />
              )}

              <ChipGroup<RationCardCode>
                legend={tr(language, 'fields.rationCardType.label')}
                options={['aay', 'phh', 'other', 'none']}
                selected={hh.ration_card_type}
                getLabel={(code) => tr(language, `options.ration_card.${code}`)}
                onSelect={(ration_card_type) =>
                  setData((p) => ({
                    ...p,
                    household: { ...p.household, ration_card_type }
                  }))
                }
              />

              <BooleanChips
                legend={tr(language, 'fields.ownsLand.label')}
                yesLabel={tr(language, 'common.yes')}
                noLabel={tr(language, 'common.no')}
                value={hh.owns_land}
                onChange={(owns_land) => {
                  clearError('landSize');
                  setData((p) => ({
                    ...p,
                    household: {
                      ...p.household,
                      owns_land,
                      land_size: owns_land ? p.household.land_size : null,
                      land_unit: owns_land ? p.household.land_unit ?? 'acre' : null
                    }
                  }));
                }}
              />

              {hh.owns_land && (
                <div className="card" style={{ display: 'grid', gridTemplateColumns: '1fr auto', gap: 12, alignItems: 'end' }}>
                  <div className="field-group">
                    <label className="field-label" htmlFor="field-landSize">
                      {tr(language, 'fields.landSize.label')}
                    </label>
                    <input
                      id="field-landSize"
                      type="text"
                      inputMode="decimal"
                      className="text-input"
                      aria-invalid={Boolean(errors.landSize)}
                      placeholder={tr(language, 'fields.landSize.placeholder')}
                      value={hh.land_size ?? ''}
                      onChange={(e) => {
                        clearError('landSize');
                        setData((p) => ({
                          ...p,
                          household: {
                            ...p.household,
                            land_size: parseIndicNumber(e.target.value)
                          }
                        }));
                      }}
                    />
                    {errors.landSize && (
                      <span className="field-error" role="alert">
                        {errors.landSize}
                      </span>
                    )}
                  </div>
                  <div className="field-group">
                    <label className="field-label" htmlFor="field-landUnit">
                      {tr(language, 'fields.landUnit.label')}
                    </label>
                    <select
                      id="field-landUnit"
                      className="select-input"
                      value={hh.land_unit ?? 'acre'}
                      onChange={(e) =>
                        setData((p) => ({
                          ...p,
                          household: { ...p.household, land_unit: e.target.value as LandUnitCode }
                        }))
                      }
                    >
                      {(['acre', 'hectare', 'bigha'] as LandUnitCode[]).map((u) => (
                        <option key={u} value={u}>
                          {tr(language, `options.land_unit.${u}`)}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              )}

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 12 }}>
                <BooleanChips
                  legend={tr(language, 'fields.hasLpg.label')}
                  yesLabel={tr(language, 'common.yes')}
                  noLabel={tr(language, 'common.no')}
                  value={hh.has_lpg_connection}
                  onChange={(has_lpg_connection) =>
                    setData((p) => ({
                      ...p,
                      household: { ...p.household, has_lpg_connection }
                    }))
                  }
                />
                <BooleanChips
                  legend={tr(language, 'fields.hasBankAccount.label')}
                  yesLabel={tr(language, 'common.yes')}
                  noLabel={tr(language, 'common.no')}
                  value={hh.has_bank_account}
                  onChange={(has_bank_account) =>
                    setData((p) => ({
                      ...p,
                      household: { ...p.household, has_bank_account }
                    }))
                  }
                />
              </div>
            </>
          )}

          {/* STEP 7: JOB-SPECIFIC EXTRAS (COLLAPSIBLE, OPTIONAL) */}
          {step === 6 && (
            <>
              <StepHeading
                refEl={headingRef}
                title={tr(language, 'steps.extras.title')}
                subtitle={tr(language, 'steps.extras.subtitle')}
              />
              <PrivacyHint text={tr(language, 'privacy.fieldWhy.extras')} />

              <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
                <button
                  type="button"
                  aria-expanded={extrasExpanded}
                  onClick={() => setExtrasExpanded((v) => !v)}
                  style={{
                    width: '100%',
                    padding: 16,
                    border: 0,
                    background: 'transparent',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: 12,
                    textAlign: 'start',
                    cursor: 'pointer'
                  }}
                >
                  <div>
                    <strong className="font-display" style={{ display: 'block', fontSize: '1rem' }}>
                      {tr(language, 'fields.extrasToggle.title')}
                    </strong>
                    <span style={{ fontSize: '0.86rem', color: 'var(--ink-secondary)' }}>
                      {tr(language, 'fields.extrasToggle.subtitle')}
                    </span>
                  </div>
                  <ChevronDown
                    size={20}
                    aria-hidden="true"
                    style={{
                      flexShrink: 0,
                      transform: extrasExpanded ? 'rotate(180deg)' : 'rotate(0deg)',
                      transition: 'transform 0.15s ease'
                    }}
                  />
                </button>

                {extrasExpanded && (
                  <div
                    style={{
                      padding: '0 16px 16px',
                      borderBlockStart: '1px solid var(--outline)',
                      paddingTop: 14,
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 14
                    }}
                  >
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 12 }}>
                      <NumericExtraField
                        id="field-heightCm"
                        label={tr(language, 'fields.heightCm.label')}
                        placeholder={tr(language, 'fields.heightCm.placeholder')}
                        value={ext.height_cm}
                        onChange={(v) =>
                          setData((p) => ({
                            ...p,
                            job_specific_extras: { ...p.job_specific_extras, height_cm: v }
                          }))
                        }
                      />
                      <NumericExtraField
                        id="field-weightKg"
                        label={tr(language, 'fields.weightKg.label')}
                        placeholder={tr(language, 'fields.weightKg.placeholder')}
                        value={ext.weight_kg}
                        onChange={(v) =>
                          setData((p) => ({
                            ...p,
                            job_specific_extras: { ...p.job_specific_extras, weight_kg: v }
                          }))
                        }
                      />
                      <NumericExtraField
                        id="field-chestNormal"
                        label={tr(language, 'fields.chestNormalCm.label')}
                        placeholder={tr(language, 'fields.chestNormalCm.placeholder')}
                        value={ext.chest_normal_cm}
                        onChange={(v) =>
                          setData((p) => ({
                            ...p,
                            job_specific_extras: { ...p.job_specific_extras, chest_normal_cm: v }
                          }))
                        }
                      />
                      <NumericExtraField
                        id="field-chestExpanded"
                        label={tr(language, 'fields.chestExpandedCm.label')}
                        placeholder={tr(language, 'fields.chestExpandedCm.placeholder')}
                        value={ext.chest_expanded_cm}
                        onChange={(v) =>
                          setData((p) => ({
                            ...p,
                            job_specific_extras: { ...p.job_specific_extras, chest_expanded_cm: v }
                          }))
                        }
                      />
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 12 }}>
                      <div className="field-group">
                        <label className="field-label" htmlFor="field-vision">
                          {tr(language, 'fields.vision.label')}
                        </label>
                        <input
                          id="field-vision"
                          type="text"
                          className="text-input"
                          placeholder={tr(language, 'fields.vision.placeholder')}
                          value={ext.vision}
                          onChange={(e) =>
                            setData((p) => ({
                              ...p,
                              job_specific_extras: { ...p.job_specific_extras, vision: e.target.value }
                            }))
                          }
                        />
                      </div>

                      <BooleanChips
                        legend={tr(language, 'fields.wearsSpectacles.label')}
                        yesLabel={tr(language, 'common.yes')}
                        noLabel={tr(language, 'common.no')}
                        value={ext.wears_spectacles}
                        onChange={(wears_spectacles) =>
                          setData((p) => ({
                            ...p,
                            job_specific_extras: { ...p.job_specific_extras, wears_spectacles }
                          }))
                        }
                      />
                    </div>

                    <ChipGroup<MedicalStandardCode>
                      legend={tr(language, 'fields.physicalFitnessMet.label')}
                      options={['yes', 'no', 'not_sure']}
                      selected={ext.physical_fitness_met ?? ''}
                      getLabel={(code) =>
                        tr(
                          language,
                          code === 'yes'
                            ? 'common.yes'
                            : code === 'no'
                            ? 'common.no'
                            : 'common.notSure'
                        )
                      }
                      onSelect={(physical_fitness_met) =>
                        setData((p) => ({
                          ...p,
                          job_specific_extras: { ...p.job_specific_extras, physical_fitness_met }
                        }))
                      }
                    />

                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 12 }}>
                      <div className="field-group">
                        <label className="field-label" htmlFor="field-examName">
                          {tr(language, 'fields.attemptExamName.label')}
                        </label>
                        <input
                          id="field-examName"
                          type="text"
                          className="text-input"
                          placeholder={tr(language, 'fields.attemptExamName.placeholder')}
                          value={ext.exam_name}
                          onChange={(e) =>
                            setData((p) => ({
                              ...p,
                              job_specific_extras: { ...p.job_specific_extras, exam_name: e.target.value }
                            }))
                          }
                        />
                      </div>

                      <div className="field-group">
                        <label className="field-label" htmlFor="field-attemptsUsed">
                          {tr(language, 'fields.attemptsUsed.label')}
                        </label>
                        <input
                          id="field-attemptsUsed"
                          type="text"
                          inputMode="numeric"
                          className="text-input"
                          placeholder={tr(language, 'fields.attemptsUsed.placeholder')}
                          value={ext.attempts_used ?? ''}
                          onChange={(e) =>
                            setData((p) => ({
                              ...p,
                              job_specific_extras: {
                                ...p.job_specific_extras,
                                attempts_used: parseIndicInt(e.target.value)
                              }
                            }))
                          }
                        />
                      </div>
                    </div>

                    <MultiChipGroup<KnownLanguageCode>
                      legend={tr(language, 'fields.languagesKnown.label')}
                      options={[
                        'hindi',
                        'english',
                        'urdu',
                        'bengali',
                        'tamil',
                        'telugu',
                        'marathi',
                        'gujarati',
                        'kannada',
                        'malayalam',
                        'punjabi',
                        'odia',
                        'assamese'
                      ]}
                      selected={ext.languages_known}
                      getLabel={(code) => tr(language, `options.languages.${code}`)}
                      onToggle={(code) =>
                        setData((p) => {
                          const prev = p.job_specific_extras.languages_known;
                          const next = prev.includes(code)
                            ? prev.filter((x) => x !== code)
                            : [...prev, code];
                          return {
                            ...p,
                            job_specific_extras: { ...p.job_specific_extras, languages_known: next }
                          };
                        })
                      }
                    />

                    <BooleanChips
                      legend={tr(language, 'fields.canReadWriteLocalLang.label')}
                      yesLabel={tr(language, 'common.yes')}
                      noLabel={tr(language, 'common.no')}
                      value={ext.can_read_write_local_language}
                      onChange={(can_read_write_local_language) =>
                        setData((p) => ({
                          ...p,
                          job_specific_extras: {
                            ...p.job_specific_extras,
                            can_read_write_local_language
                          }
                        }))
                      }
                    />
                  </div>
                )}
              </div>
            </>
          )}

          {/* STEP 8: REVIEW & SUBMIT */}
          {step === 7 && (
            <>
              <StepHeading
                refEl={headingRef}
                title={tr(language, 'steps.review.title')}
                subtitle={tr(language, 'steps.review.subtitle')}
              />

              <div
                className="card"
                style={{
                  background: 'color-mix(in srgb, var(--emerald-container) 55%, var(--surface))',
                  borderColor: 'color-mix(in srgb, var(--emerald) 38%, transparent)',
                  display: 'flex',
                  gap: 10,
                  alignItems: 'flex-start'
                }}
              >
                <ShieldCheck size={22} style={{ color: 'var(--emerald)', flexShrink: 0 }} aria-hidden="true" />
                <div>
                  <strong style={{ display: 'block', marginBottom: 4 }}>
                    {tr(language, 'privacy.bannerTitle')}
                  </strong>
                  <p style={{ fontSize: '0.88rem' }}>{tr(language, 'privacy.bannerBody')}</p>
                </div>
              </div>

              <ReviewSection
                title={tr(language, 'steps.personal.title')}
                editLabel={tr(language, 'common.edit')}
                onEdit={() => setStep(0)}
                rows={[
                  [tr(language, 'fields.dob.label'), `${pb.date_of_birth || tr(language, 'review.notProvided')}${computedAge !== null ? ` (${computedAge} ${tr(language, 'common.yearsSuffix')})` : ''}`],
                  [tr(language, 'fields.gender.label'), pb.gender ? tr(language, `options.gender.${pb.gender}`) : tr(language, 'review.notProvided')],
                  [tr(language, 'fields.maritalStatus.label'), pb.marital_status ? tr(language, `options.marital_status.${pb.marital_status}`) : tr(language, 'review.notProvided')],
                  [tr(language, 'fields.hasDisability.label'), pb.has_disability ? `${tr(language, 'common.yes')} (${pb.disability_percentage ?? 0}%)` : tr(language, 'common.no')]
                ]}
              />

              <ReviewSection
                title={tr(language, 'steps.social.title')}
                editLabel={tr(language, 'common.edit')}
                onEdit={() => setStep(1)}
                rows={[
                  [tr(language, 'fields.casteCategory.label'), cat.caste ? tr(language, `options.caste.${cat.caste}`) : tr(language, 'review.notProvided')],
                  ...(cat.caste === 'obc'
                    ? [[tr(language, 'fields.obcListType.label'), cat.obc_list ? tr(language, `options.obc_list.${cat.obc_list}`) : tr(language, 'review.notProvided')] as [string, string]]
                    : []),
                  [tr(language, 'fields.minorityStatus.label'), cat.is_minority ? tr(language, 'common.yes') : tr(language, 'common.no')],
                  [tr(language, 'fields.specialStatus.label'), cat.special_statuses.length ? cat.special_statuses.map((s) => tr(language, `options.special_status.${s}`)).join(', ') : tr(language, 'options.special_status.none')]
                ]}
              />

              <ReviewSection
                title={tr(language, 'steps.location.title')}
                editLabel={tr(language, 'common.edit')}
                onEdit={() => setStep(2)}
                rows={[
                  [tr(language, 'fields.state.label'), loc.state || tr(language, 'review.notProvided')],
                  [tr(language, 'fields.district.label'), loc.district || tr(language, 'review.notProvided')],
                  [tr(language, 'fields.areaType.label'), loc.area_type ? tr(language, `options.area_type.${loc.area_type}`) : tr(language, 'review.notProvided')],
                  [tr(language, 'fields.domicileState.label'), (loc.domicile_same_as_current ? loc.state : loc.domicile_state) || tr(language, 'review.notProvided')]
                ]}
              />

              <ReviewSection
                title={tr(language, 'steps.education.title')}
                editLabel={tr(language, 'common.edit')}
                onEdit={() => setStep(3)}
                rows={[
                  [tr(language, 'fields.highestQualification.label'), edu.highest_qualification ? tr(language, `options.qualification.${edu.highest_qualification}`) : tr(language, 'review.notProvided')],
                  [tr(language, 'fields.stream.label'), edu.stream_or_subject || tr(language, 'review.notProvided')],
                  [tr(language, 'fields.currentlyStudying.label'), edu.currently_studying ? `${tr(language, 'common.yes')} (${edu.current_course || '-'})` : tr(language, 'common.no')]
                ]}
              />

              <ReviewSection
                title={tr(language, 'steps.employment.title')}
                editLabel={tr(language, 'common.edit')}
                onEdit={() => setStep(4)}
                rows={[
                  [tr(language, 'fields.employmentStatus.label'), emp.employment_status ? tr(language, `options.employment_status.${emp.employment_status}`) : tr(language, 'review.notProvided')],
                  [tr(language, 'fields.annualIncome.label'), emp.annual_family_income_inr !== null ? formatIndianCurrency(emp.annual_family_income_inr, language) : tr(language, 'review.notProvided')],
                  [tr(language, 'fields.inEpfoEsic.label'), emp.in_epfo_esic ? tr(language, 'common.yes') : tr(language, 'common.no')]
                ]}
              />

              <ReviewSection
                title={tr(language, 'steps.household.title')}
                editLabel={tr(language, 'common.edit')}
                onEdit={() => setStep(5)}
                rows={[
                  [tr(language, 'fields.rationCardType.label'), tr(language, `options.ration_card.${hh.ration_card_type}`)],
                  [tr(language, 'fields.ownsHouse.label'), hh.owns_house ? `${tr(language, 'common.yes')}${hh.owns_pucca_house ? ' (Pucca)' : ''}` : tr(language, 'common.no')],
                  [tr(language, 'fields.ownsLand.label'), hh.owns_land ? `${hh.land_size ?? 0} ${hh.land_unit ?? ''}` : tr(language, 'common.no')]
                ]}
              />

              <ReviewSection
                title={tr(language, 'steps.extras.title')}
                editLabel={tr(language, 'common.edit')}
                onEdit={() => setStep(6)}
                rows={[
                  [tr(language, 'fields.heightCm.label'), ext.height_cm ? `${ext.height_cm} cm` : tr(language, 'review.notProvided')],
                  [tr(language, 'fields.languagesKnown.label'), ext.languages_known.length ? ext.languages_known.map((l) => tr(language, `options.languages.${l}`)).join(', ') : tr(language, 'review.notProvided')]
                ]}
              />

              {/* Structured JSON Contract Preview */}
              <details className="card">
                <summary style={{ fontWeight: 700, cursor: 'pointer' }}>
                  {tr(language, 'review.jsonPreviewTitle')}
                </summary>
                <div style={{ marginTop: 10 }}>
                  <button
                    type="button"
                    className="btn-secondary"
                    style={{ minBlockSize: 38, padding: '6px 12px', marginBottom: 8 }}
                    onClick={async () => {
                      await navigator.clipboard.writeText(JSON.stringify(buildFinalPayload(), null, 2));
                      setCopiedJson(true);
                      window.setTimeout(() => setCopiedJson(false), 2500);
                    }}
                  >
                    <Copy size={15} aria-hidden="true" />
                    {copiedJson ? tr(language, 'review.copied') : tr(language, 'review.copyJson')}
                  </button>
                  <pre
                    style={{
                      maxBlockSize: 260,
                      overflow: 'auto',
                      background: 'var(--surface-variant)',
                      padding: 12,
                      borderRadius: 10,
                      fontSize: '0.78rem'
                    }}
                  >
                    {JSON.stringify(buildFinalPayload(), null, 2)}
                  </pre>
                </div>
              </details>

              {/* Privacy Consent Checkbox */}
              <div
                style={{
                  padding: 14,
                  borderRadius: 14,
                  background: 'var(--surface-variant)',
                  border: `1.5px solid ${errors.consent ? 'var(--ineligible-fg)' : 'var(--outline)'}`,
                  display: 'flex',
                  gap: 10,
                  alignItems: 'flex-start'
                }}
              >
                <input
                  id="field-consent"
                  type="checkbox"
                  checked={data.consent_accepted}
                  aria-invalid={Boolean(errors.consent)}
                  onChange={(e) => {
                    clearError('consent');
                    setData((p) => ({ ...p, consent_accepted: e.target.checked }));
                  }}
                  style={{ width: 22, height: 22, marginTop: 2, accentColor: 'var(--primary)', flexShrink: 0 }}
                />
                <label htmlFor="field-consent" style={{ fontSize: '0.9rem', cursor: 'pointer' }}>
                  {tr(language, 'privacy.consentLabel')} *
                </label>
              </div>
              {errors.consent && (
                <span className="field-error" role="alert">
                  {errors.consent}
                </span>
              )}
            </>
          )}

          {/* Bottom Navigation Bar */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: 10 }}>
            <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
              {step > 0 && (
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => {
                    setErrors({});
                    setStep((s) => s - 1);
                  }}
                >
                  {tr(language, 'common.back')}
                </button>
              )}

              {step === 6 && (
                <button
                  type="button"
                  className="btn-secondary"
                  style={{ borderColor: 'transparent', background: 'transparent' }}
                  onClick={() => {
                    setErrors({});
                    setStep(7);
                  }}
                >
                  {tr(language, 'common.skip')}
                </button>
              )}

              <button type="submit" className="btn-primary" style={{ flex: 1 }}>
                {step < TOTAL_STEPS - 1 ? tr(language, 'common.next') : tr(language, 'common.submit')}
                {step < TOTAL_STEPS - 1 ? (
                  <ArrowRight size={18} aria-hidden="true" />
                ) : (
                  <Check size={18} aria-hidden="true" />
                )}
              </button>
            </div>

            {onSaveLater && (
              <button
                type="button"
                className="btn-secondary"
                onClick={handleSaveLater}
                style={{ width: '100%' }}
              >
                <BookmarkCheck size={17} aria-hidden="true" />
                {tr(language, 'common.saveLater')}
              </button>
            )}
          </div>
        </form>
      </main>
    </div>
  );
}

function StepHeading({
  refEl,
  title,
  subtitle
}: {
  refEl: React.RefObject<HTMLHeadingElement | null>;
  title: string;
  subtitle: string;
}) {
  return (
    <div>
      <h2
        ref={refEl}
        tabIndex={-1}
        className="font-display"
        style={{ fontSize: '1.28rem', fontWeight: 800, marginBottom: 4 }}
      >
        {title}
      </h2>
      <p style={{ color: 'var(--ink-secondary)', fontSize: '0.92rem' }}>{subtitle}</p>
    </div>
  );
}

function PrivacyHint({ text }: { text: string }) {
  return (
    <div
      style={{
        display: 'flex',
        gap: 8,
        alignItems: 'flex-start',
        padding: '10px 12px',
        borderRadius: 12,
        background: 'color-mix(in srgb, var(--emerald-container) 45%, var(--surface))',
        border: '1px solid color-mix(in srgb, var(--emerald) 30%, transparent)',
        fontSize: '0.84rem',
        color: 'var(--ink)'
      }}
    >
      <ShieldCheck size={17} style={{ color: 'var(--emerald)', flexShrink: 0, marginTop: 2 }} aria-hidden="true" />
      <span>{text}</span>
    </div>
  );
}

function OptionalBadge({ text }: { text: string }) {
  return (
    <span
      style={{
        fontSize: '0.76rem',
        fontWeight: 600,
        color: 'var(--ink-secondary)',
        marginInlineStart: 6
      }}
    >
      ({text})
    </span>
  );
}

function ChipGroup<T extends string>({
  id,
  legend,
  options,
  selected,
  getLabel,
  error,
  onSelect
}: {
  id?: string;
  legend: string;
  options: readonly T[];
  selected: T | '';
  getLabel: (code: T) => string;
  error?: string;
  onSelect: (val: T) => void;
}) {
  const errId = useId();
  return (
    <fieldset
      id={id}
      tabIndex={id ? -1 : undefined}
      style={{ border: 0, padding: 0, margin: 0 }}
      aria-describedby={error ? errId : undefined}
    >
      <legend className="field-label" style={{ marginBottom: 8 }}>
        {legend}
      </legend>
      <div className="chip-row">
        {options.map((opt) => (
          <button
            key={opt}
            type="button"
            className="filter-chip"
            style={{ minBlockSize: 44 }}
            aria-pressed={selected === opt}
            onClick={() => onSelect(opt)}
          >
            {getLabel(opt)}
          </button>
        ))}
      </div>
      {error && (
        <span id={errId} className="field-error" role="alert" style={{ display: 'block', marginTop: 6 }}>
          {error}
        </span>
      )}
    </fieldset>
  );
}

function MultiChipGroup<T extends string>({
  legend,
  options,
  selected,
  getLabel,
  onToggle
}: {
  legend: string;
  options: readonly T[];
  selected: readonly T[];
  getLabel: (code: T) => string;
  onToggle: (val: T) => void;
}) {
  return (
    <fieldset style={{ border: 0, padding: 0, margin: 0 }}>
      <legend className="field-label" style={{ marginBottom: 8 }}>
        {legend}
      </legend>
      <div className="chip-row">
        {options.map((opt) => (
          <button
            key={opt}
            type="button"
            className="filter-chip"
            style={{ minBlockSize: 44 }}
            aria-pressed={selected.includes(opt)}
            onClick={() => onToggle(opt)}
          >
            {getLabel(opt)}
          </button>
        ))}
      </div>
    </fieldset>
  );
}

function BooleanChips({
  legend,
  helper,
  yesLabel,
  noLabel,
  value,
  onChange
}: {
  legend: string;
  helper?: string;
  yesLabel: string;
  noLabel: string;
  value: boolean | null;
  onChange: (val: boolean) => void;
}) {
  return (
    <fieldset style={{ border: 0, padding: 0, margin: 0 }}>
      <legend className="field-label" style={{ marginBottom: 8 }}>
        {legend}
      </legend>
      <div className="chip-row">
        <button
          type="button"
          className="filter-chip"
          style={{ minBlockSize: 44 }}
          aria-pressed={value === true}
          onClick={() => onChange(true)}
        >
          {yesLabel}
        </button>
        <button
          type="button"
          className="filter-chip"
          style={{ minBlockSize: 44 }}
          aria-pressed={value === false}
          onClick={() => onChange(false)}
        >
          {noLabel}
        </button>
      </div>
      {helper && <span className="field-hint" style={{ display: 'block', marginTop: 4 }}>{helper}</span>}
    </fieldset>
  );
}

function NumericExtraField({
  id,
  label,
  placeholder,
  value,
  onChange
}: {
  id: string;
  label: string;
  placeholder: string;
  value: number | null;
  onChange: (val: number | null) => void;
}) {
  return (
    <div className="field-group">
      <label className="field-label" htmlFor={id}>
        {label}
      </label>
      <input
        id={id}
        type="text"
        inputMode="decimal"
        className="text-input"
        placeholder={placeholder}
        value={value ?? ''}
        onChange={(e) => {
          const clean = normalizeIndicDigits(e.target.value);
          if (!clean) onChange(null);
          else onChange(parseIndicNumber(clean));
        }}
      />
    </div>
  );
}

function ReviewSection({
  title,
  editLabel,
  onEdit,
  rows
}: {
  title: string;
  editLabel: string;
  onEdit: () => void;
  rows: Array<[string, string]>;
}) {
  return (
    <section className="card" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
        <h3 className="font-display" style={{ fontSize: '1.02rem', fontWeight: 800 }}>
          {title}
        </h3>
        <button
          type="button"
          className="btn-secondary"
          style={{ minBlockSize: 38, padding: '4px 12px', fontSize: '0.86rem' }}
          onClick={onEdit}
        >
          <Edit3 size={14} aria-hidden="true" />
          {editLabel}
        </button>
      </div>
      <dl style={{ margin: 0, display: 'grid', gap: 6 }}>
        {rows.map(([label, val]) => (
          <div key={label} style={{ display: 'flex', justifyContent: 'space-between', gap: 12, fontSize: '0.9rem', flexWrap: 'wrap' }}>
            <dt style={{ color: 'var(--ink-secondary)' }}>{label}</dt>
            <dd style={{ margin: 0, fontWeight: 700, textAlign: 'end' }}>{val}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
