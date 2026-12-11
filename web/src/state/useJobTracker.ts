import { useCallback, useEffect, useState } from 'react';

export type JobTrackerStage = 'none' | 'not_started' | 'in_progress' | 'applied' | 'admit_card' | 'result';

export const JOBS_TRACKER_STORAGE_KEY = 'yojanamitra_jobs_tracker_v1';
export const JOBS_FEED_CACHE_KEY = 'yojanamitra_jobs_cache_v1';

export interface PersistedJobTrackerState {
  bookmarkedIds: string[];
  trackerStages: Record<string, JobTrackerStage>;
  checkedDocs: Record<string, string[]>;
}

const DEFAULT_TRACKER: PersistedJobTrackerState = {
  bookmarkedIds: [],
  trackerStages: {},
  checkedDocs: {}
};

function loadTrackerState(): PersistedJobTrackerState {
  try {
    const raw = localStorage.getItem(JOBS_TRACKER_STORAGE_KEY);
    if (!raw) return DEFAULT_TRACKER;
    const parsed = JSON.parse(raw) as Partial<PersistedJobTrackerState>;
    return {
      bookmarkedIds: Array.isArray(parsed.bookmarkedIds) ? parsed.bookmarkedIds : [],
      trackerStages: parsed.trackerStages && typeof parsed.trackerStages === 'object' ? parsed.trackerStages : {},
      checkedDocs: parsed.checkedDocs && typeof parsed.checkedDocs === 'object' ? parsed.checkedDocs : {}
    };
  } catch {
    return DEFAULT_TRACKER;
  }
}

export function useJobTracker() {
  const [state, setState] = useState<PersistedJobTrackerState>(loadTrackerState);

  useEffect(() => {
    try {
      localStorage.setItem(JOBS_TRACKER_STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore storage quota errors
    }
  }, [state]);

  const toggleBookmark = useCallback((jobId: string) => {
    setState((prev) => {
      const exists = prev.bookmarkedIds.includes(jobId);
      return {
        ...prev,
        bookmarkedIds: exists
          ? prev.bookmarkedIds.filter((id) => id !== jobId)
          : [jobId, ...prev.bookmarkedIds]
      };
    });
  }, []);

  const setTrackerStage = useCallback((jobId: string, stage: JobTrackerStage) => {
    setState((prev) => {
      const nextStages = { ...prev.trackerStages };
      if (stage === 'none') {
        delete nextStages[jobId];
      } else {
        nextStages[jobId] = stage;
      }
      return { ...prev, trackerStages: nextStages };
    });
  }, []);

  const toggleDocChecked = useCallback((jobId: string, docCode: string) => {
    setState((prev) => {
      const current = prev.checkedDocs[jobId] ?? [];
      const exists = current.includes(docCode);
      return {
        ...prev,
        checkedDocs: {
          ...prev.checkedDocs,
          [jobId]: exists ? current.filter((d) => d !== docCode) : [...current, docCode]
        }
      };
    });
  }, []);

  const resetTracker = useCallback(() => {
    try {
      localStorage.removeItem(JOBS_TRACKER_STORAGE_KEY);
      localStorage.removeItem(JOBS_FEED_CACHE_KEY);
    } catch {
      // ignore
    }
    setState(DEFAULT_TRACKER);
  }, []);

  return {
    bookmarkedIds: state.bookmarkedIds,
    trackerStages: state.trackerStages,
    checkedDocs: state.checkedDocs,
    toggleBookmark,
    setTrackerStage,
    toggleDocChecked,
    resetTracker
  };
}
