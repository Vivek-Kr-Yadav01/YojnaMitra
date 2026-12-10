import { ArrowLeft, ArrowRight, Check } from 'lucide-react';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { LanguageTogglePill } from '../components/YojanaComponents';
import { AppStrings } from '../data/appStrings';
import { IndiaMasterData } from '../data/indiaMasterData';
import { computeAge, type AppLanguage, type UserProfile } from '../domain/types';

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
  onLanguageChange: (lang: AppLanguage) => void;
  onSaveProfile: (profile: UserProfile) => void;
  onCancel?: () => void;
}) {
  const [step, setStep] = useState(0);
  const totalSteps = 5;
  const headingRef = useRef<HTMLHeadingElement>(null);

  const [fullName, setFullName] = useState(initialProfile.fullName);
  const [dobIso, setDobIso] = useState(initialProfile.dobIso || '2002-01-15');
  const [gender, setGender] = useState(initialProfile.gender || 'Female');
  const [state, setState] = useState(initialProfile.state || 'Uttar Pradesh');
  const [district, setDistrict] = useState(initialProfile.district);
  const [areaType, setAreaType] = useState(initialProfile.areaType);

  const [category, setCategory] = useState(initialProfile.category || 'General');
  const [minorityStatus, setMinorityStatus] = useState(initialProfile.minorityStatus ?? false);
  const [hasDisability, setHasDisability] = useState(initialProfile.hasDisability ?? false);
  const [disabilityPercent, setDisabilityPercent] = useState(
    initialProfile.disabilityPercent !== null ? String(initialProfile.disabilityPercent) : ''
  );
  const [singleWomanOrWidow, setSingleWomanOrWidow] = useState(
    initialProfile.singleWomanOrWidow ?? false
  );

  const [annualIncome, setAnnualIncome] = useState<number>(initialProfile.annualIncome ?? 180_000);
  const [bplCard, setBplCard] = useState(initialProfile.bplCard ?? false);
  const [rationCardType, setRationCardType] = useState(initialProfile.rationCardType);
  const [houseOwnership, setHouseOwnership] = useState(initialProfile.houseOwnership);

  const [highestQualification, setHighestQualification] = useState(
    initialProfile.highestQualification || '12th'
  );
  const [currentlyStudying, setCurrentlyStudying] = useState(
    initialProfile.currentlyStudying ?? false
  );
  const [educationStream, setEducationStream] = useState(initialProfile.educationStream);
  const [lastExamPercentText, setLastExamPercentText] = useState(
    initialProfile.lastExamPercent !== null ? String(initialProfile.lastExamPercent) : ''
  );

  const [occupation, setOccupation] = useState(initialProfile.occupation || 'Student');
  const [landHoldingText, setLandHoldingText] = useState(
    initialProfile.landHoldingAcres !== null ? String(initialProfile.landHoldingAcres) : ''
  );
  const [preferredJobSector, setPreferredJobSector] = useState(
    initialProfile.preferredJobSector || 'Both'
  );
  const [pregnantOrLactating, setPregnantOrLactating] = useState(
    initialProfile.pregnantOrLactating ?? false
  );
  const [girlChildInFamily, setGirlChildInFamily] = useState(
    initialProfile.girlChildInFamily ?? false
  );
  const [seniorCitizenInFamily, setSeniorCitizenInFamily] = useState(
    initialProfile.seniorCitizenInFamily ?? false
  );
  const [consentChecked, setConsentChecked] = useState(
    initialProfile.consentAccepted || !isFirstTimeOnboarding
  );
  const [validationError, setValidationError] = useState<string | null>(null);

  useEffect(() => {
    headingRef.current?.focus();
  }, [step]);

  function buildUpdatedProfile(): UserProfile {
    const disNum = Number.parseInt(disabilityPercent, 10);
    const landNum = Number.parseFloat(landHoldingText);
    const examNum = Number.parseFloat(lastExamPercentText);

    return {
      ...initialProfile,
      fullName: fullName.trim() || 'Citizen',
      dobIso: dobIso.trim(),
      gender,
      state,
      district: district.trim(),
      areaType,
      preferredLanguage: language,
      category,
      minorityStatus,
      hasDisability,
      disabilityPercent: hasDisability
        ? Number.isFinite(disNum)
          ? Math.max(0, Math.min(100, disNum))
          : 40
        : null,
      singleWomanOrWidow,
      annualIncome,
      bplCard,
      rationCardType,
      houseOwnership,
      landHoldingAcres: Number.isFinite(landNum) ? Math.max(0, landNum) : null,
      highestQualification,
      educationStream,
      lastExamPercent: Number.isFinite(examNum) ? Math.max(0, Math.min(100, examNum)) : null,
      currentlyStudying,
      occupation,
      preferredJobSector,
      pregnantOrLactating,
      girlChildInFamily,
      seniorCitizenInFamily,
      consentAccepted: consentChecked,
      onboardingCompleted: true
    };
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setValidationError(null);

    if (step === 0) {
      if (!fullName.trim()) {
        setValidationError(
          AppStrings.t(language, 'Please enter your name.', 'कृपया अपना नाम दर्ज करें।')
        );
        document.getElementById('wizard-fullname')?.focus();
        return;
      }
      if (computeAge(dobIso) === null) {
        setValidationError(
          AppStrings.t(
            language,
            'Enter a valid Date of Birth (YYYY-MM-DD, not in the future).',
            'सही जन्म तिथि YYYY-MM-DD में लिखें।'
          )
        );
        document.getElementById('wizard-dob')?.focus();
        return;
      }
    }

    if (step < totalSteps - 1) {
      setStep((s) => s + 1);
      return;
    }

    if (!consentChecked) {
      setValidationError(
        AppStrings.t(
          language,
          'Please accept the DPDP privacy consent to continue.',
          'आगे बढ़ने के लिए गोपनीयता सहमति स्वीकार करें।'
        )
      );
      document.getElementById('dpdp-consent')?.focus();
      return;
    }

    onSaveProfile(buildUpdatedProfile());
  }

  const districtSuggestions = IndiaMasterData.districtsFor(state);

  return (
    <div style={{ minBlockSize: '100dvb', background: 'var(--bg)' }}>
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
            maxInlineSize: 640,
            marginInline: 'auto',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 12
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            {(step > 0 || onCancel) && (
              <button
                type="button"
                className="icon-btn"
                aria-label={AppStrings.t(language, 'Back', 'पीछे')}
                onClick={() => {
                  setValidationError(null);
                  if (step > 0) setStep((s) => s - 1);
                  else onCancel?.();
                }}
              >
                <ArrowLeft size={20} aria-hidden="true" />
              </button>
            )}
            <h1 className="font-display" style={{ fontSize: '1.15rem', fontWeight: 800 }}>
              {AppStrings.t(
                language,
                isFirstTimeOnboarding ? 'Set Up Your Profile' : 'Edit Profile',
                isFirstTimeOnboarding ? 'अपनी प्रोफ़ाइल बनाएँ' : 'प्रोफ़ाइल संपादित करें'
              )}
            </h1>
          </div>
          <LanguageTogglePill language={language} onToggle={onLanguageChange} />
        </div>
      </header>

      <main style={{ maxInlineSize: 640, marginInline: 'auto', padding: '16px 16px 32px' }}>
        <div style={{ marginBottom: 16 }}>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: 6
            }}
          >
            <span style={{ fontWeight: 700, color: 'var(--primary)', fontSize: '0.92rem' }}>
              {AppStrings.t(
                language,
                `Step ${step + 1} of ${totalSteps}`,
                `चरण ${step + 1} / ${totalSteps}`
              )}
            </span>
            <span style={{ fontSize: '0.82rem', color: 'var(--ink-secondary)' }}>
              {AppStrings.t(
                language,
                '* Required for matching',
                '* पात्रता मिलान हेतु आवश्यक'
              )}
            </span>
          </div>
          <progress
            value={step + 1}
            max={totalSteps}
            aria-label={AppStrings.t(language, 'Profile setup progress', 'प्रोफ़ाइल प्रगति')}
            style={{ width: '100%', height: 8, accentColor: 'var(--saffron)' }}
          />
        </div>

        <form onSubmit={handleSubmit} noValidate style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {step === 0 && (
            <>
              <div>
                <h2 ref={headingRef} tabIndex={-1} className="font-display" style={{ fontSize: '1.25rem', fontWeight: 800 }}>
                  {AppStrings.t(language, '1. Personal Details', '1. व्यक्तिगत विवरण')}
                </h2>
                <p style={{ color: 'var(--ink-secondary)', fontSize: '0.92rem' }}>
                  {AppStrings.t(
                    language,
                    'Used to compute exact age and state-level scheme eligibility.',
                    'सटीक आयु और राज्य स्तरीय योजनाओं के मिलान के लिए।'
                  )}
                </p>
              </div>

              <div className="field-group">
                <label className="field-label" htmlFor="wizard-fullname">
                  {AppStrings.t(language, 'Full Name *', 'पूरा नाम *')}
                </label>
                <input
                  id="wizard-fullname"
                  name="fullName"
                  type="text"
                  className="text-input"
                  autoComplete="name"
                  required
                  value={fullName}
                  onChange={(e) => {
                    setFullName(e.target.value);
                    if (validationError) setValidationError(null);
                  }}
                />
              </div>

              <div className="field-group">
                <label className="field-label" htmlFor="wizard-dob">
                  {AppStrings.t(
                    language,
                    'Date of Birth (YYYY-MM-DD) *',
                    'जन्म तिथि (YYYY-MM-DD) *'
                  )}
                </label>
                <input
                  id="wizard-dob"
                  name="dobIso"
                  type="date"
                  className="text-input"
                  required
                  value={dobIso}
                  onChange={(e) => {
                    setDobIso(e.target.value);
                    if (validationError) setValidationError(null);
                  }}
                />
              </div>

              <ChipFieldset
                legend={AppStrings.t(language, 'Gender *', 'लिंग *')}
                options={IndiaMasterData.genders}
                selected={gender}
                onSelect={setGender}
              />

              <div className="field-group">
                <label className="field-label" htmlFor="wizard-state">
                  {AppStrings.t(
                    language,
                    'State / UT *',
                    'राज्य / केंद्र शासित प्रदेश *'
                  )}
                </label>
                <select
                  id="wizard-state"
                  name="state"
                  className="select-input"
                  value={state}
                  onChange={(e) => {
                    const nextState = e.target.value;
                    setState(nextState);
                    setDistrict(IndiaMasterData.districtsFor(nextState)[0] ?? '');
                  }}
                >
                  {IndiaMasterData.states.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              </div>

              <div className="field-group">
                <label className="field-label" htmlFor="wizard-district">
                  {AppStrings.t(language, 'District (optional)', 'ज़िला (वैकल्पिक)')}
                </label>
                <input
                  id="wizard-district"
                  name="district"
                  type="text"
                  list="district-suggestions"
                  className="text-input"
                  value={district}
                  onChange={(e) => setDistrict(e.target.value)}
                />
                <datalist id="district-suggestions">
                  {districtSuggestions.map((d) => (
                    <option key={d} value={d} />
                  ))}
                </datalist>
              </div>

              <ChipFieldset
                legend={AppStrings.t(
                  language,
                  'Area Type (unlocks PMAY-G / PMAY-U)',
                  'क्षेत्र का प्रकार (ग्रामीण / शहरी)'
                )}
                options={IndiaMasterData.areaTypes}
                selected={areaType}
                onSelect={setAreaType}
              />
            </>
          )}

          {step === 1 && (
            <>
              <div>
                <h2 ref={headingRef} tabIndex={-1} className="font-display" style={{ fontSize: '1.25rem', fontWeight: 800 }}>
                  {AppStrings.t(
                    language,
                    '2. Social & Category Details',
                    '2. सामाजिक और श्रेणी विवरण'
                  )}
                </h2>
                <p style={{ color: 'var(--ink-secondary)', fontSize: '0.92rem' }}>
                  {AppStrings.t(
                    language,
                    'Unlocks reserved scholarships, Stand-Up India, and special pensions.',
                    'छात्रवृत्ति, स्टैंड-अप इंडिया और विशेष पेंशन अनलॉक करने के लिए।'
                  )}
                </p>
              </div>

              <ChipFieldset
                legend={AppStrings.t(language, 'Social Category *', 'सामाजिक श्रेणी *')}
                options={IndiaMasterData.categories}
                selected={category}
                onSelect={setCategory}
              />

              <ToggleCard
                id="toggle-minority"
                label={AppStrings.t(
                  language,
                  'Notified Minority Community',
                  'अधिसूचित अल्पसंख्यक समुदाय'
                )}
                checked={minorityStatus}
                onChange={setMinorityStatus}
              />

              <ToggleCard
                id="toggle-disability"
                label={AppStrings.t(
                  language,
                  'Person with Disability (Divyangjan)',
                  'दिव्यांगजन (40% या अधिक)'
                )}
                checked={hasDisability}
                onChange={setHasDisability}
              />

              {hasDisability && (
                <div className="field-group">
                  <label className="field-label" htmlFor="wizard-disability-pct">
                    {AppStrings.t(
                      language,
                      'Disability % (e.g., 40)',
                      'दिव्यांगता प्रतिशत (उदा. 40)'
                    )}
                  </label>
                  <input
                    id="wizard-disability-pct"
                    type="text"
                    inputMode="numeric"
                    className="text-input"
                    value={disabilityPercent}
                    onChange={(e) =>
                      setDisabilityPercent(e.target.value.replace(/\D/g, '').slice(0, 3))
                    }
                  />
                </div>
              )}

              {gender === 'Female' && (
                <ToggleCard
                  id="toggle-widow"
                  label={AppStrings.t(language, 'Widow / Single Woman', 'विधवा / एकल महिला')}
                  checked={singleWomanOrWidow}
                  onChange={setSingleWomanOrWidow}
                />
              )}
            </>
          )}

          {step === 2 && (
            <>
              <div>
                <h2 ref={headingRef} tabIndex={-1} className="font-display" style={{ fontSize: '1.25rem', fontWeight: 800 }}>
                  {AppStrings.t(
                    language,
                    '3. Family Income & Housing',
                    '3. पारिवारिक आय और आवास'
                  )}
                </h2>
                <p style={{ color: 'var(--ink-secondary)', fontSize: '0.92rem' }}>
                  {AppStrings.t(
                    language,
                    'Most schemes and scholarships check annual family income.',
                    'अधिकांश योजनाएँ वार्षिक पारिवारिक आय की जांच करती हैं।'
                  )}
                </p>
              </div>

              <fieldset style={{ border: 0, padding: 0, margin: 0 }}>
                <legend className="field-label" style={{ marginBottom: 8 }}>
                  {AppStrings.t(language, 'Annual Family Income *', 'वार्षिक पारिवारिक आय *')}
                </legend>
                <div className="chip-row">
                  {IndiaMasterData.incomeSlabs.map((slab) => (
                    <button
                      key={slab.representativeInr}
                      type="button"
                      className="filter-chip"
                      aria-pressed={annualIncome === slab.representativeInr}
                      onClick={() => setAnnualIncome(slab.representativeInr)}
                    >
                      {language === 'hi' ? slab.labelHi : slab.labelEn}
                    </button>
                  ))}
                </div>
              </fieldset>

              <ToggleCard
                id="toggle-bpl"
                label={AppStrings.t(
                  language,
                  'BPL / Antyodaya Ration Card Holder',
                  'बीपीएल / अंत्योदय राशन कार्ड धारक'
                )}
                checked={bplCard}
                onChange={setBplCard}
              />

              <ChipFieldset
                legend={AppStrings.t(
                  language,
                  'Ration Card Type (optional)',
                  'राशन कार्ड प्रकार (वैकल्पिक)'
                )}
                options={IndiaMasterData.rationCardTypes}
                selected={rationCardType}
                onSelect={setRationCardType}
              />

              <ChipFieldset
                legend={AppStrings.t(
                  language,
                  'Current House Type (optional)',
                  'वर्तमान मकान का प्रकार (वैकल्पिक)'
                )}
                options={IndiaMasterData.houseOwnershipOptions}
                selected={houseOwnership}
                onSelect={setHouseOwnership}
              />
            </>
          )}

          {step === 3 && (
            <>
              <div>
                <h2 ref={headingRef} tabIndex={-1} className="font-display" style={{ fontSize: '1.25rem', fontWeight: 800 }}>
                  {AppStrings.t(language, '4. Education Details', '4. शिक्षा विवरण')}
                </h2>
                <p style={{ color: 'var(--ink-secondary)', fontSize: '0.92rem' }}>
                  {AppStrings.t(
                    language,
                    'Matches scholarships, apprenticeships, SSC/RRB/IBPS, and tech jobs.',
                    'छात्रवृत्ति, अप्रेंटिसशिप और सरकारी/निजी नौकरियों के लिए।'
                  )}
                </p>
              </div>

              <ChipFieldset
                legend={AppStrings.t(language, 'Highest Qualification *', 'उच्चतम शिक्षा *')}
                options={IndiaMasterData.qualifications}
                selected={highestQualification}
                onSelect={setHighestQualification}
              />

              <ToggleCard
                id="toggle-studying"
                label={AppStrings.t(
                  language,
                  'Currently Studying (School / College)',
                  'वर्तमान में पढ़ाई कर रहे हैं'
                )}
                checked={currentlyStudying}
                onChange={setCurrentlyStudying}
              />

              <ChipFieldset
                legend={AppStrings.t(language, 'Stream (optional)', 'विषय / स्ट्रीम (वैकल्पिक)')}
                options={IndiaMasterData.educationStreams}
                selected={educationStream}
                onSelect={setEducationStream}
              />

              <div className="field-group">
                <label className="field-label" htmlFor="wizard-exam-pct">
                  {AppStrings.t(
                    language,
                    'Last Exam Percentage % (optional)',
                    'पिछली परीक्षा के अंक % (वैकल्पिक)'
                  )}
                </label>
                <input
                  id="wizard-exam-pct"
                  type="text"
                  inputMode="decimal"
                  placeholder="75"
                  className="text-input"
                  value={lastExamPercentText}
                  onChange={(e) =>
                    setLastExamPercentText(e.target.value.replace(/[^0-9.]/g, '').slice(0, 5))
                  }
                />
              </div>
            </>
          )}

          {step === 4 && (
            <>
              <div>
                <h2 ref={headingRef} tabIndex={-1} className="font-display" style={{ fontSize: '1.25rem', fontWeight: 800 }}>
                  {AppStrings.t(language, '5. Occupation & Household', '5. व्यवसाय और परिवार')}
                </h2>
                <p style={{ color: 'var(--ink-secondary)', fontSize: '0.92rem' }}>
                  {AppStrings.t(
                    language,
                    'Unlocks PM-KISAN, PM Vishwakarma, SVANidhi, Mudra, and maternal benefits.',
                    'किसान, विश्वकर्मा, स्वनिधि, मुद्रा और परिवार योजनाओं के लिए।'
                  )}
                </p>
              </div>

              <ChipFieldset
                legend={AppStrings.t(language, 'Primary Occupation', 'मुख्य व्यवसाय')}
                options={IndiaMasterData.occupations}
                selected={occupation}
                onSelect={setOccupation}
              />

              {occupation === 'Farmer' && (
                <div className="field-group">
                  <label className="field-label" htmlFor="wizard-land-acres">
                    {AppStrings.t(
                      language,
                      'Agricultural Land (acres)',
                      'कृषि भूमि (एकड़ में)'
                    )}
                  </label>
                  <input
                    id="wizard-land-acres"
                    type="text"
                    inputMode="decimal"
                    placeholder="2.0"
                    className="text-input"
                    value={landHoldingText}
                    onChange={(e) =>
                      setLandHoldingText(e.target.value.replace(/[^0-9.]/g, '').slice(0, 6))
                    }
                  />
                </div>
              )}

              <ChipFieldset
                legend={AppStrings.t(language, 'Preferred Job Sector', 'पसंदीदा नौकरी क्षेत्र')}
                options={IndiaMasterData.jobSectors}
                selected={preferredJobSector}
                onSelect={setPreferredJobSector}
              />

              {gender === 'Female' && (
                <ToggleCard
                  id="toggle-pregnant"
                  label={AppStrings.t(
                    language,
                    'Pregnant or Lactating Mother',
                    'गर्भवती या स्तनपान कराने वाली माता'
                  )}
                  checked={pregnantOrLactating}
                  onChange={setPregnantOrLactating}
                />
              )}

              <ToggleCard
                id="toggle-girl-child"
                label={AppStrings.t(
                  language,
                  'Girl Child in Family (under 18)',
                  'परिवार में बालिका (18 वर्ष से कम)'
                )}
                checked={girlChildInFamily}
                onChange={setGirlChildInFamily}
              />

              <ToggleCard
                id="toggle-senior"
                label={AppStrings.t(
                  language,
                  'Senior Citizen in Family (60+)',
                  'परिवार में वरिष्ठ नागरिक (60+)'
                )}
                checked={seniorCitizenInFamily}
                onChange={setSeniorCitizenInFamily}
              />

              <div
                style={{
                  padding: 14,
                  borderRadius: 14,
                  background: 'var(--surface-variant)',
                  border: '1px solid var(--outline)',
                  display: 'flex',
                  gap: 10,
                  alignItems: 'flex-start'
                }}
              >
                <input
                  id="dpdp-consent"
                  type="checkbox"
                  checked={consentChecked}
                  onChange={(e) => {
                    setConsentChecked(e.target.checked);
                    if (validationError) setValidationError(null);
                  }}
                  style={{ width: 20, height: 20, marginTop: 2, accentColor: 'var(--primary)' }}
                />
                <label htmlFor="dpdp-consent" style={{ fontSize: '0.88rem', cursor: 'pointer' }}>
                  {AppStrings.dpdpPrivacyPledge(language)}
                </label>
              </div>
            </>
          )}

          {validationError && (
            <p className="field-error" role="alert">
              {validationError}
            </p>
          )}

          <div style={{ display: 'flex', gap: 10, alignItems: 'center', marginTop: 8 }}>
            {step > 0 && (
              <button
                type="button"
                className="btn-secondary"
                onClick={() => {
                  setValidationError(null);
                  setStep((s) => s - 1);
                }}
              >
                {AppStrings.t(language, 'Back', 'पीछे')}
              </button>
            )}
            {step >= 1 && step <= 3 && (
              <button
                type="button"
                className="btn-secondary"
                style={{ borderColor: 'transparent', background: 'transparent' }}
                onClick={() => {
                  setValidationError(null);
                  setStep((s) => s + 1);
                }}
              >
                {AppStrings.t(language, 'Skip', 'छोड़ें')}
              </button>
            )}
            <button type="submit" className="btn-primary" style={{ flex: 1 }}>
              {step < totalSteps - 1
                ? AppStrings.t(language, 'Next', 'आगे बढ़ें')
                : AppStrings.t(language, 'Show My Matches', 'मेरी योजनाएँ देखें')}
              {step < totalSteps - 1 ? (
                <ArrowRight size={18} aria-hidden="true" />
              ) : (
                <Check size={18} aria-hidden="true" />
              )}
            </button>
          </div>
        </form>
      </main>
    </div>
  );
}

function ChipFieldset({
  legend,
  options,
  selected,
  onSelect
}: {
  legend: string;
  options: string[];
  selected: string;
  onSelect: (val: string) => void;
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
            aria-pressed={selected.toLowerCase() === opt.toLowerCase()}
            onClick={() => onSelect(opt)}
          >
            {opt}
          </button>
        ))}
      </div>
    </fieldset>
  );
}

function ToggleCard({
  id,
  label,
  checked,
  onChange
}: {
  id: string;
  label: string;
  checked: boolean;
  onChange: (val: boolean) => void;
}) {
  return (
    <label
      htmlFor={id}
      className="card"
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 12,
        padding: '12px 14px',
        cursor: 'pointer'
      }}
    >
      <span style={{ fontWeight: 600, fontSize: '0.94rem' }}>{label}</span>
      <input
        id={id}
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        style={{ width: 22, height: 22, accentColor: 'var(--primary)', flexShrink: 0 }}
      />
    </label>
  );
}
