import { ExternalLink, ShieldCheck } from 'lucide-react';
import { useState } from 'react';
import { ModalDialog } from './ModalDialog';
import type { NavRoute } from './TopNavbar';
import { AppStrings } from '../data/appStrings';
import type { AppLanguage } from '../domain/types';

export function Footer({
  language,
  onNavigate
}: {
  language: AppLanguage;
  onNavigate: (route: NavRoute) => void;
}) {
  const [legalDoc, setLegalDoc] = useState<'privacy' | 'terms' | 'disclaimer' | null>(null);

  return (
    <footer className="site-footer">
      <div className="footer-inner">
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <img
              src="./images/yojana-icon.jpg"
              alt="YojanaMitra"
              width={36}
              height={36}
              style={{ borderRadius: 9, objectFit: 'cover' }}
            />
            <div>
              <strong className="font-display" style={{ color: '#ffffff', fontSize: '1.08rem', display: 'block' }}>
                YojanaMitra
              </strong>
              <span style={{ fontSize: '0.78rem', color: '#94a3b8' }}>योजनामित्र • भारत</span>
            </div>
          </div>
          <p style={{ fontSize: '0.88rem', lineHeight: 1.6, maxInlineSize: '34ch', color: '#cbd5e1' }}>
            {AppStrings.t(
              language,
              'Discover verified government schemes, scholarships, and employment opportunities built around your citizen profile.',
              'अपनी प्रोफ़ाइल के आधार पर सत्यापित सरकारी योजनाएँ, छात्रवृत्तियाँ और नौकरी के अवसर खोजें।'
            )}
          </p>
          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              fontSize: '0.8rem',
              color: '#34d399',
              fontWeight: 600
            }}
          >
            <ShieldCheck size={15} aria-hidden="true" />
            {AppStrings.t(language, 'Browser-side privacy • Official links only', 'ब्राउज़र-आधारित निजता • केवल आधिकारिक लिंक')}
          </span>
        </div>

        <div>
          <h3 className="footer-heading">{AppStrings.t(language, 'Quick Links', 'त्वरित लिंक')}</h3>
          <ul className="footer-links-list">
            <li>
              <button type="button" className="footer-link-btn" onClick={() => onNavigate('home')}>
                {AppStrings.t(language, 'Home', 'होम')}
              </button>
            </li>
            <li>
              <button type="button" className="footer-link-btn" onClick={() => onNavigate('schemes')}>
                {AppStrings.t(language, 'Government Schemes', 'सरकारी योजनाएँ')}
              </button>
            </li>
            <li>
              <button type="button" className="footer-link-btn" onClick={() => onNavigate('scholarships')}>
                {AppStrings.t(language, 'Scholarships', 'छात्रवृत्तियाँ')}
              </button>
            </li>
            <li>
              <button type="button" className="footer-link-btn" onClick={() => onNavigate('jobs')}>
                {AppStrings.t(language, 'Jobs & Recruitment', 'सरकारी नौकरियाँ')}
              </button>
            </li>
            <li>
              <button type="button" className="footer-link-btn" onClick={() => onNavigate('about')}>
                {AppStrings.t(language, 'About Us', 'हमारे बारे में')}
              </button>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="footer-heading">{AppStrings.t(language, 'Platform Tools', 'प्लेटफ़ॉर्म सुविधाएँ')}</h3>
          <ul className="footer-links-list">
            <li>
              <button type="button" className="footer-link-btn" onClick={() => onNavigate('categories')}>
                {AppStrings.t(language, 'Explore Categories', 'श्रेणियाँ देखें')}
              </button>
            </li>
            <li>
              <button type="button" className="footer-link-btn" onClick={() => onNavigate('tracker')}>
                {AppStrings.t(language, 'Saved & Applications', 'सेव और आवेदन ट्रैकर')}
              </button>
            </li>
            <li>
              <button type="button" className="footer-link-btn" onClick={() => onNavigate('mitra')}>
                {AppStrings.navMitraAi(language)}
              </button>
            </li>
            <li>
              <button type="button" className="footer-link-btn" onClick={() => onNavigate('profile')}>
                {AppStrings.t(language, 'My Profile & Export', 'प्रोफ़ाइल और डेटा')}
              </button>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="footer-heading">{AppStrings.t(language, 'Trust & Policies', 'नियम और संपर्क')}</h3>
          <ul className="footer-links-list">
            <li>
              <button type="button" className="footer-link-btn" onClick={() => setLegalDoc('privacy')}>
                {AppStrings.t(language, 'Privacy Policy', 'गोपनीयता नीति')}
              </button>
            </li>
            <li>
              <button type="button" className="footer-link-btn" onClick={() => setLegalDoc('terms')}>
                {AppStrings.t(language, 'Terms & Conditions', 'नियम और शर्तें')}
              </button>
            </li>
            <li>
              <button type="button" className="footer-link-btn" onClick={() => setLegalDoc('disclaimer')}>
                {AppStrings.t(language, 'Official Disclaimer', 'आधिकारिक अस्वीकरण')}
              </button>
            </li>
            <li>
              <a
                href="https://github.com/Vivek-Kr-Yadav01/YojnaMitra/issues"
                target="_blank"
                rel="noopener noreferrer"
                className="footer-link-btn"
                style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}
              >
                <span>{AppStrings.t(language, 'Report Issue / Feedback', 'समस्या या सुझाव भेजें')}</span>
                <ExternalLink size={13} aria-hidden="true" />
              </a>
            </li>
          </ul>
        </div>
      </div>

      <div className="footer-bottom">
        <span>
          © {new Date().getFullYear()} YojanaMitra.{' '}
          {AppStrings.t(
            language,
            'Independent citizen discovery tool — not an official government website.',
            'स्वतंत्र नागरिक सहायक मंच — यह कोई सरकारी वेबसाइट नहीं है।'
          )}
        </span>
        <span>
          {AppStrings.t(
            language,
            'Verify all notifications on official .gov.in / .nic.in portals before applying.',
            'आवेदन से पहले आधिकारिक .gov.in / .nic.in पोर्टल पर पुष्टि अवश्य करें।'
          )}
        </span>
      </div>

      <ModalDialog
        open={legalDoc !== null}
        title={
          legalDoc === 'privacy'
            ? AppStrings.t(language, 'Privacy Policy', 'गोपनीयता नीति')
            : legalDoc === 'terms'
              ? AppStrings.t(language, 'Terms & Conditions', 'नियम और शर्तें')
              : AppStrings.t(language, 'Official Disclaimer', 'अस्वीकरण')
        }
        onClose={() => setLegalDoc(null)}
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <p style={{ lineHeight: 1.6 }}>
            {legalDoc === 'privacy'
              ? AppStrings.t(
                  language,
                  'YojanaMitra runs 100% locally in your browser. Your full name, mobile number, DOB, gender, qualification, caste category, and location remain strictly inside browser localStorage and are never uploaded to any third-party tracking database or server. You can delete all saved data at any time from Profile & Settings.',
                  'योजनामित्र पूरी तरह आपके ब्राउज़र में चलता है। आपका नाम, मोबाइल नंबर, जन्म तिथि, लिंग, योग्यता, श्रेणी और स्थान विवरण केवल ब्राउज़र के localStorage में सहेजा जाता है और किसी बाहरी सर्वर पर नहीं भेजा जाता। आप सेटिंग्स से कभी भी सारा डेटा हटा सकते हैं।'
                )
              : legalDoc === 'terms'
                ? AppStrings.t(
                    language,
                    'YojanaMitra aggregates public scheme summaries and official government job notifications to help citizens check preliminary eligibility. Always confirm the final rules, cut-off dates, and fees inside the linked official notification PDF before submitting any application.',
                    'योजनामित्र नागरिकों की सहायता के लिए सार्वजनिक सरकारी योजनाओं और भर्ती सूचनाओं को संकलित करता है। किसी भी आवेदन से पहले आधिकारिक वेबसाइट और अधिसूचना पीडीएफ में अंतिम नियम अवश्य जांचें।'
                  )
                : AppStrings.t(
                    language,
                    'YojanaMitra is an independent, free informational platform and is NOT affiliated with any Central or State Government Ministry or Commission. Never pay agents or middlemen for government schemes or jobs.',
                    'योजनामित्र एक स्वतंत्र निःशुल्क सूचना मंच है और किसी सरकारी मंत्रालय या आयोग से संबद्ध नहीं है। किसी भी योजना या नौकरी के लिए किसी एजेंट को पैसे न दें।'
                  )}
          </p>
          <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
            <button type="button" className="btn-primary" onClick={() => setLegalDoc(null)}>
              {AppStrings.t(language, 'Close', 'बंद करें')}
            </button>
          </div>
        </div>
      </ModalDialog>
    </footer>
  );
}
