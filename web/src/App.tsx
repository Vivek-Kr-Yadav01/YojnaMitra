import { Briefcase, CheckSquare, Compass, Sparkles, User } from 'lucide-react';
import { useState } from 'react';
import { AppStrings } from './data/appStrings';
import { tr } from './i18n';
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

type MainTab = 'discover' | 'jobs' | 'tracker' | 'mitra' | 'profile';
type SubScreen = 'none' | 'detail' | 'edit_profile' | 'notifications' | 'rule_tester' | 'admin_studio';

function getInitialDeepLinkedJobId(): string | null {
  if (typeof window === 'undefined') return null;
  const params = new URLSearchParams(window.location.search);
  return params.get('job');
}

export function App() {
  const store = useYojanaStore();
  const [deepLinkedJobId] = useState<string | null>(getInitialDeepLinkedJobId);
  const [mainTab, setMainTab] = useState<MainTab>(() => (deepLinkedJobId ? 'jobs' : 'discover'));
  const [guestJobsMode, setGuestJobsMode] = useState<boolean>(() => Boolean(deepLinkedJobId));
  const [subScreen, setSubScreen] = useState<SubScreen>('none');
  const [wizardInitialStep, setWizardInitialStep] = useState<number>(0);
  const [selectedOppId, setSelectedOppId] = useState<string | null>(null);

  const { persisted } = store;
  const lang = persisted.language;

  const openProfileWizardAt = (stepIdx = 0) => {
    setWizardInitialStep(stepIdx);
    setSubScreen('edit_profile');
  };

  if (subScreen === 'edit_profile') {
    return (
      <>
        <ProfileWizardScreen
          initialProfile={persisted.profile}
          language={lang}
          isFirstTimeOnboarding={!persisted.profile.onboardingCompleted}
          initialStep={wizardInitialStep}
          onLanguageChange={store.setLanguage}
          onSaveProfile={(updated) => {
            if (!persisted.signedIn) {
              store.signInCitizen(updated.fullName || 'Citizen', '', updated);
            } else {
              store.saveProfile(updated);
            }
            setGuestJobsMode(false);
            setSubScreen('none');
            setMainTab((prev) => (prev === 'jobs' ? 'jobs' : 'discover'));
          }}
          onSaveLater={() => {
            store.showToast(
              lang === 'hi'
                ? 'प्रगति ब्राउज़र में सहेजी गई। आप कभी भी यहीं से जारी रख सकते हैं।'
                : 'Progress saved in your browser. You can resume anytime.'
            );
            setSubScreen('none');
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

  if (guestJobsMode && (!persisted.signedIn || !persisted.profile.onboardingCompleted)) {
    return (
      <>
        <main className="app-main" style={{ marginInlineStart: 0 }}>
          <JobFinderScreen
            language={lang}
            profile={persisted.profile}
            initialJobId={deepLinkedJobId}
            onSelectLanguage={store.setLanguage}
            onEditProfile={(stepIdx) => openProfileWizardAt(stepIdx ?? 0)}
            onDeleteAllData={() => {
              store.deleteAllUserData();
              setGuestJobsMode(false);
            }}
            onToast={store.showToast}
          />
        </main>
        {store.toast && (
          <div className="toast-banner" role="status" aria-live="polite">
            {store.toast}
          </div>
        )}
      </>
    );
  }

  if (!persisted.signedIn) {
    return (
      <AuthWelcomeScreen
        language={lang}
        onSelectLanguage={store.setLanguage}
        onContinueCitizen={() => store.signInCitizen('Citizen', '')}
        onUseQuickDemo={(preset) => store.signInCitizen(preset.fullName, '', preset)}
        onBrowseJobsGuest={() => {
          setGuestJobsMode(true);
          setMainTab('jobs');
        }}
      />
    );
  }

  if (!persisted.profile.onboardingCompleted) {
    return (
      <>
        <ProfileWizardScreen
          initialProfile={persisted.profile}
          language={lang}
          isFirstTimeOnboarding
          onLanguageChange={store.setLanguage}
          onSaveProfile={(updated) => store.saveProfile(updated)}
          onSaveLater={() => {
            store.showToast(
              lang === 'hi'
                ? 'प्रगति ब्राउज़र में सहेजी गई। आप कभी भी यहीं से जारी रख सकते हैं।'
                : 'Progress saved in your browser. You can resume anytime.'
            );
            store.signOut();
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

  if (subScreen === 'detail' && selectedOppId) {
    const matched = store.allMatched.find((m) => m.opportunity.id === selectedOppId);
    if (matched) {
      return (
        <>
          <OpportunityDetailScreen
            matched={matched}
            language={lang}
            isSaved={persisted.savedIds.includes(matched.opportunity.id)}
            trackedApp={persisted.applications[matched.opportunity.id]}
            simplifyStatus={store.simplifyStates[matched.opportunity.id] ?? { kind: 'idle' }}
            onBack={() => setSubScreen('none')}
            onToggleSave={() => store.toggleSaved(matched.opportunity)}
            onToggleDocument={(docId) => store.toggleDocumentChecked(matched.opportunity.id, docId)}
            onUpdateStatus={(st) => store.updateApplicationStatus(matched.opportunity.id, st)}
            onEditProfile={() => setSubScreen('edit_profile')}
            onRequestSimplify={() => store.simplifyOpportunity(matched.opportunity)}
            onAskMitraAi={() => {
              store.setFocusedOppId(matched.opportunity.id);
              setSubScreen('none');
              setMainTab('mitra');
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
        onOpenOpportunity={(oppId) => {
          setSelectedOppId(oppId);
          setSubScreen('detail');
        }}
        onBack={() => setSubScreen('none')}
      />
    );
  }

  if (subScreen === 'rule_tester') {
    return (
      <EligibilityTesterScreen
        catalog={store.combinedCatalog}
        language={lang}
        onOpenOpportunity={(oppId) => {
          setSelectedOppId(oppId);
          setSubScreen('detail');
        }}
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
          setMainTab('discover');
        }}
        onBack={() => setSubScreen('none')}
      />
    );
  }

  const navItems: Array<{ id: MainTab; label: string; Icon: typeof Compass }> = [
    { id: 'discover', label: AppStrings.navHome(lang), Icon: Compass },
    { id: 'jobs', label: tr(lang, 'jobFinder.navTab'), Icon: Briefcase },
    { id: 'tracker', label: AppStrings.navApplications(lang), Icon: CheckSquare },
    { id: 'mitra', label: AppStrings.navMitraAi(lang), Icon: Sparkles },
    { id: 'profile', label: AppStrings.navMore(lang), Icon: User }
  ];

  const focusedOpportunity =
    store.allMatched.find((m) => m.opportunity.id === store.focusedOppId) ?? null;

  return (
    <div className="app-shell">
      {/* Desktop Left Sidebar */}
      <aside className="app-sidebar" aria-label="Primary navigation">
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '4px 6px 16px' }}>
          <img
            src="./images/yojana-icon.jpg"
            alt="YojanaMitra"
            width={40}
            height={40}
            style={{ borderRadius: 10, objectFit: 'cover', display: 'block' }}
          />
          <div>
            <div className="font-display" style={{ fontWeight: 800, fontSize: '1.08rem' }}>
              YojanaMitra
            </div>
            <div style={{ fontSize: '0.78rem', color: 'var(--ink-secondary)' }}>
              योजनामित्र • भारत
            </div>
          </div>
        </div>

        {navItems.map((item) => {
          const Icon = item.Icon;
          const active = mainTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              className="sidebar-nav-btn"
              aria-current={active ? 'page' : undefined}
              onClick={() => setMainTab(item.id)}
            >
              <Icon size={20} aria-hidden="true" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </aside>

      {/* Main Content */}
      <main className="app-main">
        {mainTab === 'discover' && (
          <HomeDashboardScreen
            language={lang}
            darkMode={persisted.darkMode}
            profile={persisted.profile}
            filteredMatches={store.filteredMatches}
            closingSoon={store.closingSoon}
            eligibleSchemeCount={store.eligibleSchemeCount}
            eligibleScholarshipCount={store.eligibleScholarshipCount}
            eligibleJobCount={store.eligibleJobCount}
            savedIds={persisted.savedIds}
            notifications={store.notifications}
            selectedType={store.selectedType}
            selectedLevel={store.selectedLevel}
            eligibleOnly={store.eligibleOnly}
            searchQuery={store.searchQuery}
            sortOption={store.sortOption}
            onSelectLanguage={store.setLanguage}
            onToggleDarkMode={store.toggleDarkMode}
            onSelectType={store.setSelectedType}
            onSelectLevel={store.setSelectedLevel}
            onToggleEligibleOnly={() => store.setEligibleOnly((v) => !v)}
            onSearchChange={store.setSearchQuery}
            onSelectSort={store.setSortOption}
            onOpportunityClick={(oppId) => {
              setSelectedOppId(oppId);
              setSubScreen('detail');
            }}
            onToggleSave={store.toggleSaved}
            onEditProfileClick={() => openProfileWizardAt(0)}
            onNotificationsClick={() => setSubScreen('notifications')}
            onOpenMitraAi={() => setMainTab('mitra')}
          />
        )}

        {mainTab === 'jobs' && (
          <JobFinderScreen
            language={lang}
            profile={persisted.profile}
            initialJobId={deepLinkedJobId}
            onSelectLanguage={store.setLanguage}
            onEditProfile={(stepIdx) => openProfileWizardAt(stepIdx ?? 0)}
            onDeleteAllData={store.deleteAllUserData}
            onToast={store.showToast}
          />
        )}

        {mainTab === 'tracker' && (
          <TrackerAndSavedScreen
            language={lang}
            allMatched={store.allMatched}
            savedIds={persisted.savedIds}
            applications={persisted.applications}
            onOpportunityClick={(oppId) => {
              setSelectedOppId(oppId);
              setSubScreen('detail');
            }}
            onToggleSave={store.toggleSaved}
            onUpdateApplication={store.updateApplicationStatus}
            onRemoveApplication={store.removeApplication}
          />
        )}

        {mainTab === 'mitra' && (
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

        {mainTab === 'profile' && (
          <SettingsAndMoreScreen
            language={lang}
            darkMode={persisted.darkMode}
            profile={persisted.profile}
            userEmail={persisted.userEmail}
            notifications={store.notifications}
            geminiApiKey={persisted.geminiApiKey}
            onSelectLanguage={store.setLanguage}
            onToggleDarkMode={store.toggleDarkMode}
            onEditProfile={() => setSubScreen('edit_profile')}
            onOpenNotifications={() => setSubScreen('notifications')}
            onOpenRuleTester={() => setSubScreen('rule_tester')}
            onOpenAdminStudio={() => setSubScreen('admin_studio')}
            onSetGeminiKey={store.setGeminiApiKey}
            onExportDataJson={store.exportUserDataJson}
            onDeleteAccountData={store.deleteAllUserData}
            onSignOut={store.signOut}
          />
        )}
      </main>

      {/* Mobile Bottom Navigation */}
      <nav className="app-bottom-nav" aria-label="Bottom navigation">
        {navItems.map((item) => {
          const Icon = item.Icon;
          const active = mainTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              className="nav-item-btn"
              aria-current={active ? 'page' : undefined}
              onClick={() => setMainTab(item.id)}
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
