import { Bookmark, Briefcase, Home, Landmark, User } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Footer } from './components/Footer';
import { TopNavbar, type NavRoute } from './components/TopNavbar';
import { AppStrings } from './data/appStrings';
import type { JobFeedEnvelope } from './domain/jobTypes';
import { AboutScreen } from './screens/AboutScreen';
import { AuthWelcomeScreen } from './screens/AuthWelcomeScreen';
import { HomeDashboardScreen } from './screens/HomeDashboardScreen';
import { JobFinderScreen } from './screens/JobFinderScreen';
import { MitraChatScreen } from './screens/MitraChatScreen';
import { OpportunityDetailScreen } from './screens/OpportunityDetailScreen';
import { ProfileWizardScreen } from './screens/ProfileWizardScreen';
import {
  AdminStudioScreen,
  EligibilityTesterScreen,
  NotificationsScreen,
  SettingsAndMoreScreen
} from './screens/SettingsAndAdminScreens';
import { TrackerAndSavedScreen } from './screens/TrackerAndSavedScreen';
import { useYojanaStore } from './state/useYojanaStore';

type SubScreen = 'none' | 'detail' | 'edit_profile' | 'notifications' | 'rule_tester' | 'admin_studio';

function getInitialDeepLinkedJobId(): string | null {
  if (typeof window === 'undefined') return null;
  const params = new URLSearchParams(window.location.search);
  return params.get('job');
}

