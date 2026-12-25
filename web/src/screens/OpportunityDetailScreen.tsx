import {
  ArrowLeft,
  BadgeCheck,
  Bookmark,
  Calendar,
  CheckCircle2,
  ChevronRight,
  ClipboardCheck,
  ExternalLink,
  FileText,
  Gift,
  HelpCircle,
  Layers,
  ListChecks,
  Share2,
  ShieldCheck,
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
import { DisclaimerStrip, MatchStatusBadge, OpportunityCard } from '../components/YojanaComponents';

export function OpportunityDetailScreen({
  matched,
  relatedOpportunities,
  language,
  isSaved,
  trackedApp,
  simplifyStatus,
  onBack,
  onOpenRelated,
  onToggleSave,
  onToggleDocument,
  onUpdateStatus,
  onEditProfile,
  onRequestSimplify,
  onAskMitraAi,
  onShareToast
}: {
  matched: MatchedOpportunity;
  relatedOpportunities: MatchedOpportunity[];
  language: AppLanguage;
  isSaved: boolean;
  trackedApp?: TrackedApplication;
  simplifyStatus: AiStatus;
  onBack: () => void;
  onOpenRelated: (oppId: string) => void;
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

  const typeLabel =
    opp.type === 'SCHOLARSHIP'
      ? AppStrings.t(language, 'Scholarships', 'छात्रवृत्ति')
      : opp.type === 'JOB'
      ? AppStrings.t(language, 'Jobs', 'नौकरी')
      : AppStrings.t(language, 'Government Schemes', 'सरकारी योजनाएँ');

  return (
    <div style={{ minBlockSize: '100dvb', display: 'flex', flexDirection: 'column', background: 'var(--bg)' }}>
      {/* Top Bar */}
      <header className="top-navbar">
        <div className="top-navbar-inner" style={{ maxInlineSize: 980 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <button
              type="button"
              className="btn-secondary"
              style={{ minBlockSize: 40, padding: '6px 12px' }}
              onClick={onBack}
            >
              <ArrowLeft size={17} aria-hidden="true" />
              <span>{AppStrings.t(language, 'Back', 'वापस')}</span>
            </button>
            <span className="pill-chip">{opp.sectorTag}</span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <button
              type="button"
              className="btn-secondary"
              style={{ minBlockSize: 40, padding: '6px 12px' }}
              aria-label={AppStrings.shareWhatsapp(language)}
              onClick={handleShare}
            >
              <Share2 size={16} aria-hidden="true" />
              <span>{AppStrings.t(language, 'Share', 'शेयर')}</span>
            </button>
            <button
              type="button"
              className="btn-secondary"
              style={{ minBlockSize: 40, padding: '6px 12px', color: isSaved ? 'var(--primary)' : 'var(--ink)' }}
              aria-pressed={isSaved}
              onClick={onToggleSave}
            >
              <Bookmark size={16} fill={isSaved ? 'currentColor' : 'none'} aria-hidden="true" />
              <span>{isSaved ? AppStrings.savedAction(language) : AppStrings.saveAction(language)}</span>
            </button>
          </div>
        </div>
      </header>

      <main
        style={{
          flex: 1,
          maxInlineSize: 980,
          width: '100%',
          marginInline: 'auto',
          padding: '20px 16px 36px',
          display: 'flex',
          flexDirection: 'column',
          gap: 18
        }}
      >
        {/* Breadcrumb Navigation */}
        <nav className="breadcrumb-nav" aria-label="Breadcrumb">
          <button type="button" className="breadcrumb-link" onClick={onBack}>
            {AppStrings.t(language, 'Home', 'होम')}
          </button>
          <ChevronRight size={14} aria-hidden="true" />
          <button type="button" className="breadcrumb-link" onClick={onBack}>
            {typeLabel}
          </button>
          <ChevronRight size={14} aria-hidden="true" />
          <span aria-current="page" style={{ color: 'var(--ink)', fontWeight: 600 }}>
            {localizedTitle(opp, language)}
          </span>
        </nav>

        {/* 1. OVERVIEW SECTION */}
        <section className="card" aria-labelledby="sec-overview" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center' }}>
            <MatchStatusBadge status={res.status} language={language} />
            <span className="badge-benefit">{localizedBenefitAmount(opp, language)}</span>
            <span className="pill-chip">{opp.level}</span>
          </div>

          <h1 id="sec-overview" className="font-display" style={{ fontSize: 'clamp(1.35rem, 2.6vw, 1.85rem)', fontWeight: 800, lineHeight: 1.25 }}>
            {localizedTitle(opp, language)}
          </h1>

          <p style={{ color: 'var(--ink-secondary)', fontSize: '0.95rem', fontWeight: 500 }}>
            {localizedProvider(opp, language)}
          </p>

          <p style={{ fontSize: '1.02rem', lineHeight: 1.65 }}>
            {localizedSummary(opp, language)}
          </p>

          {/* AI Plain-Language Explainer */}
          <div
            style={{
              borderBlockStart: '1px solid var(--outline)',
              paddingBlockStart: 12,
              display: 'flex',
              flexDirection: 'column',
              gap: 8
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
                <Sparkles size={17} style={{ color: 'var(--primary)' }} aria-hidden="true" />
                <strong style={{ fontSize: '0.92rem' }}>
                  {AppStrings.t(language, 'Quick 4-Point Summary', 'सरल 4-बिंदु सारांश')}
                </strong>
              </div>
              {(simplifyStatus.kind === 'idle' || simplifyStatus.kind === 'error') && (
                <button
                  type="button"
                  className="btn-outline-sm"
                  onClick={onRequestSimplify}
                >
                  {AppStrings.t(language, 'Simplify Explanation', 'सरल भाषा में देखें')}
                </button>
              )}
            </div>
            {simplifyStatus.kind === 'loading' && (
              <p style={{ fontSize: '0.88rem', color: 'var(--ink-secondary)' }}>
                {AppStrings.t(language, 'Generating summary...', 'सारांश तैयार हो रहा है...')}
              </p>
            )}
            {simplifyStatus.kind === 'success' && (
              <div style={{ whiteSpace: 'pre-wrap', fontSize: '0.92rem', background: 'var(--surface-variant)', padding: 12, borderRadius: 10, lineHeight: 1.6 }}>
                {simplifyStatus.text}
              </div>
            )}
          </div>
        </section>

        {/* 2. BENEFITS SECTION */}
        <section className="card" aria-labelledby="sec-benefits" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Gift size={19} style={{ color: 'var(--emerald)' }} aria-hidden="true" />
            <h2 id="sec-benefits" className="font-display" style={{ fontSize: '1.1rem', fontWeight: 800 }}>
              {AppStrings.t(language, 'Benefits & Financial Assistance', 'मुख्य लाभ और सहायता')}
            </h2>
          </div>
          <div
            style={{
              padding: 14,
              borderRadius: 12,
              background: 'var(--emerald-container)',
              color: 'var(--on-emerald-container)'
            }}
          >
            <strong style={{ display: 'block', marginBottom: 4, fontSize: '1rem' }}>
              {localizedBenefitAmount(opp, language)}
            </strong>
            <p style={{ fontSize: '0.94rem', lineHeight: 1.6 }}>{localizedBenefits(opp, language)}</p>
          </div>

          {opp.jobDetails && (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: 10, marginTop: 4 }}>
              <JobRow label={AppStrings.t(language, 'Salary / Stipend', 'वेतन / मानदेय')} value={opp.jobDetails.salaryRange} />
              <JobRow label={AppStrings.t(language, 'Vacancies', 'रिक्तियाँ')} value={opp.jobDetails.vacancies} />
              <JobRow label={AppStrings.t(language, 'Qualification', 'योग्यता')} value={opp.jobDetails.qualificationText} />
              <JobRow label={AppStrings.t(language, 'Age Limit', 'आयु सीमा')} value={opp.jobDetails.ageLimitText} />
              <JobRow label={AppStrings.t(language, 'Application Fee', 'आवेदन शुल्क')} value={opp.jobDetails.applicationFee} />
              <JobRow label={AppStrings.t(language, 'Selection Process', 'चयन प्रक्रिया')} value={opp.jobDetails.selectionProcess} />
            </div>
          )}
        </section>

        {/* 3. ELIGIBILITY CRITERIA SECTION */}
        <section
          className="card"
          aria-labelledby="sec-eligibility"
          style={{
            background: cardTheme.bg,
            borderColor: `color-mix(in srgb, ${cardTheme.fg} 35%, transparent)`,
            display: 'flex',
            flexDirection: 'column',
            gap: 10
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <ShieldCheck size={19} style={{ color: cardTheme.fg }} aria-hidden="true" />
              <h2 id="sec-eligibility" className="font-display" style={{ fontSize: '1.1rem', fontWeight: 800, color: cardTheme.fg }}>
                {cardTheme.title}
              </h2>
            </div>
            <button type="button" className="btn-outline-sm" onClick={onEditProfile}>
              {AppStrings.t(language, 'Edit Details', 'विवरण बदलें')}
            </button>
          </div>

          {passReasons.map((r) => (
            <div key={r} style={{ display: 'flex', gap: 8, alignItems: 'flex-start' }}>
              <CheckCircle2 size={18} style={{ color: 'var(--eligible-fg)', flexShrink: 0, marginTop: 2 }} aria-hidden="true" />
              <span>{r}</span>
            </div>
          ))}
          {res.missingFields.map((field) => {
            const label = language === 'hi' ? fieldDisplayHi(field) : fieldDisplayEn(field);
            return (
              <div key={field} style={{ display: 'flex', gap: 8, alignItems: 'flex-start' }}>
                <HelpCircle size={18} style={{ color: 'var(--possible-fg)', flexShrink: 0, marginTop: 2 }} aria-hidden="true" />
                <span>
                  {AppStrings.t(
                    language,
                    `Check scheme condition: ${label} (verify against official rules)`,
                    `आधिकारिक शर्त जाँचें: ${label}`
                  )}
                </span>
              </div>
            );
          })}
          {failReasons.map((r) => (
            <div key={r} style={{ display: 'flex', gap: 8, alignItems: 'flex-start' }}>
              <XCircle size={18} style={{ color: 'var(--ineligible-fg)', flexShrink: 0, marginTop: 2 }} aria-hidden="true" />
              <span>{r}</span>
            </div>
          ))}
        </section>

        {/* 4. REQUIRED DOCUMENTS SECTION */}
        <section className="card" aria-labelledby="sec-docs" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <FileText size={19} style={{ color: 'var(--primary)' }} aria-hidden="true" />
            <h2 id="sec-docs" className="font-display" style={{ fontSize: '1.1rem', fontWeight: 800 }}>
              {AppStrings.requiredDocuments(language)}
            </h2>
          </div>

          {opp.requiredDocuments.length === 0 ? (
            <p style={{ fontSize: '0.9rem', color: 'var(--ink-secondary)' }}>
              {AppStrings.t(language, 'Refer to official notification PDF for document list.', 'दस्तावेज़ों की सूची के लिए आधिकारिक सूचना देखें।')}
            </p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {opp.requiredDocuments.map((doc) => {
                const checked = checkedDocs.has(doc.id);
                return (
                  <div
                    key={doc.id}
                    style={{
                      display: 'flex',
                      gap: 12,
                      alignItems: 'flex-start',
                      padding: 12,
                      borderRadius: 12,
                      border: '1px solid var(--outline)'
                    }}
                  >
                    <input
                      id={`doc-${opp.id}-${doc.id}`}
                      type="checkbox"
                      checked={checked}
                      onChange={() => onToggleDocument(doc.id)}
                      style={{ width: 20, height: 20, marginTop: 2, accentColor: 'var(--primary)', flexShrink: 0 }}
                    />
                    <div style={{ flex: 1 }}>
                      <label htmlFor={`doc-${opp.id}-${doc.id}`} style={{ fontWeight: 700, cursor: 'pointer', display: 'block' }}>
                        {language === 'hi' ? doc.nameHi : doc.nameEn}
                      </label>
                      <p style={{ fontSize: '0.86rem', color: 'var(--ink-secondary)', marginTop: 2 }}>
                        {language === 'hi' ? doc.howToGetHi : doc.howToGetEn}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* 5. APPLICATION PROCESS SECTION */}
        <section className="card" aria-labelledby="sec-process" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <ListChecks size={19} style={{ color: 'var(--primary)' }} aria-hidden="true" />
            <h2 id="sec-process" className="font-display" style={{ fontSize: '1.1rem', fontWeight: 800 }}>
              {AppStrings.howToApply(language)}
            </h2>
          </div>

          {opp.applicationSteps.map((step) => (
            <div key={step.stepNumber} style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
              <div
                style={{
                  width: 30,
                  height: 30,
                  borderRadius: '50%',
                  background: 'var(--primary)',
                  color: '#ffffff',
                  display: 'grid',
                  placeItems: 'center',
                  fontWeight: 800,
                  fontSize: '0.85rem',
                  flexShrink: 0
                }}
              >
                {step.stepNumber}
              </div>
              <div>
                <strong style={{ display: 'block' }}>
                  {language === 'hi' ? step.titleHi : step.titleEn}
                </strong>
                <p style={{ fontSize: '0.9rem', color: 'var(--ink-secondary)', marginTop: 2 }}>
                  {language === 'hi' ? step.descriptionHi : step.descriptionEn}
                </p>
              </div>
            </div>
          ))}

          {offlineInfo && (
            <div style={{ padding: 12, borderRadius: 10, background: 'var(--surface-variant)' }}>
              <strong style={{ display: 'block', fontSize: '0.88rem', marginBottom: 2 }}>
                {AppStrings.t(language, 'Offline Application Option', 'ऑफ़लाइन आवेदन केंद्र')}
              </strong>
              <p style={{ fontSize: '0.86rem', color: 'var(--ink-secondary)' }}>{offlineInfo}</p>
            </div>
          )}
        </section>

        {/* 6. IMPORTANT DATES SECTION */}
        <section className="card" aria-labelledby="sec-dates" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Calendar size={19} style={{ color: 'var(--primary)' }} aria-hidden="true" />
            <h2 id="sec-dates" className="font-display" style={{ fontSize: '1.1rem', fontWeight: 800 }}>
              {AppStrings.t(language, 'Important Dates & Verification', 'महत्वपूर्ण तिथियाँ और सत्यापन')}
            </h2>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: 10 }}>
            <JobRow
              label={AppStrings.t(language, 'Application Deadline', 'आवेदन की अंतिम तिथि')}
              value={opp.deadlineIso ?? AppStrings.t(language, 'Open Year-Round (Ongoing)', 'पूरे वर्ष खुला')}
            />
            <JobRow
              label={AppStrings.t(language, 'Application Mode', 'आवेदन माध्यम')}
              value={opp.applyMode}
            />
            <JobRow
              label={AppStrings.t(language, 'Last Verified Date', 'अंतिम सत्यापन तिथि')}
              value={opp.lastVerifiedDate}
            />
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: 'var(--ink-secondary)', fontSize: '0.85rem' }}>
            <BadgeCheck size={16} style={{ color: 'var(--emerald)' }} aria-hidden="true" />
            <span>{AppStrings.verifyNotice(language, opp.lastVerifiedDate)}</span>
          </div>
        </section>

        {/* 7. OFFICIAL WEBSITE / APPLY NOW & TRACKER */}
        <section className="card" aria-labelledby="sec-apply" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <ClipboardCheck size={19} style={{ color: 'var(--primary)' }} aria-hidden="true" />
            <h2 id="sec-apply" className="font-display" style={{ fontSize: '1.1rem', fontWeight: 800 }}>
              {AppStrings.t(language, 'Official Portal & Application Status', 'आधिकारिक वेबसाइट और आवेदन स्थिति')}
            </h2>
          </div>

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

          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <a
              href={opp.officialUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-primary"
              style={{ flex: 1, minInlineSize: 220 }}
            >
              <span>{AppStrings.officialApplyButton(language)}</span>
              <ExternalLink size={17} aria-hidden="true" />
            </a>
            <button type="button" className="btn-secondary" onClick={onAskMitraAi}>
              <Sparkles size={17} aria-hidden="true" />
              <span>{AppStrings.t(language, 'Ask Mitra AI', 'मित्र AI से पूछें')}</span>
            </button>
          </div>

          <a
            href={opp.sourceUrl}
            target="_blank"
            rel="noopener noreferrer"
            style={{ color: 'var(--ink-secondary)', fontSize: '0.84rem' }}
          >
            {AppStrings.t(language, 'Official Reference Source', 'आधिकारिक स्रोत')}: {opp.sourceUrl}
          </a>
        </section>

        {/* 8. RELATED OPPORTUNITIES */}
        {relatedOpportunities.length > 0 && (
          <section aria-labelledby="sec-related" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Layers size={19} style={{ color: 'var(--primary)' }} aria-hidden="true" />
              <h2 id="sec-related" className="font-display" style={{ fontSize: '1.18rem', fontWeight: 800 }}>
                {AppStrings.t(language, 'Related Opportunities', 'संबंधित योजनाएँ व अवसर')}
              </h2>
            </div>
            <div className="cards-grid">
              {relatedOpportunities.map((rel) => (
                <OpportunityCard
                  key={rel.opportunity.id}
                  matched={rel}
                  language={language}
                  isSaved={false}
                  onClick={() => onOpenRelated(rel.opportunity.id)}
                  onToggleSave={() => onToggleSave()}
                />
              ))}
            </div>
          </section>
        )}

        <DisclaimerStrip language={language} />
      </main>
    </div>
  );
}

function JobRow({ label, value }: { label: string; value: string }) {
  return (
    <div style={{ border: '1px solid var(--outline)', borderRadius: 10, padding: '10px 12px' }}>
      <div style={{ fontSize: '0.78rem', color: 'var(--ink-secondary)', fontWeight: 600 }}>{label}</div>
      <div style={{ fontSize: '0.94rem', fontWeight: 700, marginTop: 2 }}>{value}</div>
    </div>
  );
}
