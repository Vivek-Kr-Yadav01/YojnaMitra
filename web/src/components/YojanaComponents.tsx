import { Bookmark, CheckCircle2, HelpCircle, Info, Clock, XCircle } from 'lucide-react';
import { AppStrings } from '../data/appStrings';
import { fieldDisplayEn, fieldDisplayHi } from '../domain/eligibilityEngine';
import {
  localizedBenefitAmount,
  localizedProvider,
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
  const urgent = matched.daysUntilDeadline !== null && matched.daysUntilDeadline >= 0 && matched.daysUntilDeadline <= 7;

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
  if (matched.result.status === 'ELIGIBLE') {
    const first =
      language === 'hi' ? matched.result.reasonsHi[0] : matched.result.reasonsEn[0];
    if (first) previewLine = `✔ ${first}`;
    previewColor = 'var(--eligible-fg)';
  } else if (matched.result.status === 'POSSIBLY_ELIGIBLE') {
    const field = matched.result.missingFields[0];
    if (field) {
      previewLine = AppStrings.t(
        language,
        `Add ${fieldDisplayEn(field)} to confirm eligibility`,
        `पुष्टि के लिए ${fieldDisplayHi(field)} जोड़ें`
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
          style={{ color: isSaved ? 'var(--saffron)' : 'var(--ink-secondary)' }}
        >
          <Bookmark size={20} fill={isSaved ? 'currentColor' : 'none'} aria-hidden="true" />
        </button>
      </div>

      <div>
        <h3 className="font-display" style={{ fontSize: '1.08rem', fontWeight: 700, lineHeight: 1.3 }}>
          {localizedTitle(opp, language)}
        </h3>
        <p style={{ fontSize: '0.88rem', color: 'var(--ink-secondary)', marginTop: 2 }}>
          {localizedProvider(opp, language)}
        </p>
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
        <span className="badge-benefit">{localizedBenefitAmount(opp, language)}</span>
        <span
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 4,
            fontSize: '0.82rem',
            fontWeight: urgent ? 700 : 500,
            color: urgent ? 'var(--ineligible-fg)' : 'var(--ink-secondary)'
          }}
        >
          <Clock size={14} aria-hidden="true" />
          {deadlineLabel}
        </span>
      </div>

      {previewLine && (
        <p
          style={{
            fontSize: '0.86rem',
            fontWeight: 600,
            color: previewColor,
            lineHeight: 1.35
          }}
        >
          {previewLine}
        </p>
      )}
    </article>
  );
}

export function DisclaimerStrip({ language }: { language: AppLanguage }) {
  return (
    <div
      style={{
        display: 'flex',
        gap: 10,
        alignItems: 'flex-start',
        padding: 12,
        borderRadius: 12,
        background: 'var(--surface-variant)',
        border: '1px solid var(--outline)'
      }}
    >
      <div
        style={{
          width: 28,
          height: 28,
          borderRadius: '50%',
          background: 'color-mix(in srgb, var(--primary) 14%, transparent)',
          display: 'grid',
          placeItems: 'center',
          flexShrink: 0,
          color: 'var(--primary)'
        }}
      >
        <Info size={16} aria-hidden="true" />
      </div>
      <p style={{ fontSize: '0.84rem', color: 'var(--ink-secondary)' }}>
        {AppStrings.disclaimerBanner(language)}
      </p>
    </div>
  );
}
