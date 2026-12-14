import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import type {
  CustomWord,
  SrsRating,
  UserPreferences,
  UserProgress,
} from '../types/learning';
import { computeNextSrsState } from '../utils/srs';
import { addDaysToDateKey, getLocalDateKey } from '../utils/text';
import { ProgressContext } from './useProgress';

const STORAGE_KEY = 'meso-shqip-progress-v1';

const DEFAULT_PROGRESS: UserProgress = {
  version: 1,
  streakDays: 0,
  lastActiveDate: null,
  lessons: {},
  srsCards: {},
  customWords: [],
  preferences: {
    showKosovoHints: true,
    showPronunciation: true,
  },
};

function sanitizeProgress(raw: unknown): UserProgress {
  if (!raw || typeof raw !== 'object') return DEFAULT_PROGRESS;
  const obj = raw as Partial<UserProgress>;
  return {
    version: 1,
    streakDays: typeof obj.streakDays === 'number' && obj.streakDays >= 0 ? obj.streakDays : 0,
    lastActiveDate: typeof obj.lastActiveDate === 'string' ? obj.lastActiveDate : null,
    lessons: obj.lessons && typeof obj.lessons === 'object' ? obj.lessons : {},
    srsCards: obj.srsCards && typeof obj.srsCards === 'object' ? obj.srsCards : {},
    customWords: Array.isArray(obj.customWords) ? obj.customWords : [],
    preferences: {
      showKosovoHints:
        typeof obj.preferences?.showKosovoHints === 'boolean'
          ? obj.preferences.showKosovoHints
          : true,
      showPronunciation:
        typeof obj.preferences?.showPronunciation === 'boolean'
          ? obj.preferences.showPronunciation
          : true,
    },
  };
}

function loadInitialProgress(): UserProgress {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PROGRESS;
    return sanitizeProgress(JSON.parse(raw));
  } catch {
    return DEFAULT_PROGRESS;
  }
}

function withDailyActivity(prev: UserProgress): UserProgress {
  const today = getLocalDateKey();
  if (prev.lastActiveDate === today) {
    return prev;
  }
  const yesterday = addDaysToDateKey(today, -1);
  const nextStreak = prev.lastActiveDate === yesterday ? prev.streakDays + 1 : 1;
  return {
    ...prev,
    streakDays: nextStreak,
    lastActiveDate: today,
  };
}

