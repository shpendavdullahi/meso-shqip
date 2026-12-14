interface DiacriticBarProps {
  onInsert: (char: string) => void;
}

const CHARS = ['ë', 'ç', 'Ë', 'Ç'];

export function DiacriticBar({ onInsert }: DiacriticBarProps) {
  return (
    <div className="diacritic-bar" aria-label="Albanische Sonderzeichen einfügen">
      <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 500 }}>
        Sonderzeichen:
      </span>
      {CHARS.map((char) => (
        <button
          key={char}
          type="button"
          className="diacritic-btn"
          onClick={() => onInsert(char)}
          aria-label={`Buchstabe ${char} einfügen`}
        >
          {char}
        </button>
      ))}
    </div>
  );
}
