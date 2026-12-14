import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ChevronRight,
  Compass,
  Layers,
  Sparkles,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { useProgress } from '../context/useProgress';
import { ALL_VOCAB, LESSONS, MODULES } from '../data/lessons';

interface HomeViewProps {
  dueCardsCount: number;
  onNavigate: (hash: string) => void;
}

type LevelFilter = 'all' | 'a1' | 'a2';

export function HomeView({ dueCardsCount, onNavigate }: HomeViewProps) {
  const { progress, effectiveStreak } = useProgress();
  const [levelFilter, setLevelFilter] = useState<LevelFilter>('all');

  const completedCount = LESSONS.filter((l) => progress.lessons[l.id]?.completed).length;
  const nextLesson =
    LESSONS.find((l) => !progress.lessons[l.id]?.completed) ?? LESSONS[0];
  const totalVocab = ALL_VOCAB.length + progress.customWords.length;

  const filteredModules = useMemo(() => {
    if (levelFilter === 'a1') return MODULES.filter((m) => m.level === 'A1');
    if (levelFilter === 'a2') return MODULES.filter((m) => m.level !== 'A1');
    return MODULES;
  }, [levelFilter]);

  return (
    <div>
      <section className="hero-card" aria-labelledby="home-hero-title">
        <div className="hero-copy">
          <span className="hero-eyebrow">Standard-Albanisch &amp; Kosovo-Alltag</span>
          <h1 id="home-hero-title" className="hero-title">
            Albanisch lernen für Familie, Alltag &amp; Reisen
          </h1>
          <p className="hero-desc">
            {MODULES.length} Themen-Kapitel in {LESSONS.length} kurzen Einheiten, über{' '}
            {ALL_VOCAB.length} alltagsnahe Wörter &amp; Phrasen mit Aussprache-Hilfe und einem
            intelligenten Karteikarten-Trainer – ohne Login, direkt im Browser.
          </p>
          <div className="hero-actions">
            <button
              id="hero-start-lesson-btn"
              type="button"
              className="btn btn-primary"
              onClick={() => onNavigate(`#/lektion/${nextLesson.id}`)}
            >
              <span>
                {completedCount === 0
                  ? `Mit ${nextLesson.code} starten`
                  : completedCount === LESSONS.length
                    ? 'Einheit 1.1 wiederholen'
                    : `Weiter mit ${nextLesson.code}: ${nextLesson.title}`}
              </span>
              <ArrowRight size={18} aria-hidden="true" />
            </button>
            <button
              id="hero-alphabet-btn"
              type="button"
              className="btn btn-secondary"
              onClick={() => onNavigate('#/alphabet')}
            >
              <BookOpen size={17} aria-hidden="true" />
              <span>36 Buchstaben entdecken</span>
            </button>
          </div>
        </div>

        <div className="hero-stats" aria-label="Dein Lernstand">
          <div className="stat-tile">
            <span className="stat-value">
              {completedCount}/{LESSONS.length}
            </span>
            <span className="stat-label">Einheiten abgeschlossen</span>
          </div>
          <div className="stat-tile">
            <span className="stat-value">{effectiveStreak}</span>
            <span className="stat-label">
              {effectiveStreak === 1 ? 'Tag am Stück' : 'Tage am Stück'}
            </span>
          </div>
          <button
            id="hero-due-cards-btn"
            type="button"
            className="stat-tile stat-tile-action"
            onClick={() => onNavigate('#/karten')}
          >
            <div>
              <div className="stat-value">{dueCardsCount}</div>
              <div className="stat-label">
                Fällige Karteikarten ({totalVocab} Wörter im Aufbau)
              </div>
            </div>
            <span
              className="status-pill neutral"
              style={{ background: 'var(--bg-surface)', color: 'var(--accent-primary)' }}
            >
              <Layers size={14} aria-hidden="true" />
              <span>Üben</span>
            </span>
          </button>
        </div>
      </section>

      <section aria-labelledby="learning-path-heading">
        <div className="section-bar" style={{ flexWrap: 'wrap' }}>
          <div>
            <h2 id="learning-path-heading" className="section-title">
              Dein Lernpfad
            </h2>
            <span className="section-meta">
              {MODULES.length} Kapitel · {LESSONS.length} kompakte Einheiten · {ALL_VOCAB.length}{' '}
              Phrasen
            </span>
          </div>

          <div className="pill-group" role="group" aria-label="Stufe filtern">
            <button
              id="home-filter-all"
              type="button"
              className={`filter-pill ${levelFilter === 'all' ? 'active' : ''}`}
              onClick={() => setLevelFilter('all')}
            >
              Alle ({MODULES.length})
            </button>
            <button
              id="home-filter-a1"
              type="button"
              className={`filter-pill ${levelFilter === 'a1' ? 'active' : ''}`}
              onClick={() => setLevelFilter('a1')}
            >
              A1 Grundlagen (1–5)
            </button>
            <button
              id="home-filter-a2"
              type="button"
              className={`filter-pill ${levelFilter === 'a2' ? 'active' : ''}`}
              onClick={() => setLevelFilter('a2')}
            >
              A1–A2 Alltag &amp; Zukunft (6–10)
            </button>
          </div>
        </div>

        <div className="modules-grid">
          {filteredModules.map((mod) => {
            const doneInMod = mod.parts.filter((p) => progress.lessons[p.id]?.completed).length;
            const vocabInMod = mod.parts.reduce((sum, p) => sum + p.vocab.length, 0);
            const hasNext = mod.parts.some((p) => p.id === nextLesson.id) && doneInMod < mod.parts.length;

            return (
              <article
                key={mod.id}
                id={`module-card-${mod.id}`}
                className={`module-card ${hasNext ? 'is-next' : ''}`}
              >
                <div className="module-card-head">
                  <div className="module-card-meta">
                    <span className="lesson-number">
                      Kapitel {mod.number} · {mod.level}
                    </span>
                    {doneInMod === mod.parts.length ? (
                      <span className="status-pill success">
                        <CheckCircle2 size={13} aria-hidden="true" />
                        <span>
                          {doneInMod}/{mod.parts.length} fertig
                        </span>
                      </span>
                    ) : (
                      <span className="status-pill neutral">
                        {doneInMod}/{mod.parts.length} · {vocabInMod} Wörter
                      </span>
                    )}
                  </div>
                  <h3 className="module-title">{mod.title}</h3>
                  <p className="module-desc">{mod.description}</p>
                </div>

                <div className="module-parts-list">
                  {mod.parts.map((part) => {
                    const lp = progress.lessons[part.id];
                    const isCompleted = Boolean(lp?.completed);
                    const isNext = part.id === nextLesson.id && !isCompleted;
                    const kosovoCount = part.vocab.filter((v) => Boolean(v.kosovo)).length;

                    return (
                      <button
                        key={part.id}
                        id={`lesson-card-${part.id}`}
                        type="button"
                        className={`part-row ${isNext ? 'is-next' : ''}`}
                        onClick={() => onNavigate(`#/lektion/${part.id}`)}
                      >
                        <div className="part-row-main">
                          <span className="part-code">{part.code}</span>
                          <div className="part-title-wrap">
                            <span className="part-title">{part.title}</span>
                            <span className="part-sub">
                              {part.vocab.length} Phrasen · {part.exercises.length} Übungen
                              {kosovoCount > 0 ? ` · ${kosovoCount} KS` : ''}
                            </span>
                          </div>
                        </div>

                        <div className="part-row-right">
                          {isCompleted ? (
                            <span className="status-pill success">
                              <CheckCircle2 size={13} aria-hidden="true" />
                              <span>{lp.bestScore}%</span>
                            </span>
                          ) : isNext ? (
                            <span className="status-pill kosovo">
                              <Sparkles size={12} aria-hidden="true" />
                              <span>Nächster</span>
                            </span>
                          ) : (
                            kosovoCount > 0 && (
                              <Compass
                                size={14}
                                color="var(--accent-kosovo)"
                                aria-hidden="true"
                              />
                            )
                          )}
                          <ChevronRight size={16} aria-hidden="true" />
                        </div>
                      </button>
                    );
                  })}
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
}
