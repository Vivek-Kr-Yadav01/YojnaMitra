import { ArrowRight, CheckCircle2, Database, ExternalLink, Landmark, Lock, ShieldCheck } from 'lucide-react';
import type { NavRoute } from '../components/TopNavbar';
import { AppStrings } from '../data/appStrings';
import type { AppLanguage } from '../domain/types';

export function AboutScreen({
  language,
  onNavigate,
  onEditDetails
}: {
  language: AppLanguage;
  onNavigate: (route: NavRoute) => void;
  onEditDetails: () => void;
}) {
  const pillars = [
    {
      Icon: ShieldCheck,
      title: AppStrings.t(language, 'Deterministic Eligibility Rules', 'पारदर्शी और सटीक पात्रता नियम'),
      body: AppStrings.t(
        language,
        'Every scheme, scholarship, and recruitment check runs deterministically against your DOB age cut-off, caste category, qualification, and state/rural-urban status.',
        'प्रत्येक योजना, छात्रवृत्ति और नौकरी की जाँच आपकी आयु, श्रेणी, शिक्षा और राज्य/क्षेत्र के आधार पर स्पष्ट नियमों से होती है।'
      )
    },
    {
      Icon: Landmark,
      title: AppStrings.t(language, 'Official .gov.in & .nic.in Portals', 'केवल सत्यापित आधिकारिक लिंक'),
      body: AppStrings.t(
        language,
        'Application CTAs point strictly to verified central/state government and statutory domains, warning against unknown links or middlemen.',
        'आवेदन बटन केवल सत्यापित सरकारी पोर्टल पर ले जाते हैं और संदिग्ध एजेंटों से सावधान रखते हैं।'
      )
    },
    {
      Icon: Lock,
      title: AppStrings.t(language, 'Device-First Privacy', 'पूर्ण डिवाइस निजता'),
      body: AppStrings.t(
        language,
        'Zero server profile storage, zero Aadhaar collection, and one-click export or full deletion anytime.',
        'किसी सर्वर पर आपका डेटा नहीं भेजा जाता। आप कभी भी अपना सारा डेटा डाउनलोड या डिलीट कर सकते हैं।'
      )
    },
    {
      Icon: Database,
      title: AppStrings.t(language, 'Daily Automated Job Feed', 'दैनिक स्वचालित नौकरी अपडेट'),
      body: AppStrings.t(
        language,
        'Our open ingestion workflow verifies active UPSC, SSC, Banking, Railway, Defence, and State PSC portals and archives expired deadlines automatically.',
        'हमारी स्वचालित प्रणाली सक्रिय सरकारी भर्ती पोर्टल्स से नई सूचनाएँ जोड़ती है और समाप्त भर्तियों को हटाती रहती है।'
      )
    }
  ];

  return (
    <div className="content-container" style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      <section className="card" style={{ padding: 28, display: 'flex', flexDirection: 'column', gap: 14 }}>
        <span className="hero-eyebrow" style={{ alignSelf: 'flex-start', marginBottom: 0 }}>
          <CheckCircle2 size={14} aria-hidden="true" />
          {AppStrings.t(language, 'About YojanaMitra', 'योजनामित्र के बारे में')}
        </span>
        <h1 className="font-display" style={{ fontSize: 'clamp(1.5rem, 3vw, 2.1rem)', fontWeight: 800 }}>
          {AppStrings.t(
            language,
            'Helping every Indian citizen find what they qualify for.',
            'हर भारतीय नागरिक तक सही सरकारी अवसर आसानी से पहुँचाना।'
          )}
        </h1>
        <p style={{ color: 'var(--ink-secondary)', maxInlineSize: '68ch', lineHeight: 1.65 }}>
          {AppStrings.t(
            language,
            'Government welfare schemes, scholarships, and recruitment notifications are scattered across dozens of portals. YojanaMitra brings them together in plain English and simple Hindi—evaluating only essential citizen details privately on your own device.',
            'सरकारी योजनाएँ, छात्रवृत्तियाँ और भर्तियाँ अलग-अलग पोर्टल्स पर बिखरी रहती हैं। योजनामित्र इन्हें सरल हिंदी और अंग्रेज़ी में एक जगह लाकर आपके बुनियादी विवरण के आधार पर सटीक मिलान दिखाता है।'
          )}
        </p>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginTop: 4 }}>
          <button type="button" className="btn-primary" onClick={() => onNavigate('schemes')}>
            <span>{AppStrings.t(language, 'Browse Schemes', 'योजनाएँ देखें')}</span>
            <ArrowRight size={17} aria-hidden="true" />
          </button>
          <button type="button" className="btn-secondary" onClick={onEditDetails}>
            {AppStrings.t(language, 'Update My Details', 'अपना विवरण बदलें')}
          </button>
        </div>
      </section>

      <section style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 16 }}>
        {pillars.map(({ Icon, title, body }) => (
          <article key={title} className="card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <div
              className="stat-icon-box"
              style={{ background: 'var(--civic-navy-container)', color: 'var(--primary)' }}
            >
              <Icon size={22} aria-hidden="true" />
            </div>
            <h2 className="font-display" style={{ fontSize: '1.08rem', fontWeight: 700 }}>
              {title}
            </h2>
            <p style={{ fontSize: '0.92rem', color: 'var(--ink-secondary)', lineHeight: 1.6 }}>{body}</p>
          </article>
        ))}
      </section>

      <section className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 14 }}>
        <div>
          <h2 className="font-display" style={{ fontSize: '1.1rem', fontWeight: 800 }}>
            {AppStrings.t(language, 'Open Source & Community Driven', 'ओपन सोर्स एवं समुदाय आधारित')}
          </h2>
          <p style={{ fontSize: '0.9rem', color: 'var(--ink-secondary)', marginTop: 4 }}>
            {AppStrings.t(
              language,
              'Found a missing scheme or outdated notification? Report it directly via GitHub Issues.',
              'कोई योजना या नई भर्ती जुड़वाने या त्रुटि सुधारने के लिए GitHub पर रिपोर्ट करें।'
            )}
          </p>
        </div>
        <a
          href="https://github.com/Vivek-Kr-Yadav01/YojnaMitra/issues"
          target="_blank"
          rel="noopener noreferrer"
          className="btn-secondary"
        >
          <span>{AppStrings.t(language, 'Open GitHub Issues', 'GitHub सहायता खोलें')}</span>
          <ExternalLink size={16} aria-hidden="true" />
        </a>
      </section>
    </div>
  );
}
