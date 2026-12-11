import {
  AlertTriangle,
  Bookmark,
  CalendarPlus,
  CheckCircle2,
  Copy,
  ExternalLink,
  Flag,
  HelpCircle,
  Phone,
  Share2,
  ShieldAlert,
  ShieldCheck,
  X,
  XCircle
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { PROFILE_STEP_INDEX } from '../domain/jobEligibilityEngine';
import type { JobEvaluationResult, JobPosting, ProfileWizardStepKey } from '../domain/jobTypes';
import type { AppLanguage } from '../domain/types';
import { tr } from '../i18n';
import type { JobTrackerStage } from '../state/useJobTracker';
import {
  buildJobShareUrl,
  buildReportIssueUrl,
  buildWhatsAppShareUrl,
  downloadJobDeadlineIcs
} from '../utils/jobShareAndCalendar';

const TRACKER_STAGES: JobTrackerStage[] = [
  'none',
  'not_started',
  'in_progress',
  'applied',
  'admit_card',
  'result'
];

export function JobDetailModal({
  job,
  evaluation,
  language,
  isBookmarked,
  trackerStage,
  checkedDocs,
  onClose,
  onToggleBookmark,
  onChangeStage,
  onToggleDoc,
  onJumpToProfileStep
}: {
  job: JobPosting | null;
  evaluation: JobEvaluationResult | null;
  language: AppLanguage;
  isBookmarked: boolean;
  trackerStage: JobTrackerStage;
  checkedDocs: string[];
  onClose: () => void;
  onToggleBookmark: () => void;
  onChangeStage: (stage: JobTrackerStage) => void;
  onToggleDoc: (docCode: string) => void;
  onJumpToProfileStep: (stepIndex: number, stepKey: ProfileWizardStepKey) => void;
}) {
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const [linkCopied, setLinkCopied] = useState(false);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (job && !dialog.open) {
      dialog.showModal();
    } else if (!job && dialog.open) {
      dialog.close();
    }
  }, [job]);

  useEffect(() => {
    setLinkCopied(false);
  }, [job?.id]);

  if (!job || !evaluation) {
    return <dialog ref={dialogRef} className="job-dialog" aria-hidden="true" />;
  }

  const title = language === 'hi' && job.title.hi ? job.title.hi : job.title.en;
  const salaryText =
    language === 'hi' && job.salary_or_pay_level.text_hi
      ? job.salary_or_pay_level.text_hi
      : job.salary_or_pay_level.text_en;
  const feeNote =
    language === 'hi' && job.application_fee.note_hi
      ? job.application_fee.note_hi
      : job.application_fee.note_en;
  const docsList = job.eligibility.documents_required ?? [];

  const statusToneClass =
    evaluation.status === 'eligible'
      ? 'status-badge eligible'
      : evaluation.status === 'maybe'
        ? 'status-badge possible'
        : evaluation.status === 'not_eligible'
          ? 'status-badge ineligible'
          : 'status-badge';

  const handleCopyDeepLink = async () => {
    const shareUrl = buildJobShareUrl(job.id);
    try {
      await navigator.clipboard.writeText(shareUrl);
      setLinkCopied(true);
    } catch {
      setLinkCopied(false);
    }
  };

  return (
    <dialog
      ref={dialogRef}
      className="job-dialog"
      aria-labelledby="job-modal-title"
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        if (e.target === dialogRef.current) onClose();
      }}
    >
      <div className="job-dialog-inner">
        <div className="job-dialog-header">
          <div style={{ flex: 1 }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center', marginBottom: 8 }}>
              <span className={statusToneClass}>
                {evaluation.status === 'eligible' && <CheckCircle2 size={14} aria-hidden="true" />}
                {evaluation.status === 'maybe' && <HelpCircle size={14} aria-hidden="true" />}
                {evaluation.status === 'not_eligible' && <XCircle size={14} aria-hidden="true" />}
                {evaluation.status === 'manual_review' && <AlertTriangle size={14} aria-hidden="true" />}
                <span>{tr(language, `jobFinder.status.${evaluation.status}`)}</span>
              </span>
              {job.notification_number && (
                <span className="pill-chip">{job.notification_number}</span>
              )}
              {evaluation.officialDomainVerified ? (
                <span className="verified-badge">
                  <ShieldCheck size={14} aria-hidden="true" />
                  <span>{tr(language, 'jobFinder.card.verifiedBadge')}</span>
                </span>
              ) : (
                <span className="status-badge ineligible">
                  <ShieldAlert size={14} aria-hidden="true" />
                  <span>{tr(language, 'jobFinder.card.unverifiedDomain')}</span>
                </span>
              )}
            </div>
            <h2 id="job-modal-title" style={{ margin: 0, fontSize: '1.22rem', lineHeight: 1.4 }}>
              {title}
            </h2>
            <div style={{ color: 'var(--ink-secondary)', fontSize: '0.92rem', marginTop: 4 }}>
              {job.organisation} • {job.department}
            </div>
          </div>
          <button
            type="button"
            className="btn-secondary touch-44"
            onClick={onClose}
            aria-label={tr(language, 'jobFinder.modal.close')}
            style={{ padding: '8px 12px', minHeight: 44, minWidth: 44 }}
          >
            <X size={20} aria-hidden="true" />
          </button>
        </div>

        {/* Eligibility breakdown */}
        <section className="job-section-box" aria-label={tr(language, 'jobFinder.card.whyMatch')}>
          {evaluation.status === 'manual_review' ? (
            <div className="field-info-box" style={{ background: '#FFF7ED', borderColor: '#FDBA74', color: '#9A3412' }}>
              <strong>{tr(language, 'jobFinder.manualReviewNote')}</strong>
              {evaluation.ageCalculationText && (
                <div style={{ marginTop: 6 }}>{evaluation.ageCalculationText}</div>
              )}
            </div>
          ) : (
            <>
              {evaluation.matchedRules.length > 0 && (
                <div style={{ marginBottom: 10 }}>
                  <div style={{ fontWeight: 700, color: 'var(--eligible-fg)', marginBottom: 4 }}>
                    {tr(language, 'jobFinder.card.whyMatch')}
                  </div>
                  <ul className="job-bullet-list">
                    {evaluation.matchedRules.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </div>
              )}
              {evaluation.failedRules.length > 0 && (
                <div style={{ marginBottom: 10 }}>
                  <div style={{ fontWeight: 700, color: 'var(--ineligible-fg)', marginBottom: 4 }}>
                    {tr(language, 'jobFinder.card.whyNot')}
                  </div>
                  <ul className="job-bullet-list">
                    {evaluation.failedRules.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </div>
              )}
              {evaluation.missingFields.length > 0 && (
                <div>
                  <div style={{ fontWeight: 700, color: 'var(--possible-fg)', marginBottom: 6 }}>
                    {tr(language, 'jobFinder.card.missingDetail')}
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                    {evaluation.missingFields.map((mf) => (
                      <div key={mf.field} className="missing-field-row">
                        <span>{mf.label}</span>
                        <button
                          type="button"
                          className="btn-outline-sm touch-44"
                          onClick={() => onJumpToProfileStep(PROFILE_STEP_INDEX[mf.step], mf.step)}
                        >
                          {tr(language, 'jobFinder.card.addMissingBtn')}
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}
        </section>

        {/* Key Facts Grid */}
        <section className="job-facts-grid">
          <div className="job-fact-item">
            <span className="job-fact-label">{tr(language, 'jobFinder.modal.salary')}</span>
            <strong>{salaryText}</strong>
          </div>
          <div className="job-fact-item">
            <span className="job-fact-label">{tr(language, 'jobFinder.modal.location')}</span>
            <strong>
              {job.job_location_states.includes('all_india')
                ? tr(language, 'jobFinder.filters.allStates')
                : job.job_location_states.join(', ')}
            </strong>
          </div>
          <div className="job-fact-item">
            <span className="job-fact-label">{tr(language, 'jobFinder.modal.mode')}</span>
            <strong>{job.application_mode.toUpperCase()}</strong>
          </div>
          <div className="job-fact-item">
            <span className="job-fact-label">{tr(language, 'jobFinder.modal.examDate')}</span>
            <strong>{job.exam_date || job.last_date || '—'}</strong>
          </div>
        </section>

        {feeNote && (
          <div className="helper-note" style={{ marginTop: 8 }}>
            {feeNote}
          </div>
        )}

        {/* Documents Checklist (saved locally) */}
        {docsList.length > 0 && (
          <section className="job-section-box">
            <h3 style={{ margin: '0 0 8px', fontSize: '1rem' }}>
              {tr(language, 'jobFinder.modal.documentsChecklist')}
            </h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {docsList.map((docCode) => {
                const checked = checkedDocs.includes(docCode);
                return (
                  <label key={docCode} className="doc-check-label">
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => onToggleDoc(docCode)}
                    />
                    <span>{tr(language, `jobFinder.docs.${docCode}`) !== `jobFinder.docs.${docCode}` ? tr(language, `jobFinder.docs.${docCode}`) : docCode}</span>
                  </label>
                );
              })}
            </div>
          </section>
        )}

        {/* How to Apply (explicit steps or standard official-portal workflow) */}
        <section className="job-section-box">
          <h3 style={{ margin: '0 0 8px', fontSize: '1rem' }}>
            {tr(language, 'jobFinder.modal.howToApply')}
          </h3>
          <ol style={{ margin: 0, paddingLeft: 20, lineHeight: 1.6 }}>
            {(job.apply_steps && job.apply_steps.length > 0
              ? job.apply_steps
              : [
                  {
                    step: 1,
                    en: `Open the official notification PDF on ${job.source_site} and verify post-wise vacancies and cut-off dates.`,
                    hi: `${job.source_site} पर आधिकारिक अधिसूचना खोलें और पद-वार विवरण व अंतिम तिथि जाँचें।`
                  },
                  {
                    step: 2,
                    en: `Complete One-Time Registration / online application on ${job.official_apply_url || job.official_notification_url}.`,
                    hi: `${job.official_apply_url || job.official_notification_url} पर ऑनलाइन पंजीकरण व आवेदन फॉर्म भरें।`
                  },
                  {
                    step: 3,
                    en: 'Upload scanned photo, signature & certificates, pay category fee (if applicable), and save the final submission PDF.',
                    hi: 'फोटो, हस्ताक्षर और दस्तावेज़ अपलोड करें, लागू शुल्क जमा करें और अंतिम प्रिंट सहेजें।'
                  }
                ]
            ).map((s) => (
              <li key={s.step}>{language === 'hi' && s.hi ? s.hi : s.en}</li>
            ))}
          </ol>
          {job.helpline && (job.helpline.phone || job.helpline.email) && (
            <div style={{ marginTop: 10, display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.88rem', color: 'var(--ink-secondary)' }}>
              <Phone size={15} aria-hidden="true" />
              <span>
                {tr(language, 'jobFinder.modal.helpline')}: {job.helpline.phone || ''}{' '}
                {job.helpline.email ? `• ${job.helpline.email}` : ''}
              </span>
            </div>
          )}
        </section>

        {/* My Application Status Tracker */}
        <section className="job-section-box">
          <div style={{ fontWeight: 700, marginBottom: 8 }}>{tr(language, 'jobFinder.modal.trackerTitle')}</div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            {TRACKER_STAGES.map((st) => (
              <button
                key={st}
                type="button"
                className={`pill-btn touch-44 ${trackerStage === st ? 'active' : ''}`}
                aria-pressed={trackerStage === st}
                onClick={() => onChangeStage(st)}
              >
                {tr(language, `jobFinder.trackerStatus.${st}`)}
              </button>
            ))}
          </div>
        </section>

        {/* Official Apply Links — Domain Gated */}
        {!evaluation.officialDomainVerified && (
          <div className="fraud-banner" role="alert">
            <ShieldAlert size={18} aria-hidden="true" />
            <span>{tr(language, 'jobFinder.modal.domainBlockedNote')}</span>
          </div>
        )}

        <div className="job-modal-actions">
          {evaluation.officialDomainVerified ? (
            <>
              <a
                href={job.official_apply_url || job.official_notification_url}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-primary touch-44"
                style={{ textDecoration: 'none', justifyContent: 'center' }}
              >
                <span>{tr(language, 'jobFinder.modal.officialApplyBtn')}</span>
                <ExternalLink size={16} aria-hidden="true" />
              </a>
              <a
                href={job.official_notification_url}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-secondary touch-44"
                style={{ textDecoration: 'none', justifyContent: 'center' }}
              >
                <span>{tr(language, 'jobFinder.modal.officialNoticeBtn')}</span>
                <ExternalLink size={16} aria-hidden="true" />
              </a>
            </>
          ) : null}

          <button type="button" className="btn-secondary touch-44" onClick={onToggleBookmark}>
            <Bookmark size={16} aria-hidden="true" />
            <span>
              {isBookmarked
                ? tr(language, 'jobFinder.card.bookmarkSaved')
                : tr(language, 'jobFinder.card.bookmarkAdd')}
            </span>
          </button>

          {job.last_date && (
            <button
              type="button"
              className="btn-secondary touch-44"
              onClick={() => downloadJobDeadlineIcs(job, language)}
            >
              <CalendarPlus size={16} aria-hidden="true" />
              <span>{tr(language, 'jobFinder.modal.downloadIcs')}</span>
            </button>
          )}

          <a
            href={buildWhatsAppShareUrl(job, evaluation, language)}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-secondary touch-44"
            style={{ textDecoration: 'none' }}
          >
            <Share2 size={16} aria-hidden="true" />
            <span>{tr(language, 'jobFinder.modal.shareWhatsApp')}</span>
          </a>

          <button type="button" className="btn-secondary touch-44" onClick={handleCopyDeepLink}>
            <Copy size={16} aria-hidden="true" />
            <span>
              {linkCopied
                ? tr(language, 'jobFinder.modal.linkCopied')
                : tr(language, 'jobFinder.modal.copyLink')}
            </span>
          </button>

          <a
            href={buildReportIssueUrl(job, language)}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-secondary touch-44"
            style={{ textDecoration: 'none' }}
          >
            <Flag size={16} aria-hidden="true" />
            <span>{tr(language, 'jobFinder.modal.reportWrong')}</span>
          </a>
        </div>

        <p style={{ fontSize: '0.82rem', color: 'var(--ink-secondary)', marginTop: 14, lineHeight: 1.55 }}>
          {tr(language, 'jobFinder.footerDisclaimer')}
        </p>
      </div>
    </dialog>
  );
}
