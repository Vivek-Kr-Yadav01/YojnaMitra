import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  CheckCircle2,
  GraduationCap,
  MapPin,
  ShieldCheck,
  User,
  Users
} from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { LanguageTogglePill } from '../components/YojanaComponents';
import { IndiaMasterData } from '../data/indiaMasterData';
import { AppStrings } from '../data/appStrings';
import {
  extractedToLegacyUserProfile,
  migrateLegacyToExtracted,
  type AreaTypeCode,
  type CasteCode,
  type ExtractedProfilePayload,
  type GenderCode,
  type QualificationCode
} from '../domain/profileContract';
import { computeAge, type AppLanguage, type UserProfile } from '../domain/types';
import { tr } from '../i18n';

const GENDER_OPTIONS: Array<{ code: GenderCode; en: string; hi: string }> = [
  { code: 'male', en: 'Male', hi: 'पुरुष' },
  { code: 'female', en: 'Female', hi: 'महिला' },
  { code: 'transgender', en: 'Transgender', hi: 'ट्रांसजेंडर' },
  { code: 'prefer_not_to_say', en: 'Prefer not to say', hi: 'नहीं बताना चाहते' }
];

const QUALIFICATION_OPTIONS: QualificationCode[] = [
  '8th',
  '10th',
  '12th',
  'iti',
  'diploma',
  'graduate',
  'post_graduate',
  'phd'
];

const CASTE_OPTIONS: Array<{ code: CasteCode; en: string; hi: string }> = [
  { code: 'general', en: 'General', hi: 'सामान्य (General)' },
  { code: 'ews', en: 'EWS', hi: 'आर्थिक रूप से कमजोर (EWS)' },
  { code: 'obc', en: 'OBC', hi: 'अन्य पिछड़ा वर्ग (OBC)' },
  { code: 'sc', en: 'SC', hi: 'अनुसूचित जाति (SC)' },
  { code: 'st', en: 'ST', hi: 'अनुसूचित जनजाति (ST)' }
];

