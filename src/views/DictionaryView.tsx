import {
  Download,
  Edit3,
  Plus,
  Search,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { useMemo, useRef, useState } from 'react';
import { AudioButton } from '../components/AudioButton';
import { DiacriticBar } from '../components/DiacriticBar';
import { KosovoBadge } from '../components/KosovoBadge';
import { useProgress } from '../context/useProgress';
import { ALL_VOCAB, MODULES } from '../data/lessons';
import type { CustomWord } from '../types/learning';
import { normalizeForSearch } from '../utils/text';

interface DictionaryEntry {
  id: string;
  sq: string;
  de: string;
  pronunciation?: string;
  kosovo?: string;
  kosovoNote?: string;
  note?: string;
  audioId?: string;
  sourceLabel: string;
  moduleId?: string;
  isCustom: boolean;
  rawCustom?: CustomWord;
}

type DictFilter = 'all' | 'kosovo' | 'custom';
const PAGE_SIZE = 60;

export function DictionaryView() {
  const {
    progress,
    addCustomWord,
    updateCustomWord,
    deleteCustomWord,
    exportDataJson,
    importDataJson,
    resetProgress,
  } = useProgress();

  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<DictFilter>('all');
  const [chapterFilter, setChapterFilter] = useState<string>('all');
  const [visibleLimit, setVisibleLimit] = useState<number>(PAGE_SIZE);

  // Add / Edit Custom Word Modal State
  const [modalOpen, setModalOpen] = useState(false);
  const [editingWord, setEditingWord] = useState<CustomWord | null>(null);
  const [sqInput, setSqInput] = useState('');
  const [deInput, setDeInput] = useState('');
  const [kosovoInput, setKosovoInput] = useState('');
  const [pronInput, setPronInput] = useState('');
  const [noteInput, setNoteInput] = useState('');
  const [activeField, setActiveField] = useState<'sq' | 'kosovo'>('sq');
  const [formError, setFormError] = useState<string | null>(null);

  // Backup status
  const [backupNotice, setBackupNotice] = useState<{ ok: boolean; text: string } | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const combinedEntries: DictionaryEntry[] = useMemo(() => {
    const customEntries: DictionaryEntry[] = progress.customWords.map((w) => ({
      id: w.id,
      sq: w.sq,
      de: w.de,
      pronunciation: w.pronunciation,
      kosovo: w.kosovo,
      note: w.note,
      sourceLabel: 'Eigenes Wort',
      isCustom: true,
      rawCustom: w,
    }));

    const lessonEntries: DictionaryEntry[] = ALL_VOCAB.map((v) => ({
      id: v.id,
      sq: v.sq,
      de: v.de,
      pronunciation: v.pronunciation,
      kosovo: v.kosovo,
      kosovoNote: v.kosovoNote,
      note: v.note,
      audioId: v.audioId,
      sourceLabel: `Einheit ${v.lessonCode}`,
      moduleId: v.moduleId,
      isCustom: false,
    }));

    return [...customEntries, ...lessonEntries];
  }, [progress.customWords]);

  const filteredEntries = useMemo(() => {
    const normQuery = normalizeForSearch(query);
    return combinedEntries.filter((entry) => {
      if (filter === 'kosovo' && !entry.kosovo) return false;
      if (filter === 'custom' && !entry.isCustom) return false;
      if (chapterFilter !== 'all' && entry.moduleId !== chapterFilter) return false;

      if (!normQuery) return true;
      const haystack = normalizeForSearch(
        `${entry.sq} ${entry.de} ${entry.kosovo ?? ''} ${entry.note ?? ''}`,
      );
      return haystack.includes(normQuery);
    });
  }, [chapterFilter, combinedEntries, filter, query]);

  const visibleEntries = useMemo(
    () => filteredEntries.slice(0, visibleLimit),
    [filteredEntries, visibleLimit],
  );

  const openAddModal = () => {
    setEditingWord(null);
    setSqInput('');
    setDeInput('');
    setKosovoInput('');
    setPronInput('');
    setNoteInput('');
    setActiveField('sq');
    setFormError(null);
    setModalOpen(true);
  };

  const openEditModal = (word: CustomWord) => {
    setEditingWord(word);
    setSqInput(word.sq);
    setDeInput(word.de);
    setKosovoInput(word.kosovo ?? '');
    setPronInput(word.pronunciation ?? '');
    setNoteInput(word.note ?? '');
    setActiveField('sq');
    setFormError(null);
    setModalOpen(true);
  };

  const handleSaveWord = (e: React.FormEvent) => {
    e.preventDefault();
    if (!sqInput.trim() || !deInput.trim()) {
      setFormError('Bitte fülle mindestens das albanische und das deutsche Feld aus.');
      return;
    }

    const payload = {
      sq: sqInput,
      de: deInput,
      kosovo: kosovoInput,
      pronunciation: pronInput,
      note: noteInput,
    };

    if (editingWord) {
      updateCustomWord(editingWord.id, payload);
    } else {
      addCustomWord(payload);
    }
    setModalOpen(false);
  };

  const handleInsertDiacritic = (char: string) => {
    if (activeField === 'kosovo') {
      setKosovoInput((prev) => prev + char);
    } else {
      setSqInput((prev) => prev + char);
    }
  };

  const handleExportJson = () => {
    const json = exportDataJson();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `meso-shqip-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setBackupNotice({ ok: true, text: 'Backup-Datei wurde heruntergeladen.' });
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const result = importDataJson(text);
      setBackupNotice({ ok: result.ok, text: result.message });
    } catch {
      setBackupNotice({ ok: false, text: 'Datei konnte nicht gelesen werden.' });
    } finally {
      e.target.value = '';
    }
  };

  return (
    <div>
      <header className="page-header">
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'flex-start',
            justifyContent: 'space-between',
            gap: 14,
          }}
        >
          <div>
            <h1 className="page-title">Wörterbuch &amp; Eigene Wörter</h1>
            <p className="page-subtitle" style={{ marginTop: 6 }}>
              Durchsuche alle Phrasen (auch ohne ë/ç) oder ergänze eigene Wörter und Ausdrücke aus
              eurem Alltag – sie landen automatisch im Karteikarten-Trainer.
            </p>
          </div>
          <button
            id="add-custom-word-btn"
            type="button"
            className="btn btn-primary"
            onClick={openAddModal}
          >
            <Plus size={18} aria-hidden="true" />
            <span>Eigenes Wort hinzufügen</span>
          </button>
        </div>
      </header>

      <div className="toolbar-row" style={{ gap: 12 }}>
        <div className="search-bar-wrap">
          <Search size={18} className="search-icon" aria-hidden="true" />
          <input
            id="dictionary-search-input"
            type="search"
            className="text-input search-input"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setVisibleLimit(PAGE_SIZE);
            }}
            placeholder="Suche auf Deutsch, Albanisch oder Kosovo-Alltag (z. B. qysh, barnatorja) …"
            aria-label="Wörterbuch durchsuchen"
          />
        </div>

        <div className="pill-group" role="group" aria-label="Einträge filtern">
          <button
            id="dict-filter-all"
            type="button"
            className={`filter-pill ${filter === 'all' ? 'active' : ''}`}
            onClick={() => {
              setFilter('all');
              setVisibleLimit(PAGE_SIZE);
            }}
          >
            Alle ({combinedEntries.length})
          </button>
          <button
            id="dict-filter-kosovo"
            type="button"
            className={`filter-pill ${filter === 'kosovo' ? 'active' : ''}`}
            onClick={() => {
              setFilter('kosovo');
              setVisibleLimit(PAGE_SIZE);
            }}
          >
            Mit Kosovo-Hinweis
          </button>
          <button
            id="dict-filter-custom"
            type="button"
            className={`filter-pill ${filter === 'custom' ? 'active' : ''}`}
            onClick={() => {
              setFilter('custom');
              setChapterFilter('all');
              setVisibleLimit(PAGE_SIZE);
            }}
          >
            Eigene Wörter ({progress.customWords.length})
          </button>

          <select
            id="dictionary-chapter-select"
            aria-label="Nach Kapitel filtern"
            className="select-input"
            value={chapterFilter}
            onChange={(e) => {
              setChapterFilter(e.target.value);
              if (filter === 'custom') setFilter('all');
              setVisibleLimit(PAGE_SIZE);
            }}
          >
            <option value="all">Alle 10 Kapitel</option>
            {MODULES.map((mod) => (
              <option key={mod.id} value={mod.id}>
                Kapitel {mod.number}: {mod.title}
              </option>
            ))}
          </select>
        </div>
      </div>

      {filteredEntries.length === 0 ? (
        <div className="surface-card" style={{ padding: 28, textAlign: 'center', marginBottom: 28 }}>
          <p style={{ color: 'var(--text-secondary)', marginBottom: 14 }}>
            Keine passenden Einträge gefunden.
          </p>
          <button type="button" className="btn btn-secondary" onClick={openAddModal}>
            <Plus size={16} aria-hidden="true" />
            <span>Neues Wort selbst anlegen</span>
          </button>
        </div>
      ) : (
        <div style={{ marginBottom: 32 }}>
          <div className="vocab-list">
            {visibleEntries.map((entry) => (
              <article key={entry.id} className="vocab-card">
                <div className="vocab-card-head">
                  <div>
                    <span
                      className={`status-pill ${entry.isCustom ? 'kosovo' : 'neutral'}`}
                      style={{ marginBottom: 6 }}
                    >
                      {entry.sourceLabel}
                    </span>
                    <div className="vocab-sq">{entry.sq}</div>
                    {entry.pronunciation && progress.preferences.showPronunciation && (
                      <div className="vocab-pron">{entry.pronunciation}</div>
                    )}
                  </div>

                  {entry.isCustom && entry.rawCustom ? (
                    <div style={{ display: 'flex', gap: 4 }}>
                      <button
                        type="button"
                        className="audio-btn"
                        aria-label={`Wort bearbeiten: ${entry.sq}`}
                        onClick={() => openEditModal(entry.rawCustom!)}
                      >
                        <Edit3 size={15} />
                      </button>
                      <button
                        type="button"
                        className="audio-btn"
                        aria-label={`Wort löschen: ${entry.sq}`}
                        onClick={() => deleteCustomWord(entry.id)}
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  ) : (
                    entry.audioId && <AudioButton audioId={entry.audioId} label={entry.sq} />
                  )}
                </div>

                <div className="vocab-de">{entry.de}</div>

                {entry.kosovo && <KosovoBadge text={entry.kosovo} note={entry.kosovoNote} />}

                {entry.note && <p className="vocab-note">{entry.note}</p>}
              </article>
            ))}
          </div>

          {filteredEntries.length > visibleLimit && (
            <div style={{ display: 'flex', justifyContent: 'center', marginTop: 18 }}>
              <button
                id="dictionary-load-more-btn"
                type="button"
                className="btn btn-secondary"
                onClick={() => setVisibleLimit((prev) => prev + PAGE_SIZE)}
              >
                Weitere Einträge anzeigen ({filteredEntries.length - visibleLimit} weitere von{' '}
                {filteredEntries.length})
              </button>
            </div>
          )}
        </div>
      )}

      {/* Backup & Teilen */}
      <section className="surface-card" style={{ padding: 22 }} aria-labelledby="backup-heading">
        <h2 id="backup-heading" style={{ fontSize: '1.22rem', marginBottom: 6 }}>
          Fortschritt &amp; eigene Wörter sichern oder teilen
        </h2>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.92rem', marginBottom: 14 }}>
          Da alles ohne Login funktioniert, kannst du hier deinen Lernstand und deine eigenen
          Wortlisten als JSON-Datei exportieren (z. B. fürs neue Handy oder zum Teilen).
        </p>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
          <button
            id="export-backup-btn"
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={handleExportJson}
          >
            <Download size={15} aria-hidden="true" />
            <span>Backup herunterladen (.json)</span>
          </button>

          <button
            id="import-backup-btn"
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => fileInputRef.current?.click()}
          >
            <Upload size={15} aria-hidden="true" />
            <span>Backup importieren</span>
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json,.json"
            style={{ display: 'none' }}
            onChange={handleImportFile}
          />

          {!confirmReset ? (
            <button
              id="reset-progress-btn"
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={() => setConfirmReset(true)}
              style={{ marginLeft: 'auto', color: 'var(--text-muted)' }}
            >
              Fortschritt zurücksetzen
            </button>
          ) : (
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginLeft: 'auto' }}>
              <span style={{ fontSize: '0.84rem', color: 'var(--accent-danger)', fontWeight: 600 }}>
                Wirklich alles löschen?
              </span>
              <button
                type="button"
                className="btn btn-sm"
                style={{
                  background: 'var(--accent-danger)',
                  color: '#FFFFFF',
                }}
                onClick={() => {
                  resetProgress();
                  setConfirmReset(false);
                  setBackupNotice({ ok: true, text: 'Lernstand zurückgesetzt.' });
                }}
              >
                Ja, löschen
              </button>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => setConfirmReset(false)}
              >
                Abbrechen
              </button>
            </div>
          )}
        </div>

        {backupNotice && (
          <div
            className={`feedback-banner ${backupNotice.ok ? 'success' : 'error'}`}
            style={{ marginTop: 12 }}
            role="status"
          >
            <span>{backupNotice.text}</span>
          </div>
        )}
      </section>

      {/* Modal for Custom Words */}
      {modalOpen && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="custom-word-modal-title"
          onClick={() => setModalOpen(false)}
        >
          <div className="modal-dialog" onClick={(e) => e.stopPropagation()}>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: 16,
              }}
            >
              <h2 id="custom-word-modal-title" style={{ fontSize: '1.35rem' }}>
                {editingWord ? 'Eigenes Wort bearbeiten' : 'Eigenes Wort hinzufügen'}
              </h2>
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={() => setModalOpen(false)}
                aria-label="Dialog schließen"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSaveWord}>
              <div className="form-field">
                <label className="form-label" htmlFor="custom-sq-input">
                  Albanisch (Standard) *
                </label>
                <input
                  id="custom-sq-input"
                  type="text"
                  className="text-input"
                  value={sqInput}
                  onFocus={() => setActiveField('sq')}
                  onChange={(e) => setSqInput(e.target.value)}
                  placeholder="z. B. Më pëlqen shumë"
                  required
                />
              </div>

              <div className="form-field">
                <label className="form-label" htmlFor="custom-de-input">
                  Deutsche Bedeutung *
                </label>
                <input
                  id="custom-de-input"
                  type="text"
                  className="text-input"
                  value={deInput}
                  onChange={(e) => setDeInput(e.target.value)}
                  placeholder="z. B. Es gefällt mir sehr"
                  required
                />
              </div>

              <div className="form-field">
                <label className="form-label" htmlFor="custom-kosovo-input">
                  Kosovo-Alltag (optional)
                </label>
                <input
                  id="custom-kosovo-input"
                  type="text"
                  className="text-input"
                  value={kosovoInput}
                  onFocus={() => setActiveField('kosovo')}
                  onChange={(e) => setKosovoInput(e.target.value)}
                  placeholder="z. B. Shumë m’ka pëlqy"
                />
              </div>

              <DiacriticBar onInsert={handleInsertDiacritic} />

              <div className="form-field" style={{ marginTop: 14 }}>
                <label className="form-label" htmlFor="custom-pron-input">
                  Aussprache-Hilfe (optional)
                </label>
                <input
                  id="custom-pron-input"
                  type="text"
                  className="text-input"
                  value={pronInput}
                  onChange={(e) => setPronInput(e.target.value)}
                  placeholder="z. B. mö pöl-TSCHEN schum"
                />
              </div>

              <div className="form-field">
                <label className="form-label" htmlFor="custom-note-input">
                  Persönliche Notiz / Kontext (optional)
                </label>
                <input
                  id="custom-note-input"
                  type="text"
                  className="text-input"
                  value={noteInput}
                  onChange={(e) => setNoteInput(e.target.value)}
                  placeholder="z. B. Sagt Mama immer nach dem Essen"
                />
              </div>

              {formError && (
                <div className="feedback-banner error" style={{ marginBottom: 14 }}>
                  {formError}
                </div>
              )}

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 16 }}>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setModalOpen(false)}
                >
                  Abbrechen
                </button>
                <button id="save-custom-word-btn" type="submit" className="btn btn-primary">
                  Speichern
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