export function ProgressProvider({ children }: { children: ReactNode }) {
  const [progress, setProgress] = useState<UserProgress>(loadInitialProgress);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    } catch {
      // Ignore storage quota errors cleanly
    }
  }, [progress]);

  const dismissToast = useCallback(() => {
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
      toastTimerRef.current = null;
    }
    setToastMessage(null);
  }, []);

  const showToast = useCallback((message: string) => {
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    setToastMessage(message);
    toastTimerRef.current = window.setTimeout(() => {
      setToastMessage(null);
      toastTimerRef.current = null;
    }, 4200);
  }, []);

  const recordStudyActivity = useCallback(() => {
    setProgress((prev) => withDailyActivity(prev));
  }, []);

  const markLessonComplete = useCallback((lessonId: string, scorePercent: number) => {
    setProgress((prev) => {
      const updated = withDailyActivity(prev);
      const existing = updated.lessons[lessonId];
      const bestScore = Math.max(existing?.bestScore ?? 0, scorePercent);
      return {
        ...updated,
        lessons: {
          ...updated.lessons,
          [lessonId]: {
            completed: true,
            bestScore,
            completedAt: new Date().toISOString(),
          },
        },
      };
    });
  }, []);

  const rateFlashcard = useCallback((cardId: string, rating: SrsRating) => {
    setProgress((prev) => {
      const updated = withDailyActivity(prev);
      const nextCard = computeNextSrsState(updated.srsCards[cardId], cardId, rating);
      return {
        ...updated,
        srsCards: {
          ...updated.srsCards,
          [cardId]: nextCard,
        },
      };
    });
  }, []);

  const addCustomWord = useCallback((word: Omit<CustomWord, 'id' | 'createdAt'>): CustomWord => {
    const newWord: CustomWord = {
      id: `custom-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      sq: word.sq.trim(),
      de: word.de.trim(),
      pronunciation: word.pronunciation?.trim() || undefined,
      kosovo: word.kosovo?.trim() || undefined,
      note: word.note?.trim() || undefined,
      createdAt: new Date().toISOString(),
    };
    setProgress((prev) => ({
      ...prev,
      customWords: [newWord, ...prev.customWords],
    }));
    return newWord;
  }, []);

  const updateCustomWord = useCallback(
    (id: string, updates: Omit<CustomWord, 'id' | 'createdAt'>) => {
      setProgress((prev) => ({
        ...prev,
        customWords: prev.customWords.map((item) =>
          item.id === id
            ? {
                ...item,
                sq: updates.sq.trim(),
                de: updates.de.trim(),
                pronunciation: updates.pronunciation?.trim() || undefined,
                kosovo: updates.kosovo?.trim() || undefined,
                note: updates.note?.trim() || undefined,
              }
            : item,
        ),
      }));
    },
    [],
  );

  const deleteCustomWord = useCallback((id: string) => {
    setProgress((prev) => {
      const nextSrs = { ...prev.srsCards };
      delete nextSrs[id];
      return {
        ...prev,
        customWords: prev.customWords.filter((item) => item.id !== id),
        srsCards: nextSrs,
      };
    });
  }, []);

  const updatePreferences = useCallback((patch: Partial<UserPreferences>) => {
    setProgress((prev) => ({
      ...prev,
      preferences: {
        ...prev.preferences,
        ...patch,
      },
    }));
  }, []);

  const exportDataJson = useCallback(() => {
    return JSON.stringify(progress, null, 2);
  }, [progress]);

  const importDataJson = useCallback((jsonText: string): { ok: boolean; message: string } => {
    try {
      const parsed = JSON.parse(jsonText);
      if (!parsed || typeof parsed !== 'object') {
        return { ok: false, message: 'Die Datei enthält kein gültiges Backup-Format.' };
      }
      const hasKnownKeys =
        'lessons' in parsed || 'customWords' in parsed || 'srsCards' in parsed || 'version' in parsed;
      if (!hasKnownKeys) {
        return { ok: false, message: 'Keine Mëso-Shqip-Daten in dieser JSON-Datei gefunden.' };
      }
      const next = sanitizeProgress(parsed);
      setProgress(next);
      return {
        ok: true,
        message: `Backup geladen (${Object.keys(next.lessons).length} Lektionen, ${next.customWords.length} eigene Wörter).`,
      };
    } catch {
      return { ok: false, message: 'Die Datei konnte nicht gelesen werden (ungültiges JSON).' };
    }
  }, []);

  const resetProgress = useCallback(() => {
    setProgress(DEFAULT_PROGRESS);
  }, []);

  const effectiveStreak = useMemo(() => {
    if (!progress.lastActiveDate || progress.streakDays === 0) return 0;
    const today = getLocalDateKey();
    const yesterday = addDaysToDateKey(today, -1);
    if (progress.lastActiveDate === today || progress.lastActiveDate === yesterday) {
      return progress.streakDays;
    }
    return 0;
  }, [progress.lastActiveDate, progress.streakDays]);

  const value = useMemo(
    () => ({
      progress,
      effectiveStreak,
      toastMessage,
      showToast,
      dismissToast,
      recordStudyActivity,
      markLessonComplete,
      rateFlashcard,
      addCustomWord,
      updateCustomWord,
      deleteCustomWord,
      updatePreferences,
      exportDataJson,
      importDataJson,
      resetProgress,
    }),
    [
      progress,
      effectiveStreak,
      toastMessage,
      showToast,
      dismissToast,
      recordStudyActivity,
      markLessonComplete,
      rateFlashcard,
      addCustomWord,
      updateCustomWord,
      deleteCustomWord,
      updatePreferences,
      exportDataJson,
      importDataJson,
      resetProgress,
    ],
  );

  return <ProgressContext.Provider value={value}>{children}</ProgressContext.Provider>;
}
