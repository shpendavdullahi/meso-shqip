import { Sparkles } from 'lucide-react';
import { useMemo, useState } from 'react';
import { AudioButton } from '../components/AudioButton';
import { KosovoBadge } from '../components/KosovoBadge';
import alphabetData from '../data/alphabet.json';
import type { AlphabetLetter } from '../types/learning';

const LETTERS = alphabetData as AlphabetLetter[];

type AlphabetFilter = 'all' | 'tricky' | 'digraph';

export function AlphabetView() {
  const [filter, setFilter] = useState<AlphabetFilter>('all');
  const [selectedId, setSelectedId] = useState<string>('e-schwa');

  const filteredLetters = useMemo(() => {
    if (filter === 'tricky') return LETTERS.filter((l) => l.isTricky);
    if (filter === 'digraph') return LETTERS.filter((l) => l.isDigraph);
    return LETTERS;
  }, [filter]);

  const selectedLetter = useMemo(() => {
    return (
      filteredLetters.find((l) => l.id === selectedId) ??
      LETTERS.find((l) => l.id === selectedId) ??
      filteredLetters[0] ??
      LETTERS[0]
    );
  }, [filteredLetters, selectedId]);

  const trickyCount = useMemo(() => LETTERS.filter((l) => l.isTricky).length, []);
  const digraphCount = useMemo(() => LETTERS.filter((l) => l.isDigraph).length, []);

  return (
    <div>
      <header className="page-header">
        <h1 className="page-title">Das albanische Alphabet (36 Buchstaben)</h1>
        <p className="page-subtitle">
          Gute Nachricht: Im Albanischen wird fast jeder Buchstabe genau so gesprochen, wie er
          geschrieben steht. Der kleine Punkt markiert Laute, die im Deutschen ungewohnt sind.
        </p>
      </header>

      <div className="pill-group" style={{ marginBottom: 20 }} role="group" aria-label="Buchstaben filtern">
        <button
          id="alpha-filter-all"
          type="button"
          className={`filter-pill ${filter === 'all' ? 'active' : ''}`}
          onClick={() => setFilter('all')}
        >
          Alle 36
        </button>
        <button
          id="alpha-filter-tricky"
          type="button"
          className={`filter-pill ${filter === 'tricky' ? 'active' : ''}`}
          onClick={() => setFilter('tricky')}
        >
          Besonders für Deutschsprachige ({trickyCount})
        </button>
        <button
          id="alpha-filter-digraph"
          type="button"
          className={`filter-pill ${filter === 'digraph' ? 'active' : ''}`}
          onClick={() => setFilter('digraph')}
        >
          Doppelbuchstaben ({digraphCount})
        </button>
      </div>

      <div className="alphabet-layout">
        <div>
          <div className="alphabet-grid" role="listbox" aria-label="Albanische Buchstaben">
            {filteredLetters.map((letter) => {
              const active = selectedLetter.id === letter.id;
              return (
                <button
                  key={letter.id}
                  id={`alpha-tile-${letter.id}`}
                  type="button"
                  role="option"
                  aria-selected={active}
                  className={`letter-tile ${active ? 'active' : ''}`}
                  onClick={() => setSelectedId(letter.id)}
                >
                  {letter.isTricky && (
                    <span
                      className="tricky-dot"
                      title="Ungewohnt für Deutschsprachige"
                      aria-hidden="true"
                    />
                  )}
                  <span className="letter-tile-glyph">
                    {letter.upper} {letter.lower}
                  </span>
                  <span className="letter-tile-sub">{letter.exampleSq}</span>
                </button>
              );
            })}
          </div>
        </div>

        <aside className="surface-card letter-inspector" aria-label="Buchstaben-Details">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                {selectedLetter.isTricky && (
                  <span className="status-pill kosovo">Wichtiger Laut</span>
                )}
                {selectedLetter.isDigraph && (
                  <span className="status-pill neutral">Doppelbuchstabe</span>
                )}
              </div>
              <div
                style={{
                  fontFamily: 'var(--font-display)',
                  fontSize: '3.1rem',
                  fontWeight: 600,
                  lineHeight: 1.05,
                  color: 'var(--accent-primary)',
                }}
              >
                {selectedLetter.upper} {selectedLetter.lower}
              </div>
            </div>

            <AudioButton
              audioId={selectedLetter.audioId}
              label={`${selectedLetter.upper} wie ${selectedLetter.exampleSq}`}
            />
          </div>

          <div>
            <div style={{ fontSize: '0.78rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--text-muted)', marginBottom: 4 }}>
              Aussprache-Hilfe
            </div>
            <p style={{ fontSize: '0.98rem', color: 'var(--text-primary)' }}>
              {selectedLetter.germanHint}
            </p>
          </div>

          <div
            style={{
              padding: '10px 12px',
              borderRadius: 'var(--radius-sm)',
              background: 'var(--bg-subtle)',
              fontSize: '0.9rem',
            }}
          >
            <strong>Eselsbrücke:</strong> {selectedLetter.comparison}
          </div>

          <div
            style={{
              padding: '12px 14px',
              borderRadius: 'var(--radius-sm)',
              border: '1px solid var(--border-subtle)',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: 10,
            }}
          >
            <div>
              <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)', fontWeight: 600 }}>
                BEISPIELWORT
              </div>
              <div style={{ fontFamily: 'var(--font-display)', fontSize: '1.2rem', fontWeight: 600 }}>
                {selectedLetter.exampleSq}{' '}
                <span style={{ fontFamily: 'var(--font-sans)', fontWeight: 400, fontSize: '0.95rem', color: 'var(--text-secondary)' }}>
                  — {selectedLetter.exampleDe}
                </span>
              </div>
              <div className="vocab-pron">{selectedLetter.examplePronunciation}</div>
            </div>
          </div>

          {selectedLetter.kosovoTip && <KosovoBadge text={selectedLetter.kosovoTip} />}
        </aside>
      </div>

      <section className="surface-card" style={{ padding: 22, marginTop: 28 }}>
        <h2 style={{ fontSize: '1.25rem', marginBottom: 12, display: 'flex', alignItems: 'center', gap: 8 }}>
          <Sparkles size={18} color="var(--accent-primary)" aria-hidden="true" />
          <span>5 goldene Aussprache-Regeln für Deutschsprachige</span>
        </h2>
        <ul style={{ margin: 0, paddingLeft: 20, display: 'flex', flexDirection: 'column', gap: 8, color: 'var(--text-secondary)', fontSize: '0.95rem' }}>
          <li>
            <strong>Y = ü:</strong> Das albanische <em>y</em> klingt immer wie ein deutsches „ü“ (<em>dy</em> = dü).
          </li>
          <li>
            <strong>V = w, Z = weiches s, S = scharfes ß:</strong> Genau umgekehrt als im Deutschen bei Z und S (<em>zemër</em> = weiches S, <em>sot</em> = scharfes ß).
          </li>
          <li>
            <strong>C = z (ts), Ç = tsch, Q = weiches tj/tsch:</strong> So liest du sofort Wörter wie <em>çaj</em> (tschaj) und <em>shqip</em> (schtschip) richtig.
          </li>
          <li>
            <strong>Das stumme End-ë:</strong> Im Kosovo-Alltag wird ein <em>ë</em> ganz am Wortende meist weggelassen (<em>mirë</em> klingt wie „mir“).
          </li>
          <li>
            <strong>Betonung:</strong> Meist liegt die Betonung auf der vorletzten Silbe oder dem Wortstamm (<em>fa-le-min-DE-rit</em>).
          </li>
        </ul>
      </section>
    </div>
  );
}
