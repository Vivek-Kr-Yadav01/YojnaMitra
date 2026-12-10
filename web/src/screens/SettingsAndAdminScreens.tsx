import {
  ArrowLeft,
  Bell,
  Download,
  Edit3,
  FlaskConical,
  Info,
  KeyRound,
  LogOut,
  Moon,
  PlusCircle,
  Sun,
  Trash2
} from 'lucide-react';
import { useState, type ReactNode } from 'react';
import { ModalDialog } from '../components/ModalDialog';
import {
  DisclaimerStrip,
  LanguageTogglePill,
  MatchStatusBadge
} from '../components/YojanaComponents';
import { AppStrings } from '../data/appStrings';
import { cond, formatInrEn, matchAndRank, vList, vNum } from '../domain/eligibilityEngine';
import {
  computeAge,
  createEmptyProfile,
  localizedTitle,
  type AppLanguage,
  type AppNotificationItem,
  type Opportunity,
  type OpportunityLevel,
  type OpportunityType,
  type RuleNode,
  type UserProfile
} from '../domain/types';

export function SettingsAndMoreScreen({
  language,
  darkMode,
  profile,
  userEmail,
  notifications,
  geminiApiKey,
  onSelectLanguage,
  onToggleDarkMode,
  onEditProfile,
  onOpenNotifications,
  onOpenRuleTester,
  onOpenAdminStudio,
  onSetGeminiKey,
  onExportDataJson,
  onDeleteAccountData,
  onSignOut
}: {
  language: AppLanguage;
  darkMode: boolean;
  profile: UserProfile;
  userEmail: string;
  notifications: AppNotificationItem[];
  geminiApiKey: string;
  onSelectLanguage: (lang: AppLanguage) => void;
  onToggleDarkMode: () => void;
  onEditProfile: () => void;
  onOpenNotifications: () => void;
  onOpenRuleTester: () => void;
  onOpenAdminStudio: () => void;
  onSetGeminiKey: (key: string) => void;
  onExportDataJson: () => string;
  onDeleteAccountData: () => void;
  onSignOut: () => void;
}) {
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [showDisclaimer, setShowDisclaimer] = useState(false);
  const [exportedJson, setExportedJson] = useState<string | null>(null);
  const [showGeminiModal, setShowGeminiModal] = useState(false);
  const [apiKeyDraft, setApiKeyDraft] = useState(geminiApiKey);

  const age = computeAge(profile.dobIso);
  const summaryBits = [
    age !== null ? `${age} yrs` : null,
    profile.gender || null,
    profile.state || null,
    profile.category || null,
    profile.highestQualification || null,
    profile.annualIncome !== null ? formatInrEn(profile.annualIncome) : null
  ]
    .filter(Boolean)
    .join(' • ');

  function downloadJson(json: string) {
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `yojanamitra-dpdp-export-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="content-container" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <h1 className="font-display" style={{ fontSize: '1.35rem', fontWeight: 800 }}>
        {AppStrings.t(language, 'Profile & Settings', 'प्रोफ़ाइल और सेटिंग्स')}
      </h1>

      {/* Profile Summary Card */}
      <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
          <div>
            <h2 className="font-display" style={{ fontSize: '1.18rem', fontWeight: 800 }}>
              {profile.fullName || 'Citizen'}
            </h2>
            {userEmail && (
              <p style={{ fontSize: '0.86rem', color: 'var(--ink-secondary)' }}>{userEmail}</p>
            )}
          </div>
          <button type="button" className="btn-secondary" style={{ minBlockSize: 40 }} onClick={onEditProfile}>
            <Edit3 size={16} aria-hidden="true" />
            {AppStrings.t(language, 'Edit', 'बदलें')}
          </button>
        </div>
        <p style={{ fontSize: '0.9rem', color: 'var(--ink-secondary)' }}>{summaryBits}</p>
      </div>

      {/* Language & Theme */}
      <div className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <strong style={{ fontSize: '0.96rem' }}>{AppStrings.t(language, 'App Language', 'ऐप भाषा')}</strong>
        <LanguageTogglePill language={language} onToggle={onSelectLanguage} />
      </div>

      <div className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <strong style={{ fontSize: '0.96rem' }}>{AppStrings.t(language, 'Appearance', 'थीम')}</strong>
        <button type="button" className="btn-secondary" style={{ minBlockSize: 40 }} onClick={onToggleDarkMode}>
          {darkMode ? <Sun size={17} aria-hidden="true" /> : <Moon size={17} aria-hidden="true" />}
          {darkMode ? AppStrings.t(language, 'Light Mode', 'लाइट मोड') : AppStrings.t(language, 'Dark Mode', 'डार्क मोड')}
        </button>
      </div>

      <ActionRow
        icon={<Bell size={20} aria-hidden="true" />}
        title={AppStrings.t(language, 'Notifications & Deadlines', 'सूचनाएँ और अंतिम तिथियाँ')}
        subtitle={AppStrings.t(
          language,
          `${notifications.length} active match & deadline alerts`,
          `${notifications.length} सक्रिय अलर्ट`
        )}
        onClick={onOpenNotifications}
      />

      <ActionRow
        icon={<FlaskConical size={20} aria-hidden="true" />}
        title={AppStrings.t(language, 'Eligibility Rule Tester', 'पात्रता नियम परीक्षक')}
        subtitle={AppStrings.t(
          language,
          'Test sample citizen profiles (SC student, farmer, widow, B.Tech fresher)',
          'विभिन्न नागरिक प्रोफ़ाइल पर मिलान जांचें'
        )}
        onClick={onOpenRuleTester}
      />

      <ActionRow
        icon={<PlusCircle size={20} aria-hidden="true" />}
        title={AppStrings.t(language, 'Admin Studio: Add Scheme Live', 'एडमिन स्टूडियो: नई योजना जोड़ें')}
        subtitle={AppStrings.t(
          language,
          'Publish a custom scheme or scholarship with deterministic rules',
          'नई योजना नियम सहित तुरंत जोड़ें और परीक्षण करें'
        )}
        onClick={onOpenAdminStudio}
      />

      <ActionRow
        icon={<KeyRound size={20} aria-hidden="true" />}
        title={AppStrings.t(language, 'Mitra AI Mode (Optional Gemini Key)', 'मित्र AI सेटिंग (वैकल्पिक Gemini कुंजी)')}
        subtitle={
          geminiApiKey
            ? AppStrings.t(language, 'Live Gemini API enabled (with offline fallback)', 'लाइव Gemini API सक्रिय है')
            : AppStrings.t(
                language,
                'Currently using built-in offline grounded engine (0 API cost)',
                'अभी बिल्ट-इन ऑफ़लाइन इंजन सक्रिय है'
              )
        }
        onClick={() => {
          setApiKeyDraft(geminiApiKey);
          setShowGeminiModal(true);
        }}
      />

      <ActionRow
        icon={<Download size={20} aria-hidden="true" />}
        title={AppStrings.t(language, 'Download My Data (DPDP Act)', 'मेरा डेटा डाउनलोड करें (DPDP Act)')}
        subtitle={AppStrings.t(
          language,
          'Export your profile, saved items & applications as JSON',
          'अपनी प्रोफ़ाइल व आवेदन JSON रूप में प्राप्त करें'
        )}
        onClick={() => setExportedJson(onExportDataJson())}
      />

      <ActionRow
        icon={<Info size={20} aria-hidden="true" />}
        title={AppStrings.t(language, 'Official Disclaimer & Privacy', 'आधिकारिक अस्वीकरण और गोपनीयता')}
        subtitle={AppStrings.t(
          language,
          'Not a government app • Zero Aadhaar/bank collection',
          'गैर-सरकारी ऐप • कोई आधार/बैंक डेटा नहीं'
        )}
        onClick={() => setShowDisclaimer(true)}
      />

      <ActionRow
        icon={<Trash2 size={20} aria-hidden="true" />}
        title={AppStrings.t(language, 'Delete My Account & Data', 'मेरा खाता और डेटा हटाएँ')}
        subtitle={AppStrings.t(
          language,
          'Permanently erase all stored profile and tracker records',
          'सभी सहेजे गए डेटा को स्थायी रूप से मिटाएँ'
        )}
        danger
        onClick={() => setShowDeleteConfirm(true)}
      />

      <button type="button" className="btn-secondary" onClick={onSignOut}>
        <LogOut size={18} aria-hidden="true" />
        {AppStrings.t(language, 'Sign Out / Switch Profile', 'साइन आउट / प्रोफ़ाइल बदलें')}
      </button>

      <DisclaimerStrip language={language} />

      {/* Delete Confirmation Dialog */}
      <ModalDialog
        open={showDeleteConfirm}
        title={AppStrings.t(language, 'Delete All Data?', 'क्या सभी डेटा हटाएँ?')}
        onClose={() => setShowDeleteConfirm(false)}
      >
        <p style={{ marginBottom: 16, fontSize: '0.94rem' }}>
          {AppStrings.t(
            language,
            'This permanently deletes your YojanaMitra profile, saved schemes, and tracked applications from browser storage.',
            'यह आपकी प्रोफ़ाइल, सेव की गई योजनाएँ और आवेदन रिकॉर्ड स्थायी रूप से हटा देगा।'
          )}
        </p>
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
          <button
            type="button"
            className="btn-secondary"
            autoFocus
            onClick={() => setShowDeleteConfirm(false)}
          >
            {AppStrings.t(language, 'Cancel', 'रद्द करें')}
          </button>
          <button
            type="button"
            className="btn-danger"
            onClick={() => {
              setShowDeleteConfirm(false);
              onDeleteAccountData();
            }}
          >
            {AppStrings.t(language, 'Delete Permanently', 'स्थायी रूप से हटाएँ')}
          </button>
        </div>
      </ModalDialog>

      {/* Disclaimer Dialog */}
      <ModalDialog
        open={showDisclaimer}
        title={AppStrings.t(language, 'Important Disclaimer', 'महत्वपूर्ण अस्वीकरण')}
        onClose={() => setShowDisclaimer(false)}
      >
        <div style={{ whiteSpace: 'pre-wrap', fontSize: '0.92rem', marginBottom: 16, lineHeight: 1.55 }}>
          {AppStrings.t(
            language,
            '1. YojanaMitra is an independent citizen-help platform and is NOT affiliated with any Central or State Government entity.\n\n2. We NEVER charge money to apply for government schemes or scholarships.\n\n3. DPDP Act 2023 Privacy: We never ask for or store Aadhaar numbers, PAN, bank account numbers, or UPI PINs.\n\n4. Always verify latest official circulars and submit applications only on official .gov.in / .nic.in / partner portals.',
            '1. योजनामित्र एक स्वतंत्र नागरिक सहायता मंच है और किसी सरकारी विभाग से संबद्ध नहीं है।\n\n2. हम सरकारी योजनाओं या छात्रवृत्ति के लिए कभी कोई शुल्क नहीं लेते।\n\n3. गोपनीयता (DPDP Act 2023): हम कभी आधार नंबर, पैन या बैंक खाता विवरण नहीं माँगते।\n\n4. हमेशा आधिकारिक .gov.in / .nic.in पोर्टल पर ही नवीनतम सूचना सत्यापित कर आवेदन करें।'
          )}
        </div>
        <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
          <button type="button" className="btn-primary" autoFocus onClick={() => setShowDisclaimer(false)}>
            OK
          </button>
        </div>
      </ModalDialog>

      {/* Export JSON Dialog */}
      <ModalDialog
        open={exportedJson !== null}
        title={AppStrings.t(language, 'Your Exported Data (JSON)', 'आपका निर्यात किया गया डेटा')}
        onClose={() => setExportedJson(null)}
      >
        {exportedJson && (
          <>
            <pre
              style={{
                maxBlockSize: 280,
                overflow: 'auto',
                background: 'var(--surface-variant)',
                padding: 12,
                borderRadius: 10,
                fontSize: '0.8rem',
                marginBottom: 14
              }}
            >
              {exportedJson}
            </pre>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
              <button type="button" className="btn-secondary" onClick={() => setExportedJson(null)}>
                {AppStrings.t(language, 'Close', 'बंद करें')}
              </button>
              <button
                type="button"
                className="btn-primary"
                autoFocus
                onClick={() => downloadJson(exportedJson)}
              >
                <Download size={16} aria-hidden="true" />
                {AppStrings.t(language, 'Download .json', 'JSON डाउनलोड करें')}
              </button>
            </div>
          </>
        )}
      </ModalDialog>

      {/* Optional Gemini Key Dialog */}
      <ModalDialog
        open={showGeminiModal}
        title={AppStrings.t(language, 'Optional Gemini API Key', 'वैकल्पिक Gemini API कुंजी')}
        onClose={() => setShowGeminiModal(false)}
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            onSetGeminiKey(apiKeyDraft);
            setShowGeminiModal(false);
          }}
          style={{ display: 'flex', flexDirection: 'column', gap: 12 }}
        >
          <p style={{ fontSize: '0.88rem', color: 'var(--ink-secondary)' }}>
            {AppStrings.t(
              language,
              'YojanaMitra works out-of-the-box with its built-in grounded QA engine. Optionally paste a Gemini API key to enable live Gemini responses.',
              'योजनामित्र बिना किसी API कुंजी के भी पूरी तरह काम करता है। लाइव Gemini उत्तर के लिए वैकल्पिक रूप से कुंजी दर्ज कर सकते हैं।'
            )}
          </p>
          <div className="field-group">
            <label className="field-label" htmlFor="gemini-key-input">
              Gemini API Key
            </label>
            <input
              id="gemini-key-input"
              type="password"
              autoFocus
              className="text-input"
              placeholder="AIza..."
              value={apiKeyDraft}
              onChange={(e) => setApiKeyDraft(e.target.value)}
            />
          </div>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
            <button type="button" className="btn-secondary" onClick={() => setShowGeminiModal(false)}>
              {AppStrings.t(language, 'Cancel', 'रद्द करें')}
            </button>
            <button type="submit" className="btn-primary">
              {AppStrings.t(language, 'Save', 'सहेजें')}
            </button>
          </div>
        </form>
      </ModalDialog>
    </div>
  );
}

function ActionRow({
  icon,
  title,
  subtitle,
  danger = false,
  onClick
}: {
  icon: ReactNode;
  title: string;
  subtitle: string;
  danger?: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      className="card"
      onClick={onClick}
      style={{
        width: '100%',
        display: 'flex',
        alignItems: 'center',
        gap: 12,
        textAlign: 'start',
        cursor: 'pointer',
        color: danger ? 'var(--ineligible-fg)' : 'var(--ink)'
      }}
    >
      <div style={{ color: danger ? 'var(--ineligible-fg)' : 'var(--primary)', flexShrink: 0 }}>
        {icon}
      </div>
      <div>
        <strong style={{ display: 'block', fontSize: '0.96rem' }}>{title}</strong>
        <span style={{ fontSize: '0.84rem', color: 'var(--ink-secondary)' }}>{subtitle}</span>
      </div>
    </button>
  );
}

export function NotificationsScreen({
  notifications,
  language,
  onMarkRead,
  onOpenOpportunity,
  onBack
}: {
  notifications: AppNotificationItem[];
  language: AppLanguage;
  onMarkRead: (id: string) => void;
  onOpenOpportunity: (oppId: string) => void;
  onBack: () => void;
}) {
  return (
    <SubPageShell
      title={AppStrings.t(language, 'Notifications', 'सूचना केंद्र')}
      onBack={onBack}
    >
      {notifications.length === 0 ? (
        <p style={{ color: 'var(--ink-secondary)' }}>
          {AppStrings.t(language, 'No urgent alerts right now.', 'अभी कोई नई सूचना नहीं है।')}
        </p>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {notifications.map((n) => (
            <button
              key={n.id}
              type="button"
              className="card"
              onClick={() => {
                onMarkRead(n.id);
                onOpenOpportunity(n.opportunityId);
              }}
              style={{
                textAlign: 'start',
                cursor: 'pointer',
                background: n.read
                  ? 'var(--surface)'
                  : 'color-mix(in srgb, var(--saffron-soft) 50%, var(--surface))'
              }}
            >
              <strong style={{ display: 'block', marginBottom: 4 }}>
                {language === 'hi' ? n.titleHi : n.titleEn}
              </strong>
              <span style={{ fontSize: '0.88rem', color: 'var(--ink-secondary)' }}>
                {language === 'hi' ? n.bodyHi : n.bodyEn}
              </span>
            </button>
          ))}
        </div>
      )}
    </SubPageShell>
  );
}

export function EligibilityTesterScreen({
  catalog,
  language,
  onOpenOpportunity,
  onBack
}: {
  catalog: Opportunity[];
  language: AppLanguage;
  onOpenOpportunity: (oppId: string) => void;
  onBack: () => void;
}) {
  const presets: Array<{ label: string; profile: UserProfile }> = [
    {
      label: 'SC Girl Student (12th, UP, ₹1.5L)',
      profile: createEmptyProfile({
        fullName: 'Riya',
        dobIso: '2007-04-10',
        gender: 'Female',
        state: 'Uttar Pradesh',
        areaType: 'Rural',
        category: 'SC',
        annualIncome: 150_000,
        highestQualification: '12th',
        lastExamPercent: 84,
        currentlyStudying: true,
        occupation: 'Student',
        girlChildInFamily: true
      })
    },
    {
      label: 'Farmer (Maharashtra, 2 acres)',
      profile: createEmptyProfile({
        fullName: 'Ramesh',
        dobIso: '1986-08-20',
        gender: 'Male',
        state: 'Maharashtra',
        areaType: 'Rural',
        category: 'OBC',
        annualIncome: 180_000,
        landHoldingAcres: 2.0,
        houseOwnership: 'Kutcha',
        highestQualification: '10th',
        occupation: 'Farmer'
      })
    },
    {
      label: 'Senior Widow (Bihar, BPL, 65y)',
      profile: createEmptyProfile({
        fullName: 'Shanti Devi',
        dobIso: '1961-02-12',
        gender: 'Female',
        state: 'Bihar',
        areaType: 'Rural',
        category: 'EWS',
        annualIncome: 75_000,
        bplCard: true,
        singleWomanOrWidow: true,
        houseOwnership: 'Kutcha',
        highestQualification: 'Below 10th',
        occupation: 'Homemaker'
      })
    },
    {
      label: 'B.Tech Fresher (Karnataka, 22y)',
      profile: createEmptyProfile({
        fullName: 'Karthik',
        dobIso: '2004-06-05',
        gender: 'Male',
        state: 'Karnataka',
        areaType: 'Urban',
        category: 'General',
        annualIncome: 600_000,
        highestQualification: 'UG',
        educationStream: 'Engineering',
        occupation: 'Unemployed',
        currentlyStudying: false
      })
    }
  ];

  const [selectedIdx, setSelectedIdx] = useState(0);
  const results = matchAndRank(presets[selectedIdx].profile, catalog).filter(
    (m) => m.result.status === 'ELIGIBLE'
  );

  return (
    <SubPageShell
      title={AppStrings.t(language, 'Eligibility Rule Tester', 'पात्रता नियम परीक्षक')}
      onBack={onBack}
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <p style={{ fontWeight: 700, fontSize: '0.94rem' }}>
          {AppStrings.t(
            language,
            'Select a benchmark Indian citizen profile:',
            'मानक नागरिक प्रोफ़ाइल चुनें:'
          )}
        </p>
        <div className="chip-row">
          {presets.map((p, idx) => (
            <button
              key={p.label}
              type="button"
              className="filter-chip"
              aria-pressed={selectedIdx === idx}
              onClick={() => setSelectedIdx(idx)}
            >
              {p.label}
            </button>
          ))}
        </div>

        <h2 className="font-display" style={{ fontSize: '1.08rem', fontWeight: 800 }}>
          {AppStrings.t(
            language,
            `${results.length} deterministic ELIGIBLE matches:`,
            `${results.length} पूर्ण पात्र योजनाएँ:`
          )}
        </h2>

        <div className="cards-grid">
          {results.map((m) => {
            const firstReason =
              (language === 'hi' ? m.result.reasonsHi[0] : m.result.reasonsEn[0]) ?? '';
            return (
              <button
                key={m.opportunity.id}
                type="button"
                className="card"
                onClick={() => onOpenOpportunity(m.opportunity.id)}
                style={{
                  textAlign: 'start',
                  cursor: 'pointer',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 6
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                  <strong>{localizedTitle(m.opportunity, language)}</strong>
                  <MatchStatusBadge status={m.result.status} language={language} />
                </div>
                {firstReason && (
                  <span style={{ fontSize: '0.86rem', color: 'var(--eligible-fg)' }}>
                    ✔ {firstReason}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>
    </SubPageShell>
  );
}

export function AdminStudioScreen({
  language,
  onPublish,
  onBack
}: {
  language: AppLanguage;
  onPublish: (opp: Opportunity) => void;
  onBack: () => void;
}) {
  const [titleEn, setTitleEn] = useState('');
  const [titleHi, setTitleHi] = useState('');
  const [providerEn, setProviderEn] = useState('');
  const [summaryEn, setSummaryEn] = useState('');
  const [benefitsEn, setBenefitsEn] = useState('');
  const [benefitShort, setBenefitShort] = useState('');
  const [officialUrl, setOfficialUrl] = useState('https://myscheme.gov.in');
  const [selectedType, setSelectedType] = useState<OpportunityType>('GOVT_SCHEME');
  const [selectedLevel, setSelectedLevel] = useState<OpportunityLevel>('CENTRAL');
  const [maxIncomeText, setMaxIncomeText] = useState('250000');
  const [stateFilter, setStateFilter] = useState('ALL');
  const [errorText, setErrorText] = useState<string | null>(null);

  return (
    <SubPageShell
      title={AppStrings.t(language, 'Admin Studio • Add Scheme Live', 'एडमिन स्टूडियो • नई योजना जोड़ें')}
      onBack={onBack}
    >
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (
            titleEn.trim().length < 3 ||
            providerEn.trim().length < 2 ||
            summaryEn.trim().length < 5 ||
            benefitsEn.trim().length < 2
          ) {
            setErrorText('Please fill in Title, Provider, Summary, and Benefits.');
            return;
          }

          const rules: RuleNode[] = [];
          const maxInc = Number.parseFloat(maxIncomeText);
          if (Number.isFinite(maxInc) && maxInc > 0) {
            rules.push(cond('annual_income', 'max', vNum(maxInc)));
          }
          const st = stateFilter.trim() || 'ALL';
          rules.push(cond('state', 'in', vList(st)));

          const opp: Opportunity = {
            id: `custom_${Date.now().toString(36)}`,
            slug: titleEn.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
            type: selectedType,
            level: selectedLevel,
            titleEn: titleEn.trim(),
            titleHi: titleHi.trim() || titleEn.trim(),
            providerEn: providerEn.trim(),
            providerHi: providerEn.trim(),
            stateCodes: [st],
            sectorTag: 'Custom',
            summaryEn: summaryEn.trim(),
            summaryHi: summaryEn.trim(),
            benefitsEn: benefitsEn.trim(),
            benefitsHi: benefitsEn.trim(),
            benefitAmountTextEn: benefitShort.trim() || 'Check details',
            benefitAmountTextHi: benefitShort.trim() || 'विवरण देखें',
            benefitAmountNumeric: 25_000,
            officialUrl: officialUrl.trim() || 'https://myscheme.gov.in',
            sourceUrl: officialUrl.trim() || 'https://myscheme.gov.in',
            applyMode: 'ONLINE',
            ongoing: true,
            lastVerifiedDate: new Date().toISOString().slice(0, 10),
            needsVerification: true,
            popularityScore: 80,
            rules: { kind: 'all', rules },
            requiredDocuments: [],
            applicationSteps: [],
            customAdded: true
          };
          onPublish(opp);
        }}
        style={{ display: 'flex', flexDirection: 'column', gap: 14 }}
      >
        <p style={{ fontSize: '0.88rem', color: 'var(--ink-secondary)' }}>
          Add a new scheme, scholarship, or job with deterministic rules. Published items appear immediately in your live catalog.
        </p>

        <div className="chip-row">
          {(['GOVT_SCHEME', 'SCHOLARSHIP', 'JOB', 'PRIVATE_SCHEME'] as OpportunityType[]).map((t) => (
            <button
              key={t}
              type="button"
              className="filter-chip"
              aria-pressed={selectedType === t}
              onClick={() => setSelectedType(t)}
            >
              {t}
            </button>
          ))}
        </div>

        <div className="chip-row">
          {(['CENTRAL', 'STATE', 'PRIVATE'] as OpportunityLevel[]).map((l) => (
            <button
              key={l}
              type="button"
              className="filter-chip"
              aria-pressed={selectedLevel === l}
              onClick={() => setSelectedLevel(l)}
            >
              {l}
            </button>
          ))}
        </div>

        <div className="field-group">
          <label className="field-label" htmlFor="admin-title-en">Title (English) *</label>
          <input id="admin-title-en" className="text-input" value={titleEn} onChange={(e) => setTitleEn(e.target.value)} required />
        </div>
        <div className="field-group">
          <label className="field-label" htmlFor="admin-title-hi">Title (Hindi)</label>
          <input id="admin-title-hi" className="text-input" value={titleHi} onChange={(e) => setTitleHi(e.target.value)} />
        </div>
        <div className="field-group">
          <label className="field-label" htmlFor="admin-provider">Ministry / Provider *</label>
          <input id="admin-provider" className="text-input" value={providerEn} onChange={(e) => setProviderEn(e.target.value)} required />
        </div>
        <div className="field-group">
          <label className="field-label" htmlFor="admin-summary">Summary *</label>
          <textarea id="admin-summary" rows={2} className="textarea-input" value={summaryEn} onChange={(e) => setSummaryEn(e.target.value)} required />
        </div>
        <div className="field-group">
          <label className="field-label" htmlFor="admin-benefits">Benefits *</label>
          <input id="admin-benefits" className="text-input" value={benefitsEn} onChange={(e) => setBenefitsEn(e.target.value)} required />
        </div>
        <div className="field-group">
          <label className="field-label" htmlFor="admin-benefit-short">Short Benefit Badge (e.g., ₹25,000/yr)</label>
          <input id="admin-benefit-short" className="text-input" value={benefitShort} onChange={(e) => setBenefitShort(e.target.value)} />
        </div>
        <div className="field-group">
          <label className="field-label" htmlFor="admin-url">Official Portal URL *</label>
          <input id="admin-url" type="url" className="text-input" value={officialUrl} onChange={(e) => setOfficialUrl(e.target.value)} required />
        </div>
        <div className="field-group">
          <label className="field-label" htmlFor="admin-income">Max Annual Income Rule (INR, optional)</label>
          <input id="admin-income" type="text" inputMode="numeric" className="text-input" value={maxIncomeText} onChange={(e) => setMaxIncomeText(e.target.value.replace(/\D/g, ''))} />
        </div>
        <div className="field-group">
          <label className="field-label" htmlFor="admin-state">State Rule (ALL or exact state name)</label>
          <input id="admin-state" className="text-input" value={stateFilter} onChange={(e) => setStateFilter(e.target.value)} />
        </div>

        {errorText && <p className="field-error" role="alert">{errorText}</p>}

        <button type="submit" className="btn-primary">
          {AppStrings.t(language, 'Publish Live', 'लाइव प्रकाशित करें')}
        </button>
      </form>
    </SubPageShell>
  );
}

function SubPageShell({
  title,
  onBack,
  children
}: {
  title: string;
  onBack: () => void;
  children: ReactNode;
}) {
  return (
    <div style={{ minBlockSize: '100dvb', background: 'var(--bg)' }}>
      <header
        style={{
          position: 'sticky',
          insetBlockStart: 0,
          zIndex: 20,
          background: 'var(--surface)',
          borderBlockEnd: '1px solid var(--outline)',
          padding: '10px 16px'
        }}
      >
        <div
          style={{
            maxInlineSize: 820,
            marginInline: 'auto',
            display: 'flex',
            alignItems: 'center',
            gap: 10
          }}
        >
          <button type="button" className="icon-btn" onClick={onBack} aria-label="Back">
            <ArrowLeft size={20} aria-hidden="true" />
          </button>
          <h1 className="font-display" style={{ fontSize: '1.15rem', fontWeight: 800 }}>
            {title}
          </h1>
        </div>
      </header>
      <main style={{ maxInlineSize: 820, marginInline: 'auto', padding: 16 }}>{children}</main>
    </div>
  );
}
