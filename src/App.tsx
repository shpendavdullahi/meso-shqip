import { useCallback, useEffect, useMemo, useState } from 'react';
import { Layout } from './components/Layout';
import { ProgressProvider } from './context/ProgressContext';
import { useProgress } from './context/useProgress';
import { ALL_VOCAB, getLessonById } from './data/lessons';
import type { RouteView } from './types/learning';
import { stopActiveAudio } from './utils/audio';
import { getActiveDueCardIds } from './utils/srs';
import { AlphabetView } from './views/AlphabetView';
import { DictionaryView } from './views/DictionaryView';
import { FlashcardsView } from './views/FlashcardsView';
import { GrammarView } from './views/GrammarView';
import { HomeView } from './views/HomeView';
import { LessonView } from './views/LessonView';

function parseHashRoute(hash: string): RouteView {
  const cleaned = hash.replace(/^#/, '') || '/';
  const parts = cleaned.split('/').filter(Boolean);

  if (parts.length === 0) return { view: 'home' };
  if (parts[0] === 'lektion' && parts[1]) {
    return { view: 'lesson', lessonId: decodeURIComponent(parts[1]) };
  }
  if (parts[0] === 'karten') {
    return { view: 'flashcards', deck: parts[1] ? decodeURIComponent(parts[1]) : undefined };
  }
  if (parts[0] === 'alphabet') return { view: 'alphabet' };
  if (parts[0] === 'grammatik') return { view: 'grammar' };
  if (parts[0] === 'woerterbuch') return { view: 'dictionary' };
  return { view: 'home' };
}

function AppShell() {
  const [route, setRoute] = useState<RouteView>(() => parseHashRoute(window.location.hash));
  const { progress } = useProgress();

  const navigate = useCallback((hash: string) => {
    const normalized = hash.startsWith('#') ? hash : `#${hash}`;
    if (window.location.hash !== normalized) {
      window.location.hash = normalized;
    } else {
      setRoute(parseHashRoute(normalized));
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, []);

  useEffect(() => {
    const handleHashChange = () => {
      stopActiveAudio();
      setRoute(parseHashRoute(window.location.hash));
      window.scrollTo({ top: 0, behavior: 'smooth' });
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  useEffect(() => {
    if (route.view === 'lesson') {
      const lesson = getLessonById(route.lessonId);
      document.title = lesson
        ? `${lesson.code} ${lesson.title} – Mëso Shqip`
        : 'Lektion – Mëso Shqip';
    } else if (route.view === 'flashcards') {
      document.title = 'Karteikarten-Trainer – Mëso Shqip';
    } else if (route.view === 'alphabet') {
      document.title = 'Albanisches Alphabet (36 Buchstaben) – Mëso Shqip';
    } else if (route.view === 'grammar') {
      document.title = 'Grammatik-Spickzettel – Mëso Shqip';
    } else if (route.view === 'dictionary') {
      document.title = 'Wörterbuch & Eigene Wörter – Mëso Shqip';
    } else {
      document.title = 'Mëso Shqip – Albanisch lernen für Alltag, Familie & Reisen';
    }
  }, [route]);

  const dueCardsCount = useMemo(
    () => getActiveDueCardIds(progress, ALL_VOCAB).length,
    [progress],
  );

  return (
    <Layout currentRoute={route} dueCardsCount={dueCardsCount} onNavigate={navigate}>
      {route.view === 'home' && (
        <HomeView dueCardsCount={dueCardsCount} onNavigate={navigate} />
      )}
      {route.view === 'lesson' && (
        <LessonView key={route.lessonId} lessonId={route.lessonId} onNavigate={navigate} />
      )}
      {route.view === 'flashcards' && (
        <FlashcardsView
          key={route.deck ?? 'default'}
          initialDeck={route.deck}
          onNavigate={navigate}
        />
      )}
      {route.view === 'alphabet' && <AlphabetView />}
      {route.view === 'grammar' && <GrammarView />}
      {route.view === 'dictionary' && <DictionaryView />}
    </Layout>
  );
}

export function App() {
  return (
    <ProgressProvider>
      <AppShell />
    </ProgressProvider>
  );
}

export default App;
