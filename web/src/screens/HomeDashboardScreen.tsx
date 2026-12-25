import {
  ArrowRight,
  Bell,
  Briefcase,
  Building2,
  CheckCircle2,
  Clock,
  Edit3,
  GraduationCap,
  HeartHandshake,
  History,
  Home,
  Landmark,
  MapPin,
  Search,
  SlidersHorizontal,
  Sparkles,
  Sprout,
  Stethoscope,
  X
} from 'lucide-react';
import { useMemo, useRef, useState, type FormEvent } from 'react';
import type { NavRoute } from '../components/TopNavbar';
import { DisclaimerStrip, OpportunityCard } from '../components/YojanaComponents';
import { tr } from '../i18n';
import { AppStrings } from '../data/appStrings';
import { IndiaMasterData } from '../data/indiaMasterData';
import {
  computeAge,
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

const LISTING_PAGE_SIZE = 9;

interface CategoryDef {
  id: string;
  titleEn: string;
  titleHi: string;
  descEn: string;
  descHi: string;
  Icon: typeof Landmark;
  match: (m: MatchedOpportunity) => boolean;
  targetType: OpportunityType;
}

const CATEGORY_CATALOG: CategoryDef[] = [
  {
    id: 'agriculture',
    titleEn: 'Agriculture & Farmers',
    titleHi: 'कृषि एवं किसान',
    descEn: 'Crop income support, soil health, irrigation & machinery.',
    descHi: 'किसान सम्मान निधि, सिंचाई और फसल सहायता।',
    Icon: Sprout,
    targetType: 'GOVT_SCHEME',
    match: (m) => /agri|farm/i.test(m.opportunity.sectorTag)
  },
  {
    id: 'education',
    titleEn: 'Scholarships & Education',
    titleHi: 'छात्रवृत्ति एवं शिक्षा',
    descEn: 'Pre-matric, post-matric, merit-cum-means & PG grants.',
    descHi: 'स्कूल, कॉलेज, मेरिट और उच्च शिक्षा छात्रवृत्तियाँ।',
    Icon: GraduationCap,
    targetType: 'SCHOLARSHIP',
    match: (m) => m.opportunity.type === 'SCHOLARSHIP' || /edu|school|student/i.test(m.opportunity.sectorTag)
  },
  {
    id: 'housing',
    titleEn: 'Housing & Rural Dev',
    titleHi: 'आवास एवं ग्रामीण विकास',
    descEn: 'PMAY housing assistance, sanitation & basic utilities.',
    descHi: 'प्रधानमंत्री आवास और बुनियादी सुविधा योजनाएँ।',
    Icon: Home,
    targetType: 'GOVT_SCHEME',
    match: (m) => /housing|rural|sanitation|energy/i.test(m.opportunity.sectorTag)
  },
  {
    id: 'health',
    titleEn: 'Health & Insurance',
    titleHi: 'स्वास्थ्य एवं बीमा',
    descEn: 'Ayushman health cover, maternal & family protection.',
    descHi: 'आयुष्मान स्वास्थ्य कवर और जीवन बीमा योजनाएँ।',
    Icon: Stethoscope,
    targetType: 'GOVT_SCHEME',
    match: (m) => /health|maternal|insurance/i.test(m.opportunity.sectorTag)
  },
  {
    id: 'jobs',
    titleEn: 'Govt Recruitment & Skills',
    titleHi: 'सरकारी नौकरी एवं कौशल',
    descEn: 'Central/State exams, apprenticeships & vocational training.',
    descHi: 'केंद्र/राज्य भर्तियाँ, अप्रेंटिसशिप और कौशल प्रशिक्षण।',
    Icon: Briefcase,
    targetType: 'JOB',
    match: (m) => m.opportunity.type === 'JOB' || /skill|employ|youth/i.test(m.opportunity.sectorTag)
  },
  {
    id: 'finance',
    titleEn: 'Business & Microfinance',
    titleHi: 'व्यापार एवं स्वरोज़गार',
    descEn: 'Mudra loans, street vendor credit & women entrepreneurship.',
    descHi: 'मुद्रा लोन, स्वनिधि और महिला उद्यमिता सहायता।',
    Icon: Building2,
    targetType: 'GOVT_SCHEME',
    match: (m) => /business|finance|entrepreneur|msme|vendor/i.test(m.opportunity.sectorTag)
  },
  {
    id: 'welfare',
    titleEn: 'Women, Senior & Social Welfare',
    titleHi: 'महिला, वरिष्ठ व सामाजिक सुरक्षा',
    descEn: 'Pension support, disability grants & girl child schemes.',
    descHi: 'पेंशन, दिव्यांगजन सहायता और बालिका योजनाएँ।',
    Icon: HeartHandshake,
    targetType: 'GOVT_SCHEME',
    match: (m) => /social|pension|women|girl|disability/i.test(m.opportunity.sectorTag)
  }
];

export function HomeDashboardScreen({
  viewMode,
  language,
  profile,
  allMatched,
  filteredMatches,
  closingSoon,
  jobsFeedCount,
  savedIds,
  recentlyViewedIds,
  searchHistory,
  notifications,
  selectedType,
  selectedLevel,
  eligibleOnly,
  searchQuery,
  sortOption,
  onNavigate,
  onSelectType,
  onSelectLevel,
  onToggleEligibleOnly,
  onSearchChange,
  onCommitSearch,
  onClearSearchHistory,
  onSelectSort,
  onOpportunityClick,
  onToggleSave,
  onEditProfileClick,
  onNotificationsClick,
  onOpenMitraAi
}: {
  viewMode: 'home' | 'listing';
  language: AppLanguage;
  profile: UserProfile;
  allMatched: MatchedOpportunity[];
  filteredMatches: MatchedOpportunity[];
  closingSoon: MatchedOpportunity[];
  jobsFeedCount: number;
  savedIds: string[];
  recentlyViewedIds: string[];
  searchHistory: string[];
  notifications: AppNotificationItem[];
  selectedType: OpportunityType;
  selectedLevel: OpportunityLevel | null;
  eligibleOnly: boolean;
  searchQuery: string;
  sortOption: SortOption;
  onNavigate: (route: NavRoute) => void;
  onSelectType: (t: OpportunityType) => void;
  onSelectLevel: (l: OpportunityLevel | null) => void;
  onToggleEligibleOnly: () => void;
  onSearchChange: (q: string) => void;
  onCommitSearch: (q: string) => void;
  onClearSearchHistory: () => void;
  onSelectSort: (s: SortOption) => void;
  onOpportunityClick: (id: string) => void;
  onToggleSave: (opp: Opportunity) => void;
  onEditProfileClick: () => void;
  onNotificationsClick: () => void;
  onOpenMitraAi: () => void;
}) {
  const [heroInputFocused, setHeroInputFocused] = useState(false);
  const [stateFilter, setStateFilter] = useState('ALL');
  const [sectorFilter, setSectorFilter] = useState<string>('ALL');
  const [visibleLimit, setVisibleLimit] = useState(LISTING_PAGE_SIZE);

  const searchInputRef = useRef<HTMLInputElement>(null);
  const categoriesRef = useRef<HTMLElement>(null);
  const savedSet = new Set(savedIds);
  const age = computeAge(profile.dobIso);

  // Real platform metrics computed strictly from loaded catalog & jobs feed
  const totalSchemesCount = useMemo(
    () => allMatched.filter((m) => m.opportunity.type === 'GOVT_SCHEME').length,
    [allMatched]
  );
  const totalScholarshipsCount = useMemo(
    () => allMatched.filter((m) => m.opportunity.type === 'SCHOLARSHIP').length,
    [allMatched]
  );
  const distinctCategoriesCount = useMemo(() => {
    const s = new Set(allMatched.map((m) => m.opportunity.sectorTag));
    return s.size;
  }, [allMatched]);

  const categoryCards = useMemo(
    () =>
      CATEGORY_CATALOG.map((cat) => ({
        ...cat,
        count: allMatched.filter(cat.match).length
      })),
    [allMatched]
  );

  // Featured opportunities: top eligible/best-ranked mix of schemes, scholarships & jobs
  const featuredOpportunities = useMemo(() => {
    return [...allMatched]
      .filter((m) => m.result.status !== 'NOT_ELIGIBLE')
      .slice(0, 6);
  }, [allMatched]);

  const recentlyViewed = useMemo(() => {
    const map = new Map(allMatched.map((m) => [m.opportunity.id, m]));
    return recentlyViewedIds.map((id) => map.get(id)).filter(Boolean) as MatchedOpportunity[];
  }, [allMatched, recentlyViewedIds]);

  // Suggestions for hero autocomplete
  const liveSuggestions = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (q.length < 2) return [];
    return allMatched
      .filter((m) => {
        const hay = `${m.opportunity.titleEn} ${m.opportunity.titleHi} ${m.opportunity.sectorTag}`.toLowerCase();
        return hay.includes(q);
      })
      .slice(0, 5);
  }, [allMatched, searchQuery]);

  // Listing filtered by additional state & sector filters
  const listingItems = useMemo(() => {
    return filteredMatches.filter((m) => {
      if (stateFilter !== 'ALL') {
        const codes = m.opportunity.jobDetails?.location
          ? [m.opportunity.jobDetails.location]
          : m.opportunity.stateCodes;
        if (!codes.includes('ALL') && !codes.some((s) => s.toLowerCase().includes(stateFilter.toLowerCase()))) {
          return false;
        }
      }
      if (sectorFilter !== 'ALL') {
        const catDef = CATEGORY_CATALOG.find((c) => c.id === sectorFilter);
        if (catDef && !catDef.match(m)) return false;
      }
      return true;
    });
  }, [filteredMatches, sectorFilter, stateFilter]);

  const visibleListingItems = listingItems.slice(0, visibleLimit);
  const unreadCount = notifications.filter((n) => !n.read).length;

  function handleHeroSearchSubmit(e: FormEvent) {
    e.preventDefault();
    if (searchQuery.trim()) {
      onCommitSearch(searchQuery.trim());
    }
    setHeroInputFocused(false);
    onNavigate('schemes');
  }

  function handlePickCategory(cat: CategoryDef) {
    onSelectType(cat.targetType);
    setSectorFilter(cat.id);
    setVisibleLimit(LISTING_PAGE_SIZE);
    onNavigate(cat.targetType === 'SCHOLARSHIP' ? 'scholarships' : cat.targetType === 'JOB' ? 'jobs' : 'schemes');
  }

  const tabs: Array<{ type: OpportunityType; label: string; Icon: typeof Landmark }> = [
    { type: 'GOVT_SCHEME', label: AppStrings.tabGovtSchemes(language), Icon: Landmark },
    { type: 'SCHOLARSHIP', label: AppStrings.tabScholarships(language), Icon: GraduationCap },
    { type: 'JOB', label: AppStrings.t(language, 'Quick Jobs Summary', 'नौकरी सारांश'), Icon: Briefcase },
    { type: 'PRIVATE_SCHEME', label: AppStrings.tabPrivateCsr(language), Icon: HeartHandshake }
  ];

  const locationSummary = [profile.village, profile.district, profile.state].filter(Boolean).join(', ');

  // =========================================================
  // HOMEPAGE VIEW ('home')
  // =========================================================
  if (viewMode === 'home') {
    return (
      <div>
        {/* 1. Premium SaaS Hero Section */}
        <section className="hero-saas" aria-labelledby="hero-main-heading">
          <div className="hero-saas-inner">
            <div>
              <span className="hero-eyebrow">
                <Sparkles size={14} aria-hidden="true" />
                {AppStrings.t(
                  language,
                  'Personalised Indian Citizen Discovery Platform',
                  'व्यक्तिगत भारतीय नागरिक अवसर मंच'
                )}
              </span>

              <h1 id="hero-main-heading" className="hero-headline">
                {AppStrings.t(
                  language,
                  'Discover Opportunities. Unlock Your Future.',
                  'अवसर खोजें। अपना भविष्य संवारें।'
                )}
              </h1>

              <p className="hero-subheadline">
                {AppStrings.t(
                  language,
                  'Find government schemes, scholarships and opportunities designed to help you achieve more.',
                  'अपनी पात्रता के अनुसार सरकारी योजनाएँ, छात्रवृत्तियाँ और रोजगार अवसर एक ही मंच पर खोजें।'
                )}
              </p>

              {/* Prominent Search Bar with Suggestions & History */}
              <div className="hero-search-wrapper">
                <form className="hero-search-bar" onSubmit={handleHeroSearchSubmit}>
                  <Search size={20} style={{ color: 'var(--ink-secondary)', flexShrink: 0 }} aria-hidden="true" />
                  <input
                    ref={searchInputRef}
                    type="search"
                    className="hero-search-input"
                    value={searchQuery}
                    onFocus={() => setHeroInputFocused(true)}
                    onBlur={() => window.setTimeout(() => setHeroInputFocused(false), 180)}
                    onChange={(e) => onSearchChange(e.target.value)}
                    placeholder={AppStrings.t(
                      language,
                      'Search PM-KISAN, scholarships, UPSC jobs, housing...',
                      'PM-KISAN, छात्रवृत्ति, सरकारी नौकरी, आवास खोजें...'
                    )}
                    aria-label={AppStrings.t(language, 'Search schemes, scholarships and jobs', 'योजना, छात्रवृत्ति या नौकरी खोजें')}
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      className="icon-btn"
                      aria-label={AppStrings.t(language, 'Clear search', 'साफ़ करें')}
                      onClick={() => onSearchChange('')}
                    >
                      <X size={17} aria-hidden="true" />
                    </button>
                  )}
                  <button type="submit" className="btn-primary">
                    {AppStrings.t(language, 'Search', 'खोजें')}
                  </button>
                </form>

                {heroInputFocused && (liveSuggestions.length > 0 || searchHistory.length > 0) && (
                  <div className="search-suggestions-popover" role="listbox" aria-label="Search suggestions">
                    {liveSuggestions.map((m) => (
                      <button
                        key={m.opportunity.id}
                        type="button"
                        className="suggestion-row"
                        onMouseDown={() => onOpportunityClick(m.opportunity.id)}
                      >
                        <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                          <Search size={14} style={{ color: 'var(--primary)' }} aria-hidden="true" />
                          <span>{localizedTitle(m.opportunity, language)}</span>
                        </span>
                        <span className="pill-chip">{m.opportunity.sectorTag}</span>
                      </button>
                    ))}
                    {liveSuggestions.length === 0 && searchHistory.length > 0 && (
                      <>
                        <div style={{ display: 'flex', justifyContent: 'space-between', padding: '2px 8px', fontSize: '0.76rem', color: 'var(--ink-secondary)' }}>
                          <span>{AppStrings.t(language, 'Recent searches', 'हाल की खोजें')}</span>
                          <button
                            type="button"
                            onMouseDown={onClearSearchHistory}
                            style={{ border: 0, background: 'transparent', color: 'var(--primary)', cursor: 'pointer', fontSize: '0.76rem' }}
                          >
                            {AppStrings.t(language, 'Clear', 'हटाएँ')}
                          </button>
                        </div>
                        {searchHistory.map((term) => (
                          <button
                            key={term}
                            type="button"
                            className="suggestion-row"
                            onMouseDown={() => {
                              onSearchChange(term);
                              onNavigate('schemes');
                            }}
                          >
                            <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                              <History size={14} style={{ color: 'var(--ink-secondary)' }} aria-hidden="true" />
                              <span>{term}</span>
                            </span>
                          </button>
                        ))}
                      </>
                    )}
                  </div>
                )}
              </div>

              {/* Popular Search Categories */}
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 14, alignItems: 'center' }}>
                <span style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--ink-secondary)' }}>
                  {AppStrings.t(language, 'Popular:', 'लोकप्रिय:')}
                </span>
                {[
                  ['GOVT_SCHEME', 'agriculture', AppStrings.t(language, 'Agriculture', 'कृषि')],
                  ['SCHOLARSHIP', 'education', AppStrings.t(language, 'Scholarships', 'छात्रवृत्ति')],
                  ['JOB', 'jobs', AppStrings.t(language, 'Govt Jobs', 'सरकारी नौकरी')],
                  ['GOVT_SCHEME', 'housing', AppStrings.t(language, 'Housing', 'आवास')],
                  ['GOVT_SCHEME', 'health', AppStrings.t(language, 'Healthcare', 'स्वास्थ्य')]
                ].map(([typeCode, catId, label]) => (
                  <button
                    key={catId}
                    type="button"
                    className="pill-btn"
                    style={{ padding: '4px 12px', fontSize: '0.8rem' }}
                    onClick={() => {
                      const def = CATEGORY_CATALOG.find((c) => c.id === catId);
                      if (def) handlePickCategory(def);
                      else onSelectType(typeCode as OpportunityType);
                    }}
                  >
                    {label}
                  </button>
                ))}
              </div>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginTop: 22 }}>
                <button type="button" className="btn-primary" onClick={() => onNavigate('schemes')}>
                  <span>{AppStrings.t(language, 'Explore Schemes', 'योजनाएँ देखें')}</span>
                  <ArrowRight size={17} aria-hidden="true" />
                </button>
                <button type="button" className="btn-secondary" onClick={() => onNavigate('jobs')}>
                  <Briefcase size={17} aria-hidden="true" />
                  <span>{AppStrings.t(language, 'Browse Personalised Jobs', 'नौकरी खोजक खोलें')}</span>
                </button>
              </div>
            </div>

            {/* Right: Active Citizen Details Summary Card */}
            <aside className="hero-profile-card" aria-label={AppStrings.t(language, 'Your saved citizen details', 'आपका सहेजा विवरण')}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                <strong className="font-display" style={{ fontSize: '1.05rem' }}>
                  {AppStrings.t(language, `Hello, ${profile.fullName || 'Citizen'}`, `नमस्ते, ${profile.fullName || 'नागरिक'}`)}
                </strong>
                <button
                  type="button"
                  className="btn-outline-sm"
                  onClick={onEditProfileClick}
                  style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}
                >
                  <Edit3 size={13} aria-hidden="true" />
                  <span>{AppStrings.t(language, 'Edit Details', 'विवरण बदलें')}</span>
                </button>
              </div>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                <span className="pill-chip">
                  {age !== null ? AppStrings.t(language, `${age} yrs`, `${age} वर्ष`) : AppStrings.t(language, 'DOB needed', 'जन्म तिथि भरें')}
                </span>
                {profile.extractedProfile?.personal_basics.gender ? (
                  <span className="pill-chip">{tr(language, `options.gender.${profile.extractedProfile.personal_basics.gender}`)}</span>
                ) : (
                  profile.gender && <span className="pill-chip">{profile.gender}</span>
                )}
                {profile.extractedProfile?.education.highest_qualification ? (
                  <span className="pill-chip">{tr(language, `options.qualification.${profile.extractedProfile.education.highest_qualification}`)}</span>
                ) : (
                  profile.highestQualification && <span className="pill-chip">{profile.highestQualification}</span>
                )}
                {profile.category && <span className="pill-chip">{profile.category}</span>}
                {profile.extractedProfile?.location.area_type ? (
                  <span className="pill-chip">{tr(language, `options.area_type.${profile.extractedProfile.location.area_type}`)}</span>
                ) : (
                  profile.areaType && <span className="pill-chip">{profile.areaType}</span>
                )}
              </div>

              <div style={{ display: 'flex', alignItems: 'flex-start', gap: 6, fontSize: '0.86rem', color: 'var(--ink-secondary)' }}>
                <MapPin size={16} style={{ color: 'var(--primary)', flexShrink: 0, marginTop: 2 }} aria-hidden="true" />
                <span>
                  {locationSummary || AppStrings.t(language, 'Add Village, District & State for regional schemes', 'क्षेत्रीय योजनाओं के लिए गाँव, ज़िला और राज्य भरें')}
                </span>
              </div>

              <div style={{ borderBlockStart: '1px solid var(--outline)', paddingBlockStart: 10, display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                <span style={{ fontSize: '0.82rem', color: 'var(--ink-secondary)' }}>
                  {unreadCount > 0
                    ? AppStrings.t(language, `${unreadCount} active deadline alert(s)`, `${unreadCount} सक्रिय अलर्ट`)
                    : AppStrings.t(language, 'All rules matched locally', 'सभी नियम आपके डिवाइस पर जांचे गए')}
                </span>
                <button
                  type="button"
                  onClick={onNotificationsClick}
                  style={{ border: 0, background: 'transparent', color: 'var(--primary)', fontWeight: 700, fontSize: '0.82rem', cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: 4 }}
                >
                  <Bell size={14} aria-hidden="true" />
                  <span>{AppStrings.t(language, 'Alerts', 'अलर्ट')}</span>
                </button>
              </div>
            </aside>
          </div>
        </section>

        <div className="content-container" style={{ display: 'flex', flexDirection: 'column', gap: 36, paddingTop: 28 }}>
          {/* 2. Real Platform Statistics Section */}
          <section aria-label={AppStrings.t(language, 'Platform statistics', 'प्लेटफ़ॉर्म आँकड़े')}>
            <div className="stats-band">
              <button
                type="button"
                className="stat-card"
                onClick={() => {
                  onSelectType('GOVT_SCHEME');
                  onNavigate('schemes');
                }}
              >
                <div className="stat-icon-box" style={{ background: 'var(--civic-navy-container)', color: 'var(--primary)' }}>
                  <Landmark size={22} aria-hidden="true" />
                </div>
                <div>
                  <strong className="font-display" style={{ fontSize: '1.5rem', display: 'block', lineHeight: 1.1 }}>
                    {totalSchemesCount}
                  </strong>
                  <span style={{ fontSize: '0.84rem', color: 'var(--ink-secondary)', fontWeight: 600 }}>
                    {AppStrings.t(language, 'Govt Schemes', 'सरकारी योजनाएँ')}
                  </span>
                </div>
              </button>

              <button
                type="button"
                className="stat-card"
                onClick={() => {
                  onSelectType('SCHOLARSHIP');
                  onNavigate('scholarships');
                }}
              >
                <div className="stat-icon-box" style={{ background: 'var(--emerald-container)', color: 'var(--emerald)' }}>
                  <GraduationCap size={22} aria-hidden="true" />
                </div>
                <div>
                  <strong className="font-display" style={{ fontSize: '1.5rem', display: 'block', lineHeight: 1.1 }}>
                    {totalScholarshipsCount}
                  </strong>
                  <span style={{ fontSize: '0.84rem', color: 'var(--ink-secondary)', fontWeight: 600 }}>
                    {AppStrings.t(language, 'Scholarships', 'छात्रवृत्तियाँ')}
                  </span>
                </div>
              </button>

              <button
                type="button"
                className="stat-card"
                onClick={() => onNavigate('jobs')}
              >
                <div className="stat-icon-box" style={{ background: 'var(--accent-soft)', color: 'var(--on-accent-container)' }}>
                  <Briefcase size={22} aria-hidden="true" />
                </div>
                <div>
                  <strong className="font-display" style={{ fontSize: '1.5rem', display: 'block', lineHeight: 1.1 }}>
                    {jobsFeedCount}
                  </strong>
                  <span style={{ fontSize: '0.84rem', color: 'var(--ink-secondary)', fontWeight: 600 }}>
                    {AppStrings.t(language, 'Active Jobs', 'सक्रिय नौकरियाँ')}
                  </span>
                </div>
              </button>

              <button
                type="button"
                className="stat-card"
                onClick={() => categoriesRef.current?.scrollIntoView({ behavior: 'smooth' })}
              >
                <div className="stat-icon-box" style={{ background: 'var(--surface-variant)', color: 'var(--ink)' }}>
                  <CheckCircle2 size={22} aria-hidden="true" />
                </div>
                <div>
                  <strong className="font-display" style={{ fontSize: '1.5rem', display: 'block', lineHeight: 1.1 }}>
                    {distinctCategoriesCount}
                  </strong>
                  <span style={{ fontSize: '0.84rem', color: 'var(--ink-secondary)', fontWeight: 600 }}>
                    {AppStrings.t(language, 'Sectors Covered', 'कुल श्रेणियाँ')}
                  </span>
                </div>
              </button>
            </div>
          </section>

          {/* 3. Closing Soon Strip */}
          {closingSoon.length > 0 && (
            <section aria-labelledby="closing-soon-heading">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12, gap: 8, flexWrap: 'wrap' }}>
                <div>
                  <h2 id="closing-soon-heading" className="font-display" style={{ fontSize: '1.25rem', fontWeight: 800 }}>
                    {AppStrings.t(language, 'Deadlines Closing Soon', 'शीघ्र समाप्त होने वाली तिथियाँ')}
                  </h2>
                  <p style={{ fontSize: '0.88rem', color: 'var(--ink-secondary)' }}>
                    {AppStrings.t(language, 'Apply before official application windows close.', 'आवेदन बंद होने से पहले लाभ उठाएँ।')}
                  </p>
                </div>
                <button
                  type="button"
                  className="btn-outline-sm"
                  onClick={() => {
                    onSelectSort('CLOSEST_DEADLINE');
                    onNavigate('schemes');
                  }}
                >
                  {AppStrings.t(language, 'View all deadlines →', 'सभी अंतिम तिथियाँ →')}
                </button>
              </div>
              <div className="closing-strip">
                {closingSoon.map((m) => (
                  <button
                    key={m.opportunity.id}
                    type="button"
                    className="closing-card"
                    onClick={() => onOpportunityClick(m.opportunity.id)}
                  >
                    <span className="pill-chip closing-chip" style={{ alignSelf: 'flex-start' }}>
                      <Clock size={12} style={{ marginRight: 4 }} aria-hidden="true" />
                      {AppStrings.t(
                        language,
                        `${m.daysUntilDeadline ?? 0}d left • ${m.opportunity.deadlineIso}`,
                        `${m.daysUntilDeadline ?? 0} दिन शेष`
                      )}
                    </span>
                    <strong className="font-display" style={{ fontSize: '0.96rem', lineHeight: 1.35 }}>
                      {localizedTitle(m.opportunity, language)}
                    </strong>
                    <span style={{ fontSize: '0.86rem', fontWeight: 700, color: 'var(--emerald)' }}>
                      {localizedBenefitAmount(m.opportunity, language)}
                    </span>
                  </button>
                ))}
              </div>
            </section>
          )}

          {/* 4. Categories Directory */}
          <section ref={categoriesRef} id="categories-section" aria-labelledby="categories-heading">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14, flexWrap: 'wrap', gap: 8 }}>
              <div>
                <h2 id="categories-heading" className="font-display" style={{ fontSize: '1.25rem', fontWeight: 800 }}>
                  {AppStrings.t(language, 'Browse by Category', 'श्रेणी के अनुसार खोजें')}
                </h2>
                <p style={{ fontSize: '0.88rem', color: 'var(--ink-secondary)' }}>
                  {AppStrings.t(language, 'Jump straight into welfare sectors tailored to your needs.', 'अपनी आवश्यकता के अनुसार क्षेत्र चुनें।')}
                </p>
              </div>
            </div>

            <div className="categories-grid">
              {categoryCards.map((cat) => {
                const Icon = cat.Icon;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    className="category-card"
                    onClick={() => handlePickCategory(cat)}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%' }}>
                      <div className="stat-icon-box" style={{ background: 'var(--civic-navy-container)', color: 'var(--primary)', width: 40, height: 40 }}>
                        <Icon size={20} aria-hidden="true" />
                      </div>
                      <span className="pill-chip">
                        {cat.count} {AppStrings.t(language, 'items', 'विकल्प')}
                      </span>
                    </div>
                    <strong className="font-display" style={{ fontSize: '1rem' }}>
                      {language === 'hi' ? cat.titleHi : cat.titleEn}
                    </strong>
                    <p style={{ fontSize: '0.84rem', color: 'var(--ink-secondary)', lineHeight: 1.5 }}>
                      {language === 'hi' ? cat.descHi : cat.descEn}
                    </p>
                  </button>
                );
              })}
            </div>
          </section>

          {/* 5. Featured Opportunities Matched for Profile */}
          <section aria-labelledby="featured-heading">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14, flexWrap: 'wrap', gap: 10 }}>
              <div>
                <h2 id="featured-heading" className="font-display" style={{ fontSize: '1.25rem', fontWeight: 800 }}>
                  {AppStrings.t(language, 'Recommended Opportunities for You', 'आपके लिए प्रमुख योजनाएँ व अवसर')}
                </h2>
                <p style={{ fontSize: '0.88rem', color: 'var(--ink-secondary)' }}>
                  {AppStrings.t(language, 'Matched against your DOB, Gender, Qualification, Caste & Location.', 'आपकी आयु, लिंग, योग्यता, श्रेणी और स्थान के अनुसार।')}
                </p>
              </div>
              <button
                type="button"
                className="btn-secondary"
                onClick={() => {
                  setSectorFilter('ALL');
                  onNavigate('schemes');
                }}
              >
                <span>{AppStrings.t(language, 'Explore All Opportunities', 'सभी अवसर देखें')}</span>
                <ArrowRight size={16} aria-hidden="true" />
              </button>
            </div>

            <div className="cards-grid">
              {featuredOpportunities.map((m) => (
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
          </section>

          {/* 6. Recently Viewed Strip */}
          {recentlyViewed.length > 0 && (
            <section aria-labelledby="recent-heading">
              <h2 id="recent-heading" className="font-display" style={{ fontSize: '1.15rem', fontWeight: 800, marginBottom: 10 }}>
                {AppStrings.t(language, 'Recently Viewed', 'हाल ही में देखे गए')}
              </h2>
              <div className="closing-strip">
                {recentlyViewed.map((m) => (
                  <button
                    key={m.opportunity.id}
                    type="button"
                    className="closing-card"
                    onClick={() => onOpportunityClick(m.opportunity.id)}
                  >
                    <span className="pill-chip" style={{ alignSelf: 'flex-start' }}>{m.opportunity.sectorTag}</span>
                    <strong className="font-display" style={{ fontSize: '0.94rem', lineHeight: 1.35 }}>
                      {localizedTitle(m.opportunity, language)}
                    </strong>
                    <span style={{ fontSize: '0.84rem', fontWeight: 700, color: 'var(--primary)' }}>
                      {localizedBenefitAmount(m.opportunity, language)}
                    </span>
                  </button>
                ))}
              </div>
            </section>
          )}

          {/* 7. Mitra AI Helper Callout */}
          <button
            type="button"
            className="card"
            onClick={onOpenMitraAi}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 14,
              flexWrap: 'wrap',
              textAlign: 'start',
              cursor: 'pointer',
              background: 'var(--civic-navy-container)',
              borderColor: 'color-mix(in srgb, var(--primary) 30%, transparent)'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
              <div
                style={{
                  width: 44,
                  height: 44,
                  borderRadius: 12,
                  background: 'var(--primary)',
                  color: '#ffffff',
                  display: 'grid',
                  placeItems: 'center',
                  flexShrink: 0
                }}
              >
                <Sparkles size={21} aria-hidden="true" />
              </div>
              <div>
                <strong className="font-display" style={{ display: 'block', fontSize: '1.02rem' }}>
                  {AppStrings.t(language, 'Have questions about documents or rules?', 'दस्तावेज़ या नियमों में कोई शंका है?')}
                </strong>
                <span style={{ fontSize: '0.88rem', color: 'var(--ink-secondary)' }}>
                  {AppStrings.t(
                    language,
                    'Ask Mitra AI for clear explanations in English or Hindi.',
                    'मित्र AI से सरल हिंदी या अंग्रेज़ी में स्पष्ट जानकारी पाएँ।'
                  )}
                </span>
              </div>
            </div>
            <span className="btn-primary" style={{ pointerEvents: 'none' }}>
              {AppStrings.t(language, 'Open Mitra AI', 'मित्र AI खोलें')}
            </span>
          </button>

          <DisclaimerStrip language={language} />
        </div>
      </div>
    );
  }

  // =========================================================
  // SCHEME & OPPORTUNITY LISTING VIEW ('listing')
  // =========================================================
  return (
    <div className="content-container" style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h1 className="font-display" style={{ fontSize: '1.5rem', fontWeight: 800 }}>
            {selectedType === 'SCHOLARSHIP'
              ? AppStrings.t(language, 'Government & Merit Scholarships', 'सरकारी और मेधा छात्रवृत्तियाँ')
              : AppStrings.t(language, 'Explore Schemes & Opportunities', 'सरकारी योजनाएँ व अवसर खोजें')}
          </h1>
          <p style={{ fontSize: '0.9rem', color: 'var(--ink-secondary)', marginTop: 4 }}>
            {AppStrings.t(
              language,
              `Filtered using your profile: ${locationSummary || 'All India'} • ${profile.category || 'Any Caste'} • ${profile.highestQualification || 'Any Qualification'}`,
              `आपकी प्रोफ़ाइल: ${locationSummary || 'अखिल भारतीय'} • ${profile.category || 'कोई भी श्रेणी'} • ${profile.highestQualification || 'कोई भी शिक्षा'}`
            )}
          </p>
        </div>

        <button type="button" className="btn-secondary" onClick={onEditProfileClick}>
          <Edit3 size={16} aria-hidden="true" />
          <span>{AppStrings.t(language, 'Update Details', 'विवरण बदलें')}</span>
        </button>
      </div>

      {/* Category Tabs */}
      <div role="tablist" aria-label={AppStrings.t(language, 'Opportunity types', 'अवसर प्रकार')} className="tabs-row">
        {tabs.map((tab) => {
          const selected = selectedType === tab.type;
          const Icon = tab.Icon;
          return (
            <button
              key={tab.type}
              type="button"
              role="tab"
              aria-selected={selected}
              className="tab-btn"
              onClick={() => {
                onSelectType(tab.type);
                setSectorFilter('ALL');
                setVisibleLimit(LISTING_PAGE_SIZE);
              }}
            >
              <Icon size={17} aria-hidden="true" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Filter & Search Panel */}
      <div className="job-controls-card" style={{ marginBottom: 0 }}>
        <search>
          <form onSubmit={(e) => { e.preventDefault(); if (searchQuery.trim()) onCommitSearch(searchQuery.trim()); }} style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <div className="search-input-wrap">
              <Search size={18} className="search-icon" aria-hidden="true" />
              <input
                type="search"
                className="text-input search-input-padded"
                placeholder={AppStrings.t(language, 'Search scheme name, ministry, sector...', 'योजना नाम, विभाग या विषय खोजें...')}
                value={searchQuery}
                onChange={(e) => {
                  onSearchChange(e.target.value);
                  setVisibleLimit(LISTING_PAGE_SIZE);
                }}
              />
            </div>

            <select
              aria-label={AppStrings.t(language, 'Filter by State', 'राज्य चुनें')}
              className="select-input"
              style={{ width: 'auto', minInlineSize: 180 }}
              value={stateFilter}
              onChange={(e) => {
                setStateFilter(e.target.value);
                setVisibleLimit(LISTING_PAGE_SIZE);
              }}
            >
              <option value="ALL">{AppStrings.t(language, 'All States & UT', 'सभी राज्य व केंद्र शासित')}</option>
              {IndiaMasterData.states.map((st) => (
                <option key={st} value={st}>{st}</option>
              ))}
            </select>

            <select
              aria-label={AppStrings.t(language, 'Filter by Category Sector', 'श्रेणी चुनें')}
              className="select-input"
              style={{ width: 'auto', minInlineSize: 170 }}
              value={sectorFilter}
              onChange={(e) => {
                setSectorFilter(e.target.value);
                setVisibleLimit(LISTING_PAGE_SIZE);
              }}
            >
              <option value="ALL">{AppStrings.t(language, 'All Categories', 'सभी श्रेणियाँ')}</option>
              {CATEGORY_CATALOG.map((c) => (
                <option key={c.id} value={c.id}>
                  {language === 'hi' ? c.titleHi : c.titleEn}
                </option>
              ))}
            </select>
          </form>
        </search>

        <div className="job-toggles-row">
          <div className="chip-row">
            <button type="button" className="filter-chip" aria-pressed={eligibleOnly} onClick={onToggleEligibleOnly}>
              {AppStrings.t(language, 'Eligible Only', 'केवल पात्र')}
            </button>
            <button type="button" className="filter-chip" aria-pressed={selectedLevel === 'CENTRAL'} onClick={() => onSelectLevel(selectedLevel === 'CENTRAL' ? null : 'CENTRAL')}>
              {AppStrings.t(language, 'Central', 'केंद्र सरकार')}
            </button>
            <button type="button" className="filter-chip" aria-pressed={selectedLevel === 'STATE'} onClick={() => onSelectLevel(selectedLevel === 'STATE' ? null : 'STATE')}>
              {AppStrings.t(language, 'State', 'राज्य सरकार')}
            </button>
            <button
              type="button"
              className="filter-chip"
              aria-pressed={sortOption === 'HIGHEST_BENEFIT'}
              onClick={() => onSelectSort(sortOption === 'HIGHEST_BENEFIT' ? 'BEST_MATCH' : 'HIGHEST_BENEFIT')}
            >
              <SlidersHorizontal size={14} aria-hidden="true" />
              {AppStrings.t(language, 'Highest Benefit', 'अधिकतम लाभ')}
            </button>
            <button
              type="button"
              className="filter-chip"
              aria-pressed={sortOption === 'CLOSEST_DEADLINE'}
              onClick={() => onSelectSort(sortOption === 'CLOSEST_DEADLINE' ? 'BEST_MATCH' : 'CLOSEST_DEADLINE')}
            >
              <Clock size={14} aria-hidden="true" />
              {AppStrings.t(language, 'Closing Soon', 'जल्द बंद होने वाली')}
            </button>
          </div>

          <span style={{ fontSize: '0.86rem', color: 'var(--ink-secondary)', fontWeight: 600 }}>
            {AppStrings.t(language, `${listingItems.length} opportunities`, `${listingItems.length} अवसर उपलब्ध`)}
          </span>
        </div>
      </div>

      {/* Results Grid + Pagination */}
      {visibleListingItems.length === 0 ? (
        <div className="empty-state-card">
          <h3 className="font-display" style={{ fontSize: '1.12rem', fontWeight: 700, marginBottom: 6 }}>
            {AppStrings.t(language, 'No matching opportunities found', 'कोई मेल खाता अवसर नहीं मिला')}
          </h3>
          <p style={{ fontSize: '0.9rem', color: 'var(--ink-secondary)', marginBottom: 14 }}>
            {AppStrings.t(
              language,
              'Try resetting state/category filters or turning off "Eligible Only".',
              'फ़िल्टर बदलें या "केवल पात्र" बंद करके पुनः देखें।'
            )}
          </p>
          <button
            type="button"
            className="btn-secondary"
            onClick={() => {
              onSearchChange('');
              setStateFilter('ALL');
              setSectorFilter('ALL');
              onSelectLevel(null);
              if (eligibleOnly) onToggleEligibleOnly();
            }}
          >
            {AppStrings.t(language, 'Reset All Filters', 'सभी फ़िल्टर हटाएँ')}
          </button>
        </div>
      ) : (
        <>
          <div className="cards-grid">
            {visibleListingItems.map((m) => (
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

          {visibleLimit < listingItems.length && (
            <div style={{ display: 'flex', justifyContent: 'center' }}>
              <button
                type="button"
                className="btn-secondary"
                onClick={() => setVisibleLimit((n) => n + LISTING_PAGE_SIZE)}
              >
                {AppStrings.t(
                  language,
                  `Load more (${listingItems.length - visibleLimit} remaining)`,
                  `और देखें (${listingItems.length - visibleLimit} शेष)`
                )}
              </button>
            </div>
          )}
        </>
      )}

      <DisclaimerStrip language={language} />
    </div>
  );
}
