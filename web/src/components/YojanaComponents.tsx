import {
  Bookmark,
  Check,
  CheckCircle2,
  Clock,
  ExternalLink,
  HelpCircle,
  Info,
  XCircle
} from 'lucide-react';
import { AppStrings } from '../data/appStrings';
import { fieldDisplayEn, fieldDisplayHi } from '../domain/eligibilityEngine';
import {
  localizedBenefitAmount,
  localizedProvider,
  localizedSummary,
  localizedTitle,
  type AppLanguage,
  type MatchedOpportunity,
  type MatchStatus,
  type OpportunityLevel
} from '../domain/types';

export function MatchStatusBadge({
  status,
  language
}: {
  status: MatchStatus;
  language: AppLanguage;
}) {
  if (status === 'ELIGIBLE') {
    return (
      <span className="badge-pill badge-eligible">
        <CheckCircle2 size={14} aria-hidden="true" />
        {AppStrings.eligibleBadge(language)}
      </span>
    );
  }
  if (status === 'POSSIBLY_ELIGIBLE') {
    return (
      <span className="badge-pill badge-possibly">
        <HelpCircle size={14} aria-hidden="true" />
        {AppStrings.possiblyEligibleBadge(language)}
      </span>
    );
  }
  return (
    <span className="badge-pill badge-ineligible">
      <XCircle size={14} aria-hidden="true" />
      {AppStrings.notEligibleBadge(language)}
    </span>
  );
}

export function LanguageTogglePill({
  language,
  onToggle,
  darkSurface = false
}: {
  language: AppLanguage;
  onToggle: (lang: AppLanguage) => void;
  darkSurface?: boolean;
}) {
  return (
    <div
      className={`lang-pill ${darkSurface ? 'dark-surface' : ''}`}
      role="group"
      aria-label="Language selector"
    >
      <button
        type="button"
        aria-pressed={language === 'en'}
        onClick={() => onToggle('en')}
      >
        EN
      </button>
      <button
        type="button"
        aria-pressed={language === 'hi'}
        onClick={() => onToggle('hi')}
      >
        हिं
      </button>
    </div>
  );
}

function getLevelLabel(
  level: OpportunityLevel,
  stateCodes: string[],
  lang: AppLanguage
): string {
  if (level === 'CENTRAL') return AppStrings.t(lang, 'Central Govt', 'केंद्र सरकार');
  if (level === 'STATE') {
    const specific = stateCodes.find((s) => s !== 'ALL');
    return specific ?? AppStrings.t(lang, 'State Govt', 'राज्य सरकार');
  }
  return AppStrings.t(lang, 'Private / CSR', 'निजी / CSR');
}

