import { createContext, useContext } from 'react';
import type { CustomWord, SrsRating, UserPreferences, UserProgress } from '../types/learning';

export interface ProgressContextValue {
  progress: UserProgress;
  effectiveStreak: number;
  toastMessage: string | null;
  showToast: (message: string) => void;
  dismissToast: () => void;
  recordStudyActivity: () => void;
  markLessonComplete: (lessonId: string, scorePercent: number) => void;
  rateFlashcard: (cardId: string, rating: SrsRating) => void;
  addCustomWord: (word: Omit<CustomWord, 'id' | 'createdAt'>) => CustomWord;
  updateCustomWord: (id: string, updates: Omit<CustomWord, 'id' | 'createdAt'>) => void;
  deleteCustomWord: (id: string) => void;
  updatePreferences: (patch: Partial<UserPreferences>) => void;
  exportDataJson: () => string;
  importDataJson: (jsonText: string) => { ok: boolean; message: string };
  resetProgress: () => void;
}

export const ProgressContext = createContext<ProgressContextValue | null>(null);

export function useProgress() {
  const ctx = useContext(ProgressContext);
  if (!ctx) {
    throw new Error('useProgress must be used inside ProgressProvider');
  }
  return ctx;
}
