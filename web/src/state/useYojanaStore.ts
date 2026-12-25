import { useCallback, useEffect, useMemo, useState } from 'react';
import { allSeedOpportunities } from '../data/seedCatalog';
import { matchAndRank } from '../domain/eligibilityEngine';
import {
  buildLocalMitraAnswer,
  buildLocalSimplifiedExplanation,
  callOptionalGeminiGrounded
} from '../domain/mitraAi';
import { migrateLegacyToExtracted } from '../domain/profileContract';
import { detectDefaultLanguage } from '../i18n';
import {
  createEmptyProfile,
  type AppLanguage,
  type ApplicationStatus,
  type AppNotificationItem,
  type MatchedOpportunity,
  type Opportunity,
  type OpportunityLevel,
  type OpportunityType,
  type TrackedApplication,
  type UserProfile
} from '../domain/types';

export type SortOption = 'BEST_MATCH' | 'CLOSEST_DEADLINE' | 'HIGHEST_BENEFIT';

export interface ChatMessage {
  id: string;
  fromUser: boolean;
  text: string;
  isError?: boolean;
}

export type AiStatus =
  | { kind: 'idle' }
  | { kind: 'loading' }
  | { kind: 'success'; text: string }
  | { kind: 'error'; message: string };

interface PersistedState {
  signedIn: boolean;
  userEmail: string;
  language: AppLanguage;
  darkMode: boolean;
  profile: UserProfile;
  savedIds: string[];
  recentlyViewedIds: string[];
  searchHistory: string[];
  applications: Record<string, TrackedApplication>;
  customOpportunities: Opportunity[];
  readNotificationIds: string[];
  geminiApiKey: string;
}

const STORAGE_KEY = 'yojanamitra_web_state_v1';

const DEFAULT_PERSISTED: PersistedState = {
  signedIn: false,
  userEmail: '',
  language: detectDefaultLanguage(),
  darkMode: false,
  profile: createEmptyProfile(),
  savedIds: [],
  recentlyViewedIds: [],
  searchHistory: [],
  applications: {},
  customOpportunities: [],
  readNotificationIds: [],
  geminiApiKey: ''
};

function loadState(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PERSISTED;
    const parsed = JSON.parse(raw) as Partial<PersistedState>;
    const hydratedProfile = createEmptyProfile(parsed.profile ?? {});
    if (hydratedProfile.onboardingCompleted && !hydratedProfile.extractedProfile) {
      hydratedProfile.extractedProfile = migrateLegacyToExtracted(hydratedProfile);
    }
    return {
      ...DEFAULT_PERSISTED,
      ...parsed,
      language: parsed.language ?? detectDefaultLanguage(),
      profile: hydratedProfile,
      savedIds: Array.isArray(parsed.savedIds) ? parsed.savedIds : [],
      recentlyViewedIds: Array.isArray(parsed.recentlyViewedIds) ? parsed.recentlyViewedIds : [],
      searchHistory: Array.isArray(parsed.searchHistory) ? parsed.searchHistory : [],
      applications: parsed.applications ?? {},
      customOpportunities: Array.isArray(parsed.customOpportunities)
        ? parsed.customOpportunities
        : [],
      readNotificationIds: Array.isArray(parsed.readNotificationIds)
        ? parsed.readNotificationIds
        : []
    };
  } catch {
    return DEFAULT_PERSISTED;
  }
}

