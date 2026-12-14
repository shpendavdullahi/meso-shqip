import type {
  LessonVocabEntry,
  SrsCardState,
  SrsRating,
  UserProgress,
} from '../types/learning';
import { addDaysToDateKey, getLocalDateKey } from './text';

export function createInitialSrsState(cardId: string, today = getLocalDateKey()): SrsCardState {
  return {
    cardId,
    easeFactor: 2.5,
    intervalDays: 0,
    repetitions: 0,
    dueDate: today,
  };
}

export function computeNextSrsState(
  current: SrsCardState | undefined,
  cardId: string,
  rating: SrsRating,
  today = getLocalDateKey(),
): SrsCardState {
  const state = current ?? createInitialSrsState(cardId, today);
  let ease = state.easeFactor;
  let reps = state.repetitions;
  let interval = state.intervalDays;

  switch (rating) {
    case 'again': {
      reps = 0;
      interval = 0;
      ease = Math.max(1.3, Number((ease - 0.2).toFixed(2)));
      break;
    }
    case 'hard': {
      interval = reps === 0 ? 1 : Math.max(1, Math.round(interval * 1.2));
      reps += 1;
      ease = Math.max(1.3, Number((ease - 0.15).toFixed(2)));
      break;
    }
    case 'good': {
      if (reps === 0) {
        interval = 1;
      } else if (reps === 1) {
        interval = 3;
      } else {
        interval = Math.max(2, Math.round(interval * ease));
      }
      reps += 1;
      break;
    }
    case 'easy': {
      if (reps === 0) {
        interval = 3;
      } else if (reps === 1) {
        interval = 6;
      } else {
        interval = Math.max(4, Math.round(interval * ease * 1.3));
      }
      reps += 1;
      ease = Number((ease + 0.15).toFixed(2));
      break;
    }
  }

  return {
    cardId,
    easeFactor: ease,
    intervalDays: interval,
    repetitions: reps,
    dueDate: addDaysToDateKey(today, interval),
    lastReviewed: today,
  };
}

function formatDaysGerman(days: number): string {
  if (days <= 0) return 'Heute';
  if (days === 1) return '1 Tag';
  return `${days} Tage`;
}

export function previewSrsIntervals(
  current: SrsCardState | undefined,
  cardId: string,
  today = getLocalDateKey(),
): Record<SrsRating, string> {
  const ratings: SrsRating[] = ['again', 'hard', 'good', 'easy'];
  return ratings.reduce(
    (acc, rating) => {
      const next = computeNextSrsState(current, cardId, rating, today);
      acc[rating] = formatDaysGerman(next.intervalDays);
      return acc;
    },
    {} as Record<SrsRating, string>,
  );
}

export function isCardDue(state: SrsCardState | undefined, today = getLocalDateKey()): boolean {
  if (!state) return true;
  return state.dueDate <= today;
}

/**
 * Computes the active daily due card IDs without overwhelming beginners with 400+ unstudied cards.
 * Active pool = already-reviewed cards + custom words + vocab from completed units + Unit 1.1 starter deck.
 */
export function getActiveDueCardIds(
  progress: UserProgress,
  allVocab: LessonVocabEntry[],
  today = getLocalDateKey(),
): string[] {
  const activePool = new Set<string>();

  for (const cardId of Object.keys(progress.srsCards)) {
    activePool.add(cardId);
  }
  for (const w of progress.customWords) {
    activePool.add(w.id);
  }
  for (const item of allVocab) {
    if (item.lessonId === 'lektion-1-hallo' || progress.lessons[item.lessonId]?.completed) {
      activePool.add(item.id);
    }
  }

  const validIds = new Set<string>([
    ...allVocab.map((v) => v.id),
    ...progress.customWords.map((w) => w.id),
  ]);

  return Array.from(activePool).filter(
    (id) => validIds.has(id) && isCardDue(progress.srsCards[id], today),
  );
}