export function App() {
  const store = useYojanaStore();
  const [deepLinkedJobId] = useState<string | null>(getInitialDeepLinkedJobId);
  const [activeRoute, setActiveRoute] = useState<NavRoute>(() => (deepLinkedJobId ? 'jobs' : 'home'));
  const [guestBrowseMode, setGuestBrowseMode] = useState<boolean>(() => Boolean(deepLinkedJobId));
  const [subScreen, setSubScreen] = useState<SubScreen>('none');
  const [selectedOppId, setSelectedOppId] = useState<string | null>(null);
  const [jobsFeedCount, setJobsFeedCount] = useState<number>(24);

  const { persisted } = store;
  const lang = persisted.language;

  useEffect(() => {
    fetch('./data/jobs.json')
      .then((r) => (r.ok ? r.json() : null))
      .then((data: JobFeedEnvelope | null) => {
        if (data && Array.isArray(data.jobs)) {
          setJobsFeedCount(data.jobs.filter((j) => j.status !== 'expired').length);
        }
      })
      .catch(() => {
        // fallback retains seeded count
      });
  }, []);

  const openProfileDetails = () => {
    setSubScreen('edit_profile');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const navigateTo = (route: NavRoute) => {
    setSubScreen('none');
    if (route === 'schemes') {
      store.setSelectedType('GOVT_SCHEME');
    } else if (route === 'scholarships') {
      store.setSelectedType('SCHOLARSHIP');
    }
    setActiveRoute(route);
    window.scrollTo({ top: 0, behavior: 'smooth' });
    if (route === 'categories') {
      window.setTimeout(() => {
        document.getElementById('categories-section')?.scrollIntoView({ behavior: 'smooth' });
      }, 60);
    }
  };

  const openOpportunityDetail = (oppId: string) => {
    store.markRecentlyViewed(oppId);
    setSelectedOppId(oppId);
    setSubScreen('detail');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Subscreen: Details Entry / Edit Profile
  if (subScreen === 'edit_profile') {
    return (
      <>
        <ProfileWizardScreen
          initialProfile={persisted.profile}
          language={lang}
          isFirstTimeOnboarding={!persisted.profile.onboardingCompleted}
          onLanguageChange={store.setLanguage}
          onSaveProfile={(updated) => {
            if (!persisted.signedIn) {
              store.signInCitizen(updated.fullName || 'Citizen', updated.mobile || '', updated);
            } else {
              store.saveProfile(updated);
            }
            setGuestBrowseMode(false);
            setSubScreen('none');
            setActiveRoute((prev) => (prev === 'jobs' ? 'jobs' : 'home'));
          }}
          onCancel={() => setSubScreen('none')}
        />
        {store.toast && (
          <div className="toast-banner" role="status" aria-live="polite">
            {store.toast}
          </div>
        )}
      </>
    );
  }

  // Unauthenticated Guest Browse (e.g. direct ?job=... deep link or Explore Guest CTA)
  if (!persisted.signedIn && !guestBrowseMode) {
    return (
      <>
        <AuthWelcomeScreen
          language={lang}
          onSelectLanguage={store.setLanguage}
          onContinueCitizen={(fullName, mobile) => {
            store.signInCitizen(fullName, mobile);
          }}
          onBrowseJobsGuest={() => {
            setGuestBrowseMode(true);
            setActiveRoute('home');
          }}
        />
        {store.toast && (
          <div className="toast-banner" role="status" aria-live="polite">
            {store.toast}
          </div>
        )}
      </>
    );
  }

  // First-time onboarding after OTP verification (only when signed in & not guest)
  if (persisted.signedIn && !persisted.profile.onboardingCompleted && !guestBrowseMode) {
    return (
      <>
        <ProfileWizardScreen
          initialProfile={persisted.profile}
          language={lang}
          isFirstTimeOnboarding
          onLanguageChange={store.setLanguage}
          onSaveProfile={(updated) => {
            store.saveProfile(updated);
            setActiveRoute('home');
          }}
        />
        {store.toast && (
          <div className="toast-banner" role="status" aria-live="polite">
            {store.toast}
          </div>
        )}
      </>
    );
  }

  // Subscreen: 8-Section Scheme Details View
  if (subScreen === 'detail' && selectedOppId) {
    const matched = store.allMatched.find((m) => m.opportunity.id === selectedOppId);
    if (matched) {
      const relatedOpportunities = store.allMatched
        .filter(
          (m) =>
            m.opportunity.id !== matched.opportunity.id &&
            (m.opportunity.type === matched.opportunity.type ||
              m.opportunity.sectorTag === matched.opportunity.sectorTag) &&
            m.result.status !== 'NOT_ELIGIBLE'
        )
        .slice(0, 3);

      return (
        <>
          <OpportunityDetailScreen
            matched={matched}
            relatedOpportunities={relatedOpportunities}
            language={lang}
            isSaved={persisted.savedIds.includes(matched.opportunity.id)}
            trackedApp={persisted.applications[matched.opportunity.id]}
            simplifyStatus={store.simplifyStates[matched.opportunity.id] ?? { kind: 'idle' }}
            onBack={() => setSubScreen('none')}
            onOpenRelated={(relId) => openOpportunityDetail(relId)}
            onToggleSave={() => store.toggleSaved(matched.opportunity)}
            onToggleDocument={(docId) => store.toggleDocumentChecked(matched.opportunity.id, docId)}
            onUpdateStatus={(st) => store.updateApplicationStatus(matched.opportunity.id, st)}
            onEditProfile={openProfileDetails}
            onRequestSimplify={() => store.simplifyOpportunity(matched.opportunity)}
            onAskMitraAi={() => {
              store.setFocusedOppId(matched.opportunity.id);
              setSubScreen('none');
              setActiveRoute('mitra');
            }}
            onShareToast={store.showToast}
          />
          {store.toast && (
            <div className="toast-banner" role="status" aria-live="polite">
              {store.toast}
            </div>
          )}
        </>
      );
    }
  }

  if (subScreen === 'notifications') {
    return (
      <NotificationsScreen
        notifications={store.notifications}
        language={lang}
        onMarkRead={store.markNotificationRead}
        onOpenOpportunity={(oppId) => openOpportunityDetail(oppId)}
        onBack={() => setSubScreen('none')}
      />
    );
  }

  if (subScreen === 'rule_tester') {
    return (
      <EligibilityTesterScreen
        catalog={store.combinedCatalog}
        language={lang}
        onOpenOpportunity={(oppId) => openOpportunityDetail(oppId)}
        onBack={() => setSubScreen('none')}
      />
    );
  }

  if (subScreen === 'admin_studio') {
    return (
      <AdminStudioScreen
        language={lang}
        onPublish={(opp) => {
          store.publishCustomOpportunity(opp);
          setSubScreen('none');
          setActiveRoute('schemes');
        }}
        onBack={() => setSubScreen('none')}
      />
    );
  }

  const unreadCount = store.notifications.filter((n) => !n.read).length;
  const mobileNavItems: Array<{ id: NavRoute; label: string; Icon: typeof Home }> = [
    { id: 'home', label: AppStrings.t(lang, 'Home', 'होम'), Icon: Home },
    { id: 'schemes', label: AppStrings.t(lang, 'Schemes', 'योजनाएँ'), Icon: Landmark },
    { id: 'jobs', label: AppStrings.t(lang, 'Jobs', 'नौकरियाँ'), Icon: Briefcase },
    { id: 'tracker', label: AppStrings.t(lang, 'Saved', 'सेव'), Icon: Bookmark },
    { id: 'profile', label: AppStrings.t(lang, 'Profile', 'प्रोफ़ाइल'), Icon: User }
  ];

  const focusedOpportunity =
    store.allMatched.find((m) => m.opportunity.id === store.focusedOppId) ?? null;

  return (
    <div className="app-shell">
      <TopNavbar
        activeRoute={activeRoute}
        language={lang}
        darkMode={persisted.darkMode}
        unreadCount={unreadCount}
        savedCount={persisted.savedIds.length}
        userName={persisted.profile.fullName}
        onNavigate={navigateTo}
        onQuickSearch={() => {
          setActiveRoute('schemes');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onToggleLanguage={store.setLanguage}
        onToggleDarkMode={store.toggleDarkMode}
        onOpenNotifications={() => setSubScreen('notifications')}
      />

      <main className="app-main">
        {(activeRoute === 'home' ||
          activeRoute === 'categories' ||
          activeRoute === 'schemes' ||
          activeRoute === 'scholarships') && (
          <HomeDashboardScreen
            viewMode={activeRoute === 'home' || activeRoute === 'categories' ? 'home' : 'listing'}
            language={lang}
            profile={persisted.profile}
            allMatched={store.allMatched}
            filteredMatches={store.filteredMatches}
            closingSoon={store.closingSoon}
            jobsFeedCount={jobsFeedCount}
            savedIds={persisted.savedIds}
            recentlyViewedIds={persisted.recentlyViewedIds}
            searchHistory={persisted.searchHistory}
            notifications={store.notifications}
            selectedType={store.selectedType}
            selectedLevel={store.selectedLevel}
            eligibleOnly={store.eligibleOnly}
            searchQuery={store.searchQuery}
            sortOption={store.sortOption}
            onNavigate={navigateTo}
            onSelectType={store.setSelectedType}
            onSelectLevel={store.setSelectedLevel}
            onToggleEligibleOnly={() => store.setEligibleOnly((v) => !v)}
            onSearchChange={store.setSearchQuery}
            onCommitSearch={store.recordSearchHistory}
            onClearSearchHistory={store.clearSearchHistory}
            onSelectSort={store.setSortOption}
            onOpportunityClick={openOpportunityDetail}
            onToggleSave={store.toggleSaved}
            onEditProfileClick={openProfileDetails}
            onNotificationsClick={() => setSubScreen('notifications')}
            onOpenMitraAi={() => navigateTo('mitra')}
          />
        )}

        {activeRoute === 'jobs' && (
          <JobFinderScreen
            language={lang}
            profile={persisted.profile}
            initialJobId={deepLinkedJobId}
            onSelectLanguage={store.setLanguage}
            onEditProfile={openProfileDetails}
            onDeleteAllData={() => {
              store.deleteAllUserData();
              setGuestBrowseMode(false);
            }}
            onToast={store.showToast}
          />
        )}

        {activeRoute === 'about' && (
          <AboutScreen
            language={lang}
            onNavigate={navigateTo}
            onEditDetails={openProfileDetails}
          />
        )}

        {activeRoute === 'tracker' && (
          <TrackerAndSavedScreen
            language={lang}
            allMatched={store.allMatched}
            savedIds={persisted.savedIds}
            applications={persisted.applications}
            onOpportunityClick={openOpportunityDetail}
            onToggleSave={store.toggleSaved}
            onUpdateApplication={store.updateApplicationStatus}
            onRemoveApplication={store.removeApplication}
          />
        )}

        {activeRoute === 'mitra' && (
          <MitraChatScreen
            language={lang}
            messages={store.chatMessages}
            chatStatus={store.chatStatus}
            focusedOpportunity={focusedOpportunity}
            onClearFocus={() => store.setFocusedOppId(null)}
            onSendMessage={store.sendChatMessage}
            onClearChat={store.clearChat}
          />
        )}

        {activeRoute === 'profile' && (
          <SettingsAndMoreScreen
            language={lang}
            darkMode={persisted.darkMode}
            profile={persisted.profile}
            userEmail={persisted.profile.mobile ? `+91 ${persisted.profile.mobile}` : persisted.userEmail}
            notifications={store.notifications}
            geminiApiKey={persisted.geminiApiKey}
            onSelectLanguage={store.setLanguage}
            onToggleDarkMode={store.toggleDarkMode}
            onEditProfile={openProfileDetails}
            onOpenNotifications={() => setSubScreen('notifications')}
            onOpenRuleTester={() => setSubScreen('rule_tester')}
            onOpenAdminStudio={() => setSubScreen('admin_studio')}
            onSetGeminiKey={store.setGeminiApiKey}
            onExportDataJson={store.exportUserDataJson}
            onDeleteAccountData={() => {
              store.deleteAllUserData();
              setGuestBrowseMode(false);
            }}
            onSignOut={() => {
              store.signOut();
              setGuestBrowseMode(false);
            }}
          />
        )}
      </main>

      <Footer language={lang} onNavigate={navigateTo} />

      {/* Mobile Bottom Navigation */}
      <nav className="app-bottom-nav" aria-label="Bottom navigation">
        {mobileNavItems.map((item) => {
          const Icon = item.Icon;
          const active = activeRoute === item.id;
          return (
            <button
              key={item.id}
              type="button"
              className="nav-item-btn"
              aria-current={active ? 'page' : undefined}
              onClick={() => navigateTo(item.id)}
            >
              <span className="nav-item-pill">
                <Icon size={20} aria-hidden="true" />
              </span>
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>

      {store.toast && (
        <div className="toast-banner" role="status" aria-live="polite">
          {store.toast}
        </div>
      )}
    </div>
  );
}
