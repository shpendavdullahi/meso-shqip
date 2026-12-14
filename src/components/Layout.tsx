import {
  BookOpen,
  Compass,
  Flame,
  Languages,
  Layers,
  Library,
  Map,
  X,
} from 'lucide-react';
import type { ReactNode } from 'react';
import { useProgress } from '../context/useProgress';
import type { RouteView } from '../types/learning';

interface LayoutProps {
  currentRoute: RouteView;
  dueCardsCount: number;
  onNavigate: (hash: string) => void;
  children: ReactNode;
}

interface NavEntry {
  id: string;
  label: string;
  hash: string;
  isActive: (route: RouteView) => boolean;
  icon: (props: { size: number }) => ReactNode;
  badge?: number;
}

export function Layout({
  currentRoute,
  dueCardsCount,
  onNavigate,
  children,
}: LayoutProps) {
  const { progress, effectiveStreak, updatePreferences, toastMessage, dismissToast } =
    useProgress();

  const navEntries: NavEntry[] = [
    {
      id: 'nav-learn',
      label: 'Lernen',
      hash: '#/',
      isActive: (r) => r.view === 'home' || r.view === 'lesson',
      icon: ({ size }) => <Map size={size} aria-hidden="true" />,
    },
    {
      id: 'nav-flashcards',
      label: 'Karten',
      hash: '#/karten',
      isActive: (r) => r.view === 'flashcards',
      icon: ({ size }) => <Layers size={size} aria-hidden="true" />,
      badge: dueCardsCount > 0 ? dueCardsCount : undefined,
    },
    {
      id: 'nav-alphabet',
      label: 'Alphabet',
      hash: '#/alphabet',
      isActive: (r) => r.view === 'alphabet',
      icon: ({ size }) => <Languages size={size} aria-hidden="true" />,
    },
    {
      id: 'nav-grammar',
      label: 'Grammatik',
      hash: '#/grammatik',
      isActive: (r) => r.view === 'grammar',
      icon: ({ size }) => <BookOpen size={size} aria-hidden="true" />,
    },
    {
      id: 'nav-dictionary',
      label: 'Wörterbuch',
      hash: '#/woerterbuch',
      isActive: (r) => r.view === 'dictionary',
      icon: ({ size }) => <Library size={size} aria-hidden="true" />,
    },
  ];

  const showKosovo = progress.preferences.showKosovoHints;

  return (
    <div className="app-shell">
      <header className="site-header">
        <div className="site-header-inner">
          <a
            href="#/"
            className="brand-link"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('#/');
            }}
          >
            <span className="brand-mark" aria-hidden="true">
              Sh
            </span>
            <span className="brand-name">Mëso Shqip</span>
          </a>

          <nav className="desktop-nav" aria-label="Hauptnavigation">
            {navEntries.map((item) => {
              const active = item.isActive(currentRoute);
              return (
                <button
                  key={item.id}
                  id={item.id}
                  type="button"
                  className={`nav-item ${active ? 'active' : ''}`}
                  onClick={() => onNavigate(item.hash)}
                  aria-current={active ? 'page' : undefined}
                >
                  {item.icon({ size: 17 })}
                  <span>{item.label}</span>
                  {item.badge !== undefined && (
                    <span className="nav-badge" aria-label={`${item.badge} fällige Karten`}>
                      {item.badge > 99 ? '99+' : item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          <div className="header-actions">
            <button
              id="toggle-kosovo-hints"
              type="button"
              className={`kosovo-toggle-btn ${showKosovo ? 'is-on' : ''}`}
              onClick={() => updatePreferences({ showKosovoHints: !showKosovo })}
              aria-pressed={showKosovo}
              title="Alltagshinweise aus dem Kosovo (Gegisch) ein- oder ausblenden"
            >
              <span className="kosovo-toggle-dot" aria-hidden="true" />
              <Compass size={15} aria-hidden="true" />
              <span>
                Kosovo<span className="kosovo-toggle-label-full">-Alltag</span>
              </span>
            </button>

            <div
              className="streak-pill"
              title="Tage in Folge aktiv gelernt"
              aria-label={`Lernstreak: ${effectiveStreak} Tage`}
            >
              <Flame
                size={15}
                color={effectiveStreak > 0 ? '#B83227' : '#7C736A'}
                aria-hidden="true"
              />
              <span>{effectiveStreak}</span>
            </div>
          </div>
        </div>
      </header>

      <main className="main-content">{children}</main>

      <footer className="site-footer">
        <p>
          Mëso Shqip · Standard-Albanisch mit Kosovo-Alltagshinweisen · Dein Fortschritt bleibt
          lokal in diesem Browser gespeichert.
        </p>
      </footer>

      <nav className="mobile-bottom-nav" aria-label="Mobile Navigation">
        {navEntries.map((item) => {
          const active = item.isActive(currentRoute);
          return (
            <button
              key={`${item.id}-mobile`}
              id={`${item.id}-mobile`}
              type="button"
              className={`mobile-nav-btn ${active ? 'active' : ''}`}
              onClick={() => onNavigate(item.hash)}
              aria-current={active ? 'page' : undefined}
            >
              {item.icon({ size: 20 })}
              <span>{item.label}</span>
              {item.badge !== undefined && (
                <span className="mobile-nav-badge">{item.badge > 99 ? '99+' : item.badge}</span>
              )}
            </button>
          );
        })}
      </nav>

      {toastMessage && (
        <div className="audio-toast" role="status" aria-live="polite">
          <span style={{ flex: 1 }}>{toastMessage}</span>
          <button
            type="button"
            onClick={dismissToast}
            aria-label="Hinweis schließen"
            style={{
              background: 'transparent',
              border: 'none',
              color: '#FAF7F2',
              padding: 4,
              display: 'grid',
              placeItems: 'center',
            }}
          >
            <X size={16} />
          </button>
        </div>
      )}
    </div>
  );
}
