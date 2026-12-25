import {
  AlertTriangle,
  Bookmark,
  Briefcase,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  HelpCircle,
  Search,
  ShieldAlert,
  ShieldCheck,
  SlidersHorizontal,
  Trash2,
  UserCheck,
  WifiOff,
  XCircle
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { JobDetailModal } from '../components/JobDetailModal';
import { LanguageTogglePill } from '../components/YojanaComponents';
import { IndiaMasterData } from '../data/indiaMasterData';
import {
  evaluateJobEligibility,
  PROFILE_STEP_INDEX
} from '../domain/jobEligibilityEngine';
import type {
  JobEvaluationResult,
  JobFeedEnvelope,
  JobPosting,
  ProfileWizardStepKey
} from '../domain/jobTypes';
import {
  migrateLegacyToExtracted,
  type ExtractedProfilePayload,
  type QualificationCode
} from '../domain/profileContract';
import { computeAge, type AppLanguage, type UserProfile } from '../domain/types';
import { tr } from '../i18n';
import {
  JOBS_FEED_CACHE_KEY,
  useJobTracker,
  type JobTrackerStage
} from '../state/useJobTracker';
import { updateJobDocumentMeta } from '../utils/jobShareAndCalendar';

type JobTabId =
  | 'all'
  | 'central'
  | 'state'
  | 'bank'
  | 'railway'
  | 'defence_police'
  | 'teaching'
  | 'apprenticeship_internship'
  | 'private';

type SortOption = 'best_match' | 'closing_soon' | 'newest' | 'most_vacancies';

const JOB_TABS: JobTabId[] = [
  'all',
  'central',
  'state',
  'bank',
  'railway',
  'defence_police',
  'teaching',
  'apprenticeship_internship',
  'private'
];

const QUAL_OPTIONS: QualificationCode[] = [
  '8th',
  '10th',
  '12th',
  'iti',
  'diploma',
  'graduate',
  'post_graduate',
  'phd'
];

const PAGE_SIZE = 12;

interface EvaluatedJobItem {
  job: JobPosting;
  evalResult: JobEvaluationResult;
}

function matchesTab(job: JobPosting, tab: JobTabId): boolean {
  switch (tab) {
    case 'all':
      return true;
    case 'central':
      return job.level === 'central' && job.post_type !== 'apprenticeship' && job.post_type !== 'internship';
    case 'state':
      return job.level === 'state';
    case 'bank':
      return job.post_type === 'bank';
    case 'railway':
      return job.post_type === 'railway';
    case 'defence_police':
      return job.post_type === 'defence' || job.post_type === 'police';
    case 'teaching':
      return job.post_type === 'teaching';
    case 'apprenticeship_internship':
      return job.post_type === 'apprenticeship' || job.post_type === 'internship';
    case 'private':
      return job.level === 'private' || job.post_type === 'private';
  }
}

function formatDateTimeDisplay(iso: string | undefined | null, lang: AppLanguage): string {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleString(lang === 'hi' ? 'hi-IN' : 'en-IN', {
    dateStyle: 'medium',
    timeStyle: 'short'
  });
}

export function JobFinderScreen({
  language,
  profile,
  initialJobId,
  onSelectLanguage,
  onEditProfile,
  onDeleteAllData,
  onToast
}: {
  language: AppLanguage;
  profile: UserProfile;
  initialJobId?: string | null;
  onSelectLanguage: (lang: AppLanguage) => void;
  onEditProfile: (stepIndex?: number) => void;
  onDeleteAllData: () => void;
  onToast?: (msg: string) => void;
}) {
  const tracker = useJobTracker();

  const [feed, setFeed] = useState<JobFeedEnvelope | null>(null);
  const [loadState, setLoadState] = useState<'loading' | 'ready' | 'error'>('loading');
  const [offlineUsed, setOfflineUsed] = useState(false);

  const [selectedTab, setSelectedTab] = useState<JobTabId>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [showNotEligible, setShowNotEligible] = useState(false);
  const [savedOnly, setSavedOnly] = useState(false);
  const [filtersOpen, setFiltersOpen] = useState(false);

  const [stateFilter, setStateFilter] = useState('ALL');
  const [qualFilter, setQualFilter] = useState<'ALL' | QualificationCode>('ALL');
  const [closingInDays, setClosingInDays] = useState<0 | 7 | 15 | 30>(0);
  const [orgFilter, setOrgFilter] = useState('ALL');
  const [minSalary, setMinSalary] = useState('');
  const [minVacancies, setMinVacancies] = useState('');
  const [feeFilter, setFeeFilter] = useState<'any' | 'free' | 'lte100'>('any');
  const [modeFilter, setModeFilter] = useState<'any' | 'online' | 'offline'>('any');
  const [applyTodayOnly, setApplyTodayOnly] = useState(false);
  const [sortOption, setSortOption] = useState<SortOption>('best_match');
  const [visibleLimit, setVisibleLimit] = useState(PAGE_SIZE);
  const [activeJobId, setActiveJobId] = useState<string | null>(initialJobId ?? null);

  const loadJobsFeed = useCallback(async () => {
    setLoadState('loading');
    try {
      const resp = await fetch('./data/jobs.json', { cache: 'no-cache' });
      if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
      const json = (await resp.json()) as JobFeedEnvelope;
      setFeed(json);
      setOfflineUsed(false);
      setLoadState('ready');
      try {
        localStorage.setItem(JOBS_FEED_CACHE_KEY, JSON.stringify(json));
      } catch {
        // ignore storage quota errors
      }
    } catch {
      try {
        const cached = localStorage.getItem(JOBS_FEED_CACHE_KEY);
        if (cached) {
          const parsed = JSON.parse(cached) as JobFeedEnvelope;
          setFeed(parsed);
          setOfflineUsed(true);
          setLoadState('ready');
          return;
        }
      } catch {
        // ignore corrupt cache
      }
      setLoadState('error');
    }
  }, []);

  useEffect(() => {
    void loadJobsFeed();
  }, [loadJobsFeed]);

  const extractedProfile: ExtractedProfilePayload = useMemo(() => {
    if (profile.extractedProfile) return profile.extractedProfile;
    return migrateLegacyToExtracted(profile);
  }, [profile]);

  const hasSavedProfile = profile.onboardingCompleted;

  const evaluatedJobs: EvaluatedJobItem[] = useMemo(() => {
    if (!feed) return [];
    const now = new Date();
    return feed.jobs
      .filter((j) => j.status !== 'expired')
      .map((job) => ({
        job,
        evalResult: evaluateJobEligibility(extractedProfile, job, language, now)
      }));
  }, [extractedProfile, feed, language]);

  const activeJobItem = useMemo(
    () => evaluatedJobs.find((item) => item.job.id === activeJobId) ?? null,
    [activeJobId, evaluatedJobs]
  );

  useEffect(() => {
    updateJobDocumentMeta(activeJobItem?.job ?? null, language);
  }, [activeJobItem, language]);

  const orgOptions = useMemo(() => {
    const set = new Set<string>();
    for (const item of evaluatedJobs) set.add(item.job.organisation);
    return Array.from(set).sort();
  }, [evaluatedJobs]);

  const notEligibleCount = useMemo(
    () => evaluatedJobs.filter((i) => i.evalResult.status === 'not_eligible').length,
    [evaluatedJobs]
  );

  const savedOrTrackedCount = useMemo(() => {
    const ids = new Set([
      ...tracker.bookmarkedIds,
      ...Object.keys(tracker.trackerStages)
    ]);
    return ids.size;
  }, [tracker.bookmarkedIds, tracker.trackerStages]);

  const filteredAndSorted = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const minSalNum = minSalary ? Number(minSalary) : null;
    const minVacNum = minVacancies ? Number(minVacancies) : null;

    const list = evaluatedJobs.filter(({ job, evalResult }) => {
      if (!showNotEligible && evalResult.status === 'not_eligible') return false;
      if (savedOnly) {
        const isSaved =
          tracker.bookmarkedIds.includes(job.id) || Boolean(tracker.trackerStages[job.id]);
        if (!isSaved) return false;
      }
      if (!matchesTab(job, selectedTab)) return false;

      if (q) {
        const haystack = [
          job.title.en,
          job.title.hi ?? '',
          job.organisation,
          job.department,
          job.post_type,
          job.source_site,
          ...(job.job_location_states ?? [])
        ]
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }

      if (stateFilter !== 'ALL') {
        if (
          !job.job_location_states.includes('all_india') &&
          !job.job_location_states.some((s) => s.toLowerCase() === stateFilter.toLowerCase())
        ) {
          return false;
        }
      }

      if (qualFilter !== 'ALL') {
        if (job.eligibility.qualification?.minimum_level !== qualFilter) return false;
      }

      if (closingInDays > 0) {
        if (evalResult.daysLeft === null || evalResult.daysLeft < 0 || evalResult.daysLeft > closingInDays) {
          return false;
        }
      }

      if (orgFilter !== 'ALL' && job.organisation !== orgFilter) return false;

      if (minSalNum != null && !Number.isNaN(minSalNum)) {
        const jobSal = job.salary_or_pay_level.min_monthly_inr ?? job.salary_or_pay_level.max_monthly_inr ?? 0;
        if (jobSal < minSalNum) return false;
      }

      if (minVacNum != null && !Number.isNaN(minVacNum)) {
        if ((job.vacancies ?? 0) < minVacNum) return false;
      }

      if (feeFilter === 'free' && (evalResult.userFeeInr ?? 999999) !== 0) return false;
      if (feeFilter === 'lte100' && (evalResult.userFeeInr ?? 999999) > 100) return false;

      if (modeFilter === 'online' && job.application_mode !== 'online') return false;
      if (modeFilter === 'offline' && job.application_mode === 'online') return false;

      if (applyTodayOnly) {
        const isClosed = evalResult.daysLeft !== null && evalResult.daysLeft < 0;
        if (job.status === 'upcoming' || isClosed) return false;
      }

      return true;
    });

    const STATUS_WEIGHT: Record<JobEvaluationResult['status'], number> = {
      eligible: 0,
      maybe: 1,
      manual_review: 2,
      not_eligible: 3
    };

    return list.sort((a, b) => {
      if (sortOption === 'best_match') {
        const diff = STATUS_WEIGHT[a.evalResult.status] - STATUS_WEIGHT[b.evalResult.status];
        if (diff !== 0) return diff;
        const da = a.evalResult.daysLeft ?? 9999;
        const db = b.evalResult.daysLeft ?? 9999;
        return da - db;
      }
      if (sortOption === 'closing_soon') {
        return (a.evalResult.daysLeft ?? 9999) - (b.evalResult.daysLeft ?? 9999);
      }
      if (sortOption === 'newest') {
        return (b.job.notification_date ?? '').localeCompare(a.job.notification_date ?? '');
      }
      return (b.job.vacancies ?? 0) - (a.job.vacancies ?? 0);
    });
  }, [
    applyTodayOnly,
    closingInDays,
    evaluatedJobs,
    feeFilter,
    minSalary,
    minVacancies,
    modeFilter,
    orgFilter,
    qualFilter,
    savedOnly,
    searchQuery,
    selectedTab,
    showNotEligible,
    sortOption,
    stateFilter,
    tracker.bookmarkedIds,
    tracker.trackerStages
  ]);

  const visibleItems = filteredAndSorted.slice(0, visibleLimit);
  const remainingCount = Math.max(0, filteredAndSorted.length - visibleItems.length);

  const resetFilters = () => {
    setSelectedTab('all');
    setSearchQuery('');
    setStateFilter('ALL');
    setQualFilter('ALL');
    setClosingInDays(0);
    setOrgFilter('ALL');
    setMinSalary('');
    setMinVacancies('');
    setFeeFilter('any');
    setModeFilter('any');
    setApplyTodayOnly(false);
    setSavedOnly(false);
    setVisibleLimit(PAGE_SIZE);
  };

  const handleDeleteAll = () => {
    if (window.confirm(tr(language, 'jobFinder.deleteDataConfirm'))) {
      tracker.resetTracker();
      onDeleteAllData();
      onToast?.(
        language === 'hi'
          ? 'ब्राउज़र से आपका सारा डेटा हटा दिया गया।'
          : 'All saved profile and tracker data deleted from this browser.'
      );
    }
  };

  const handleJumpStep = (stepIndex: number, _stepKey: ProfileWizardStepKey) => {
    setActiveJobId(null);
    onEditProfile(stepIndex);
  };

  const computedAge =
    extractedProfile.personal_basics.date_of_birth
      ? computeAge(extractedProfile.personal_basics.date_of_birth)
      : extractedProfile.personal_basics.age;

  return (
    <div className="screen-container">
      {/* Header */}
      <header className="screen-header">
        <div>
          <h1 style={{ margin: 0, fontSize: '1.35rem', lineHeight: 1.4 }}>
            <Briefcase size={20} style={{ verticalAlign: 'middle', marginRight: 8 }} aria-hidden="true" />
            {tr(language, 'jobFinder.pageTitle')}
          </h1>
          <p style={{ margin: '4px 0 0', color: 'var(--ink-secondary)', fontSize: '0.9rem', lineHeight: 1.5 }}>
            {tr(language, 'jobFinder.pageSubtitle')}
          </p>
          {feed?.generated_at && (
            <div style={{ fontSize: '0.8rem', color: 'var(--ink-secondary)', marginTop: 4 }}>
              {tr(language, 'jobFinder.lastUpdated', {
                date: formatDateTimeDisplay(feed.generated_at, language)
              })}
            </div>
          )}
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
          <LanguageTogglePill language={language} onToggle={onSelectLanguage} />
          <button
            type="button"
            className="btn-secondary touch-44"
            onClick={handleDeleteAll}
            title={tr(language, 'jobFinder.deleteDataBtn')}
            style={{ color: 'var(--ineligible-fg)' }}
          >
            <Trash2 size={16} aria-hidden="true" />
            <span>{tr(language, 'jobFinder.deleteDataBtn')}</span>
          </button>
        </div>
      </header>

      {/* Fraud Warning Banner */}
      <div className="fraud-banner" role="region" aria-label={tr(language, 'jobFinder.fraudWarningTitle')}>
        <ShieldAlert size={20} style={{ flexShrink: 0, marginTop: 2 }} aria-hidden="true" />
        <div>
          <strong>{tr(language, 'jobFinder.fraudWarningTitle')}:</strong>{' '}
          <span>{tr(language, 'jobFinder.fraudWarningBody')}</span>
        </div>
      </div>

      {/* Offline cache fallback notice */}
      {offlineUsed && feed?.generated_at && (
        <div className="offline-banner" role="status">
          <WifiOff size={18} aria-hidden="true" />
          <span>
            {tr(language, 'jobFinder.offlineFallback', {
              date: formatDateTimeDisplay(feed.generated_at, language)
            })}
          </span>
        </div>
      )}

      {/* Profile Summary Strip or Empty Profile CTA */}
      {hasSavedProfile ? (
        <section className="profile-strip-card" aria-label={tr(language, 'jobFinder.profileStripTitle')}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
            <UserCheck size={20} style={{ color: 'var(--primary)' }} aria-hidden="true" />
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center' }}>
              <strong style={{ marginRight: 4 }}>{tr(language, 'jobFinder.profileStripTitle')}:</strong>
              <span className="pill-chip">
                {computedAge != null
                  ? language === 'hi'
                    ? `${computedAge} वर्ष`
                    : `${computedAge} yrs`
                  : '—'}
              </span>
              {extractedProfile.personal_basics.gender && (
                <span className="pill-chip">
                  {tr(language, `options.gender.${extractedProfile.personal_basics.gender}`)}
                </span>
              )}
              <span className="pill-chip">
                {extractedProfile.category_and_social_status.caste
                  ? extractedProfile.category_and_social_status.caste.toUpperCase()
                  : '—'}
              </span>
              <span className="pill-chip">
                {[extractedProfile.location.village, extractedProfile.location.district, extractedProfile.location.state]
                  .filter(Boolean)
                  .join(', ') || '—'}
              </span>
              {extractedProfile.location.area_type && (
                <span className="pill-chip">
                  {tr(language, `options.area_type.${extractedProfile.location.area_type}`)}
                </span>
              )}
              <span className="pill-chip">
                {extractedProfile.education.highest_qualification
                  ? tr(language, `options.qualification.${extractedProfile.education.highest_qualification}`)
                  : '—'}
              </span>
            </div>
          </div>
          <button
            type="button"
            className="btn-secondary touch-44"
            onClick={() => onEditProfile(0)}
          >
            {tr(language, 'jobFinder.editProfileBtn')}
          </button>
        </section>
      ) : (
        <section className="empty-profile-cta" role="region" aria-label={tr(language, 'jobFinder.noProfileTitle')}>
          <div>
            <h2 style={{ margin: 0, fontSize: '1.08rem' }}>{tr(language, 'jobFinder.noProfileTitle')}</h2>
            <p style={{ margin: '4px 0 0', fontSize: '0.9rem', color: 'var(--ink-secondary)' }}>
              {tr(language, 'jobFinder.noProfileBody')}
            </p>
          </div>
          <button
            type="button"
            className="btn-primary touch-44"
            onClick={() => onEditProfile(0)}
          >
            {tr(language, 'jobFinder.fillProfileBtn')}
          </button>
        </section>
      )}

      {/* Search + Sort + Filter Controls */}
      <div className="job-controls-card">
        <search className="job-search-row">
          <div className="search-input-wrap">
            <Search size={18} className="search-icon" aria-hidden="true" />
            <input
              type="search"
              className="form-input search-input-padded"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setVisibleLimit(PAGE_SIZE);
              }}
              placeholder={tr(language, 'jobFinder.searchPlaceholder')}
              aria-label={tr(language, 'jobFinder.searchPlaceholder')}
            />
          </div>
          <button
            type="button"
            className={`btn-secondary touch-44 ${filtersOpen ? 'active' : ''}`}
            aria-expanded={filtersOpen}
            onClick={() => setFiltersOpen((v) => !v)}
          >
            <SlidersHorizontal size={16} aria-hidden="true" />
            <span>{tr(language, 'jobFinder.filters.toggleBtn')}</span>
            {filtersOpen ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
          </button>
        </search>

        {/* Scrollable Category Tabs */}
        <div className="tabs-scroll-row" role="tablist" aria-label="Job categories">
          {JOB_TABS.map((tab) => {
            const active = selectedTab === tab;
            return (
              <button
                key={tab}
                type="button"
                role="tab"
                aria-selected={active}
                className={`pill-btn touch-44 ${active ? 'active' : ''}`}
                onClick={() => {
                  setSelectedTab(tab);
                  setVisibleLimit(PAGE_SIZE);
                }}
              >
                {tr(language, `jobFinder.tabs.${tab}`)}
              </button>
            );
          })}
        </div>

        {/* Feed View Toggles + Sort */}
        <div className="job-toggles-row">
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'center' }}>
            <label className="toggle-chip-label">
              <input
                type="checkbox"
                checked={showNotEligible}
                onChange={(e) => setShowNotEligible(e.target.checked)}
              />
              <span>
                {tr(language, 'jobFinder.showNotEligibleToggle', { count: notEligibleCount })}
              </span>
            </label>
            <label className="toggle-chip-label">
              <input
                type="checkbox"
                checked={savedOnly}
                onChange={(e) => setSavedOnly(e.target.checked)}
              />
              <span>
                {tr(language, 'jobFinder.showSavedOnlyToggle', { count: savedOrTrackedCount })}
              </span>
            </label>
          </div>

          <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.88rem' }}>
            <span>{tr(language, 'jobFinder.filters.sortLabel')}:</span>
            <select
              className="form-select"
              style={{ width: 'auto', minHeight: 40, padding: '6px 10px' }}
              value={sortOption}
              onChange={(e) => setSortOption(e.target.value as SortOption)}
            >
              <option value="best_match">{tr(language, 'jobFinder.filters.sortBest')}</option>
              <option value="closing_soon">{tr(language, 'jobFinder.filters.sortClosing')}</option>
              <option value="newest">{tr(language, 'jobFinder.filters.sortNewest')}</option>
              <option value="most_vacancies">{tr(language, 'jobFinder.filters.sortVacancies')}</option>
            </select>
          </label>
        </div>

        {/* Expandable Advanced Filters */}
        {filtersOpen && (
          <div className="advanced-filters-grid">
            <label className="filter-field">
              <span>{tr(language, 'jobFinder.filters.state')}</span>
              <select
                className="form-select"
                value={stateFilter}
                onChange={(e) => setStateFilter(e.target.value)}
              >
                <option value="ALL">{tr(language, 'jobFinder.filters.allStates')}</option>
                {IndiaMasterData.states.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </label>

            <label className="filter-field">
              <span>{tr(language, 'jobFinder.filters.qualification')}</span>
              <select
                className="form-select"
                value={qualFilter}
                onChange={(e) => setQualFilter(e.target.value as 'ALL' | QualificationCode)}
              >
                <option value="ALL">{tr(language, 'jobFinder.filters.allQuals')}</option>
                {QUAL_OPTIONS.map((qCode) => (
                  <option key={qCode} value={qCode}>
                    {tr(language, `options.qualification.${qCode}`)}
                  </option>
                ))}
              </select>
            </label>

            <label className="filter-field">
              <span>{tr(language, 'jobFinder.filters.closingIn')}</span>
              <select
                className="form-select"
                value={closingInDays}
                onChange={(e) => setClosingInDays(Number(e.target.value) as 0 | 7 | 15 | 30)}
              >
                <option value={0}>{tr(language, 'jobFinder.filters.closingAny')}</option>
                <option value={7}>{tr(language, 'jobFinder.filters.closing7')}</option>
                <option value={15}>{tr(language, 'jobFinder.filters.closing15')}</option>
                <option value={30}>{tr(language, 'jobFinder.filters.closing30')}</option>
              </select>
            </label>

            <label className="filter-field">
              <span>{tr(language, 'jobFinder.filters.organisation')}</span>
              <select
                className="form-select"
                value={orgFilter}
                onChange={(e) => setOrgFilter(e.target.value)}
              >
                <option value="ALL">{tr(language, 'jobFinder.filters.allOrgs')}</option>
                {orgOptions.map((org) => (
                  <option key={org} value={org}>
                    {org}
                  </option>
                ))}
              </select>
            </label>

            <label className="filter-field">
              <span>{tr(language, 'jobFinder.filters.minSalary')}</span>
              <input
                type="number"
                min={0}
                className="form-input"
                placeholder="e.g. 25000"
                value={minSalary}
                onChange={(e) => setMinSalary(e.target.value)}
              />
            </label>

            <label className="filter-field">
              <span>{tr(language, 'jobFinder.filters.minVacancies')}</span>
              <input
                type="number"
                min={1}
                className="form-input"
                placeholder="e.g. 50"
                value={minVacancies}
                onChange={(e) => setMinVacancies(e.target.value)}
              />
            </label>

            <label className="filter-field">
              <span>{tr(language, 'jobFinder.filters.maxFee')}</span>
              <select
                className="form-select"
                value={feeFilter}
                onChange={(e) => setFeeFilter(e.target.value as 'any' | 'free' | 'lte100')}
              >
                <option value="any">{tr(language, 'jobFinder.filters.feeAny')}</option>
                <option value="free">{tr(language, 'jobFinder.filters.feeFree')}</option>
                <option value="lte100">{tr(language, 'jobFinder.filters.fee100')}</option>
              </select>
            </label>

            <label className="filter-field">
              <span>{tr(language, 'jobFinder.filters.mode')}</span>
              <select
                className="form-select"
                value={modeFilter}
                onChange={(e) => setModeFilter(e.target.value as 'any' | 'online' | 'offline')}
              >
                <option value="any">{tr(language, 'jobFinder.filters.modeAny')}</option>
                <option value="online">{tr(language, 'jobFinder.filters.modeOnline')}</option>
                <option value="offline">{tr(language, 'jobFinder.filters.modeOffline')}</option>
              </select>
            </label>

            <div style={{ gridColumn: '1 / -1', display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10, alignItems: 'center' }}>
              <label className="toggle-chip-label">
                <input
                  type="checkbox"
                  checked={applyTodayOnly}
                  onChange={(e) => setApplyTodayOnly(e.target.checked)}
                />
                <span>{tr(language, 'jobFinder.filters.applyTodayOnly')}</span>
              </label>
              <button type="button" className="btn-outline-sm touch-44" onClick={resetFilters}>
                {tr(language, 'jobFinder.filters.clearAll')}
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Feed States */}
      {loadState === 'loading' && (
        <div className="empty-state-card" role="status">
          <p>{tr(language, 'jobFinder.empty.loading')}</p>
        </div>
      )}

      {loadState === 'error' && (
        <div className="empty-state-card" role="alert">
          <p>{tr(language, 'jobFinder.empty.error')}</p>
          <button type="button" className="btn-primary touch-44" onClick={() => void loadJobsFeed()}>
            {tr(language, 'jobFinder.empty.retry')}
          </button>
        </div>
      )}

      {loadState === 'ready' && filteredAndSorted.length === 0 && (
        <div className="empty-state-card" role="status">
          <p>{tr(language, 'jobFinder.empty.noResults')}</p>
          <div style={{ display: 'flex', gap: 8, justifyContent: 'center', flexWrap: 'wrap' }}>
            <button type="button" className="btn-secondary touch-44" onClick={resetFilters}>
              {tr(language, 'jobFinder.filters.clearAll')}
            </button>
            {!showNotEligible && (
              <button
                type="button"
                className="btn-secondary touch-44"
                onClick={() => setShowNotEligible(true)}
              >
                {tr(language, 'jobFinder.showNotEligibleToggle', { count: notEligibleCount })}
              </button>
            )}
          </div>
        </div>
      )}

      {/* Results List */}
      {loadState === 'ready' && filteredAndSorted.length > 0 && (
        <section aria-label={tr(language, 'jobFinder.defaultFeedHeading')}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
            <h2 style={{ margin: 0, fontSize: '1.08rem' }}>
              {tr(language, 'jobFinder.defaultFeedHeading')} ({filteredAndSorted.length})
            </h2>
          </div>

          <div className="jobs-list-grid">
            {visibleItems.map(({ job, evalResult }) => {
              const title = language === 'hi' && job.title.hi ? job.title.hi : job.title.en;
              const isSaved = tracker.bookmarkedIds.includes(job.id);
              const stage = tracker.trackerStages[job.id] ?? 'none';
              const verifiedDate = job.last_verified_at.slice(0, 10);

              const badgeClass =
                evalResult.status === 'eligible'
                  ? 'status-badge eligible'
                  : evalResult.status === 'maybe'
                    ? 'status-badge possible'
                    : evalResult.status === 'not_eligible'
                      ? 'status-badge ineligible'
                      : 'status-badge';

              const topReasons =
                evalResult.status === 'not_eligible'
                  ? evalResult.failedRules.slice(0, 2)
                  : evalResult.matchedRules.slice(0, 3);

              return (
                <article key={job.id} className="job-card">
                  <div className="job-card-top">
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, alignItems: 'center' }}>
                      <span className={badgeClass}>
                        {evalResult.status === 'eligible' && <CheckCircle2 size={14} aria-hidden="true" />}
                        {evalResult.status === 'maybe' && <HelpCircle size={14} aria-hidden="true" />}
                        {evalResult.status === 'not_eligible' && <XCircle size={14} aria-hidden="true" />}
                        {evalResult.status === 'manual_review' && <AlertTriangle size={14} aria-hidden="true" />}
                        <span>{tr(language, `jobFinder.status.${evalResult.status}`)}</span>
                      </span>
                      <span className="pill-chip">
                        {job.vacancies != null
                          ? tr(language, 'jobFinder.card.vacancies', {
                              count: job.vacancies.toLocaleString(language === 'hi' ? 'hi-IN' : 'en-IN')
                            })
                          : tr(language, 'jobFinder.card.vacanciesUnknown')}
                      </span>
                      {evalResult.daysLeft !== null && (
                        <span
                          className={`pill-chip ${evalResult.daysLeft <= 7 ? 'closing-chip' : ''}`}
                        >
                          {evalResult.daysLeft === 0
                            ? tr(language, 'jobFinder.card.closingToday')
                            : evalResult.daysLeft < 0
                              ? tr(language, 'jobFinder.card.expired')
                              : tr(language, 'jobFinder.card.daysLeft', { days: evalResult.daysLeft })}
                        </span>
                      )}
                    </div>

                    <button
                      type="button"
                      className={`btn-icon-44 ${isSaved ? 'saved' : ''}`}
                      aria-label={
                        isSaved
                          ? tr(language, 'jobFinder.card.bookmarkSaved')
                          : tr(language, 'jobFinder.card.bookmarkAdd')
                      }
                      aria-pressed={isSaved}
                      onClick={() => tracker.toggleBookmark(job.id)}
                    >
                      <Bookmark size={18} fill={isSaved ? 'currentColor' : 'none'} aria-hidden="true" />
                    </button>
                  </div>

                  <h3 className="job-card-title">{title}</h3>
                  <div className="job-card-org">
                    {job.organisation} •{' '}
                    {job.job_location_states.includes('all_india')
                      ? tr(language, 'jobFinder.filters.allStates')
                      : job.job_location_states.join(', ')}
                  </div>

                  {/* Match / Non-match bullets */}
                  {topReasons.length > 0 && (
                    <ul className="job-bullet-list compact">
                      {topReasons.map((reason) => (
                        <li key={reason}>{reason}</li>
                      ))}
                    </ul>
                  )}

                  {/* Missing detail jump button for Maybe */}
                  {evalResult.status === 'maybe' && evalResult.missingFields.length > 0 && (
                    <div className="missing-field-row" style={{ marginTop: 8 }}>
                      <span style={{ fontSize: '0.84rem' }}>
                        {evalResult.missingFields[0].label}
                      </span>
                      <button
                        type="button"
                        className="btn-outline-sm touch-44"
                        onClick={() =>
                          onEditProfile(PROFILE_STEP_INDEX[evalResult.missingFields[0].step])
                        }
                      >
                        {tr(language, 'jobFinder.card.addMissingBtn')}
                      </button>
                    </div>
                  )}

                  {/* Meta line: Fee, Last date, Source verification */}
                  <div className="job-card-meta">
                    <span>
                      {evalResult.userFeeInr === 0
                        ? tr(language, 'jobFinder.card.freeFee')
                        : evalResult.userFeeInr != null
                          ? tr(language, 'jobFinder.card.yourFee', { fee: evalResult.userFeeInr })
                          : ''}
                    </span>
                    <span>
                      {tr(language, 'jobFinder.card.lastDate', {
                        date: job.last_date ?? '—'
                      })}
                    </span>
                  </div>

                  <div className="job-source-row">
                    {evalResult.officialDomainVerified ? (
                      <span className="verified-badge">
                        <ShieldCheck size={13} aria-hidden="true" />
                        <span>{tr(language, 'jobFinder.card.verifiedBadge')}</span>
                      </span>
                    ) : (
                      <span className="status-badge ineligible">
                        <ShieldAlert size={13} aria-hidden="true" />
                        <span>{tr(language, 'jobFinder.card.unverifiedDomain')}</span>
                      </span>
                    )}
                    <span style={{ fontSize: '0.78rem', color: 'var(--ink-secondary)' }}>
                      {job.source_type === 'official'
                        ? tr(language, 'jobFinder.card.sourceOfficial', {
                            site: job.source_site,
                            date: verifiedDate
                          })
                        : tr(language, 'jobFinder.card.sourceAggregator', {
                            date: verifiedDate
                          })}
                    </span>
                  </div>

                  {/* Card Actions & Quick Tracker Select */}
                  <div className="job-card-actions">
                    <button
                      type="button"
                      className="btn-primary touch-44"
                      onClick={() => setActiveJobId(job.id)}
                    >
                      {tr(language, 'jobFinder.card.viewDetails')}
                    </button>

                    {evalResult.officialDomainVerified && (
                      <a
                        href={job.official_apply_url || job.official_notification_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn-secondary touch-44"
                        style={{ textDecoration: 'none' }}
                      >
                        <span>{tr(language, 'jobFinder.modal.officialApplyBtn')}</span>
                        <ExternalLink size={15} aria-hidden="true" />
                      </a>
                    )}

                    <select
                      aria-label={tr(language, 'jobFinder.modal.trackerTitle')}
                      className="form-select"
                      style={{ width: 'auto', minHeight: 44, padding: '6px 10px', fontSize: '0.85rem' }}
                      value={stage}
                      onChange={(e) => tracker.setTrackerStage(job.id, e.target.value as JobTrackerStage)}
                    >
                      <option value="none">{tr(language, 'jobFinder.trackerStatus.none')}</option>
                      <option value="not_started">{tr(language, 'jobFinder.trackerStatus.not_started')}</option>
                      <option value="in_progress">{tr(language, 'jobFinder.trackerStatus.in_progress')}</option>
                      <option value="applied">{tr(language, 'jobFinder.trackerStatus.applied')}</option>
                      <option value="admit_card">{tr(language, 'jobFinder.trackerStatus.admit_card')}</option>
                      <option value="result">{tr(language, 'jobFinder.trackerStatus.result')}</option>
                    </select>
                  </div>
                </article>
              );
            })}
          </div>

          {remainingCount > 0 && (
            <div style={{ display: 'flex', justifyContent: 'center', marginTop: 18 }}>
              <button
                type="button"
                className="btn-secondary touch-44"
                onClick={() => setVisibleLimit((n) => n + PAGE_SIZE)}
              >
                {tr(language, 'jobFinder.card.loadMore', { remaining: remainingCount })}
              </button>
            </div>
          )}
        </section>
      )}

      {/* Footer Disclaimer */}
      <footer className="job-footer-disclaimer">
        <p style={{ margin: 0 }}>{tr(language, 'jobFinder.footerDisclaimer')}</p>
      </footer>

      {/* Native Accessible Detail Modal */}
      <JobDetailModal
        job={activeJobItem?.job ?? null}
        evaluation={activeJobItem?.evalResult ?? null}
        language={language}
        isBookmarked={activeJobItem ? tracker.bookmarkedIds.includes(activeJobItem.job.id) : false}
        trackerStage={activeJobItem ? tracker.trackerStages[activeJobItem.job.id] ?? 'none' : 'none'}
        checkedDocs={activeJobItem ? tracker.checkedDocs[activeJobItem.job.id] ?? [] : []}
        onClose={() => {
          setActiveJobId(null);
          if (typeof window !== 'undefined' && window.location.search.includes('job=')) {
            const nextUrl = new URL(window.location.href);
            nextUrl.searchParams.delete('job');
            window.history.replaceState({}, '', nextUrl.toString());
          }
        }}
        onToggleBookmark={() => activeJobItem && tracker.toggleBookmark(activeJobItem.job.id)}
        onChangeStage={(st) => activeJobItem && tracker.setTrackerStage(activeJobItem.job.id, st)}
        onToggleDoc={(doc) => activeJobItem && tracker.toggleDocChecked(activeJobItem.job.id, doc)}
        onJumpToProfileStep={handleJumpStep}
      />
    </div>
  );
}
