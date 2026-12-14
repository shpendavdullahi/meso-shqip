export type ModuleLevel = 'A1' | 'A1–A2' | 'A2';

export interface VocabItem {
  id: string;
  sq: string;
  de: string;
  pronunciation: string;
  kosovo?: string;
  kosovoNote?: string;
  note?: string;
  audioId: string;
}

export interface LessonVocabEntry extends VocabItem {
  lessonId: string;
  lessonNumber: number;
  lessonTitle: string;
  lessonCode: string;
  moduleId: string;
  moduleNumber: number;
  moduleTitle: string;
  partNumber: number;
}

export interface DialogueLine {
  speaker: string;
  sq: string;
  de: string;
  kosovo?: string;
  audioId: string;
}

export interface MultipleChoiceExercise {
  id: string;
  type: 'multiple-choice';
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  kosovoHint?: string;
}

export interface SentenceBuilderExercise {
  id: string;
  type: 'sentence-builder';
  promptDe: string;
  targetSq: string;
  tokens: string[];
  explanation: string;
  kosovoHint?: string;
}

export interface FillBlankExercise {
  id: string;
  type: 'fill-blank';
  promptDe: string;
  sentenceBefore: string;
  sentenceAfter: string;
  acceptedAnswers: string[];
  explanation: string;
  kosovoHint?: string;
}

export type Exercise =
  | MultipleChoiceExercise
  | SentenceBuilderExercise
  | FillBlankExercise;

export interface CulturalTip {
  title: string;
  body: string;
}

export interface LessonPartRaw {
  id: string;
  partNumber: number;
  title: string;
  subtitle: string;
  description: string;
  vocab: VocabItem[];
  dialogue: DialogueLine[];
  culturalTip: CulturalTip;
  exercises: Exercise[];
}

export interface LessonModuleRaw {
  id: string;
  number: number;
  title: string;
  level: ModuleLevel;
  description: string;
  parts: LessonPartRaw[];
}

export interface Lesson extends LessonPartRaw {
  number: number; // sequential 1..30 across all chapters
  code: string; // e.g. "1.1", "2.3"
  moduleId: string;
  moduleNumber: number;
  moduleTitle: string;
  moduleLevel: ModuleLevel;
}

export interface LessonModule {
  id: string;
  number: number;
  title: string;
  level: ModuleLevel;
  description: string;
  parts: Lesson[];
}

export interface AlphabetLetter {
  id: string;
  upper: string;
  lower: string;
  isDigraph: boolean;
  isTricky: boolean;
  germanHint: string;
  comparison: string;
  exampleSq: string;
  exampleDe: string;
  examplePronunciation: string;
  kosovoTip?: string;
  audioId: string;
}

export interface GrammarTable {
  caption?: string;
  headers: string[];
  rows: string[][];
}

export interface GrammarExample {
  sq: string;
  de: string;
  kosovo?: string;
}

export interface GrammarRule {
  title: string;
  explanation: string;
  kosovoComparison?: string;
  examples: GrammarExample[];
}

export interface GrammarSection {
  id: string;
  title: string;
  subtitle: string;
  summary: string;
  rules: GrammarRule[];
  tables: GrammarTable[];
}

export interface CustomWord {
  id: string;
  sq: string;
  de: string;
  pronunciation?: string;
  kosovo?: string;
  note?: string;
  createdAt: string;
}

export type SrsRating = 'again' | 'hard' | 'good' | 'easy';

export interface SrsCardState {
  cardId: string;
  easeFactor: number;
  intervalDays: number;
  repetitions: number;
  dueDate: string; // YYYY-MM-DD local date
  lastReviewed?: string;
}

export interface LessonProgress {
  completed: boolean;
  bestScore: number; // percentage 0..100
  completedAt?: string;
}

export interface UserPreferences {
  showKosovoHints: boolean;
  showPronunciation: boolean;
}

export interface UserProgress {
  version: 1;
  streakDays: number;
  lastActiveDate: string | null;
  lessons: Record<string, LessonProgress>;
  srsCards: Record<string, SrsCardState>;
  customWords: CustomWord[];
  preferences: UserPreferences;
}

export type RouteView =
  | { view: 'home' }
  | { view: 'lesson'; lessonId: string }
  | { view: 'flashcards'; deck?: string }
  | { view: 'alphabet' }
  | { view: 'grammar' }
  | { view: 'dictionary' };
