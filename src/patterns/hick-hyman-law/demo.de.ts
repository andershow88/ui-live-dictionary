import type { Dictionary } from '@/i18n'
import type { Keep } from '@/i18n/demo'

export default {
  // Commands and their groups. The search filters the shown (German) labels and the script types them, so no
  // label may be part of another one except where English has the same pair (Save / Save as…).
  'New file': 'Neue Datei',
  'Open…': 'Öffnen…',
  Save: 'Speichern',
  'Save as…': 'Speichern unter…',
  'Export as PDF': 'PDF exportieren',
  Print: 'Drucken',
  'Share link': 'Link teilen',
  Duplicate: 'Duplizieren',
  Rename: 'Umbenennen',
  'Move to…': 'Verschieben nach…',
  Archive: 'Archivieren',
  Delete: 'Löschen',
  Find: 'Suchen',
  Replace: 'Ersetzen',
  Preferences: 'Einstellungen',
  Help: 'Hilfe',
  File: 'Datei',
  Organise: 'Verwalten',
  Tools: 'Werkzeuge',

  // Layouts
  Flat: 'Flach',
  Grouped: 'Gruppiert',
  Search: 'Suche',
  Progressive: 'Progressiv',
  Cluttered: 'Überladen',

  'Scatter plot of mean decision time against log2(n+1)': 'Streudiagramm der mittleren Entscheidungszeit über log2(n+1)',
  'n choices, spaced by log₂(n + 1)': 'n Optionen, Abstände nach log₂(n + 1)',
  'Mean RT (ms)': 'Mittlere RT (ms)',
  'Open a category to see its commands': 'Öffne eine Kategorie, um ihre Befehle zu sehen',
  'Open a category to see its command': 'Öffne eine Kategorie, um ihren Befehl zu sehen',
  'Search {count} commands…': '{count} Befehle durchsuchen…',
  'Search commands': 'Befehle durchsuchen',
  'No matching command': 'Kein passender Befehl',
  'Type part of the command name, then press Enter or click a result.': 'Tippe einen Teil des Befehlsnamens und drücke dann Enter oder klicke auf ein Ergebnis.',
  'Find the named command': 'Finde den genannten Befehl',
  'You will be asked to find a named command': 'Gleich wird ein Befehl genannt, den du finden sollst',
  'Get ready…': 'Mach dich bereit…',
  'Run complete · mean {mean} ms · {correct}/{total} correct': 'Durchlauf beendet · Mittel {mean} ms · {correct}/{total} richtig',
  'It was “{target}”': 'Gesucht war „{target}“',
  '<m>Find </m><b>{target}</b>': '<m>Gesucht: </m><b>{target}</b>',
  'Find the command': 'Finde den Befehl',
  'Step {step} of {total} · {n} choices': 'Schritt {step} von {total} · {n} Optionen',
  '{n} choices · {layout}': '{n} Optionen · {layout}',
  Done: 'Fertig',
  '{n} choices · Trial {trial} of {trials}': '{n} Optionen · Versuch {trial} von {trials}',
  'Trial {trial} of {trials}': 'Versuch {trial} von {trials}',
  'Simulated pointer': 'Simulierter Zeiger',
  Again: 'Nochmal',
  Start: 'Start',
  '{value} bits': '{value} Bit',
  'Decision information': 'Entscheidungsinformation',
  'bits · log₂({n} + 1)': 'Bit · log₂({n} + 1)',
  'Model (equally likely choices)': 'Modell (gleich wahrscheinliche Optionen)',
  'Not “fewer is always better” — grouping, familiarity and search change <i>a</i> and <i>b</i>.':
    'Nicht „weniger ist immer besser“ – Gruppierung, Vertrautheit und Suche verändern <i>a</i> und <i>b</i>.',
  'Simulated results': 'Simulierte Ergebnisse',
  'Your results': 'Deine Ergebnisse',
  Clear: 'Leeren',
  'Simulated trials — run it yourself in Manual mode. The pointer’s delay is scripted with a log₂(n + 1) term, so this trend is built in and is not evidence.':
    'Simulierte Versuche – probier es im Modus „Manuell“ selbst aus. Die Verzögerung des Zeigers ist mit einem Term log₂(n + 1) geskriptet, dieser Trend ist also eingebaut und kein Beleg.',
  Layout: 'Layout',
  Correct: 'Richtig',
  'Waiting for the simulated pointer…': 'Warte auf den simulierten Zeiger…',
  'Complete a run to see results.': 'Schließe einen Durchlauf ab, um Ergebnisse zu sehen.',
  '{percent}%': '{percent} %',
  'Fit ({layout}): <i>a</i> ≈ {a} ms, <i>b</i> ≈ {b} ms/bit. Not a validated estimate.':
    'Ausgleichsgerade ({layout}): <i>a</i> ≈ {a} ms, <i>b</i> ≈ {b} ms/Bit. Keine validierte Schätzung.',
  'Run two or more sizes (try the Sweep protocol) to fit <i>a</i> and <i>b</i>. RT is the mean of correct trials and includes search and pointing.':
    'Führe zwei oder mehr Größen aus (probier das Protokoll „Serie 2→16“), um <i>a</i> und <i>b</i> zu schätzen. RT ist der Mittelwert der richtigen Versuche und enthält Suchen und Zeigen.',
  'A personal in-browser experiment is illustrative, not a validated measurement. Practice, familiarity and search strategy all change the result.':
    'Ein persönliches Experiment im Browser ist illustrativ, keine validierte Messung. Übung, Vertrautheit und Suchstrategie verändern das Ergebnis.',

  // Script
  'Simulated trials — run it yourself in Manual mode': 'Simulierte Versuche – probier es im Modus „Manuell“ selbst aus',
  '{n} choices': '{n} Optionen',
  'Two choices: the smallest decision': 'Zwei Optionen: die kleinste Entscheidung',
  'Sixteen choices: a longer decision — organisation changes how much longer': 'Sechzehn Optionen: eine längere Entscheidung – die Organisation bestimmt, wie viel länger',
  'Compare mean decision time per run; try other layouts yourself': 'Vergleiche die mittlere Entscheidungszeit je Durchlauf; probier andere Layouts selbst aus',
  'Each row is one simulated run, not a measurement': 'Jede Zeile ist ein simulierter Durchlauf, keine Messung',
} satisfies Dictionary

export const keep: Keep = [
  // The formula and log₂(n + 1) for the current n are the same in both languages.
  '× log₂(',
  /^log₂\(\d+ \+ 1\)$/,
]
