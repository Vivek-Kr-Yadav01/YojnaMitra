import {
  Bell,
  Bookmark,
  Briefcase,
  Compass,
  GraduationCap,
  Home,
  Info,
  Landmark,
  LayoutGrid,
  Menu,
  Moon,
  Search,
  Sparkles,
  Sun,
  UserCheck,
  X
} from 'lucide-react';
import { useState } from 'react';
import { LanguageTogglePill } from './YojanaComponents';
import { AppStrings } from '../data/appStrings';
import type { AppLanguage } from '../domain/types';

export type NavRoute =
  | 'home'
  | 'schemes'
  | 'scholarships'
  | 'jobs'
  | 'categories'
  | 'about'
  | 'tracker'
  | 'mitra'
  | 'profile';

export function TopNavbar({
  activeRoute,
  language,
  darkMode,
  unreadCount,
  savedCount,
  userName,
  onNavigate,
  onQuickSearch,
  onToggleLanguage,
  onToggleDarkMode,
  onOpenNotifications
}: {
  activeRoute: NavRoute;
  language: AppLanguage;
  darkMode: boolean;
  unreadCount: number;
  savedCount: number;
  userName: string;
  onNavigate: (route: NavRoute) => void;
  onQuickSearch: () => void;
  onToggleLanguage: (lang: AppLanguage) => void;
  onToggleDarkMode: () => void;
  onOpenNotifications: () => void;
}) {
  const [drawerOpen, setDrawerOpen] = useState(false);

  const primaryLinks: Array<{ id: NavRoute; label: string; Icon: typeof Home }> = [
    { id: 'home', label: AppStrings.t(language, 'Home', 'होम'), Icon: Home },
    { id: 'schemes', label: AppStrings.t(language, 'Schemes', 'सरकारी योजनाएँ'), Icon: Landmark },
    { id: 'scholarships', label: AppStrings.t(language, 'Scholarships', 'छात्रवृत्ति'), Icon: GraduationCap },
    { id: 'jobs', label: AppStrings.t(language, 'Jobs', 'नौकरियाँ'), Icon: Briefcase },
    { id: 'categories', label: AppStrings.t(language, 'Categories', 'श्रेणियाँ'), Icon: LayoutGrid },
    { id: 'about', label: AppStrings.t(language, 'About Us', 'हमारे बारे में'), Icon: Info }
  ];

  const handleNav = (route: NavRoute) => {
    setDrawerOpen(false);
    onNavigate(route);
  };

  return (
    <header className="top-navbar">
      <div className="top-navbar-inner">
        <button
          type="button"
          className="brand-btn"
          onClick={() => handleNav('home')}
        >
          <img
            src="./images/yojana-icon.jpg"
            alt="YojanaMitra"
            className="brand-logo-mark"
          />
          <div>
            <span className="font-display" style={{ fontWeight: 800, fontSize: '1.04rem', display: 'block', color: 'var(--ink)' }}>
              YojanaMitra
            </span>
            <span className="brand-sub" style={{ fontSize: '0.72rem', color: 'var(--ink-secondary)', display: 'block' }}>
              {AppStrings.t(language, 'Citizen Platform', 'नागरिक सेवा मंच')}
            </span>
          </div>
        </button>

        <nav className="navbar-links" aria-label={AppStrings.t(language, 'Main navigation', 'मुख्य नेविगेशन')}>
          {primaryLinks.map((item) => {
            const Icon = item.Icon;
            return (
              <button
                key={item.id}
                type="button"
                className="nav-link-btn"
                aria-current={activeRoute === item.id ? 'page' : undefined}
                onClick={() => handleNav(item.id)}
              >
                <Icon size={16} strokeWidth={1.9} aria-hidden="true" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="navbar-actions">
          <button
            type="button"
            className="icon-btn desktop-only-pill"
            aria-label={AppStrings.t(language, 'Search opportunities', 'खोजें')}
            title={AppStrings.t(language, 'Search', 'खोजें')}
            onClick={() => {
              setDrawerOpen(false);
              onQuickSearch();
            }}
          >
            <Search size={19} strokeWidth={1.9} aria-hidden="true" />
          </button>

          <button
            type="button"
            className="icon-btn desktop-only-pill"
            aria-label={AppStrings.t(language, 'Toggle theme', 'थीम बदलें')}
            title={AppStrings.t(language, 'Toggle theme', 'थीम बदलें')}
            onClick={onToggleDarkMode}
          >
            {darkMode ? <Sun size={19} strokeWidth={1.9} aria-hidden="true" /> : <Moon size={19} strokeWidth={1.9} aria-hidden="true" />}
          </button>

          <button
            type="button"
            className="icon-btn"
            style={{ position: 'relative' }}
            aria-label={AppStrings.t(language, 'Notifications', 'सूचनाएँ')}
            title={AppStrings.t(language, 'Notifications', 'सूचनाएँ')}
            onClick={onOpenNotifications}
          >
            <Bell size={19} strokeWidth={1.9} aria-hidden="true" />
            {unreadCount > 0 && (
              <span
                style={{
                  position: 'absolute',
                  insetBlockStart: 4,
                  insetInlineEnd: 4,
                  minInlineSize: 16,
                  blockSize: 16,
                  borderRadius: 999,
                  background: 'var(--primary)',
                  color: '#ffffff',
                  fontSize: '0.68rem',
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

          <button
            type="button"
            className="btn-secondary desktop-only-pill"
            style={{ minBlockSize: 38, padding: '5px 11px', fontSize: '0.84rem' }}
            onClick={() => handleNav('tracker')}
          >
            <Bookmark size={15} aria-hidden="true" />
            <span>{savedCount}</span>
          </button>

          <LanguageTogglePill language={language} onToggle={onToggleLanguage} />

          <button
            type="button"
            className="btn-secondary desktop-only-pill"
            style={{ minBlockSize: 38, padding: '5px 12px', fontSize: '0.84rem' }}
            aria-current={activeRoute === 'profile' ? 'page' : undefined}
            onClick={() => handleNav('profile')}
          >
            <UserCheck size={15} aria-hidden="true" />
            <span>{userName ? userName.split(' ')[0] : AppStrings.t(language, 'Profile', 'प्रोफ़ाइल')}</span>
          </button>

          <button
            type="button"
            className="icon-btn hamburger-btn"
            aria-expanded={drawerOpen}
            aria-label={AppStrings.t(language, 'Toggle navigation menu', 'मेनू खोलें या बंद करें')}
            onClick={() => setDrawerOpen((v) => !v)}
          >
            {drawerOpen ? <X size={21} aria-hidden="true" /> : <Menu size={21} aria-hidden="true" />}
          </button>
        </div>
      </div>

      {drawerOpen && (
        <div className="mobile-drawer" role="region" aria-label="Mobile menu">
          {primaryLinks.map((item) => {
            const Icon = item.Icon;
            return (
              <button
                key={item.id}
                type="button"
                className="mobile-drawer-link"
                aria-current={activeRoute === item.id ? 'page' : undefined}
                onClick={() => handleNav(item.id)}
              >
                <Icon size={18} aria-hidden="true" />
                <span>{item.label}</span>
              </button>
            );
          })}
          <button
            type="button"
            className="mobile-drawer-link"
            aria-current={activeRoute === 'tracker' ? 'page' : undefined}
            onClick={() => handleNav('tracker')}
          >
            <Bookmark size={18} aria-hidden="true" />
            <span>{AppStrings.t(language, `Saved & Tracker (${savedCount})`, `सेव व ट्रैकर (${savedCount})`)}</span>
          </button>
          <button
            type="button"
            className="mobile-drawer-link"
            aria-current={activeRoute === 'mitra' ? 'page' : undefined}
            onClick={() => handleNav('mitra')}
          >
            <Sparkles size={18} aria-hidden="true" />
            <span>{AppStrings.navMitraAi(language)}</span>
          </button>
          <button
            type="button"
            className="mobile-drawer-link"
            onClick={() => {
              setDrawerOpen(false);
              onQuickSearch();
            }}
          >
            <Search size={18} aria-hidden="true" />
            <span>{AppStrings.t(language, 'Search Opportunities', 'खोजें')}</span>
          </button>
          <button
            type="button"
            className="mobile-drawer-link"
            onClick={onToggleDarkMode}
          >
            {darkMode ? <Sun size={18} aria-hidden="true" /> : <Moon size={18} aria-hidden="true" />}
            <span>{darkMode ? AppStrings.t(language, 'Light Theme', 'लाइट थीम') : AppStrings.t(language, 'Dark Theme', 'डार्क थीम')}</span>
          </button>
          <button
            type="button"
            className="mobile-drawer-link"
            aria-current={activeRoute === 'profile' ? 'page' : undefined}
            onClick={() => handleNav('profile')}
          >
            <Compass size={18} aria-hidden="true" />
            <span>{AppStrings.t(language, 'My Profile & Settings', 'मेरी प्रोफ़ाइल और सेटिंग्स')}</span>
          </button>
        </div>
      )}
    </header>
  );
}
