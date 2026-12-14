import type {
  Lesson,
  LessonModule,
  LessonModuleRaw,
  LessonVocabEntry,
} from '../../types/learning';
import k1 from './kapitel-01-hallo.json';
import k2 from './kapitel-02-familie.json';
import k3 from './kapitel-03-essen.json';
import k4 from './kapitel-04-beziehung.json';
import k5 from './kapitel-05-zeit.json';
import k6 from './kapitel-06-reisen.json';
import k7 from './kapitel-07-wohnen.json';
import k8 from './kapitel-08-kinder.json';
import k9 from './kapitel-09-gesundheit-alltag.json';
import k10 from './kapitel-10-verben-zeiten.json';

const RAW_MODULES: LessonModuleRaw[] = [
  k1 as LessonModuleRaw,
  k2 as LessonModuleRaw,
  k3 as LessonModuleRaw,
  k4 as LessonModuleRaw,
  k5 as LessonModuleRaw,
  k6 as LessonModuleRaw,
  k7 as LessonModuleRaw,
  k8 as LessonModuleRaw,
  k9 as LessonModuleRaw,
  k10 as LessonModuleRaw,
];

let sequentialLessonNumber = 1;

export const MODULES: LessonModule[] = RAW_MODULES.map((mod) => ({
  id: mod.id,
  number: mod.number,
  title: mod.title,
  level: mod.level,
  description: mod.description,
  parts: mod.parts.map((part) => {
    const lesson: Lesson = {
      ...part,
      number: sequentialLessonNumber++,
      code: `${mod.number}.${part.partNumber}`,
      moduleId: mod.id,
      moduleNumber: mod.number,
      moduleTitle: mod.title,
      moduleLevel: mod.level,
    };
    return lesson;
  }),
}));

export const LESSONS: Lesson[] = MODULES.flatMap((mod) => mod.parts);

export function getLessonById(id: string): Lesson | undefined {
  return LESSONS.find((lesson) => lesson.id === id);
}

export function getModuleById(id: string): LessonModule | undefined {
  return MODULES.find((mod) => mod.id === id);
}

export function getNextLesson(currentId: string): Lesson | undefined {
  const idx = LESSONS.findIndex((lesson) => lesson.id === currentId);
  if (idx === -1 || idx + 1 >= LESSONS.length) return undefined;
  return LESSONS[idx + 1];
}

export const ALL_VOCAB: LessonVocabEntry[] = LESSONS.flatMap((lesson) =>
  lesson.vocab.map((item) => ({
    ...item,
    lessonId: lesson.id,
    lessonNumber: lesson.number,
    lessonTitle: lesson.title,
    lessonCode: lesson.code,
    moduleId: lesson.moduleId,
    moduleNumber: lesson.moduleNumber,
    moduleTitle: lesson.moduleTitle,
    partNumber: lesson.partNumber,
  })),
);