export function ProfileWizardScreen({
  initialProfile,
  language,
  isFirstTimeOnboarding,
  onLanguageChange,
  onSaveProfile,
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
  const initialExtracted =
    initialProfile.extractedProfile ?? migrateLegacyToExtracted(initialProfile);

  const [dobIso, setDobIso] = useState(
    initialProfile.dobIso || initialExtracted.personal_basics.date_of_birth || ''
  );
  const [gender, setGender] = useState<GenderCode | ''>(
    initialExtracted.personal_basics.gender || ''
  );
  const [qualification, setQualification] = useState<QualificationCode | ''>(
    initialExtracted.education.highest_qualification || ''
  );
  const [caste, setCaste] = useState<CasteCode | ''>(
    initialExtracted.category_and_social_status.caste || ''
  );
  const [village, setVillage] = useState(
    initialProfile.village || initialExtracted.location.village || ''
  );
  const [stateName, setStateName] = useState(
    initialProfile.state || initialExtracted.location.state || ''
  );
  const [district, setDistrict] = useState(
    initialProfile.district || initialExtracted.location.district || ''
  );
  const [areaType, setAreaType] = useState<AreaTypeCode | ''>(
    initialExtracted.location.area_type || ''
  );
  const [errors, setErrors] = useState<Record<string, string>>({});

  const liveAge = dobIso ? computeAge(dobIso) : null;
  const availableDistricts = stateName ? IndiaMasterData.districtsFor(stateName) : [];

  function validate(): boolean {
    const next: Record<string, string> = {};
    if (!dobIso) {
      next.dob = tr(language, 'validation.dobRequired');
    } else if (liveAge === null || liveAge < 5 || liveAge > 110) {
      next.dob = tr(language, 'validation.dobInvalid');
    }
    if (!gender) {
      next.gender = tr(language, 'validation.genderRequired');
    }
    if (!qualification) {
      next.qualification = tr(language, 'validation.qualificationRequired');
    }
    if (!caste) {
      next.caste = tr(language, 'validation.casteRequired');
    }
    if (!village.trim()) {
      next.village = AppStrings.t(
        language,
        'Please enter your village or town name.',
        'कृपया अपने गाँव या शहर का नाम लिखें।'
      );
    }
    if (!stateName) {
      next.state = tr(language, 'validation.stateRequired');
    }
    if (!district) {
      next.district = tr(language, 'validation.districtRequired');
    }
    if (!areaType) {
      next.areaType = AppStrings.t(
        language,
        'Please select Rural or Urban area.',
        'कृपया ग्रामीण या शहरी क्षेत्र चुनें।'
      );
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!validate()) return;

    const basePayload = migrateLegacyToExtracted(initialProfile);
    const updatedPayload: ExtractedProfilePayload = {
      ...basePayload,
      preferred_language: language,
      consent_accepted: true,
      submitted_at: new Date().toISOString(),
      personal_basics: {
        ...basePayload.personal_basics,
        full_name: initialProfile.fullName || basePayload.personal_basics.full_name || 'Citizen',
        date_of_birth: dobIso,
        age: liveAge,
        gender,
        nationality: 'indian'
      },
      category_and_social_status: {
        ...basePayload.category_and_social_status,
        caste,
        obc_list: caste === 'obc' ? 'central' : null,
        obc_creamy_layer: caste === 'obc' ? false : null
      },
      location: {
        ...basePayload.location,
        village: village.trim(),
        state: stateName,
        district,
        area_type: areaType,
        domicile_same_as_current: true,
        domicile_state: stateName
      },
      education: {
        ...basePayload.education,
        highest_qualification: qualification
      }
    };

    const nextUserProfile = extractedToLegacyUserProfile(updatedPayload, {
      ...initialProfile,
      village: village.trim()
    });
    onSaveProfile({
      ...nextUserProfile,
      village: village.trim(),
      consentAccepted: true,
      onboardingCompleted: true,
      extractedProfile: updatedPayload
    });
  }

  return (
    <div className="welcome-bg">
      <header className="top-navbar">
        <div className="top-navbar-inner">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            {!isFirstTimeOnboarding && onCancel && (
              <button
                type="button"
                className="icon-btn"
                onClick={onCancel}
                aria-label={AppStrings.t(language, 'Back', 'वापस')}
              >
                <ArrowLeft size={20} aria-hidden="true" />
              </button>
            )}
            <img
              src="./images/yojana-icon.jpg"
              alt="YojanaMitra"
              className="brand-logo-mark"
            />
            <div>
              <h1 className="font-display" style={{ fontSize: '1.08rem', fontWeight: 800 }}>
                {AppStrings.t(language, 'Your Citizen Details', 'आपका विवरण')}
              </h1>
              <p style={{ fontSize: '0.78rem', color: 'var(--ink-secondary)' }}>
                {AppStrings.t(
                  language,
                  'Used to search all Govt Jobs, Scholarships & Schemes',
                  'सरकारी नौकरी, छात्रवृत्ति और योजनाएँ खोजने के लिए'
                )}
              </p>
            </div>
          </div>

          <LanguageTogglePill language={language} onToggle={onLanguageChange} />
        </div>
      </header>

      <main style={{ maxInlineSize: 720, width: '100%', marginInline: 'auto', padding: '24px 16px 56px' }}>
        <form onSubmit={handleSubmit} className="auth-card" noValidate>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
            <div>
              <h2 className="font-display" style={{ fontSize: '1.3rem', fontWeight: 800 }}>
                {AppStrings.t(
                  language,
                  'Complete Your Basic Profile',
                  'अपना बुनियादी विवरण भरें'
                )}
              </h2>
              <p style={{ fontSize: '0.88rem', color: 'var(--ink-secondary)', marginTop: 2 }}>
                {AppStrings.t(
                  language,
                  'Only 5 essential details needed to match opportunities across India.',
                  'पूरे भारत की योजनाओं व नौकरियों से मिलान के लिए केवल 5 जानकारी।'
                )}
              </p>
            </div>
            {liveAge !== null && liveAge >= 0 && (
              <span className="badge-pill badge-eligible">
                {AppStrings.t(language, `Age: ${liveAge} yrs`, `आयु: ${liveAge} वर्ष`)}
              </span>
            )}
          </div>

          {/* 1. Date of Birth */}
          <div className="field-group">
            <label htmlFor="details-dob" className="field-label" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <Calendar size={16} style={{ color: 'var(--primary)' }} aria-hidden="true" />
              <span>{tr(language, 'fields.dob.label')} *</span>
            </label>
            <input
              id="details-dob"
              type="date"
              className="text-input"
              max={new Date().toISOString().slice(0, 10)}
              value={dobIso}
              onChange={(e) => setDobIso(e.target.value)}
              aria-invalid={Boolean(errors.dob)}
            />
            {errors.dob && <p className="field-error" role="alert">{errors.dob}</p>}
          </div>

          {/* 2. Gender */}
          <div className="field-group">
            <span className="field-label" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <User size={16} style={{ color: 'var(--primary)' }} aria-hidden="true" />
              <span>{tr(language, 'fields.gender.label')} *</span>
            </span>
            <div className="chip-row" role="radiogroup" aria-label={tr(language, 'fields.gender.label')}>
              {GENDER_OPTIONS.map((opt) => (
                <button
                  key={opt.code}
                  type="button"
                  role="radio"
                  aria-checked={gender === opt.code}
                  className="filter-chip"
                  aria-pressed={gender === opt.code}
                  onClick={() => setGender(opt.code)}
                >
                  {language === 'hi' ? opt.hi : opt.en}
                </button>
              ))}
            </div>
            {errors.gender && <p className="field-error" role="alert">{errors.gender}</p>}
          </div>

          {/* 3. Highest Qualification */}
          <div className="field-group">
            <label htmlFor="details-qual" className="field-label" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <GraduationCap size={16} style={{ color: 'var(--primary)' }} aria-hidden="true" />
              <span>{tr(language, 'fields.highestQualification.label')} *</span>
            </label>
            <select
              id="details-qual"
              className="select-input"
              value={qualification}
              onChange={(e) => setQualification(e.target.value as QualificationCode | '')}
              aria-invalid={Boolean(errors.qualification)}
            >
              <option value="">
                {AppStrings.t(language, 'Select qualification', 'योग्यता चुनें')}
              </option>
              {QUALIFICATION_OPTIONS.map((code) => (
                <option key={code} value={code}>
                  {tr(language, `options.qualification.${code}`)}
                </option>
              ))}
            </select>
            {errors.qualification && <p className="field-error" role="alert">{errors.qualification}</p>}
          </div>

          {/* 4. Caste */}
          <div className="field-group">
            <span className="field-label" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <Users size={16} style={{ color: 'var(--primary)' }} aria-hidden="true" />
              <span>{tr(language, 'fields.casteCategory.label')} *</span>
            </span>
            <div className="chip-row" role="radiogroup" aria-label={tr(language, 'fields.casteCategory.label')}>
              {CASTE_OPTIONS.map((opt) => (
                <button
                  key={opt.code}
                  type="button"
                  role="radio"
                  aria-checked={caste === opt.code}
                  className="filter-chip"
                  aria-pressed={caste === opt.code}
                  onClick={() => setCaste(opt.code)}
                >
                  {language === 'hi' ? opt.hi : opt.en}
                </button>
              ))}
            </div>
            {errors.caste && <p className="field-error" role="alert">{errors.caste}</p>}
          </div>

          {/* 5. Location: Village + State + District + Rural / Urban */}
          <div
            style={{
              border: '1px solid var(--outline)',
              borderRadius: 14,
              padding: 16,
              background: 'color-mix(in srgb, var(--surface-variant) 45%, var(--surface))',
              display: 'flex',
              flexDirection: 'column',
              gap: 14
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontWeight: 700, fontSize: '0.96rem' }}>
              <MapPin size={17} style={{ color: 'var(--primary)' }} aria-hidden="true" />
              <span>{AppStrings.t(language, 'Location Details', 'स्थान विवरण')}</span>
            </div>

            <div className="field-group">
              <label htmlFor="details-village" className="field-label">
                {AppStrings.t(language, 'Village / Town Name', 'गाँव / कस्बा / शहर का नाम')} *
              </label>
              <input
                id="details-village"
                type="text"
                className="text-input"
                placeholder={AppStrings.t(language, 'Enter your village or town', 'अपना गाँव या कस्बा लिखें')}
                value={village}
                onChange={(e) => setVillage(e.target.value)}
                aria-invalid={Boolean(errors.village)}
              />
              {errors.village && <p className="field-error" role="alert">{errors.village}</p>}
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 12 }}>
              <div className="field-group">
                <label htmlFor="details-state" className="field-label">
                  {tr(language, 'fields.state.label')} *
                </label>
                <select
                  id="details-state"
                  className="select-input"
                  value={stateName}
                  onChange={(e) => {
                    const nextState = e.target.value;
                    setStateName(nextState);
                    const nextDistricts = nextState ? IndiaMasterData.districtsFor(nextState) : [];
                    setDistrict(nextDistricts[0] ?? '');
                  }}
                  aria-invalid={Boolean(errors.state)}
                >
                  <option value="">
                    {AppStrings.t(language, 'Select State / UT', 'राज्य / केंद्र शासित प्रदेश चुनें')}
                  </option>
                  {IndiaMasterData.states.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
                {errors.state && <p className="field-error" role="alert">{errors.state}</p>}
              </div>

              <div className="field-group">
                <label htmlFor="details-district" className="field-label">
                  {tr(language, 'fields.district.label')} *
                </label>
                <select
                  id="details-district"
                  className="select-input"
                  value={district}
                  disabled={!stateName}
                  onChange={(e) => setDistrict(e.target.value)}
                  aria-invalid={Boolean(errors.district)}
                >
                  <option value="">
                    {stateName
                      ? AppStrings.t(language, 'Select District', 'ज़िला चुनें')
                      : AppStrings.t(language, 'Select state first', 'पहले राज्य चुनें')}
                  </option>
                  {availableDistricts.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                  {stateName && (
                    <option value="Other District">
                      {AppStrings.t(language, 'Other District', 'अन्य ज़िला')}
                    </option>
                  )}
                </select>
                {errors.district && <p className="field-error" role="alert">{errors.district}</p>}
              </div>
            </div>

            <div className="field-group">
              <span className="field-label">{tr(language, 'fields.areaType.label')} *</span>
              <div className="chip-row" role="radiogroup" aria-label={tr(language, 'fields.areaType.label')}>
                {(['rural', 'urban'] as const).map((code) => (
                  <button
                    key={code}
                    type="button"
                    role="radio"
                    aria-checked={areaType === code}
                    className="filter-chip"
                    aria-pressed={areaType === code}
                    onClick={() => setAreaType(code)}
                  >
                    {tr(language, `options.area_type.${code}`)}
                  </button>
                ))}
              </div>
              {errors.areaType && <p className="field-error" role="alert">{errors.areaType}</p>}
            </div>
          </div>

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              fontSize: '0.84rem',
              color: 'var(--ink-secondary)',
              background: 'var(--emerald-container)',
              padding: '10px 12px',
              borderRadius: 10
            }}
          >
            <ShieldCheck size={18} style={{ color: 'var(--emerald)', flexShrink: 0 }} aria-hidden="true" />
            <span style={{ color: 'var(--on-emerald-container)' }}>
              {AppStrings.t(
                language,
                'Instant client-side matching across Govt Schemes, Scholarships & Govt Jobs.',
                'सरकारी योजनाओं, छात्रवृत्तियों और नौकरियों की तुरंत पात्रता जाँच।'
              )}
            </span>
          </div>

          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            {!isFirstTimeOnboarding && onCancel && (
              <button type="button" className="btn-secondary" onClick={onCancel}>
                {AppStrings.t(language, 'Cancel', 'रद्द करें')}
              </button>
            )}
            <button type="submit" className="btn-primary" style={{ flex: 1, minBlockSize: 50 }}>
              <CheckCircle2 size={18} aria-hidden="true" />
              <span>
                {AppStrings.t(
                  language,
                  'Save & Search Matching Schemes, Scholarships & Jobs',
                  'सहेजें और सभी सरकारी योजनाएँ, छात्रवृत्ति व नौकरियाँ खोजें'
                )}
              </span>
              <ArrowRight size={18} aria-hidden="true" />
            </button>
          </div>
        </form>
      </main>
    </div>
  );
}
