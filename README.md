# Mëso Shqip – Albanisch lernen für Alltag, Familie & Reisen

Eine moderne, schnell ladende Lernwebsite für alltagsnahes **Standard-Albanisch** mit klaren **Kosovo-Alltagshinweisen (Gegisch)**, deutscher Aussprache-Hilfe, interaktiven Übungen, Karteikarten-Trainer (Spaced Repetition) und eigenem Wörterbuch – komplett ohne Login.

## Features

- **10 Themen-Kapitel in 30 kompakten Einheiten (A1 bis A2, ~400+ Wörter & Phrasen):**
  1. *Hallo & Höflichkeit* (1.1 Begrüßen, 1.2 Reaktionen, 1.3 Smalltalk & Grüße)
  2. *Familie, Eltern & Feste* (2.1 Zu Besuch, 2.2 Große Familie, 2.3 Feste & Glückwünsche)
  3. *Essen, Kaffee & Küche* (3.1 Café & Tisch, 3.2 Lebensmittel, 3.3 Kochen & Mahlzeiten)
  4. *Alltag, Gefühle & Beziehung* (4.1 Nähe, 4.2 Gefühle, 4.3 Pläne & Versöhnen)
  5. *Zahlen, Zeit & Jahreszeiten* (5.1 Zahlen & Uhrzeit, 5.2 Wochentage, 5.3 Jahreszeiten & Termine)
  6. *Unterwegs, Reisen & Einkaufen* (6.1 Weg & Nachfragen, 6.2 Flughafen & Auto, 6.3 Einkaufen & Markt)
  7. *Wohnen, Haushalt & Alltag vor Ort* (7.1 Gespräche, 7.2 Wohnung & Zimmer, 7.3 Tagesablauf)
  8. *Kinder & Familie großziehen* (8.1 Mit Kindern sprechen, 8.2 Kita, Natur & Tiere, 8.3 Körper & Erziehung)
  9. *Gesundheit, Hilfe & Organisieren* (9.1 Arzt & Apotheke, 9.2 Notfälle & Technik, 9.3 Bank, Post & Amt)
  10. *Verben, Vergangenheit & Zukunft* (10.1 15 Alltagsverben, 10.2 Gestern erzählen, 10.3 Zukunft mit `do të` & Kosovo-`kam me`)
- **3 Übungstypen pro Einheit (180 Übungen):** Multiple Choice, Satz-Baukasten und Lückentext mit `ë`/`ç`-Schnelltasten
- **Kosovo-Alltag-Schalter:** Blendet jederzeit regionale Alltagsformen (z. B. *Qysh jeni?*, *Çka po bën?*, *Kemi me shku*) ein oder aus
- **Karteikarten-Trainer:** Intelligente Wiederholung (4 Stufen: *Nochmal / Schwer / Gut / Leicht*), smartes „Fällig heute“-Prinzip ohne Überforderung sowie Kapitel-/Einheitsauswahl
- **36-Buchstaben Alphabet-Guide:** Mit Fokus auf ungewohnte Laute für Deutschsprachige (`ë`, `ç`, `q`, `gj`, `dh`, `th`, `ll`, `rr`, `xh`, `y`, `z`, `zh`)
- **Grammatik-Spickzettel:** Artikel am Wortende, Verben + Kosovo-`me`, Possessivpronomen, Fragewörter, Zahlen
- **Wörterbuch & Eigene Wörter:** Akzent-tolerante Suche, Kapitel-Filter, eigene Wörter/Sätze anlegen (automatisch im Karteikarten-Trainer) und JSON-Backup Export/Import
- **Audio-bereit:** Eigene `.mp3`- oder `.m4a`-Aufnahmen werden automatisch erkannt und abgespielt (siehe [`AUDIO_GUIDE.md`](./AUDIO_GUIDE.md))

---

## Lokal starten

```bash
npm install
npm run dev
```

Für einen Produktions-Build:

```bash
npm run build
npm run preview
```

---

## Neue Kapitel oder Einheiten hinzufügen

1. Bearbeite eines der 10 Kapitel unter `src/data/lessons/kapitel-*.json` oder lege ein neues Kapitel an und registriere es in `src/data/lessons/index.ts`.
2. Jede `id` (Einheit, Vokabel, Übung) und jede `audioId` (nur Kleinbuchstaben, Zahlen, `-` und `/`) muss eindeutig sein.

---

## Eigene Sprachaufnahmen hinterlegen

Lege deine `.mp3`- oder `.m4a`-Dateien einfach unter `public/audio/` mit dem passenden Dateinamen aus [`AUDIO_GUIDE.md`](./AUDIO_GUIDE.md) ab. Sobald eine Datei vorhanden ist, spielt die App sie beim Antippen des Lautsprecher-Symbols automatisch ab.

---

## Kostenlos online stellen (Deployment)

Die Website erzeugt einen rein statischen Build (`dist/`) und lässt sich kostenlos und in wenigen Minuten veröffentlichen:

- **Vercel:** Projekt verknüpfen → Build Command `npm run build` → Output Directory `dist`
- **Netlify:** Projekt verknüpfen → Build Command `npm run build` → Publish Directory `dist`
- **GitHub Pages:** `npm run build` ausführen und den Inhalt von `dist/` bereitstellen (relative Pfade sind über `base: './'` in `vite.config.ts` bereits vorkonfiguriert)