export function OpportunityCard({
  matched,
  language,
  isSaved,
  onClick,
  onToggleSave
}: {
  matched: MatchedOpportunity;
  language: AppLanguage;
  isSaved: boolean;
  onClick: () => void;
  onToggleSave: () => void;
}) {
  const opp = matched.opportunity;
  const levelLabel = getLevelLabel(opp.level, opp.stateCodes, language);
  const urgent =
    matched.daysUntilDeadline !== null &&
    matched.daysUntilDeadline >= 0 &&
    matched.daysUntilDeadline <= 7;

  const deadlineLabel =
    matched.daysUntilDeadline !== null &&
    matched.daysUntilDeadline >= 0 &&
    matched.daysUntilDeadline <= 30
      ? AppStrings.t(
          language,
          `${matched.daysUntilDeadline}d left`,
          `${matched.daysUntilDeadline} दिन शेष`
        )
      : opp.deadlineIso ?? AppStrings.t(language, 'Open Year-Round', 'साल भर खुला');

  let previewLine: string | null = null;
  let previewColor = 'var(--eligible-fg)';
  let previewIsPass = false;

  if (matched.result.status === 'ELIGIBLE') {
    const first = language === 'hi' ? matched.result.reasonsHi[0] : matched.result.reasonsEn[0];
    if (first) {
      previewLine = first;
      previewIsPass = true;
    }
    previewColor = 'var(--eligible-fg)';
  } else if (matched.result.status === 'POSSIBLY_ELIGIBLE') {
    const field = matched.result.missingFields[0];
    if (field) {
      previewLine = AppStrings.t(
        language,
        `Verify condition: ${fieldDisplayEn(field)}`,
        `शर्त जांचें: ${fieldDisplayHi(field)}`
      );
    }
    previewColor = 'var(--possible-fg)';
  } else {
    const fail =
      language === 'hi'
        ? matched.result.failedReasonsHi[0]
        : matched.result.failedReasonsEn[0];
    if (fail) previewLine = fail;
    previewColor = 'var(--ineligible-fg)';
  }

  return (
    <article
      className="card opp-card"
      onClick={onClick}
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onClick();
        }
      }}
      aria-label={localizedTitle(opp, language)}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, alignItems: 'center' }}>
          <MatchStatusBadge status={matched.result.status} language={language} />
          <span className="badge-pill badge-level">{levelLabel}</span>
          <span className="badge-pill badge-level">{opp.sectorTag}</span>
        </div>

        <button
          type="button"
          className="icon-btn"
          aria-label={isSaved ? AppStrings.savedAction(language) : AppStrings.saveAction(language)}
          aria-pressed={isSaved}
          onClick={(e) => {
            e.stopPropagation();
            onToggleSave();
          }}
          style={{ color: isSaved ? 'var(--primary)' : 'var(--ink-secondary)' }}
        >
          <Bookmark size={18} fill={isSaved ? 'currentColor' : 'none'} aria-hidden="true" />
        </button>
      </div>

      <h3 className="font-display" style={{ fontSize: '1.08rem', fontWeight: 700, lineHeight: 1.35 }}>
        {localizedTitle(opp, language)}
      </h3>

      <p style={{ fontSize: '0.84rem', color: 'var(--ink-secondary)' }}>
        {localizedProvider(opp, language)}
      </p>

      <p style={{ fontSize: '0.88rem', color: 'var(--ink)', lineHeight: 1.5, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
        {localizedSummary(opp, language)}
      </p>

      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, flexWrap: 'wrap' }}>
        <span className="badge-benefit">{localizedBenefitAmount(opp, language)}</span>
        <span
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 5,
            fontSize: '0.8rem',
            fontWeight: urgent ? 700 : 500,
            color: urgent ? 'var(--ineligible-fg)' : 'var(--ink-secondary)'
          }}
        >
          <Clock size={14} aria-hidden="true" />
          {deadlineLabel}
        </span>
      </div>

      {previewLine && (
        <p style={{ fontSize: '0.84rem', fontWeight: 600, color: previewColor, display: 'flex', alignItems: 'flex-start', gap: 6 }}>
          {previewIsPass && <Check size={15} style={{ marginTop: 2, flexShrink: 0 }} aria-hidden="true" />}
          <span>{previewLine}</span>
        </p>
      )}

      <div
        style={{
          marginBlockStart: 'auto',
          paddingBlockStart: 10,
          borderBlockStart: '1px solid var(--outline)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 8
        }}
      >
        <span style={{ fontSize: '0.84rem', fontWeight: 700, color: 'var(--primary)' }}>
          {AppStrings.t(language, 'View Details', 'विवरण देखें')} →
        </span>

        <a
          href={opp.officialUrl}
          target="_blank"
          rel="noopener noreferrer"
          onClick={(e) => e.stopPropagation()}
          style={{
            fontSize: '0.82rem',
            fontWeight: 600,
            color: 'var(--ink-secondary)',
            textDecoration: 'none',
            display: 'inline-flex',
            alignItems: 'center',
            gap: 4
          }}
        >
          <span>{AppStrings.t(language, 'Official Link', 'आधिकारिक लिंक')}</span>
          <ExternalLink size={13} aria-hidden="true" />
        </a>
      </div>
    </article>
  );
}

export function DisclaimerStrip({ language }: { language: AppLanguage }) {
  return (
    <aside
      role="note"
      style={{
        display: 'flex',
        gap: 10,
        alignItems: 'flex-start',
        padding: 14,
        borderRadius: 12,
        background: 'var(--surface-variant)',
        border: '1px solid var(--outline)',
        fontSize: '0.84rem',
        color: 'var(--ink-secondary)'
      }}
    >
      <Info size={18} style={{ flexShrink: 0, marginTop: 2, color: 'var(--primary)' }} aria-hidden="true" />
      <span>
        {AppStrings.t(
          language,
          'Information is for citizen guidance only. Always verify final eligibility, deadlines, and rules on the official .gov.in / .nic.in portal before applying.',
          'यह जानकारी केवल नागरिक मार्गदर्शन के लिए है। आवेदन करने से पहले हमेशा आधिकारिक वेबसाइट और अधिसूचना पर अंतिम नियम जांचें।'
        )}
      </span>
    </aside>
  );
}
