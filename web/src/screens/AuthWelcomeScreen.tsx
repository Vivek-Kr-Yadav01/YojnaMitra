import { Lock, ShieldCheck, Sparkles, UserCheck } from 'lucide-react';
import { AppStrings } from '../data/appStrings';
import { createEmptyProfile, type AppLanguage, type UserProfile } from '../domain/types';

export function AuthWelcomeScreen({
  language,
  onSelectLanguage,
  onContinueCitizen,
  onUseQuickDemo,
  onBrowseJobsGuest
}: {
  language: AppLanguage;
  onSelectLanguage: (lang: AppLanguage) => void;
  onContinueCitizen: () => void;
  onUseQuickDemo: (profile: UserProfile) => void;
  onBrowseJobsGuest?: () => void;
}) {
  const demoProfiles: Array<{ label: string; sub: string; profile: UserProfile }> = [
    {
      label: AppStrings.t(language, 'Ananya (SC Student, UP)', 'अनन्या (SC छात्रा, यूपी)'),
      sub: AppStrings.t(language, '12th • 84% • ₹1.5L/yr', '12वीं • 84% • ₹1.5L'),
      profile: createEmptyProfile({
        fullName: 'Ananya Verma',
        dobIso: '2007-06-15',
        gender: 'Female',
        state: 'Uttar Pradesh',
        district: 'Lucknow',
        areaType: 'Urban',
        category: 'SC',
        annualIncome: 180_000,
        highestQualification: '12th',
        lastExamPercent: 84,
        currentlyStudying: true,
        occupation: 'Student',
        girlChildInFamily: true
      })
    },
    {
      label: AppStrings.t(language, 'Ramesh (Farmer, MH)', 'रमेश (किसान, महाराष्ट्र)'),
      sub: AppStrings.t(language, 'Rural • 2 acres • Kutcha house', 'ग्रामीण • 2 एकड़ • कच्चा घर'),
      profile: createEmptyProfile({
        fullName: 'Ramesh Patil',
        dobIso: '1985-03-10',
        gender: 'Male',
        state: 'Maharashtra',
        district: 'Nashik',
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
      label: AppStrings.t(language, 'Karthik (B.Tech Fresher, KA)', 'कार्तिक (B.Tech फ्रेशर, कर्नाटक)'),
      sub: AppStrings.t(language, '22 yrs • Engineering • Unemployed', '22 वर्ष • इंजीनियरिंग'),
      profile: createEmptyProfile({
        fullName: 'Karthik Rao',
        dobIso: '2004-07-20',
        gender: 'Male',
        state: 'Karnataka',
        district: 'Bengaluru Urban',
        areaType: 'Urban',
        category: 'General',
        annualIncome: 650_000,
        highestQualification: 'UG',
        educationStream: 'Engineering',
        currentlyStudying: false,
        occupation: 'Unemployed'
      })
    }
  ];

  return (
    <div className="welcome-bg">
      <main className="welcome-card-wrap">
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div
            style={{
              padding: 2,
              borderRadius: 14,
              background: 'rgb(255 255 255 / 0.14)',
              border: '1px solid rgb(255 255 255 / 0.28)'
            }}
          >
            <img
              src="./images/yojana-icon.jpg"
              alt="YojanaMitra emblem"
              width={48}
              height={48}
              style={{ display: 'block', borderRadius: 12, objectFit: 'cover' }}
            />
          </div>
          <div>
            <h1 className="font-display" style={{ fontSize: '1.65rem', fontWeight: 800, color: '#ffffff' }}>
              YojanaMitra
            </h1>
            <p style={{ fontSize: '0.88rem', color: '#fcd34d', fontWeight: 700 }}>
              योजनामित्र • भारत
            </p>
          </div>
        </div>

        <div
          style={{
            width: '100%',
            borderRadius: 22,
            overflow: 'hidden',
            boxShadow: '0 12px 30px rgb(15 41 66 / 0.25)'
          }}
        >
          <img
            src="./images/hero-yojana.jpg"
            alt="Indian citizens discovering government schemes, scholarships, and jobs"
            style={{
              display: 'block',
              width: '100%',
              height: 210,
              objectFit: 'cover'
            }}
          />
        </div>

        <h2
          className="font-display"
          style={{
            fontSize: '1.3rem',
            fontWeight: 800,
            textAlign: 'center',
            lineHeight: 1.3
          }}
        >
          {AppStrings.appTagline(language)}
        </h2>

        <div style={{ width: '100%' }}>
          <p
            style={{
              textAlign: 'center',
              fontSize: '0.94rem',
              fontWeight: 700,
              color: 'var(--ink-secondary)',
              marginBottom: 8
            }}
          >
            {AppStrings.chooseLanguage(language)}
          </p>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            {(
              [
                ['en', 'English', 'Schemes & Jobs'],
                ['hi', 'हिंदी', 'योजनाएँ और नौकरियाँ']
              ] as const
            ).map(([code, title, sub]) => {
              const selected = language === code;
              return (
                <button
                  key={code}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => onSelectLanguage(code)}
                  style={{
                    minBlockSize: 68,
                    padding: '10px 12px',
                    borderRadius: 16,
                    border: `${selected ? 2 : 1}px solid ${selected ? 'var(--primary)' : 'var(--outline)'}`,
                    background: selected ? 'var(--civic-navy-container)' : 'var(--surface)',
                    color: 'var(--ink)',
                    cursor: 'pointer',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center'
                  }}
                >
                  <span className="font-display" style={{ fontWeight: 800, fontSize: '1.05rem' }}>
                    {title}
                  </span>
                  <span style={{ fontSize: '0.78rem', color: 'var(--ink-secondary)' }}>{sub}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div
          className="card"
          style={{
            width: '100%',
            background: 'color-mix(in srgb, var(--emerald-container) 55%, var(--surface))',
            borderColor: 'color-mix(in srgb, var(--emerald) 40%, transparent)',
            display: 'flex',
            gap: 12,
            alignItems: 'flex-start'
          }}
        >
          <ShieldCheck size={24} style={{ color: 'var(--emerald)', flexShrink: 0, marginTop: 2 }} aria-hidden="true" />
          <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
            <strong style={{ color: 'var(--on-emerald-container)' }}>
              {AppStrings.t(
                language,
                '100% Free • Transparent • Private',
                '100% निःशुल्क • पारदर्शी • सुरक्षित'
              )}
            </strong>
            <p style={{ fontSize: '0.86rem', color: 'var(--on-emerald-container)' }}>
              {AppStrings.dpdpPrivacyPledge(language)}
            </p>
          </div>
        </div>

        <button
          type="button"
          className="btn-primary"
          style={{ width: '100%', minBlockSize: 54, fontSize: '1.02rem' }}
          onClick={onContinueCitizen}
        >
          <UserCheck size={20} aria-hidden="true" />
          {AppStrings.t(
            language,
            'Start with My Profile (7 Quick Steps)',
            'अपनी प्रोफ़ाइल बनाएँ (7 आसान चरण)'
          )}
        </button>

        <div style={{ width: '100%' }}>
          <p
            style={{
              fontSize: '0.84rem',
              fontWeight: 700,
              color: 'var(--ink-secondary)',
              marginBottom: 8,
              display: 'flex',
              alignItems: 'center',
              gap: 6
            }}
          >
            <Sparkles size={15} style={{ color: 'var(--saffron)' }} aria-hidden="true" />
            {AppStrings.t(
              language,
              'Or explore instantly with a sample citizen profile:',
              'या किसी नमूना नागरिक प्रोफ़ाइल से तुरंत देखें:'
            )}
          </p>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 8 }}>
            {demoProfiles.map((d) => (
              <button
                key={d.label}
                type="button"
                className="btn-secondary"
                onClick={() => onUseQuickDemo(d.profile)}
                style={{
                  flexDirection: 'column',
                  alignItems: 'flex-start',
                  padding: '10px 12px',
                  minBlockSize: 58,
                  fontSize: '0.84rem',
                  textAlign: 'start'
                }}
              >
                <span style={{ fontWeight: 700 }}>{d.label}</span>
                <span style={{ fontSize: '0.75rem', color: 'var(--ink-secondary)', fontWeight: 500 }}>
                  {d.sub}
                </span>
              </button>
            ))}
          </div>
        </div>

        {onBrowseJobsGuest && (
          <div style={{ width: '100%', textAlign: 'center' }}>
            <button
              type="button"
              className="btn-secondary touch-44"
              onClick={onBrowseJobsGuest}
              style={{ width: '100%', justifyContent: 'center' }}
            >
              {AppStrings.t(
                language,
                'Browse Personalised Jobs Finder (UPSC / SSC / Bank / State)',
                'व्यक्तिगत सरकारी नौकरी खोजक खोलें (UPSC / SSC / बैंक / राज्य)'
              )}
            </button>
          </div>
        )}

        <p
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 6,
            fontSize: '0.82rem',
            color: 'var(--ink-secondary)',
            textAlign: 'center'
          }}
        >
          <Lock size={14} aria-hidden="true" />
          {AppStrings.t(
            language,
            'Saved privately in your browser. Zero Aadhaar or bank numbers collected.',
            'आपके ब्राउज़र में सुरक्षित सहेजा जाता है। आधार या बैंक विवरण नहीं माँगा जाता।'
          )}
        </p>
      </main>
    </div>
  );
}
