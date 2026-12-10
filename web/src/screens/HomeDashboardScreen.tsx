import {
  Bell,
  Briefcase,
  GraduationCap,
  HeartHandshake,
  Landmark,
  Moon,
  Search,
  SlidersHorizontal,
  Sparkles,
  Sun,
  X
} from 'lucide-react';
import { useRef, type KeyboardEvent } from 'react';
import {
  DisclaimerStrip,
  LanguageTogglePill,
  OpportunityCard
} from '../components/YojanaComponents';
import { AppStrings } from '../data/appStrings';
import {
  computeCompletenessPercent,
  computeMissingOptionalCount,
  localizedBenefitAmount,
  localizedTitle,
  type AppLanguage,
  type AppNotificationItem,
  type MatchedOpportunity,
  type Opportunity,
  type OpportunityLevel,
  type OpportunityType,
  type UserProfile
} from '../domain/types';
import type { SortOption } from '../state/useYojanaStore';

export function HomeDashboardScreen({
  language,
  darkMode,
  profile,
  filteredMatches,
  closingSoon,
  eligibleSchemeCount,
  eligibleScholarshipCount,
  eligibleJobCount,
  savedIds,
  notifications,
  selectedType,
  selectedLevel,
  eligibleOnly,
  searchQuery,
  sortOption,
  onSelectLanguage,
  onToggleDarkMode,
  onSelectType,
  onSelectLevel,
  onToggleEligibleOnly,
  onSearchChange,
  onSelectSort,
  onOpportunityClick,
  onToggleSave,
  onEditProfileClick,
  onNotificationsClick,
  onOpenMitraAi
}: {
  language: AppLanguage;
  darkMode: boolean;
  profile: UserProfile;
  filteredMatches: MatchedOpportunity[];
  closingSoon: MatchedOpportunity[];
  eligibleSchemeCount: number;
  eligibleScholarshipCount: number;
  eligibleJobCount: number;
  savedIds: string[];
  notifications: AppNotificationItem[];
  selectedType: OpportunityType;
  selectedLevel: OpportunityLevel | null;
  eligibleOnly: boolean;
  searchQuery: string;
  sortOption: SortOption;
  onSelectLanguage: (lang: AppLanguage) => void;
  onToggleDarkMode: () => void;
  onSelectType: (t: OpportunityType) => void;
  onSelectLevel: (l: OpportunityLevel | null) => void;
  onToggleEligibleOnly: () => void;
  onSearchChange: (q: string) => void;
  onSelectSort: (s: SortOption) => void;
  onOpportunityClick: (id: string) => void;
  onToggleSave: (opp: Opportunity) => void;
  onEditProfileClick: () => void;
  onNotificationsClick: () => void;
  onOpenMitraAi: () => void;
}) {
  const unreadCount = notifications.filter((n) => !n.read).length;
  const completeness = computeCompletenessPercent(profile);
  const missingOpt = computeMissingOptionalCount(profile);
  const savedSet = new Set(savedIds);
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const tabs: Array<{ type: OpportunityType; label: string; Icon: typeof Landmark }> = [
    { type: 'GOVT_SCHEME', label: AppStrings.tabGovtSchemes(language), Icon: Landmark },
    { type: 'SCHOLARSHIP', label: AppStrings.tabScholarships(language), Icon: GraduationCap },
    { type: 'JOB', label: AppStrings.tabJobs(language), Icon: Briefcase },
    { type: 'PRIVATE_SCHEME', label: AppStrings.tabPrivateCsr(language), Icon: HeartHandshake }
  ];

  const profileSummary = [
    profile.state,
    profile.category,
    profile.occupation
  ]
    .filter(Boolean)
    .join(' • ');

  function handleTabKeyDown(e: KeyboardEvent<HTMLButtonElement>, idx: number) {
    let nextIdx = idx;
    if (e.key === 'ArrowRight') nextIdx = (idx + 1) % tabs.length;
    else if (e.key === 'ArrowLeft') nextIdx = (idx - 1 + tabs.length) % tabs.length;
    else if (e.key === 'Home') nextIdx = 0;
    else if (e.key === 'End') nextIdx = tabs.length - 1;
    else return;

    e.preventDefault();
    const nextTab = tabs[nextIdx];
    onSelectType(nextTab.type);
    const btn = tabRefs.current[nextIdx];
    btn?.focus();
    btn?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  }

  return (
    <div>
      {/* 1. Warm Civic Navy Hero Header */}
      <header className="hero-header">
        <div className="hero-inner">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
            <div>
              <h1 className="font-display" style={{ fontSize: '1.3rem', fontWeight: 800 }}>
                {AppStrings.t(
                  language,
                  `Namaste, ${profile.fullName || 'Citizen'}`,
                  `नमस्ते, ${profile.fullName || 'नागरिक'}`
                )}
              </h1>
              <p style={{ fontSize: '0.86rem', color: 'rgb(255 255 255 / 0.82)' }}>
                {profileSummary ||
                  AppStrings.t(
                    language,
                    'Complete profile for exact matches',
                    'सटीक मिलान के लिए प्रोफ़ाइल भरें'
                  )}
              </p>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <LanguageTogglePill
                language={language}
                onToggle={onSelectLanguage}
                darkSurface
              />
              <button
                type="button"
                className="icon-btn"
                style={{ color: '#ffffff' }}
                aria-label={AppStrings.t(language, 'Toggle dark theme', 'थीम बदलें')}
                onClick={onToggleDarkMode}
              >
                {darkMode ? <Sun size={20} aria-hidden="true" /> : <Moon size={20} aria-hidden="true" />}
              </button>
              <button
                type="button"
                className="icon-btn"
                style={{ color: '#ffffff', position: 'relative' }}
                aria-label={AppStrings.t(language, 'Notifications', 'सूचनाएँ')}
                onClick={onNotificationsClick}
              >
                <Bell size={20} aria-hidden="true" />
                {unreadCount > 0 && (
                  <span
                    style={{
                      position: 'absolute',
                      insetBlockStart: 4,
                      insetInlineEnd: 4,
                      minInlineSize: 18,
                      blockSize: 18,
                      borderRadius: 999,
                      background: 'var(--saffron)',
                      color: '#ffffff',
                      fontSize: '0.72rem',
                      fontWeight: 800,
                      display: 'grid',
                      placeItems: 'center',
                      paddingInline: 4
                    }}
                  >
                    {unreadCount}
                  </span>
                )}
              </button>
            </div>
          </div>

          <div className="metrics-grid">
            <button
              type="button"
              className="metric-tile"
              onClick={() => onSelectType('GOVT_SCHEME')}
            >
              <Landmark size={18} style={{ color: '#fbbf24' }} aria-hidden="true" />
              <span className="metric-count">{eligibleSchemeCount}</span>
              <span style={{ fontSize: '0.8rem', color: 'rgb(255 255 255 / 0.86)' }}>
                {AppStrings.t(language, 'Schemes', 'योजनाएँ')}
              </span>
            </button>
            <button
              type="button"
              className="metric-tile"
              onClick={() => onSelectType('SCHOLARSHIP')}
            >
              <GraduationCap size={18} style={{ color: '#6ee7b7' }} aria-hidden="true" />
              <span className="metric-count">{eligibleScholarshipCount}</span>
              <span style={{ fontSize: '0.8rem', color: 'rgb(255 255 255 / 0.86)' }}>
                {AppStrings.t(language, 'Scholarships', 'छात्रवृत्ति')}
              </span>
            </button>
            <button
              type="button"
              className="metric-tile"
              onClick={() => onSelectType('JOB')}
            >
              <Briefcase size={18} style={{ color: '#93c5fd' }} aria-hidden="true" />
              <span className="metric-count">{eligibleJobCount}</span>
              <span style={{ fontSize: '0.8rem', color: 'rgb(255 255 255 / 0.86)' }}>
                {AppStrings.t(language, 'Jobs', 'नौकरियाँ')}
              </span>
            </button>
          </div>

          {completeness < 95 && (
            <button
              type="button"
              onClick={onEditProfileClick}
              style={{
                width: '100%',
                textAlign: 'start',
                padding: 12,
                borderRadius: 14,
                background: 'rgb(255 255 255 / 0.12)',
                border: '1px solid rgb(255 255 255 / 0.22)',
                color: '#ffffff',
                cursor: 'pointer',
                display: 'flex',
                flexDirection: 'column',
                gap: 6
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', width: '100%', fontSize: '0.86rem', fontWeight: 700 }}>
                <span>
                  {AppStrings.t(
                    language,
                    `Profile Strength: ${completeness}%`,
                    `प्रोफ़ाइल पूर्णता: ${completeness}%`
                  )}
                </span>
                <span style={{ color: '#fcd34d' }}>
                  {AppStrings.t(language, 'Update ->', 'अपडेट करें ->')}
                </span>
              </div>
              <progress
                value={completeness}
                max={100}
                style={{ width: '100%', height: 6, accentColor: '#fbbf24' }}
              />
              {missingOpt > 0 && (
                <span style={{ fontSize: '0.82rem', color: 'rgb(255 255 255 / 0.86)' }}>
                  {AppStrings.completeProfileNudge(language, missingOpt)}
                </span>
              )}
            </button>
          )}
        </div>
      </header>

      <div className="content-container" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        {/* 2. Closing Soon Strip */}
        {closingSoon.length > 0 && (
          <section aria-labelledby="closing-soon-heading">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
              <h2 id="closing-soon-heading" className="font-display" style={{ fontSize: '1.08rem', fontWeight: 800 }}>
                {AppStrings.t(language, 'Closing Soon', 'जल्द बंद होने वाली')}
              </h2>
              <span
                className="badge-pill"
                style={{ background: 'var(--saffron-soft)', color: 'var(--on-saffron-container)' }}
              >
                {AppStrings.t(language, 'Action Needed', 'शीघ्र आवेदन करें')}
              </span>
            </div>
            <div className="closing-strip">
              {closingSoon.map((m) => (
                <button
                  key={m.opportunity.id}
                  type="button"
                  className="closing-card"
                  onClick={() => onOpportunityClick(m.opportunity.id)}
                >
                  <span
                    className="badge-pill"
                    style={{
                      background: 'var(--saffron-soft)',
                      color: 'var(--on-saffron-container)',
                      alignSelf: 'flex-start'
                    }}
                  >
                    {AppStrings.t(
                      language,
                      `${m.daysUntilDeadline ?? 0} days left • ${m.opportunity.deadlineIso}`,
                      `${m.daysUntilDeadline ?? 0} दिन शेष`
                    )}
                  </span>
                  <strong className="font-display" style={{ fontSize: '0.95rem', lineHeight: 1.3 }}>
                    {localizedTitle(m.opportunity, language)}
                  </strong>
                  <span style={{ fontSize: '0.84rem', fontWeight: 700, color: 'var(--emerald)' }}>
                    {localizedBenefitAmount(m.opportunity, language)}
                  </span>
                </button>
              ))}
            </div>
          </section>
        )}

        {/* 3. Category Tabs (accessible tablist with border underline) */}
        <div
          role="tablist"
          aria-label={AppStrings.t(language, 'Opportunity categories', 'अवसर श्रेणियाँ')}
          className="tabs-row"
        >
          {tabs.map((tab, idx) => {
            const selected = selectedType === tab.type;
            const Icon = tab.Icon;
            return (
              <button
                key={tab.type}
                ref={(el) => {
                  tabRefs.current[idx] = el;
                }}
                type="button"
                role="tab"
                id={`cat-tab-${tab.type}`}
                aria-selected={selected}
                tabIndex={selected ? 0 : -1}
                className="tab-btn"
                onClick={(e) => {
                  onSelectType(tab.type);
                  e.currentTarget.scrollIntoView({ block: 'nearest', inline: 'nearest' });
                }}
                onKeyDown={(e) => handleTabKeyDown(e, idx)}
              >
                <Icon size={17} aria-hidden="true" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* 4. Search & Filters */}
        <search>
          <form
            onSubmit={(e) => e.preventDefault()}
            style={{ display: 'flex', flexDirection: 'column', gap: 10 }}
          >
            <div style={{ position: 'relative' }}>
              <label htmlFor="search-opportunities" className="visually-hidden">
                {AppStrings.t(language, 'Search opportunities', 'योजनाएँ खोजें')}
              </label>
              <Search
                size={18}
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
                id="search-opportunities"
                type="search"
                className="text-input"
                style={{ paddingInlineStart: 42, paddingInlineEnd: searchQuery ? 44 : 14 }}
                placeholder={AppStrings.t(
                  language,
                  'Search PM-KISAN, scholarship, SSC, farmer...',
                  'योजना, छात्रवृत्ति या नौकरी खोजें...'
                )}
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                autoCorrect="off"
                autoCapitalize="none"
                spellCheck={false}
              />
              {searchQuery && (
                <button
                  type="button"
                  className="icon-btn"
                  aria-label={AppStrings.t(language, 'Clear search', 'खोज साफ़ करें')}
                  onClick={() => onSearchChange('')}
                  style={{
                    position: 'absolute',
                    insetInlineEnd: 4,
                    insetBlockStart: '50%',
                    transform: 'translateY(-50%)'
                  }}
                >
                  <X size={18} aria-hidden="true" />
                </button>
              )}
            </div>

            <div className="chip-row">
              <button
                type="button"
                className="filter-chip"
                aria-pressed={eligibleOnly}
                onClick={onToggleEligibleOnly}
              >
                {AppStrings.t(language, 'Eligible Only', 'केवल पात्र')}
              </button>
              <button
                type="button"
                className="filter-chip"
                aria-pressed={selectedLevel === 'CENTRAL'}
                onClick={() => onSelectLevel(selectedLevel === 'CENTRAL' ? null : 'CENTRAL')}
              >
                {AppStrings.t(language, 'Central', 'केंद्र')}
              </button>
              <button
                type="button"
                className="filter-chip"
                aria-pressed={selectedLevel === 'STATE'}
                onClick={() => onSelectLevel(selectedLevel === 'STATE' ? null : 'STATE')}
              >
                {AppStrings.t(language, 'State', 'राज्य')}
              </button>
              <button
                type="button"
                className="filter-chip"
                aria-pressed={sortOption === 'HIGHEST_BENEFIT'}
                onClick={() =>
                  onSelectSort(
                    sortOption === 'HIGHEST_BENEFIT' ? 'BEST_MATCH' : 'HIGHEST_BENEFIT'
                  )
                }
              >
                <SlidersHorizontal size={15} aria-hidden="true" />
                {AppStrings.t(language, 'Highest Benefit', 'अधिकतम लाभ')}
              </button>
            </div>
          </form>
        </search>

        {/* 5. Mitra AI Banner */}
        <button
          type="button"
          className="card"
          onClick={onOpenMitraAi}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 12,
            textAlign: 'start',
            cursor: 'pointer',
            background: 'color-mix(in srgb, var(--emerald-container) 48%, var(--surface))',
            borderColor: 'color-mix(in srgb, var(--emerald) 35%, transparent)'
          }}
        >
          <div
            style={{
              width: 42,
              height: 42,
              borderRadius: '50%',
              background: 'var(--emerald)',
              color: '#ffffff',
              display: 'grid',
              placeItems: 'center',
              flexShrink: 0
            }}
          >
            <Sparkles size={20} aria-hidden="true" />
          </div>
          <div>
            <strong className="font-display" style={{ display: 'block', fontSize: '0.96rem' }}>
              {AppStrings.t(
                language,
                'Confused about documents or rules?',
                'दस्तावेज़ या नियमों में उलझन है?'
              )}
            </strong>
            <span style={{ fontSize: '0.86rem', color: 'var(--ink-secondary)' }}>
              {AppStrings.t(
                language,
                'Ask Mitra AI to explain any scheme in simple Hindi or English.',
                'किसी भी योजना को सरल हिंदी या अंग्रेज़ी में समझें।'
              )}
            </span>
          </div>
        </button>

        {/* 6. Opportunity List Panel */}
        <div role="tabpanel" aria-labelledby={`cat-tab-${selectedType}`}>
          {filteredMatches.length === 0 ? (
            <div className="card" style={{ textAlign: 'center', padding: 28 }}>
              <h3 className="font-display" style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: 6 }}>
                {AppStrings.t(
                  language,
                  'No matches for current filters',
                  'इस फ़िल्टर के लिए कोई मिलान नहीं'
                )}
              </h3>
              <p style={{ fontSize: '0.9rem', color: 'var(--ink-secondary)' }}>
                {AppStrings.t(
                  language,
                  "Try turning off 'Eligible Only' or clearing search.",
                  "'केवल पात्र' फ़िल्टर हटाएँ या खोज साफ़ करें।"
                )}
              </p>
            </div>
          ) : (
            <div className="cards-grid">
              {filteredMatches.map((m) => (
                <OpportunityCard
                  key={m.opportunity.id}
                  matched={m}
                  language={language}
                  isSaved={savedSet.has(m.opportunity.id)}
                  onClick={() => onOpportunityClick(m.opportunity.id)}
                  onToggleSave={() => onToggleSave(m.opportunity)}
                />
              ))}
            </div>
          )}
        </div>

        {/* 7. Bottom Transparent Disclaimer */}
        <DisclaimerStrip language={language} />
      </div>
    </div>
  );
}
