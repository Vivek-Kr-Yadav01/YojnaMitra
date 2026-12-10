import {
  ArrowLeft,
  BadgeCheck,
  Bookmark,
  Briefcase,
  CheckCircle2,
  ExternalLink,
  HelpCircle,
  Share2,
  Sparkles,
  XCircle
} from 'lucide-react';
import { AppStrings } from '../data/appStrings';
import { fieldDisplayEn, fieldDisplayHi } from '../domain/eligibilityEngine';
import {
  APPLICATION_STATUS_META,
  localizedBenefitAmount,
  localizedBenefits,
  localizedOfflineInfo,
  localizedProvider,
  localizedSummary,
  localizedTitle,
  type AppLanguage,
  type ApplicationStatus,
  type MatchedOpportunity,
  type TrackedApplication
} from '../domain/types';
import type { AiStatus } from '../state/useYojanaStore';
import { DisclaimerStrip, MatchStatusBadge } from '../components/YojanaComponents';

export function OpportunityDetailScreen({
  matched,
  language,
  isSaved,
  trackedApp,
  simplifyStatus,
  onBack,
  onToggleSave,
  onToggleDocument,
  onUpdateStatus,
  onEditProfile,
  onRequestSimplify,
  onAskMitraAi,
  onShareToast
}: {
  matched: MatchedOpportunity;
  language: AppLanguage;
  isSaved: boolean;
  trackedApp?: TrackedApplication;
  simplifyStatus: AiStatus;
  onBack: () => void;
  onToggleSave: () => void;
  onToggleDocument: (docId: string) => void;
  onUpdateStatus: (status: ApplicationStatus) => void;
  onEditProfile: () => void;
  onRequestSimplify: () => void;
  onAskMitraAi: () => void;
  onShareToast: (msg: string) => void;
}) {
  const opp = matched.opportunity;
  const res = matched.result;
  const checkedDocs = new Set(trackedApp?.checkedDocumentIds ?? []);

  async function handleShare() {
    const shareText = [
      `${localizedTitle(opp, language)} — YojanaMitra`,
      `${AppStrings.t(language, 'Benefit', 'लाभ')}: ${localizedBenefitAmount(opp, language)}`,
      localizedSummary(opp, language),
      `${AppStrings.t(language, 'Official Portal', 'आधिकारिक पोर्टल')}: ${opp.officialUrl}`
    ].join('\n');

    if (navigator.share) {
      try {
        await navigator.share({
          title: localizedTitle(opp, language),
          text: shareText,
          url: opp.officialUrl
        });
        return;
      } catch {
        // fallback to clipboard
      }
    }
    try {
      await navigator.clipboard.writeText(shareText);
      onShareToast(
        AppStrings.t(
          language,
          'Scheme summary & official link copied!',
          'योजना विवरण और आधिकारिक लिंक कॉपी हो गया!'
        )
      );
    } catch {
      onShareToast(opp.officialUrl);
    }
  }

  const cardTheme =
    res.status === 'ELIGIBLE'
      ? {
          bg: 'var(--eligible-bg)',
          fg: 'var(--eligible-fg)',
          title: AppStrings.whyYouQualify(language)
        }
      : res.status === 'POSSIBLY_ELIGIBLE'
      ? {
          bg: 'var(--possible-bg)',
          fg: 'var(--possible-fg)',
          title: AppStrings.whatsMissing(language)
        }
      : {
          bg: 'var(--ineligible-bg)',
          fg: 'var(--ineligible-fg)',
          title: AppStrings.whyNotEligible(language)
        };

  const passReasons = language === 'hi' ? res.reasonsHi : res.reasonsEn;
  const failReasons = language === 'hi' ? res.failedReasonsHi : res.failedReasonsEn;
  const offlineInfo = localizedOfflineInfo(opp, language);

  return (
    <div style={{ minBlockSize: '100dvb', display: 'flex', flexDirection: 'column', background: 'var(--bg)' }}>
      {/* Top Bar */}
      <header
        style={{
          position: 'sticky',
          insetBlockStart: 0,
          zIndex: 25,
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
            justifyContent: 'space-between',
            gap: 10
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <button
              type="button"
              className="icon-btn"
              onClick={onBack}
              aria-label={AppStrings.t(language, 'Back', 'वापस')}
            >
              <ArrowLeft size={20} aria-hidden="true" />
            </button>
            <span className="font-display" style={{ fontWeight: 700, fontSize: '1rem' }}>
              {opp.sectorTag}
            </span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
            <button
              type="button"
              className="icon-btn"
              aria-label={AppStrings.shareWhatsapp(language)}
              onClick={handleShare}
            >
              <Share2 size={19} aria-hidden="true" />
            </button>
            <button
              type="button"
              className="icon-btn"
              aria-label={isSaved ? AppStrings.savedAction(language) : AppStrings.saveAction(language)}
              aria-pressed={isSaved}
              onClick={onToggleSave}
              style={{ color: isSaved ? 'var(--saffron)' : 'var(--ink)' }}
            >
              <Bookmark size={20} fill={isSaved ? 'currentColor' : 'none'} aria-hidden="true" />
            </button>
          </div>
        </div>
      </header>

      <main
        style={{
          flex: 1,
          maxInlineSize: 820,
          width: '100%',
          marginInline: 'auto',
          padding: 16,
          display: 'flex',
          flexDirection: 'column',
          gap: 16
        }}
      >
        {/* 1. Header & Benefit Box */}
        <section style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center' }}>
            <MatchStatusBadge status={res.status} language={language} />
            <span className="badge-benefit">{localizedBenefitAmount(opp, language)}</span>
          </div>
          <h1 className="font-display" style={{ fontSize: '1.45rem', fontWeight: 800, lineHeight: 1.25 }}>
            {localizedTitle(opp, language)}
          </h1>
          <p style={{ color: 'var(--ink-secondary)', fontSize: '0.94rem' }}>
            {localizedProvider(opp, language)}
          </p>
          <p style={{ fontSize: '1.02rem' }}>{localizedSummary(opp, language)}</p>

          <div
            style={{
              padding: 14,
              borderRadius: 16,
              background: 'color-mix(in srgb, var(--civic-navy-container) 45%, var(--surface))'
            }}
          >
            <strong style={{ color: 'var(--primary)', display: 'block', marginBottom: 4 }}>
              {AppStrings.t(language, 'Key Benefits', 'मुख्य लाभ')}
            </strong>
            <p style={{ fontSize: '0.94rem' }}>{localizedBenefits(opp, language)}</p>
          </div>
        </section>

        {/* 2. Deterministic Eligibility Card */}
        <section
          className="card"
          style={{
            background: cardTheme.bg,
            borderColor: `color-mix(in srgb, ${cardTheme.fg} 40%, transparent)`,
            display: 'flex',
            flexDirection: 'column',
            gap: 8
          }}
        >
          <h2 className="font-display" style={{ fontSize: '1.06rem', fontWeight: 800, color: cardTheme.fg }}>
            {cardTheme.title}
          </h2>
          {passReasons.map((r) => (
            <div key={r} style={{ display: 'flex', gap: 8, alignItems: 'flex-start' }}>
              <CheckCircle2 size={18} style={{ color: 'var(--eligible-fg)', flexShrink: 0, marginTop: 2 }} aria-hidden="true" />
              <span>{r}</span>
            </div>
          ))}
          {res.missingFields.length > 0 && (
            <>
              {res.missingFields.map((field) => {
                const label = language === 'hi' ? fieldDisplayHi(field) : fieldDisplayEn(field);
                return (
                  <div key={field} style={{ display: 'flex', gap: 8, alignItems: 'flex-start' }}>
                    <HelpCircle size={18} style={{ color: 'var(--possible-fg)', flexShrink: 0, marginTop: 2 }} aria-hidden="true" />
                    <span>
                      {AppStrings.t(
                        language,
                        `Missing profile field: ${label}`,
                        `प्रोफ़ाइल में अधूरा: ${label}`
                      )}
                    </span>
                  </div>
                );
              })}
              <div>
                <button
                  type="button"
                  className="btn-secondary"
                  style={{ minBlockSize: 40, padding: '6px 12px', marginTop: 4 }}
                  onClick={onEditProfile}
                >
                  {AppStrings.t(
                    language,
                    'Update Profile to Confirm ->',
                    'पुष्टि के लिए प्रोफ़ाइल भरें ->'
                  )}
                </button>
              </div>
            </>
          )}
          {failReasons.map((r) => (
            <div key={r} style={{ display: 'flex', gap: 8, alignItems: 'flex-start' }}>
              <XCircle size={18} style={{ color: 'var(--ineligible-fg)', flexShrink: 0, marginTop: 2 }} aria-hidden="true" />
              <span>{r}</span>
            </div>
          ))}
        </section>

        {/* 3. Grounded AI Simplifier */}
        <section
          className="card"
          style={{
            borderColor: 'color-mix(in srgb, var(--emerald) 45%, transparent)',
            display: 'flex',
            flexDirection: 'column',
            gap: 10
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Sparkles size={19} style={{ color: 'var(--emerald)' }} aria-hidden="true" />
              <h2 className="font-display" style={{ fontSize: '1.02rem', fontWeight: 800 }}>
                {AppStrings.t(language, 'Explain in Simple Words', 'सरल भाषा में समझें')}
              </h2>
            </div>
            {(simplifyStatus.kind === 'idle' || simplifyStatus.kind === 'error') && (
              <button
                type="button"
                className="btn-secondary"
                style={{ minBlockSize: 38, padding: '6px 14px' }}
                onClick={onRequestSimplify}
              >
                {AppStrings.t(language, 'Simplify', 'सरल करें')}
              </button>
            )}
          </div>
          {simplifyStatus.kind === 'idle' && (
            <p style={{ fontSize: '0.88rem', color: 'var(--ink-secondary)' }}>
              {AppStrings.t(
                language,
                "Tap Simplify for a quick 4-point explanation generated strictly from this scheme's verified data.",
                "इस योजना के सत्यापित विवरण से 4 आसान बिंदुओं में समझने के लिए 'सरल करें' दबाएँ।"
              )}
            </p>
          )}
          {simplifyStatus.kind === 'loading' && (
            <p style={{ fontSize: '0.9rem' }}>
              {AppStrings.t(language, 'Simplifying...', 'सरल बना रहे हैं...')}
            </p>
          )}
          {simplifyStatus.kind === 'success' && (
            <div style={{ whiteSpace: 'pre-wrap', fontSize: '0.94rem', lineHeight: 1.55 }}>
              {simplifyStatus.text}
            </div>
          )}
          {simplifyStatus.kind === 'error' && (
            <p className="field-error">{simplifyStatus.message}</p>
          )}
        </section>

        {/* 4. Jobs Specific Detail Card */}
        {opp.jobDetails && (
          <section className="card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Briefcase size={19} style={{ color: 'var(--primary)' }} aria-hidden="true" />
              <h2 className="font-display" style={{ fontSize: '1.06rem', fontWeight: 800 }}>
                {AppStrings.t(language, 'Recruitment & Exam Details', 'भर्ती एवं परीक्षा विवरण')}
              </h2>
            </div>
            <JobRow label={AppStrings.t(language, 'Salary / Stipend', 'वेतन / स्टाइपेंड')} value={opp.jobDetails.salaryRange} />
            <JobRow label={AppStrings.t(language, 'Vacancies', 'रिक्तियाँ')} value={opp.jobDetails.vacancies} />
            <JobRow label={AppStrings.t(language, 'Qualification', 'योग्यता')} value={opp.jobDetails.qualificationText} />
            <JobRow label={AppStrings.t(language, 'Age Limit', 'आयु सीमा')} value={opp.jobDetails.ageLimitText} />
            <JobRow label={AppStrings.t(language, 'Application Fee', 'आवेदन शुल्क')} value={opp.jobDetails.applicationFee} />
            <JobRow label={AppStrings.t(language, 'Exam Pattern', 'परीक्षा पैटर्न')} value={opp.jobDetails.examPattern} />
            <JobRow label={AppStrings.t(language, 'Selection Process', 'चयन प्रक्रिया')} value={opp.jobDetails.selectionProcess} />
            <JobRow label={AppStrings.t(language, 'Location', 'स्थान')} value={opp.jobDetails.location} />
          </section>
        )}

        {/* 5. Application Status Tracker Strip */}
        <section className="card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <h2 className="font-display" style={{ fontSize: '1.06rem', fontWeight: 800 }}>
            {AppStrings.markApplied(language)}
          </h2>
          <div className="chip-row">
            {(Object.keys(APPLICATION_STATUS_META) as ApplicationStatus[]).map((st) => {
              const meta = APPLICATION_STATUS_META[st];
              return (
                <button
                  key={st}
                  type="button"
                  className="filter-chip"
                  aria-pressed={trackedApp?.status === st}
                  onClick={() => onUpdateStatus(st)}
                >
                  {language === 'hi' ? meta.labelHi : meta.labelEn}
                </button>
              );
            })}
          </div>
        </section>

        {/* 6. Interactive Document Checklist */}
        {opp.requiredDocuments.length > 0 && (
          <section style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <h2 className="font-display" style={{ fontSize: '1.08rem', fontWeight: 800 }}>
              {AppStrings.requiredDocuments(language)}
            </h2>
            {opp.requiredDocuments.map((doc) => {
              const checked = checkedDocs.has(doc.id);
              return (
                <div
                  key={doc.id}
                  className="card"
                  style={{ display: 'flex', gap: 12, alignItems: 'flex-start', padding: 14 }}
                >
                  <input
                    id={`doc-${opp.id}-${doc.id}`}
                    type="checkbox"
                    checked={checked}
                    onChange={() => onToggleDocument(doc.id)}
                    style={{ width: 22, height: 22, marginTop: 2, accentColor: 'var(--primary)', flexShrink: 0 }}
                  />
                  <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 4 }}>
                    <label
                      htmlFor={`doc-${opp.id}-${doc.id}`}
                      style={{ fontWeight: 700, cursor: 'pointer' }}
                    >
                      {language === 'hi' ? doc.nameHi : doc.nameEn}
                    </label>
                    <p style={{ fontSize: '0.88rem', color: 'var(--ink-secondary)' }}>
                      {language === 'hi' ? doc.howToGetHi : doc.howToGetEn}
                    </p>
                    {doc.howToGetUrl && (
                      <a
                        href={doc.howToGetUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        style={{
                          color: 'var(--primary)',
                          fontWeight: 700,
                          fontSize: '0.86rem',
                          textDecoration: 'none',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: 4
                        }}
                      >
                        {AppStrings.t(language, 'How to get ->', 'कैसे बनवाएँ ->')}
                      </a>
                    )}
                  </div>
                </div>
              );
            })}
          </section>
        )}

        {/* 7. Step-by-Step Guide */}
        {opp.applicationSteps.length > 0 && (
          <section style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <h2 className="font-display" style={{ fontSize: '1.08rem', fontWeight: 800 }}>
              {AppStrings.howToApply(language)}
            </h2>
            {opp.applicationSteps.map((step) => (
              <div key={step.stepNumber} style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
                <div
                  style={{
                    width: 30,
                    height: 30,
                    borderRadius: '50%',
                    background: 'var(--primary)',
                    color: 'var(--on-primary)',
                    display: 'grid',
                    placeItems: 'center',
                    fontWeight: 800,
                    fontSize: '0.86rem',
                    flexShrink: 0
                  }}
                >
                  {step.stepNumber}
                </div>
                <div>
                  <strong style={{ display: 'block' }}>
                    {language === 'hi' ? step.titleHi : step.titleEn}
                  </strong>
                  <p style={{ fontSize: '0.92rem', color: 'var(--ink-secondary)' }}>
                    {language === 'hi' ? step.descriptionHi : step.descriptionEn}
                  </p>
                </div>
              </div>
            ))}
          </section>
        )}

        {/* 8. Offline Info & Verification */}
        {offlineInfo && (
          <div style={{ padding: 14, borderRadius: 12, background: 'var(--surface-variant)' }}>
            <strong style={{ display: 'block', marginBottom: 4 }}>
              {AppStrings.t(language, 'Offline Application Desk', 'ऑफ़लाइन आवेदन केंद्र')}
            </strong>
            <p style={{ fontSize: '0.88rem' }}>{offlineInfo}</p>
          </div>
        )}

        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: 'var(--ink-secondary)', fontSize: '0.86rem' }}>
            <BadgeCheck size={16} style={{ color: 'var(--emerald)', flexShrink: 0 }} aria-hidden="true" />
            <span>{AppStrings.verifyNotice(language, opp.lastVerifiedDate)}</span>
          </div>
          <a
            href={opp.sourceUrl}
            target="_blank"
            rel="noopener noreferrer"
            style={{ color: 'var(--primary)', fontWeight: 700, fontSize: '0.88rem' }}
          >
            {AppStrings.t(language, 'Source', 'स्रोत')}: {opp.sourceUrl}
          </a>
        </div>

        <DisclaimerStrip language={language} />
      </main>

      {/* Sticky Bottom Action Bar */}
      <div className="detail-sticky-bar">
        <div
          style={{
            maxInlineSize: 820,
            width: '100%',
            marginInline: 'auto',
            display: 'flex',
            gap: 10
          }}
        >
          <button type="button" className="btn-secondary" onClick={onAskMitraAi}>
            <Sparkles size={18} aria-hidden="true" />
            {AppStrings.t(language, 'Ask AI', 'AI से पूछें')}
          </button>
          <a
            href={opp.officialUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-primary"
            style={{ flex: 1 }}
          >
            {AppStrings.officialApplyButton(language)}
            <ExternalLink size={18} aria-hidden="true" />
          </a>
        </div>
      </div>
    </div>
  );
}

function JobRow({ label, value }: { label: string; value: string }) {
  return (
    <div style={{ borderBlockEnd: '1px solid color-mix(in srgb, var(--outline) 45%, transparent)', paddingBlockEnd: 8 }}>
      <div style={{ fontSize: '0.82rem', color: 'var(--ink-secondary)', fontWeight: 600 }}>{label}</div>
      <div style={{ fontSize: '0.94rem', fontWeight: 600 }}>{value}</div>
    </div>
  );
}
