import { useState } from 'react';
import { KosovoBadge } from '../components/KosovoBadge';
import grammarData from '../data/grammar.json';
import type { GrammarSection } from '../types/learning';

const SECTIONS = grammarData as GrammarSection[];

export function GrammarView() {
  const [activeId, setActiveId] = useState<string>(SECTIONS[0]?.id ?? '');

  const current = SECTIONS.find((s) => s.id === activeId) ?? SECTIONS[0];

  return (
    <div>
      <header className="page-header">
        <h1 className="page-title">Grammatik-Spickzettel</h1>
        <p className="page-subtitle">
          Kein trockenes Lehrbuch, sondern die 5 wichtigsten Muster für den Alltag – inklusive der
          praktischen Kosovo-Besonderheiten auf einen Blick.
        </p>
      </header>

      <div className="pill-group" style={{ marginBottom: 22 }} role="tablist" aria-label="Grammatik-Themen">
        {SECTIONS.map((sec) => {
          const active = sec.id === current.id;
          return (
            <button
              key={sec.id}
              id={`grammar-tab-${sec.id}`}
              type="button"
              role="tab"
              aria-selected={active}
              className={`filter-pill ${active ? 'active' : ''}`}
              onClick={() => setActiveId(sec.id)}
            >
              {sec.title}
            </button>
          );
        })}
      </div>

      {current && (
        <section aria-labelledby={`grammar-heading-${current.id}`}>
          <div className="surface-card grammar-card">
            <div>
              <span className="lesson-number">{current.subtitle}</span>
              <h2
                id={`grammar-heading-${current.id}`}
                style={{ fontSize: '1.45rem', marginTop: 4, marginBottom: 8 }}
              >
                {current.title}
              </h2>
              <p style={{ color: 'var(--text-secondary)' }}>{current.summary}</p>
            </div>

            {current.rules.map((rule) => (
              <div
                key={rule.title}
                className="subtle-panel"
                style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 10 }}
              >
                <h3 style={{ fontSize: '1.08rem' }}>{rule.title}</h3>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.94rem' }}>
                  {rule.explanation}
                </p>

                {rule.kosovoComparison && <KosovoBadge text={rule.kosovoComparison} />}

                <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 2 }}>
                  {rule.examples.map((ex) => (
                    <div
                      key={`${ex.sq}-${ex.de}`}
                      style={{
                        background: 'var(--bg-surface)',
                        border: '1px solid var(--border-subtle)',
                        borderRadius: 'var(--radius-sm)',
                        padding: '10px 12px',
                        display: 'flex',
                        flexWrap: 'wrap',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: 8,
                      }}
                    >
                      <div>
                        <strong style={{ color: 'var(--text-primary)' }}>{ex.sq}</strong>{' '}
                        <span style={{ color: 'var(--text-secondary)' }}>— {ex.de}</span>
                      </div>
                      {ex.kosovo && <span className="status-pill kosovo">KS: {ex.kosovo}</span>}
                    </div>
                  ))}
                </div>
              </div>
            ))}

            {current.tables.map((table, idx) => (
              <div key={`${table.caption ?? 'table'}-${idx}`}>
                {table.caption && (
                  <h3 style={{ fontSize: '1.02rem', marginBottom: 8 }}>{table.caption}</h3>
                )}
                <div
                  className="table-scroll"
                  style={{
                    border: '1px solid var(--border-subtle)',
                    borderRadius: 'var(--radius-sm)',
                  }}
                >
                  <table className="grammar-table">
                    <thead>
                      <tr>
                        {table.headers.map((head) => (
                          <th key={head}>{head}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {table.rows.map((row, rIdx) => (
                        <tr key={rIdx}>
                          {row.map((cell, cIdx) => (
                            <td
                              key={cIdx}
                              style={cIdx === 0 ? { fontWeight: 600 } : undefined}
                            >
                              {cell}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
