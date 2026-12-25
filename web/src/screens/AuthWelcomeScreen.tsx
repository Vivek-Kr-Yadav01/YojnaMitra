import {
  ArrowRight,
  CheckCircle2,
  Compass,
  KeyRound,
  Landmark,
  Lock,
  Phone,
  ShieldCheck,
  Sparkles,
  User
} from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import { LanguageTogglePill } from '../components/YojanaComponents';
import { AppStrings } from '../data/appStrings';
import { normalizeIndicDigits } from '../domain/profileContract';
import { createEmptyProfile, type AppLanguage, type UserProfile } from '../domain/types';

function generateSixDigitOtp(): string {
  return String(Math.floor(100000 + Math.random() * 900000));
}

export function AuthWelcomeScreen({
  language,
  onSelectLanguage,
  onContinueCitizen,
  onBrowseJobsGuest
}: {
  language: AppLanguage;
  onSelectLanguage: (lang: AppLanguage) => void;
  onContinueCitizen: (fullName: string, mobile: string) => void;
  onUseQuickDemo?: (profile: UserProfile) => void;
  onBrowseJobsGuest?: () => void;
}) {
  const [fullName, setFullName] = useState('');
  const [mobile, setMobile] = useState('');
  const [otpInput, setOtpInput] = useState('');
  const [generatedOtp, setGeneratedOtp] = useState<string | null>(null);
  const [otpSent, setOtpSent] = useState(false);
  const [resendSeconds, setResendSeconds] = useState(0);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (resendSeconds <= 0) return;
    const t = window.setTimeout(() => setResendSeconds((s) => Math.max(0, s - 1)), 1000);
    return () => window.clearTimeout(t);
  }, [resendSeconds]);

  const cleanMobile = normalizeIndicDigits(mobile).replace(/\D/g, '').slice(0, 10);

  function handleSendOtp(e?: FormEvent) {
    if (e) e.preventDefault();
    setErrorMsg('');
    if (fullName.trim().length < 2) {
      setErrorMsg(
        AppStrings.t(
          language,
          'Please enter your full name (minimum 2 characters).',
          'कृपया अपना पूरा नाम लिखें (कम से कम 2 अक्षर)।'
        )
      );
      return;
    }
    if (!/^[6-9]\d{9}$/.test(cleanMobile)) {
      setErrorMsg(
        AppStrings.t(
          language,
          'Please enter a valid 10-digit Indian mobile number.',
          'कृपया सही 10 अंकों का भारतीय मोबाइल नंबर दर्ज करें।'
        )
      );
      return;
    }
    const code = generateSixDigitOtp();
    setGeneratedOtp(code);
    setOtpSent(true);
    setOtpInput('');
    setResendSeconds(30);
  }

  function handleVerifyOtp(e: FormEvent) {
    e.preventDefault();
    setErrorMsg('');
    const cleanOtp = normalizeIndicDigits(otpInput).replace(/\D/g, '');
    if (!cleanOtp || cleanOtp !== generatedOtp) {
      setErrorMsg(
        AppStrings.t(
          language,
          'Incorrect OTP. Please enter the 6-digit verification code shown above.',
          'गलत OTP। कृपया ऊपर दिखाया गया 6 अंकों का कोड दर्ज करें।'
        )
      );
      return;
    }
    onContinueCitizen(fullName.trim(), cleanMobile);
  }

  return (
    <div className="welcome-bg">
      {/* Clean Sticky Header */}
      <header className="top-navbar">
        <div className="top-navbar-inner">
          <div className="brand-btn" style={{ cursor: 'default' }}>
            <img
              src="./images/yojana-icon.jpg"
              alt="YojanaMitra logo"
              className="brand-logo-mark"
            />
            <div>
              <span className="font-display" style={{ fontWeight: 800, fontSize: '1.1rem', display: 'block', color: 'var(--ink)' }}>
                YojanaMitra
              </span>
              <span style={{ fontSize: '0.75rem', color: 'var(--ink-secondary)', display: 'block' }}>
                योजनामित्र • भारत
              </span>
            </div>
          </div>

          <LanguageTogglePill language={language} onToggle={onSelectLanguage} />
        </div>
      </header>

      <main className="auth-main-grid">
        {/* Left: Trust & Value Proposition */}
        <section style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          <span className="hero-eyebrow" style={{ alignSelf: 'flex-start' }}>
            <Sparkles size={14} aria-hidden="true" />
            {AppStrings.t(
              language,
              'Smart GovTech Eligibility Platform',
              'स्मार्ट सरकारी योजना व नौकरी मंच'
            )}
          </span>

          <h1 className="hero-headline" style={{ marginBottom: 0 }}>
            {AppStrings.t(
              language,
              'Discover Opportunities. Unlock Your Future.',
              'अवसर खोजें। अपना भविष्य संवारें।'
            )}
          </h1>

          <p style={{ fontSize: '1.04rem', color: 'var(--ink-secondary)', maxInlineSize: '52ch' }}>
            {AppStrings.t(
              language,
              'Sign in with your mobile number to get personalised Central & State Government schemes, scholarships, and job matches matched directly inside your browser.',
              'अपने मोबाइल नंबर से लॉगिन करें और केंद्र व राज्य सरकारी योजनाओं, छात्रवृत्तियों और नौकरियों की सटीक पात्रता तुरंत जानें।'
            )}
          </p>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: 12 }}>
            <div className="card" style={{ padding: 14, display: 'flex', gap: 10, alignItems: 'flex-start' }}>
              <Landmark size={20} style={{ color: 'var(--primary)', flexShrink: 0, marginTop: 2 }} aria-hidden="true" />
              <div>
                <strong style={{ fontSize: '0.9rem', display: 'block' }}>
                  {AppStrings.t(language, 'Official Links Only', 'केवल आधिकारिक लिंक')}
                </strong>
                <span style={{ fontSize: '0.8rem', color: 'var(--ink-secondary)' }}>
                  {AppStrings.t(language, 'Verified .gov.in & .nic.in portals', 'सत्यापित सरकारी पोर्टल')}
                </span>
              </div>
            </div>
            <div className="card" style={{ padding: 14, display: 'flex', gap: 10, alignItems: 'flex-start' }}>
              <ShieldCheck size={20} style={{ color: 'var(--emerald)', flexShrink: 0, marginTop: 2 }} aria-hidden="true" />
              <div>
                <strong style={{ fontSize: '0.9rem', display: 'block' }}>
                  {AppStrings.t(language, 'Zero Aadhaar Stored', 'निजता पूर्ण सुरक्षित')}
                </strong>
                <span style={{ fontSize: '0.8rem', color: 'var(--ink-secondary)' }}>
                  {AppStrings.t(language, '100% browser-side evaluation', 'सारा डेटा आपके डिवाइस पर')}
                </span>
              </div>
            </div>
          </div>

          {onBrowseJobsGuest && (
            <div>
              <button
                type="button"
                className="btn-secondary"
                onClick={onBrowseJobsGuest}
              >
                <Compass size={17} aria-hidden="true" />
                {AppStrings.t(
                  language,
                  'Explore Platform Before Sign-in',
                  'लॉगिन के बिना प्लेटफ़ॉर्म देखें'
                )}
              </button>
            </div>
          )}
        </section>

        {/* Right: Clean Mobile + OTP Login Card */}
        <section className="auth-card" aria-labelledby="login-card-heading">
          <div>
            <h2 id="login-card-heading" className="font-display" style={{ fontSize: '1.38rem', fontWeight: 800 }}>
              {AppStrings.t(language, 'Citizen Sign In', 'नागरिक लॉगिन')}
            </h2>
            <p style={{ fontSize: '0.88rem', color: 'var(--ink-secondary)', marginTop: 4 }}>
              {AppStrings.t(
                language,
                'Enter your Full Name, Mobile Number and OTP to continue.',
                'आगे बढ़ने के लिए अपना पूरा नाम, मोबाइल नंबर और OTP दर्ज करें।'
              )}
            </p>
          </div>

          <form onSubmit={otpSent ? handleVerifyOtp : handleSendOtp} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div className="field-group">
              <label htmlFor="login-fullname" className="field-label">
                {AppStrings.t(language, 'Full Name', 'पूरा नाम')} <span aria-hidden="true">*</span>
              </label>
              <div style={{ position: 'relative' }}>
                <User
                  size={17}
                  aria-hidden="true"
                  style={{
                    position: 'absolute',
                    insetInlineStart: 14,
                    insetBlockStart: '50%',
                    transform: 'translateY(-50%)',
                    color: 'var(--ink-secondary)'
                  }}
                />
                <input
                  id="login-fullname"
                  type="text"
                  className="text-input"
                  style={{ paddingInlineStart: 40 }}
                  placeholder={AppStrings.t(language, 'e.g. Vivek Kumar', 'उदा. विवेक कुमार')}
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  autoComplete="name"
                  required
                />
              </div>
            </div>

            <div className="field-group">
              <label htmlFor="login-mobile" className="field-label">
                {AppStrings.t(language, 'Mobile Number', 'मोबाइल नंबर')} <span aria-hidden="true">*</span>
              </label>
              <div style={{ display: 'flex', gap: 8 }}>
                <span
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    padding: '0 12px',
                    borderRadius: 12,
                    border: '1.5px solid var(--outline-strong)',
                    background: 'var(--surface-variant)',
                    fontWeight: 700,
                    fontSize: '0.92rem'
                  }}
                >
                  +91
                </span>
                <div style={{ position: 'relative', flex: 1 }}>
                  <Phone
                    size={17}
                    aria-hidden="true"
                    style={{
                      position: 'absolute',
                      insetInlineStart: 14,
                      insetBlockStart: '50%',
                      transform: 'translateY(-50%)',
                      color: 'var(--ink-secondary)'
                    }}
                  />
                  <input
                    id="login-mobile"
                    type="tel"
                    inputMode="numeric"
                    maxLength={10}
                    className="text-input"
                    style={{ paddingInlineStart: 40 }}
                    placeholder="9876543210"
                    value={mobile}
                    onChange={(e) => setMobile(e.target.value)}
                    autoComplete="tel-national"
                    disabled={otpSent}
                    required
                  />
                </div>
              </div>
              {otpSent && (
                <button
                  type="button"
                  onClick={() => {
                    setOtpSent(false);
                    setGeneratedOtp(null);
                    setOtpInput('');
                    setErrorMsg('');
                  }}
                  style={{
                    alignSelf: 'flex-start',
                    border: 0,
                    background: 'transparent',
                    color: 'var(--primary)',
                    fontSize: '0.82rem',
                    fontWeight: 600,
                    cursor: 'pointer',
                    padding: 0
                  }}
                >
                  {AppStrings.t(language, 'Change mobile number', 'मोबाइल नंबर बदलें')}
                </button>
              )}
            </div>

            {otpSent && generatedOtp && (
              <>
                <div className="otp-demo-box" role="status">
                  <div>
                    <strong style={{ display: 'block', fontSize: '0.84rem' }}>
                      {AppStrings.t(language, 'Verification OTP Ready', 'सत्यापन OTP तैयार है')}
                    </strong>
                    <span style={{ fontSize: '0.8rem' }}>
                      {AppStrings.t(
                        language,
                        `Demo mode code for +91 ${cleanMobile}: `,
                        `+91 ${cleanMobile} के लिए डेमो कोड: `
                      )}
                      <strong style={{ letterSpacing: '0.1em' }}>{generatedOtp}</strong>
                    </span>
                  </div>
                  <button
                    type="button"
                    className="btn-outline-sm"
                    onClick={() => setOtpInput(generatedOtp)}
                  >
                    {AppStrings.t(language, 'Auto-fill OTP', 'OTP भरें')}
                  </button>
                </div>

                <div className="field-group">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <label htmlFor="login-otp" className="field-label">
                      {AppStrings.t(language, 'Enter 6-Digit OTP', '6 अंकों का OTP दर्ज करें')}
                    </label>
                    <button
                      type="button"
                      disabled={resendSeconds > 0}
                      onClick={() => handleSendOtp()}
                      style={{
                        border: 0,
                        background: 'transparent',
                        color: resendSeconds > 0 ? 'var(--ink-secondary)' : 'var(--primary)',
                        fontSize: '0.82rem',
                        fontWeight: 600,
                        cursor: resendSeconds > 0 ? 'not-allowed' : 'pointer'
                      }}
                    >
                      {resendSeconds > 0
                        ? AppStrings.t(language, `Resend in ${resendSeconds}s`, `${resendSeconds}s में पुनः भेजें`)
                        : AppStrings.t(language, 'Resend OTP', 'OTP पुनः भेजें')}
                    </button>
                  </div>
                  <div style={{ position: 'relative' }}>
                    <KeyRound
                      size={17}
                      aria-hidden="true"
                      style={{
                        position: 'absolute',
                        insetInlineStart: 14,
                        insetBlockStart: '50%',
                        transform: 'translateY(-50%)',
                        color: 'var(--ink-secondary)'
                      }}
                    />
                    <input
                      id="login-otp"
                      type="text"
                      inputMode="numeric"
                      maxLength={6}
                      className="text-input"
                      style={{ paddingInlineStart: 40, letterSpacing: '0.18em', fontWeight: 700 }}
                      placeholder="••••••"
                      value={otpInput}
                      onChange={(e) => setOtpInput(e.target.value)}
                      autoComplete="one-time-code"
                      required
                    />
                  </div>
                </div>
              </>
            )}

            {errorMsg && (
              <p className="field-error" role="alert">
                {errorMsg}
              </p>
            )}

            <button type="submit" className="btn-primary" style={{ width: '100%', minBlockSize: 50 }}>
              {otpSent ? (
                <>
                  <CheckCircle2 size={18} aria-hidden="true" />
                  {AppStrings.t(language, 'Verify OTP & Continue', 'OTP सत्यापित करें और आगे बढ़ें')}
                </>
              ) : (
                <>
                  {AppStrings.t(language, 'Send Verification OTP', 'सत्यापन OTP भेजें')}
                  <ArrowRight size={18} aria-hidden="true" />
                </>
              )}
            </button>
          </form>

          <p
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 6,
              fontSize: '0.8rem',
              color: 'var(--ink-secondary)'
            }}
          >
            <Lock size={13} aria-hidden="true" />
            {AppStrings.t(
              language,
              'Your mobile & profile stay private in your browser.',
              'आपका मोबाइल नंबर और विवरण ब्राउज़र में ही सुरक्षित रहता है।'
            )}
          </p>
        </section>
      </main>
    </div>
  );
}

export { createEmptyProfile };