export function useYojanaStore() {
  const [persisted, setPersisted] = useState<PersistedState>(() => loadState());
  const [selectedType, setSelectedType] = useState<OpportunityType>('GOVT_SCHEME');
  const [selectedLevel, setSelectedLevel] = useState<OpportunityLevel | null>(null);
  const [eligibleOnly, setEligibleOnly] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortOption, setSortOption] = useState<SortOption>('BEST_MATCH');
  const [toast, setToast] = useState<string | null>(null);

  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [chatStatus, setChatStatus] = useState<AiStatus>({ kind: 'idle' });
  const [focusedOppId, setFocusedOppId] = useState<string | null>(null);
  const [simplifyStates, setSimplifyStates] = useState<Record<string, AiStatus>>({});

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(persisted));
    } catch {
      // ignore storage quota errors
    }
  }, [persisted]);

  useEffect(() => {
    document.documentElement.lang = persisted.language;
    document.documentElement.dataset.theme = persisted.darkMode ? 'dark' : 'light';
  }, [persisted.language, persisted.darkMode]);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 3500);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
  }, []);

  const combinedCatalog = useMemo(() => {
    const map = new Map<string, Opportunity>();
    for (const o of persisted.customOpportunities) map.set(o.id, o);
    for (const o of allSeedOpportunities) {
      if (!map.has(o.id)) map.set(o.id, o);
    }
    return Array.from(map.values());
  }, [persisted.customOpportunities]);

  const allMatched = useMemo(
    () => matchAndRank(persisted.profile, combinedCatalog, new Date()),
    [persisted.profile, combinedCatalog]
  );

  const eligibleSchemeCount = useMemo(
    () =>
      allMatched.filter(
        (m) => m.opportunity.type === 'GOVT_SCHEME' && m.result.status !== 'NOT_ELIGIBLE'
      ).length,
    [allMatched]
  );

  const eligibleScholarshipCount = useMemo(
    () =>
      allMatched.filter(
        (m) => m.opportunity.type === 'SCHOLARSHIP' && m.result.status !== 'NOT_ELIGIBLE'
      ).length,
    [allMatched]
  );

  const eligibleJobCount = useMemo(
    () =>
      allMatched.filter(
        (m) => m.opportunity.type === 'JOB' && m.result.status !== 'NOT_ELIGIBLE'
      ).length,
    [allMatched]
  );

  const eligiblePrivateCount = useMemo(
    () =>
      allMatched.filter(
        (m) => m.opportunity.type === 'PRIVATE_SCHEME' && m.result.status !== 'NOT_ELIGIBLE'
      ).length,
    [allMatched]
  );

  const closingSoon = useMemo(
    () =>
      allMatched
        .filter(
          (m) =>
            m.result.status !== 'NOT_ELIGIBLE' &&
            m.daysUntilDeadline !== null &&
            m.daysUntilDeadline >= 0 &&
            m.daysUntilDeadline <= 30
        )
        .sort((a, b) => (a.daysUntilDeadline ?? 999) - (b.daysUntilDeadline ?? 999))
        .slice(0, 6),
    [allMatched]
  );

  const filteredMatches = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = allMatched.filter((m) => {
      const o = m.opportunity;
      if (o.type !== selectedType) return false;
      if (selectedLevel && o.level !== selectedLevel) return false;
      if (eligibleOnly && m.result.status !== 'ELIGIBLE') return false;
      if (q.length > 0) {
        const hay = `${o.titleEn} ${o.titleHi} ${o.providerEn} ${o.sectorTag} ${o.summaryEn}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    if (sortOption === 'CLOSEST_DEADLINE') {
      return [...list].sort((a, b) => {
        const da =
          a.daysUntilDeadline !== null && a.daysUntilDeadline >= 0
            ? a.daysUntilDeadline
            : Number.MAX_SAFE_INTEGER;
        const db =
          b.daysUntilDeadline !== null && b.daysUntilDeadline >= 0
            ? b.daysUntilDeadline
            : Number.MAX_SAFE_INTEGER;
        return da - db;
      });
    }
    if (sortOption === 'HIGHEST_BENEFIT') {
      return [...list].sort(
        (a, b) => b.opportunity.benefitAmountNumeric - a.opportunity.benefitAmountNumeric
      );
    }
    return list;
  }, [allMatched, selectedType, selectedLevel, eligibleOnly, searchQuery, sortOption]);

  const notifications = useMemo<AppNotificationItem[]>(() => {
    const readSet = new Set(persisted.readNotificationIds);
    const alerts: AppNotificationItem[] = [];
    for (const m of allMatched) {
      if (
        m.result.status === 'ELIGIBLE' &&
        m.daysUntilDeadline !== null &&
        m.daysUntilDeadline >= 0 &&
        m.daysUntilDeadline <= 14
      ) {
        const id = `deadline_${m.opportunity.id}`;
        alerts.push({
          id,
          opportunityId: m.opportunity.id,
          type: 'DEADLINE',
          titleEn: `Closing in ${m.daysUntilDeadline} days: ${m.opportunity.titleEn}`,
          titleHi: `${m.daysUntilDeadline} दिन शेष: ${m.opportunity.titleHi}`,
          bodyEn: `You are eligible! Apply on official portal before ${m.opportunity.deadlineIso}.`,
          bodyHi: `आप पात्र हैं! ${m.opportunity.deadlineIso} से पहले आधिकारिक पोर्टल पर आवेदन करें।`,
          daysRemaining: m.daysUntilDeadline,
          read: readSet.has(id)
        });
      }
    }
    const topMatch = allMatched.find((m) => m.result.status === 'ELIGIBLE');
    if (topMatch) {
      const id = `top_match_${topMatch.opportunity.id}`;
      alerts.push({
        id,
        opportunityId: topMatch.opportunity.id,
        type: 'NEW_MATCH',
        titleEn: `Top Match: ${topMatch.opportunity.titleEn}`,
        titleHi: `सर्वश्रेष्ठ मिलान: ${topMatch.opportunity.titleHi}`,
        bodyEn: topMatch.result.reasonsEn[0] ?? topMatch.opportunity.benefitAmountTextEn,
        bodyHi: topMatch.result.reasonsHi[0] ?? topMatch.opportunity.benefitAmountTextHi,
        read: readSet.has(id)
      });
    }
    return alerts;
  }, [allMatched, persisted.readNotificationIds]);

  const setLanguage = useCallback((language: AppLanguage) => {
    try {
      localStorage.setItem('yojanamitra_lang', language);
    } catch {
      // ignore
    }
    setPersisted((prev) => ({
      ...prev,
      language,
      profile: { ...prev.profile, preferredLanguage: language }
    }));
  }, []);

  const toggleDarkMode = useCallback(() => {
    setPersisted((prev) => ({ ...prev, darkMode: !prev.darkMode }));
  }, []);

  const signInCitizen = useCallback((name: string, mobileOrEmail: string, presetProfile?: UserProfile) => {
    setPersisted((prev) => ({
      ...prev,
      signedIn: true,
      userEmail: mobileOrEmail.trim(),
      profile: presetProfile
        ? { ...presetProfile, preferredLanguage: prev.language, consentAccepted: true, onboardingCompleted: true }
        : {
            ...prev.profile,
            fullName: name.trim() || prev.profile.fullName || 'Citizen',
            mobile: /^\d{10}$/.test(mobileOrEmail.trim()) ? mobileOrEmail.trim() : prev.profile.mobile,
            preferredLanguage: prev.language
          }
    }));
  }, []);

  const markRecentlyViewed = useCallback((oppId: string) => {
    setPersisted((prev) => {
      const next = [oppId, ...prev.recentlyViewedIds.filter((id) => id !== oppId)].slice(0, 8);
      return { ...prev, recentlyViewedIds: next };
    });
  }, []);

  const recordSearchHistory = useCallback((query: string) => {
    const trimmed = query.trim();
    if (trimmed.length < 2) return;
    setPersisted((prev) => {
      const next = [trimmed, ...prev.searchHistory.filter((q) => q.toLowerCase() !== trimmed.toLowerCase())].slice(0, 6);
      return { ...prev, searchHistory: next };
    });
  }, []);

  const clearSearchHistory = useCallback(() => {
    setPersisted((prev) => ({ ...prev, searchHistory: [] }));
  }, []);

  const signOut = useCallback(() => {
    setPersisted((prev) => ({ ...prev, signedIn: false }));
  }, []);

  const saveProfile = useCallback(
    (profile: UserProfile) => {
      try {
        localStorage.removeItem('yojanamitra_profile_draft_v2');
      } catch {
        // ignore
      }
      setPersisted((prev) => ({
        ...prev,
        profile: {
          ...profile,
          preferredLanguage: prev.language,
          consentAccepted: true,
          onboardingCompleted: true
        }
      }));
      showToast(
        persisted.language === 'hi'
          ? 'प्रोफ़ाइल सहेजी गई — योजनाएँ अपडेट हो गईं!'
          : 'Profile saved — matches updated instantly!'
      );
    },
    [persisted.language, showToast]
  );

  const toggleSaved = useCallback((opp: Opportunity) => {
    setPersisted((prev) => {
      const exists = prev.savedIds.includes(opp.id);
      const savedIds = exists
        ? prev.savedIds.filter((id) => id !== opp.id)
        : [...prev.savedIds, opp.id];
      return { ...prev, savedIds };
    });
  }, []);

  const toggleDocumentChecked = useCallback((opportunityId: string, docId: string) => {
    setPersisted((prev) => {
      const existing = prev.applications[opportunityId];
      const currentDocs = existing?.checkedDocumentIds ?? [];
      const nextDocs = currentDocs.includes(docId)
        ? currentDocs.filter((id) => id !== docId)
        : [...currentDocs, docId];
      return {
        ...prev,
        applications: {
          ...prev.applications,
          [opportunityId]: {
            opportunityId,
            status: existing?.status ?? 'PLANNING',
            notes: existing?.notes ?? '',
            checkedDocumentIds: nextDocs,
            appliedOnIso: existing?.appliedOnIso ?? ''
          }
        }
      };
    });
  }, []);

  const updateApplicationStatus = useCallback(
    (opportunityId: string, status: ApplicationStatus, notes?: string) => {
      setPersisted((prev) => {
        const existing = prev.applications[opportunityId];
        const todayIso = new Date().toISOString().slice(0, 10);
        const appliedOnIso =
          status === 'APPLIED' && !existing?.appliedOnIso
            ? todayIso
            : existing?.appliedOnIso ?? '';
        return {
          ...prev,
          applications: {
            ...prev.applications,
            [opportunityId]: {
              opportunityId,
              status,
              notes: notes !== undefined ? notes : existing?.notes ?? '',
              checkedDocumentIds: existing?.checkedDocumentIds ?? [],
              appliedOnIso
            }
          }
        };
      });
      showToast(
        persisted.language === 'hi'
          ? 'आवेदन स्थिति अपडेट हुई!'
          : `Application status updated: ${status}`
      );
    },
    [persisted.language, showToast]
  );

  const removeApplication = useCallback((opportunityId: string) => {
    setPersisted((prev) => {
      const next = { ...prev.applications };
      delete next[opportunityId];
      return { ...prev, applications: next };
    });
  }, []);

  const markNotificationRead = useCallback((id: string) => {
    setPersisted((prev) =>
      prev.readNotificationIds.includes(id)
        ? prev
        : { ...prev, readNotificationIds: [...prev.readNotificationIds, id] }
    );
  }, []);

  const publishCustomOpportunity = useCallback(
    (opp: Opportunity) => {
      setPersisted((prev) => ({
        ...prev,
        customOpportunities: [opp, ...prev.customOpportunities]
      }));
      showToast(
        persisted.language === 'hi'
          ? 'नई योजना लाइव प्रकाशित हो गई!'
          : 'Published live! Matching results updated immediately.'
      );
    },
    [persisted.language, showToast]
  );

  const setGeminiApiKey = useCallback((key: string) => {
    setPersisted((prev) => ({ ...prev, geminiApiKey: key.trim() }));
  }, []);

  const exportUserDataJson = useCallback(() => {
    const structuredProfile =
      persisted.profile.extractedProfile ?? migrateLegacyToExtracted(persisted.profile);
    const payload = {
      exportedAt: new Date().toISOString().slice(0, 10),
      notice:
        'YojanaMitra DPDP Act 2023 User Data Export. No Aadhaar or bank data is ever stored.',
      structuredProfile,
      profile: persisted.profile,
      savedItems: persisted.savedIds,
      trackedApplications: Object.values(persisted.applications),
      customOpportunities: persisted.customOpportunities
    };
    return JSON.stringify(payload, null, 2);
  }, [persisted]);

  const deleteAllUserData = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY);
    localStorage.removeItem('yojanamitra_profile_draft_v2');
    localStorage.removeItem('yojanamitra_lang');
    localStorage.removeItem('yojanamitra_jobs_tracker_v1');
    localStorage.removeItem('yojanamitra_jobs_cache_v1');
    setPersisted(DEFAULT_PERSISTED);
    setChatMessages([]);
    setSimplifyStates({});
    showToast('All stored profile and tracker records deleted.');
  }, [showToast]);

  const simplifyOpportunity = useCallback(
    async (opp: Opportunity) => {
      setSimplifyStates((prev) => ({ ...prev, [opp.id]: { kind: 'loading' } }));
      if (persisted.geminiApiKey) {
        try {
          const docs = opp.requiredDocuments.map((d) => d.nameEn).join(', ');
          const steps = opp.applicationSteps.map((s) => s.titleEn).join(' -> ');
          const targetLang =
            persisted.language === 'hi'
              ? 'Explain this scheme in very simple everyday Hindi (सरल हिंदी) in 4 short bullet points: 1) यह क्या है 2) कितना लाभ मिलता है 3) मुख्य दस्तावेज़ 4) आवेदन कहाँ करें।'
              : 'Explain this opportunity in very simple, everyday English in 4 short bullet points: 1) What it is 2) Key benefit 3) Main documents needed 4) Where to apply.';
          const prompt = `${targetLang}\nUse ONLY these facts:\nTitle: ${opp.titleEn} / ${opp.titleHi}\nProvider: ${opp.providerEn}\nSummary: ${opp.summaryEn}\nBenefits: ${opp.benefitsEn} (${opp.benefitAmountTextEn})\nDocuments: ${docs}\nSteps: ${steps}\nOfficial Portal: ${opp.officialUrl}`;
          const text = await callOptionalGeminiGrounded({
            apiKey: persisted.geminiApiKey,
            prompt
          });
          setSimplifyStates((prev) => ({ ...prev, [opp.id]: { kind: 'success', text } }));
          return;
        } catch {
          // Graceful fallback to local deterministic simplifier
        }
      }
      const text = buildLocalSimplifiedExplanation(opp, persisted.language);
      setSimplifyStates((prev) => ({ ...prev, [opp.id]: { kind: 'success', text } }));
    },
    [persisted.geminiApiKey, persisted.language]
  );

  const sendChatMessage = useCallback(
    async (question: string) => {
      const trimmed = question.trim();
      if (!trimmed) return;
      const userMsg: ChatMessage = {
        id: `u_${Date.now()}`,
        fromUser: true,
        text: trimmed
      };
      setChatMessages((prev) => [...prev, userMsg]);
      setChatStatus({ kind: 'loading' });

      const focused: MatchedOpportunity | null =
        allMatched.find((m) => m.opportunity.id === focusedOppId) ?? null;

      let reply = '';
      if (persisted.geminiApiKey) {
        try {
          const list = focused
            ? [focused, ...allMatched.filter((m) => m.opportunity.id !== focused.opportunity.id).slice(0, 5)]
            : allMatched.slice(0, 8);
          const ctx = list
            .map((m) => {
              const o = m.opportunity;
              return `- [${o.type}] ${o.titleEn} (${o.titleHi})\n  Status: ${m.result.status}\n  Benefits: ${o.benefitsEn} (${o.benefitAmountTextEn})\n  Official URL: ${o.officialUrl} | Deadline: ${o.deadlineIso ?? 'Ongoing'}`;
            })
            .join('\n');
          const langHint =
            persisted.language === 'hi'
              ? 'Reply in simple, easy-to-read Hindi (Devanagari).'
              : 'Reply in simple, clear English.';
          reply = await callOptionalGeminiGrounded({
            apiKey: persisted.geminiApiKey,
            prompt: `${langHint}\n\n=== VERIFIED OPPORTUNITY DATA ===\n${ctx}\n=== END DATA ===\n\nCitizen Question: ${trimmed}`
          });
        } catch {
          reply = buildLocalMitraAnswer(trimmed, persisted.language, focused, allMatched);
        }
      } else {
        reply = buildLocalMitraAnswer(trimmed, persisted.language, focused, allMatched);
      }

      const aiMsg: ChatMessage = {
        id: `a_${Date.now() + 1}`,
        fromUser: false,
        text: reply
      };
      setChatMessages((prev) => [...prev, aiMsg]);
      setChatStatus({ kind: 'success', text: reply });
    },
    [allMatched, focusedOppId, persisted.geminiApiKey, persisted.language]
  );

  const clearChat = useCallback(() => {
    setChatMessages([]);
    setChatStatus({ kind: 'idle' });
  }, []);

  return {
    persisted,
    combinedCatalog,
    allMatched,
    filteredMatches,
    closingSoon,
    eligibleSchemeCount,
    eligibleScholarshipCount,
    eligibleJobCount,
    eligiblePrivateCount,
    notifications,
    selectedType,
    setSelectedType,
    selectedLevel,
    setSelectedLevel,
    eligibleOnly,
    setEligibleOnly,
    searchQuery,
    setSearchQuery,
    sortOption,
    setSortOption,
    toast,
    showToast,
    setLanguage,
    toggleDarkMode,
    signInCitizen,
    signOut,
    saveProfile,
    toggleSaved,
    toggleDocumentChecked,
    updateApplicationStatus,
    removeApplication,
    markNotificationRead,
    publishCustomOpportunity,
    setGeminiApiKey,
    exportUserDataJson,
    deleteAllUserData,
    markRecentlyViewed,
    recordSearchHistory,
    clearSearchHistory,
    chatMessages,
    chatStatus,
    focusedOppId,
    setFocusedOppId,
    sendChatMessage,
    clearChat,
    simplifyStates,
    simplifyOpportunity
  };
}
