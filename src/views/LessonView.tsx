import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Eye,
  EyeOff,
  HelpCircle,
  MessageCircle,
  RotateCcw,
  Sparkles,
  XCircle,
} from 'lucide-react';
import { useMemo, useRef, useState } from 'react';
import { AudioButton } from '../components/AudioButton';
import { DiacriticBar } from '../components/DiacriticBar';
import { KosovoBadge } from '../components/KosovoBadge';
import { useProgress } from '../context/useProgress';
import { getLessonById, getModuleById, getNextLesson } from '../data/lessons';
import type { Exercise } from '../types/learning';
import { evaluateAlbanianAnswer } from '../utils/text';

interface LessonViewProps {
  lessonId: string;
  onNavigate: (hash: string) => void;
}

type LessonTab = 'vocab' | 'dialogue' | 'exercises';

export function LessonView({ lessonId, onNavigate }: LessonViewProps) {
  const lesson = getLessonById(lessonId);
  const { progress, updatePreferences, markLessonComplete, recordStudyActivity } = useProgress();

  const [activeTab, setActiveTab] = useState<LessonTab>('vocab');
  const [showTranslations, setShowTranslations] = useState(true);

  // Exercise runner state
  const [exIndex, setExIndex] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [finished, setFinished] = useState(false);

  // Per-question state
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [selectedTokenIndices, setSelectedTokenIndices] = useState<number[]>([]);
  const [fillInput, setFillInput] = useState('');
  const [checkedState, setCheckedState] = useState<{
    isCorrect: boolean;
    status: 'exact' | 'diacritic-hint' | 'incorrect';
    expectedText: string;
  } | null>(null);

  const fillInputRef = useRef<HTMLInputElement | null>(null);

  const parentModule = useMemo(() => {
    if (!lesson) return undefined;
    return getModuleById(lesson.moduleId);
  }, [lesson]);

  const nextLesson = useMemo(() => {
    if (!lesson) return undefined;
    return getNextLesson(lesson.id);
  }, [lesson]);

  if (!lesson) {
    return (
      <div className="surface-card" style={{ padding: 28, textAlign: 'center' }}>
        <h1>Lektion nicht gefunden</h1>
        <p style={{ margin: '10px 0 18px', color: 'var(--text-secondary)' }}>
          Diese Lektion existiert leider nicht. Kehre einfach zum Lernpfad zurück.
        </p>
        <button type="button" className="btn btn-primary" onClick={() => onNavigate('#/')}>
          Zurück zum Lernpfad
        </button>
      </div>
    );
  }

  const currentExercise: Exercise | undefined = lesson.exercises[exIndex];

  const resetQuestionState = () => {
    setSelectedOption(null);
    setSelectedTokenIndices([]);
    setFillInput('');
    setCheckedState(null);
  };

  const restartExercises = () => {
    setExIndex(0);
    setCorrectCount(0);
    setFinished(false);
    resetQuestionState();
  };

  const handleCheckExercise = () => {
    if (!currentExercise || checkedState) return;

    let isCorrect = false;
    let status: 'exact' | 'diacritic-hint' | 'incorrect' = 'incorrect';
    let expectedText = '';

    if (currentExercise.type === 'multiple-choice') {
      if (selectedOption === null) return;
      isCorrect = selectedOption === currentExercise.correctIndex;
      status = isCorrect ? 'exact' : 'incorrect';
      expectedText = currentExercise.options[currentExercise.correctIndex];
    } else if (currentExercise.type === 'sentence-builder') {
      if (selectedTokenIndices.length === 0) return;
      const built = selectedTokenIndices.map((idx) => currentExercise.tokens[idx]).join(' ');
      const evalRes = evaluateAlbanianAnswer(built, [currentExercise.targetSq]);
      isCorrect = evalRes.status !== 'incorrect';
      status = evalRes.status;
      expectedText = currentExercise.targetSq;
    } else if (currentExercise.type === 'fill-blank') {
      if (!fillInput.trim()) return;
      const evalRes = evaluateAlbanianAnswer(fillInput, currentExercise.acceptedAnswers);
      isCorrect = evalRes.status !== 'incorrect';
      status = evalRes.status;
      expectedText = evalRes.expected;
    }

    if (isCorrect) {
      setCorrectCount((prev) => prev + 1);
    }
    recordStudyActivity();
    setCheckedState({ isCorrect, status, expectedText });
  };

  const handleNextExercise = () => {
    if (!lesson) return;
    if (exIndex + 1 < lesson.exercises.length) {
      setExIndex((prev) => prev + 1);
      resetQuestionState();
    } else {
      const scorePercent = Math.round((correctCount / lesson.exercises.length) * 100);
      markLessonComplete(lesson.id, scorePercent);
      setFinished(true);
    }
  };

  const handleInsertDiacritic = (char: string) => {
    const input = fillInputRef.current;
    if (!input) {
      setFillInput((prev) => prev + char);
      return;
    }
    const start = input.selectionStart ?? fillInput.length;
    const end = input.selectionEnd ?? fillInput.length;
    const updated = fillInput.slice(0, start) + char + fillInput.slice(end);
    setFillInput(updated);
    window.requestAnimationFrame(() => {
      input.focus();
      input.setSelectionRange(start + char.length, start + char.length);
    });
  };

  const lessonCompletion = progress.lessons[lesson.id];

  return (
    <div>
      <button
        id="back-to-path-btn"
        type="button"
        className="breadcrumb-btn"
        onClick={() => onNavigate('#/')}
      >
        <ArrowLeft size={16} aria-hidden="true" />
        <span>Zurück zum Lernpfad</span>
      </button>

      <header className="page-header">
        <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
          <span className="lesson-number">
            Kapitel {lesson.moduleNumber}: {lesson.moduleTitle} · Teil {lesson.partNumber}/3
          </span>
          {lessonCompletion?.completed && (
            <span className="status-pill success">
              <CheckCircle2 size={14} aria-hidden="true" />
              <span>Abgeschlossen · Bestwert {lessonCompletion.bestScore}%</span>
            </span>
          )}
        </div>
        <h1 className="page-title">
          {lesson.code} {lesson.title}
        </h1>
        <p className="page-subtitle">{lesson.description}</p>

        {parentModule && parentModule.parts.length > 1 && (
          <div className="part-switcher" role="navigation" aria-label="Teile dieses Kapitels">
            {parentModule.parts.map((part) => {
              const active = part.id === lesson.id;
              const done = Boolean(progress.lessons[part.id]?.completed);
              return (
                <button
                  key={part.id}
                  id={`part-switch-${part.id}`}
                  type="button"
                  className={`filter-pill ${active ? 'active' : ''}`}
                  onClick={() => onNavigate(`#/lektion/${part.id}`)}
                >
                  {part.code} {part.title}
                  {done && !active ? ' ✓' : ''}
                </button>
              );
            })}
          </div>
        )}
      </header>

      <div className="tabs-bar" role="tablist" aria-label="Lektionsbereiche">
        <button
          id="tab-vocab"
          type="button"
          role="tab"
          aria-selected={activeTab === 'vocab'}
          className={`tab-btn ${activeTab === 'vocab' ? 'active' : ''}`}
          onClick={() => setActiveTab('vocab')}
        >
          <BookOpen size={16} aria-hidden="true" />
          <span>
            1. Vokabeln<span className="tab-count-mobile-hide"> ({lesson.vocab.length})</span>
          </span>
        </button>
        <button
          id="tab-dialogue"
          type="button"
          role="tab"
          aria-selected={activeTab === 'dialogue'}
          className={`tab-btn ${activeTab === 'dialogue' ? 'active' : ''}`}
          onClick={() => setActiveTab('dialogue')}
        >
          <MessageCircle size={16} aria-hidden="true" />
          <span>2. Mini-Dialog</span>
        </button>
        <button
          id="tab-exercises"
          type="button"
          role="tab"
          aria-selected={activeTab === 'exercises'}
          className={`tab-btn ${activeTab === 'exercises' ? 'active' : ''}`}
          onClick={() => setActiveTab('exercises')}
        >
          <HelpCircle size={16} aria-hidden="true" />
          <span>
            3. Übungen<span className="tab-count-mobile-hide"> ({lesson.exercises.length})</span>
          </span>
        </button>
      </div>

      {activeTab === 'vocab' && (
        <section aria-label="Vokabeln und Phrasen">
          <div className="toolbar-row">
            <span style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
              Tippe auf das Lautsprecher-Symbol für vorgemerkte Sprachaufnahmen.
            </span>
            <button
              id="toggle-pronunciation-btn"
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() =>
                updatePreferences({ showPronunciation: !progress.preferences.showPronunciation })
              }
            >
              {progress.preferences.showPronunciation ? (
                <>
                  <EyeOff size={15} aria-hidden="true" />
                  <span>Aussprache ausblenden</span>
                </>
              ) : (
                <>
                  <Eye size={15} aria-hidden="true" />
                  <span>Aussprache anzeigen</span>
                </>
              )}
            </button>
          </div>

          <div className="vocab-list">
            {lesson.vocab.map((item) => (
              <article key={item.id} className="vocab-card">
                <div className="vocab-card-head">
                  <div>
                    <div className="vocab-sq">{item.sq}</div>
                    {progress.preferences.showPronunciation && (
                      <div className="vocab-pron">{item.pronunciation}</div>
                    )}
                  </div>
                  <AudioButton audioId={item.audioId} label={item.sq} />
                </div>

                <div className="vocab-de">{item.de}</div>

                {item.kosovo && <KosovoBadge text={item.kosovo} note={item.kosovoNote} />}

                {item.note && <p className="vocab-note">{item.note}</p>}
              </article>
            ))}
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 22 }}>
            <button
              id="vocab-next-dialogue-btn"
              type="button"
              className="btn btn-primary"
              onClick={() => setActiveTab('dialogue')}
            >
              <span>Weiter zum Mini-Dialog</span>
              <ArrowRight size={17} aria-hidden="true" />
            </button>
          </div>
        </section>
      )}

      {activeTab === 'dialogue' && (
        <section aria-label="Mini-Dialog">
          <div className="toolbar-row">
            <span style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
              Lies das Gespräch laut mit – bei Bedarf mit verdeckter Übersetzung.
            </span>
            <button
              id="toggle-dialogue-translations-btn"
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => setShowTranslations((prev) => !prev)}
            >
              {showTranslations ? (
                <>
                  <EyeOff size={15} aria-hidden="true" />
                  <span>Deutsch ausblenden</span>
                </>
              ) : (
                <>
                  <Eye size={15} aria-hidden="true" />
                  <span>Deutsch einblenden</span>
                </>
              )}
            </button>
          </div>

          <div className="dialogue-stream">
            {lesson.dialogue.map((line, index) => (
              <div
                key={`${line.audioId}-${index}`}
                className={`dialogue-line ${index % 2 === 1 ? 'speaker-b' : ''}`}
              >
                <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 6 }}>
                  <div className="dialogue-speaker">{line.speaker}</div>
                  <div className="dialogue-sq">{line.sq}</div>
                  {line.kosovo && <KosovoBadge text={line.kosovo} />}
                  {showTranslations && <div className="dialogue-de">{line.de}</div>}
                </div>
                <AudioButton audioId={line.audioId} label={line.sq} size="sm" />
              </div>
            ))}
          </div>

          <aside className="culture-callout" aria-label="Kultur- und Alltagstipp">
            <div className="culture-callout-title">
              <Sparkles size={17} color="var(--accent-primary)" aria-hidden="true" />
              <span>{lesson.culturalTip.title}</span>
            </div>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.94rem' }}>
              {lesson.culturalTip.body}
            </p>
          </aside>

          <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
            <button
              id="dialogue-next-exercises-btn"
              type="button"
              className="btn btn-primary"
              onClick={() => setActiveTab('exercises')}
            >
              <span>Weiter zu den Übungen</span>
              <ArrowRight size={17} aria-hidden="true" />
            </button>
          </div>
        </section>
      )}

      {activeTab === 'exercises' && (
        <section aria-label="Interaktive Übungen">
          {finished ? (
            <div className="exercise-shell" style={{ textAlign: 'center' }}>
              <div
                style={{
                  width: 56,
                  height: 56,
                  borderRadius: '50%',
                  background: 'var(--accent-success-soft)',
                  color: 'var(--accent-success)',
                  display: 'grid',
                  placeItems: 'center',
                  margin: '0 auto 14px',
                }}
              >
                <CheckCircle2 size={30} aria-hidden="true" />
              </div>
              <h2 style={{ fontSize: '1.6rem', marginBottom: 6 }}>
                Shumë mirë! Einheit {lesson.code} geschafft
              </h2>
              <p style={{ color: 'var(--text-secondary)', marginBottom: 20 }}>
                Du hast {correctCount} von {lesson.exercises.length} Aufgaben richtig gelöst (
                {Math.round((correctCount / lesson.exercises.length) * 100)}%).
              </p>
              <div
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  justifyContent: 'center',
                  gap: 10,
                }}
              >
                <button
                  id="restart-exercises-btn"
                  type="button"
                  className="btn btn-secondary"
                  onClick={restartExercises}
                >
                  <RotateCcw size={16} aria-hidden="true" />
                  <span>Nochmal üben</span>
                </button>
                <button
                  id="goto-lesson-flashcards-btn"
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => onNavigate(`#/karten/${lesson.id}`)}
                >
                  <span>Vokabeln als Karteikarten</span>
                </button>
                {nextLesson ? (
                  <button
                    id="goto-next-lesson-btn"
                    type="button"
                    className="btn btn-primary"
                    onClick={() => onNavigate(`#/lektion/${nextLesson.id}`)}
                  >
                    <span>
                      Weiter zu {nextLesson.code}: {nextLesson.title}
                    </span>
                    <ArrowRight size={17} aria-hidden="true" />
                  </button>
                ) : (
                  <button
                    id="goto-home-finished-btn"
                    type="button"
                    className="btn btn-primary"
                    onClick={() => onNavigate('#/')}
                  >
                    <span>Zur Übersicht</span>
                  </button>
                )}
              </div>
            </div>
          ) : currentExercise ? (
            <div className="exercise-shell">
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginBottom: 8,
                  fontSize: '0.84rem',
                  color: 'var(--text-muted)',
                  fontWeight: 600,
                }}
              >
                <span>
                  Aufgabe {exIndex + 1} von {lesson.exercises.length}
                </span>
                <span>{correctCount} richtig</span>
              </div>
              <div className="progress-track">
                <div
                  className="progress-fill"
                  style={{
                    width: `${((exIndex + (checkedState ? 1 : 0)) / lesson.exercises.length) * 100}%`,
                  }}
                />
              </div>

              {currentExercise.type === 'multiple-choice' && (
                <div>
                  <div className="exercise-type-label">Bedeutung wählen</div>
                  <h2 className="exercise-prompt">{currentExercise.prompt}</h2>
                  <div className="mc-options">
                    {currentExercise.options.map((opt, idx) => {
                      let cls = 'mc-option-btn';
                      if (checkedState) {
                        if (idx === currentExercise.correctIndex) cls += ' correct';
                        else if (idx === selectedOption) cls += ' wrong';
                      } else if (idx === selectedOption) {
                        cls += ' selected';
                      }
                      return (
                        <button
                          key={opt}
                          id={`mc-option-${idx}`}
                          type="button"
                          className={cls}
                          disabled={Boolean(checkedState)}
                          onClick={() => setSelectedOption(idx)}
                        >
                          <span>{opt}</span>
                          {checkedState && idx === currentExercise.correctIndex && (
                            <CheckCircle2 size={18} aria-hidden="true" />
                          )}
                          {checkedState &&
                            idx === selectedOption &&
                            idx !== currentExercise.correctIndex && (
                              <XCircle size={18} aria-hidden="true" />
                            )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {currentExercise.type === 'sentence-builder' && (
                <div>
                  <div className="exercise-type-label">Satz-Baukasten</div>
                  <h2 className="exercise-prompt">{currentExercise.promptDe}</h2>

                  <div className="builder-tray" aria-label="Zusammengesetzter Satz">
                    {selectedTokenIndices.length === 0 ? (
                      <span style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                        Tippe unten auf die Wörter, um den Satz zu bauen …
                      </span>
                    ) : (
                      selectedTokenIndices.map((tokenIdx, pos) => (
                        <button
                          key={`${tokenIdx}-${pos}`}
                          type="button"
                          className="word-chip in-tray"
                          disabled={Boolean(checkedState)}
                          onClick={() =>
                            setSelectedTokenIndices((prev) => prev.filter((_, i) => i !== pos))
                          }
                        >
                          {currentExercise.tokens[tokenIdx]}
                        </button>
                      ))
                    )}
                  </div>

                  <div className="builder-bank" aria-label="Verfügbare Wortbausteine">
                    {currentExercise.tokens.map((token, idx) => {
                      const isUsed = selectedTokenIndices.includes(idx);
                      if (isUsed) return null;
                      return (
                        <button
                          key={`${token}-${idx}`}
                          id={`builder-token-${idx}`}
                          type="button"
                          className="word-chip"
                          disabled={Boolean(checkedState)}
                          onClick={() => setSelectedTokenIndices((prev) => [...prev, idx])}
                        >
                          {token}
                        </button>
                      );
                    })}
                  </div>

                  {!checkedState && selectedTokenIndices.length > 0 && (
                    <button
                      type="button"
                      className="btn btn-ghost btn-sm"
                      onClick={() => setSelectedTokenIndices([])}
                    >
                      <RotateCcw size={14} aria-hidden="true" />
                      <span>Auswahl zurücksetzen</span>
                    </button>
                  )}
                </div>
              )}

              {currentExercise.type === 'fill-blank' && (
                <div>
                  <div className="exercise-type-label">Lückentext</div>
                  <h2 className="exercise-prompt">{currentExercise.promptDe}</h2>

                  <div className="fill-sentence-box">
                    {currentExercise.sentenceBefore && <span>{currentExercise.sentenceBefore} </span>}
                    <span className="fill-blank-highlight">
                      {fillInput.trim() ? fillInput.trim() : '______'}
                    </span>
                    {currentExercise.sentenceAfter && <span> {currentExercise.sentenceAfter}</span>}
                  </div>

                  <input
                    id="fill-blank-input"
                    ref={fillInputRef}
                    type="text"
                    className="text-input"
                    value={fillInput}
                    disabled={Boolean(checkedState)}
                    onChange={(e) => setFillInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && !checkedState && fillInput.trim()) {
                        handleCheckExercise();
                      }
                    }}
                    placeholder="Albanisches Wort eingeben …"
                    autoComplete="off"
                    autoCapitalize="none"
                  />

                  {!checkedState && <DiacriticBar onInsert={handleInsertDiacritic} />}
                </div>
              )}

              {checkedState && (
                <div
                  className={`feedback-banner ${
                    checkedState.status === 'exact'
                      ? 'success'
                      : checkedState.status === 'diacritic-hint'
                        ? 'warning'
                        : 'error'
                  }`}
                  role="status"
                >
                  <div style={{ fontWeight: 700, display: 'flex', alignItems: 'center', gap: 6 }}>
                    {checkedState.isCorrect ? (
                      <CheckCircle2 size={18} aria-hidden="true" />
                    ) : (
                      <XCircle size={18} aria-hidden="true" />
                    )}
                    <span>
                      {checkedState.status === 'exact'
                        ? 'Richtig!'
                        : checkedState.status === 'diacritic-hint'
                          ? `Richtig! Achte auf die Schreibweise mit ë / ç: „${checkedState.expectedText}“`
                          : `Nicht ganz – richtig ist: „${checkedState.expectedText}“`}
                    </span>
                  </div>
                  <p style={{ fontSize: '0.9rem' }}>{currentExercise.explanation}</p>
                  {currentExercise.kosovoHint && progress.preferences.showKosovoHints && (
                    <KosovoBadge text={currentExercise.kosovoHint} />
                  )}
                </div>
              )}

              <div
                style={{
                  display: 'flex',
                  justifyContent: 'flex-end',
                  marginTop: 20,
                  gap: 10,
                }}
              >
                {!checkedState ? (
                  <button
                    id="check-exercise-btn"
                    type="button"
                    className="btn btn-primary"
                    disabled={
                      (currentExercise.type === 'multiple-choice' && selectedOption === null) ||
                      (currentExercise.type === 'sentence-builder' &&
                        selectedTokenIndices.length === 0) ||
                      (currentExercise.type === 'fill-blank' && !fillInput.trim())
                    }
                    onClick={handleCheckExercise}
                  >
                    Antwort prüfen
                  </button>
                ) : (
                  <button
                    id="next-exercise-btn"
                    type="button"
                    className="btn btn-primary"
                    onClick={handleNextExercise}
                  >
                    <span>
                      {exIndex + 1 < lesson.exercises.length ? 'Nächste Aufgabe' : 'Lektion abschließen'}
                    </span>
                    <ArrowRight size={17} aria-hidden="true" />
                  </button>
                )}
              </div>
            </div>
          ) : null}
        </section>
      )}
    </div>
  );
}
