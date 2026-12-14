import { ArrowLeftRight, CheckCircle2, RotateCcw, Sparkles } from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { AudioButton } from '../components/AudioButton';
import { KosovoBadge } from '../components/KosovoBadge';
import { useProgress } from '../context/useProgress';
import { ALL_VOCAB, LESSONS, MODULES } from '../data/lessons';
import type { SrsRating } from '../types/learning';
import { getActiveDueCardIds, previewSrsIntervals } from '../utils/srs';

interface FlashcardsViewProps {
  initialDeck?: string;
  onNavigate: (hash: string) => void;
}

interface FlashcardItem {
  id: string;
  sq: string;
  de: string;
  pronunciation?: string;
  kosovo?: string;
  kosovoNote?: string;
  note?: string;
  audioId?: string;
  sourceLabel: string;
  lessonId?: string;
  moduleId?: string;
}

export function FlashcardsView({ initialDeck, onNavigate }: FlashcardsViewProps) {
  const { progress, rateFlashcard } = useProgress();
  const [deck, setDeck] = useState<string>(initialDeck || 'due');
  const [direction, setDirection] = useState<'sq-de' | 'de-sq'>('sq-de');
  const [isFlipped, setIsFlipped] = useState(false);
  const [reviewedInSession, setReviewedInSession] = useState(0);
  const [freeReviewQueue, setFreeReviewQueue] = useState<string[] | null>(null);

  const allCards: FlashcardItem[] = useMemo(() => {
    const lessonCards: FlashcardItem[] = ALL_VOCAB.map((item) => ({
      id: item.id,
      sq: item.sq,
      de: item.de,
      pronunciation: item.pronunciation,
      kosovo: item.kosovo,
      kosovoNote: item.kosovoNote,
      note: item.note,
      audioId: item.audioId,
      sourceLabel: `Einheit ${item.lessonCode}`,
      lessonId: item.lessonId,
      moduleId: item.moduleId,
    }));

    const customCards: FlashcardItem[] = progress.customWords.map((w) => ({
      id: w.id,
      sq: w.sq,
      de: w.de,
      pronunciation: w.pronunciation,
      kosovo: w.kosovo,
      note: w.note,
      sourceLabel: 'Eigenes Wort',
    }));

    return [...customCards, ...lessonCards];
  }, [progress.customWords]);

  const activeDueSet = useMemo(
    () => new Set(getActiveDueCardIds(progress, ALL_VOCAB)),
    [progress],
  );

  const deckCards = useMemo(() => {
    if (deck === 'due') {
      return allCards.filter((c) => activeDueSet.has(c.id));
    }
    if (deck === 'all') {
      return allCards;
    }
    if (deck === 'custom') {
      return allCards.filter((c) => c.sourceLabel === 'Eigenes Wort');
    }
    if (deck.startsWith('module:')) {
      const moduleId = deck.slice(7);
      return allCards.filter((c) => c.moduleId === moduleId);
    }
    const lesson = LESSONS.find((l) => l.id === deck);
    if (lesson) {
      return allCards.filter((c) => c.lessonId === lesson.id);
    }
    return allCards;
  }, [activeDueSet, allCards, deck]);

  // For non-due decks, keep an explicit session queue so every card can be stepped through cleanly
  const activeQueueIds = useMemo(() => {
    if (deck === 'due') {
      return deckCards.map((c) => c.id);
    }
    if (freeReviewQueue !== null) {
      return freeReviewQueue.filter((id) => deckCards.some((c) => c.id === id));
    }
    return deckCards.map((c) => c.id);
  }, [deck, deckCards, freeReviewQueue]);

  const currentCard = useMemo(() => {
    const firstId = activeQueueIds[0];
    return allCards.find((c) => c.id === firstId) ?? null;
  }, [activeQueueIds, allCards]);

  const handleSelectDeck = (nextDeck: string) => {
    setDeck(nextDeck);
    setFreeReviewQueue(null);
    setIsFlipped(false);
    setReviewedInSession(0);
  };

  const handleRate = useCallback(
    (rating: SrsRating) => {
      if (!currentCard) return;
      rateFlashcard(currentCard.id, rating);
      setIsFlipped(false);
      setReviewedInSession((prev) => prev + 1);

      if (deck !== 'due') {
        const baseQueue = freeReviewQueue ?? deckCards.map((c) => c.id);
        const rest = baseQueue.slice(1);
        if (rating === 'again') {
          setFreeReviewQueue([...rest, currentCard.id]);
        } else {
          setFreeReviewQueue(rest);
        }
      }
    },
    [currentCard, deck, deckCards, freeReviewQueue, rateFlashcard],
  );

  // Keyboard shortcuts: Space to flip, 1-4 to rate when flipped
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (!currentCard) return;

      if (e.code === 'Space') {
        e.preventDefault();
        setIsFlipped((prev) => !prev);
      } else if (isFlipped) {
        const map: Record<string, SrsRating> = {
          Digit1: 'again',
          Digit2: 'hard',
          Digit3: 'good',
          Digit4: 'easy',
        };
        const rating = map[e.code];
        if (rating) {
          e.preventDefault();
          handleRate(rating);
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [currentCard, handleRate, isFlipped]);

  const intervalPreviews = currentCard
    ? previewSrsIntervals(progress.srsCards[currentCard.id], currentCard.id)
    : null;

  const dueCount = activeDueSet.size;
  const isChapterOrUnitSelected =
    deck !== 'due' && deck !== 'all' && deck !== 'custom';

  return (
    <div>
      <header className="page-header">
        <h1 className="page-title">Karteikarten-Trainer</h1>
        <p className="page-subtitle">
          Wiederhole Wörter und Alltagssätze mit intelligenter Wiederholung: Unter „Fällig heute“
          siehst du deine freigeschalteten Einheiten und eigene Wörter – oder wähle frei ein
          beliebiges Kapitel aus allen {allCards.length} Einträgen.
        </p>
      </header>

      <div className="flashcard-controls">
        <div className="pill-group" role="group" aria-label="Karten-Auswahl">
          <button
            id="deck-due"
            type="button"
            className={`filter-pill ${deck === 'due' ? 'active' : ''}`}
            onClick={() => handleSelectDeck('due')}
          >
            Fällig heute ({dueCount})
          </button>
          <button
            id="deck-all"
            type="button"
            className={`filter-pill ${deck === 'all' ? 'active' : ''}`}
            onClick={() => handleSelectDeck('all')}
          >
            Alle ({allCards.length})
          </button>
          <button
            id="deck-custom"
            type="button"
            className={`filter-pill ${deck === 'custom' ? 'active' : ''}`}
            onClick={() => handleSelectDeck('custom')}
          >
            Eigene Wörter ({progress.customWords.length})
          </button>

          <select
            id="flashcard-chapter-select"
            aria-label="Kapitel oder Einheit auswählen"
            className="select-input"
            value={isChapterOrUnitSelected ? deck : ''}
            onChange={(e) => {
              if (e.target.value) handleSelectDeck(e.target.value);
            }}
          >
            <option value="" disabled>
              Kapitel / Einheit wählen …
            </option>
            {MODULES.map((mod) => (
              <optgroup key={mod.id} label={`Kapitel ${mod.number}: ${mod.title}`}>
                <option value={`module:${mod.id}`}>
                  Ganzes Kapitel {mod.number} (
                  {mod.parts.reduce((s, p) => s + p.vocab.length, 0)} Wörter)
                </option>
                {mod.parts.map((part) => (
                  <option key={part.id} value={part.id}>
                    {part.code} {part.title} ({part.vocab.length})
                  </option>
                ))}
              </optgroup>
            ))}
          </select>
        </div>

        <button
          id="flashcard-direction-btn"
          type="button"
          className="btn btn-secondary btn-sm"
          onClick={() => {
            setDirection((prev) => (prev === 'sq-de' ? 'de-sq' : 'sq-de'));
            setIsFlipped(false);
          }}
        >
          <ArrowLeftRight size={15} aria-hidden="true" />
          <span>{direction === 'sq-de' ? 'Albanisch → Deutsch' : 'Deutsch → Albanisch'}</span>
        </button>
      </div>

      {!currentCard ? (
        <div
          className="surface-card"
          style={{
            maxWidth: 560,
            margin: '24px auto',
            padding: 32,
            textAlign: 'center',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 12,
          }}
        >
          <div
            style={{
              width: 52,
              height: 52,
              borderRadius: '50%',
              background: 'var(--accent-success-soft)',
              color: 'var(--accent-success)',
              display: 'grid',
              placeItems: 'center',
            }}
          >
            {deck === 'custom' && progress.customWords.length === 0 ? (
              <Sparkles size={24} aria-hidden="true" />
            ) : (
              <CheckCircle2 size={26} aria-hidden="true" />
            )}
          </div>

          {deck === 'custom' && progress.customWords.length === 0 ? (
            <>
              <h2>Noch keine eigenen Wörter angelegt</h2>
              <p style={{ color: 'var(--text-secondary)' }}>
                Füge im Wörterbuch eigene Ausdrücke oder Familiensätze hinzu – sie erscheinen dann
                sofort auch hier im Trainer.
              </p>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => onNavigate('#/woerterbuch')}
              >
                Zum Wörterbuch
              </button>
            </>
          ) : (
            <>
              <h2>
                {deck === 'due'
                  ? 'Alles für heute wiederholt!'
                  : 'Stapel komplett durchgegangen!'}
              </h2>
              <p style={{ color: 'var(--text-secondary)' }}>
                {reviewedInSession > 0
                  ? `Stark! Du hast in dieser Runde ${reviewedInSession} Karten geübt.`
                  : 'Aktuell sind keine Karten in dieser Auswahl fällig.'}
              </p>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, justifyContent: 'center' }}>
                {deck === 'due' ? (
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={() => handleSelectDeck('all')}
                  >
                    Trotzdem alle {allCards.length} frei üben
                  </button>
                ) : (
                  <button
                    type="button"
                    className="btn btn-primary"
                    onClick={() => {
                      setFreeReviewQueue(deckCards.map((c) => c.id));
                      setIsFlipped(false);
                    }}
                  >
                    <RotateCcw size={16} aria-hidden="true" />
                    <span>Stapel neu starten</span>
                  </button>
                )}
              </div>
            </>
          )}
        </div>
      ) : (
        <div>
          <div
            style={{
              maxWidth: 580,
              margin: '0 auto 10px',
              display: 'flex',
              justifyContent: 'space-between',
              fontSize: '0.84rem',
              color: 'var(--text-muted)',
              fontWeight: 600,
            }}
          >
            <span>Noch offen in dieser Auswahl: {activeQueueIds.length}</span>
            <span>Geübt: {reviewedInSession}</span>
          </div>

          <div className="flashcard-stage">
            <div
              id="flashcard-flip-surface"
              role="button"
              tabIndex={0}
              aria-label={
                isFlipped
                  ? 'Karte umdrehen (Vorderseite zeigen)'
                  : 'Karte umdrehen (Antwort zeigen)'
              }
              className={`flashcard-3d ${isFlipped ? 'is-flipped' : ''}`}
              onClick={() => setIsFlipped((prev) => !prev)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  setIsFlipped((prev) => !prev);
                }
              }}
            >
              {/* Front Face */}
              <div className="flashcard-face">
                <div
                  style={{
                    width: '100%',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                  }}
                >
                  <span className="status-pill neutral">{currentCard.sourceLabel}</span>
                  {direction === 'sq-de' && currentCard.audioId ? (
                    <AudioButton audioId={currentCard.audioId} label={currentCard.sq} size="sm" />
                  ) : (
                    <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                      {direction === 'sq-de' ? 'Albanisch' : 'Deutsch'}
                    </span>
                  )}
                </div>

                <div style={{ padding: '16px 0' }}>
                  <div className="flashcard-word">
                    {direction === 'sq-de' ? currentCard.sq : currentCard.de}
                  </div>
                  {direction === 'sq-de' &&
                    currentCard.pronunciation &&
                    progress.preferences.showPronunciation && (
                      <div className="vocab-pron" style={{ marginTop: 8, fontSize: '0.94rem' }}>
                        {currentCard.pronunciation}
                      </div>
                    )}
                </div>

                <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                  Tippen oder Leertaste drücken zum Aufdecken
                </div>
              </div>

              {/* Back Face */}
              <div className="flashcard-face flashcard-back">
                <div
                  style={{
                    width: '100%',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                  }}
                >
                  <span className="status-pill neutral">{currentCard.sourceLabel}</span>
                  {currentCard.audioId && (
                    <AudioButton audioId={currentCard.audioId} label={currentCard.sq} size="sm" />
                  )}
                </div>

                <div
                  style={{
                    width: '100%',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: 10,
                    padding: '10px 0',
                  }}
                >
                  <div className="flashcard-word">
                    {direction === 'sq-de' ? currentCard.de : currentCard.sq}
                  </div>
                  <div style={{ fontSize: '0.96rem', color: 'var(--text-secondary)' }}>
                    {direction === 'sq-de' ? currentCard.sq : currentCard.de}
                  </div>
                  {currentCard.pronunciation && progress.preferences.showPronunciation && (
                    <div className="vocab-pron">{currentCard.pronunciation}</div>
                  )}
                  {currentCard.kosovo && (
                    <div style={{ width: '100%', maxWidth: 420, textAlign: 'left', marginTop: 4 }}>
                      <KosovoBadge text={currentCard.kosovo} note={currentCard.kosovoNote} />
                    </div>
                  )}
                </div>

                <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                  Wie sicher saß diese Karte? (Tasten 1–4)
                </div>
              </div>
            </div>
          </div>

          {!isFlipped ? (
            <div style={{ display: 'flex', justifyContent: 'center', marginTop: 18 }}>
              <button
                id="reveal-flashcard-btn"
                type="button"
                className="btn btn-primary"
                onClick={() => setIsFlipped(true)}
              >
                Antwort zeigen
              </button>
            </div>
          ) : (
            intervalPreviews && (
              <div className="rating-grid" role="group" aria-label="Karte bewerten">
                <button
                  id="rate-again-btn"
                  type="button"
                  className="rating-btn again"
                  onClick={() => handleRate('again')}
                >
                  <strong style={{ fontSize: '0.92rem' }}>Nochmal</strong>
                  <span style={{ fontSize: '0.76rem' }}>{intervalPreviews.again}</span>
                </button>
                <button
                  id="rate-hard-btn"
                  type="button"
                  className="rating-btn hard"
                  onClick={() => handleRate('hard')}
                >
                  <strong style={{ fontSize: '0.92rem' }}>Schwer</strong>
                  <span style={{ fontSize: '0.76rem' }}>{intervalPreviews.hard}</span>
                </button>
                <button
                  id="rate-good-btn"
                  type="button"
                  className="rating-btn good"
                  onClick={() => handleRate('good')}
                >
                  <strong style={{ fontSize: '0.92rem' }}>Gut</strong>
                  <span style={{ fontSize: '0.76rem' }}>{intervalPreviews.good}</span>
                </button>
                <button
                  id="rate-easy-btn"
                  type="button"
                  className="rating-btn easy"
                  onClick={() => handleRate('easy')}
                >
                  <strong style={{ fontSize: '0.92rem' }}>Leicht</strong>
                  <span style={{ fontSize: '0.76rem' }}>{intervalPreviews.easy}</span>
                </button>
              </div>
            )
          )}
        </div>
      )}
    </div>
  );
}
