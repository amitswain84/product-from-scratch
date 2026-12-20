'use client';

import { useCallback, useEffect, useState } from 'react';

export type LessonItemKind = 'lesson' | 'case_study' | 'capstone';
export type LessonStatus = 'completed' | 'in_progress' | 'not_started';

export interface CompletedLessonRecord {
  completedAt: string;
  xpEarned: number;
  itemType: string;
}

export interface ProgressState {
  version: 1;
  completedSteps: Record<string, string[]>;
  completedLessons: Record<string, CompletedLessonRecord>;
  xp: number;
  streakCount: number;
  lastActiveDate: string | null;
  bookmarks: string[];
}

export const PROGRESS_STORAGE_KEY = 'pfs_progress_v1';
export const PROGRESS_UPDATED_EVENT = 'pfs-progress-updated';

export const XP_BY_ITEM_TYPE: Record<LessonItemKind, number> = {
  lesson: 50,
  case_study: 75,
  capstone: 150,
};

const DEFAULT_PROGRESS_STATE: ProgressState = {
  version: 1,
  completedSteps: {},
  completedLessons: {},
  xp: 0,
  streakCount: 0,
  lastActiveDate: null,
  bookmarks: [],
};

export function getLocalDateKey(date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getYesterdayDateKey(date = new Date()): string {
  const yesterday = new Date(date.getFullYear(), date.getMonth(), date.getDate() - 1);
  return getLocalDateKey(yesterday);
}

function normalizeState(raw: unknown): ProgressState {
  if (!raw || typeof raw !== 'object') {
    return { ...DEFAULT_PROGRESS_STATE };
  }
  const obj = raw as Record<string, unknown>;
  return {
    version: 1,
    completedSteps:
      obj.completedSteps && typeof obj.completedSteps === 'object' && !Array.isArray(obj.completedSteps)
        ? (obj.completedSteps as Record<string, string[]>)
        : {},
    completedLessons:
      obj.completedLessons &&
      typeof obj.completedLessons === 'object' &&
      !Array.isArray(obj.completedLessons)
        ? (obj.completedLessons as Record<string, CompletedLessonRecord>)
        : {},
    xp: typeof obj.xp === 'number' && Number.isFinite(obj.xp) && obj.xp >= 0 ? obj.xp : 0,
    streakCount:
      typeof obj.streakCount === 'number' && Number.isFinite(obj.streakCount) && obj.streakCount >= 0
        ? obj.streakCount
        : 0,
    lastActiveDate: typeof obj.lastActiveDate === 'string' ? obj.lastActiveDate : null,
    bookmarks: Array.isArray(obj.bookmarks)
      ? obj.bookmarks.filter((b): b is string => typeof b === 'string')
      : [],
  };
}

export function readProgressState(): ProgressState {
  if (typeof window === 'undefined') {
    return { ...DEFAULT_PROGRESS_STATE };
  }
  try {
    const raw = window.localStorage.getItem(PROGRESS_STORAGE_KEY);
    if (!raw) return { ...DEFAULT_PROGRESS_STATE };
    return normalizeState(JSON.parse(raw));
  } catch {
    return { ...DEFAULT_PROGRESS_STATE };
  }
}

function writeProgressState(next: ProgressState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(PROGRESS_STORAGE_KEY, JSON.stringify(next));
    window.dispatchEvent(new Event(PROGRESS_UPDATED_EVENT));
  } catch {
    // ignore storage quota errors
  }
}

export function markStepComplete(lessonId: string, stepId: string): ProgressState {
  const current = readProgressState();
  const existing = Array.isArray(current.completedSteps[lessonId])
    ? current.completedSteps[lessonId]
    : [];
  if (existing.includes(stepId)) {
    return current;
  }
  const next: ProgressState = {
    ...current,
    completedSteps: {
      ...current.completedSteps,
      [lessonId]: [...existing, stepId],
    },
  };
  writeProgressState(next);
  return next;
}

export function completeLesson(
  lessonId: string,
  itemType: LessonItemKind = 'lesson'
): { alreadyCompleted: boolean; xpAwarded: number; state: ProgressState } {
  const current = readProgressState();
  if (current.completedLessons[lessonId]) {
    return { alreadyCompleted: true, xpAwarded: 0, state: current };
  }

  const xpAwarded = XP_BY_ITEM_TYPE[itemType] ?? 50;
  const today = getLocalDateKey();
  const yesterday = getYesterdayDateKey();

  let nextStreak = 1;
  if (current.lastActiveDate === today) {
    nextStreak = Math.max(1, current.streakCount);
  } else if (current.lastActiveDate === yesterday) {
    nextStreak = current.streakCount + 1;
  }

  const next: ProgressState = {
    ...current,
    completedLessons: {
      ...current.completedLessons,
      [lessonId]: {
        completedAt: new Date().toISOString(),
        xpEarned: xpAwarded,
        itemType,
      },
    },
    xp: current.xp + xpAwarded,
    streakCount: nextStreak,
    lastActiveDate: today,
  };

  writeProgressState(next);
  return { alreadyCompleted: false, xpAwarded, state: next };
}

export function toggleBookmark(lessonId: string): ProgressState {
  const current = readProgressState();
  const exists = current.bookmarks.includes(lessonId);
  const nextBookmarks = exists
    ? current.bookmarks.filter((id) => id !== lessonId)
    : [...current.bookmarks, lessonId];
  const next: ProgressState = {
    ...current,
    bookmarks: nextBookmarks,
  };
  writeProgressState(next);
  return next;
}

export function getLessonStatus(
  lessonId: string,
  state?: ProgressState
): LessonStatus {
  const current = state ?? readProgressState();
  if (current.completedLessons[lessonId]) return 'completed';
  if ((current.completedSteps[lessonId]?.length ?? 0) > 0) return 'in_progress';
  return 'not_started';
}

export function resetProgress(): ProgressState {
  const next = { ...DEFAULT_PROGRESS_STATE };
  writeProgressState(next);
  return next;
}

export function useProgress() {
  const [state, setState] = useState<ProgressState>(DEFAULT_PROGRESS_STATE);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    setState(readProgressState());
    setHydrated(true);

    const sync = () => {
      setState(readProgressState());
    };

    const onStorage = (e: StorageEvent) => {
      if (!e.key || e.key === PROGRESS_STORAGE_KEY) {
        sync();
      }
    };

    window.addEventListener(PROGRESS_UPDATED_EVENT, sync);
    window.addEventListener('storage', onStorage);
    return () => {
      window.removeEventListener(PROGRESS_UPDATED_EVENT, sync);
      window.removeEventListener('storage', onStorage);
    };
  }, []);

  const handleMarkStepComplete = useCallback((lessonId: string, stepId: string) => {
    setState(markStepComplete(lessonId, stepId));
  }, []);

  const handleCompleteLesson = useCallback(
    (lessonId: string, itemType: LessonItemKind = 'lesson') => {
      const res = completeLesson(lessonId, itemType);
      setState(res.state);
      return res;
    },
    []
  );

  const handleToggleBookmark = useCallback((lessonId: string) => {
    setState(toggleBookmark(lessonId));
  }, []);

  const handleGetLessonStatus = useCallback(
    (lessonId: string) => getLessonStatus(lessonId, state),
    [state]
  );

  const handleResetProgress = useCallback(() => {
    setState(resetProgress());
  }, []);

  return {
    progress: state,
    hydrated,
    markStepComplete: handleMarkStepComplete,
    completeLesson: handleCompleteLesson,
    toggleBookmark: handleToggleBookmark,
    getLessonStatus: handleGetLessonStatus,
    resetProgress: handleResetProgress,
  };
}
