import type { Dictionary } from '@/i18n'
import type { Keep } from '@/i18n/demo'

export default {
  // File kinds and edit times of the sample files
  Spreadsheet: 'Tabelle',
  Document: 'Dokument',
  Vector: 'Vektorgrafik',
  Video: 'Video',
  'Edited 2 days ago': 'Vor 2 Tagen bearbeitet',
  'Edited yesterday': 'Gestern bearbeitet',
  'Edited today': 'Heute bearbeitet',
  'Edited last week': 'Letzte Woche bearbeitet',
  'Edited 3 days ago': 'Vor 3 Tagen bearbeitet',
  'Edited 5 days ago': 'Vor 5 Tagen bearbeitet',
  'Edited 4 days ago': 'Vor 4 Tagen bearbeitet',
  'Edited 2 weeks ago': 'Vor 2 Wochen bearbeitet',
  'Edited last month': 'Letzten Monat bearbeitet',
  'Edited 6 days ago': 'Vor 6 Tagen bearbeitet',
  'Edited 3 weeks ago': 'Vor 3 Wochen bearbeitet',

  Documents: 'Dokumente',
  '{count} files · Updated today': '{count} Dateien · Heute aktualisiert',
  'Search files': 'Dateien suchen',
  'Clear search': 'Suche leeren',
  Search: 'Suchen',
  'Open search': 'Suche öffnen',
  Recent: 'Zuletzt verwendet',
  'No results': 'Keine Ergebnisse',
  '{count} result': '{count} Ergebnis',
  '{count} results': '{count} Ergebnisse',
  'Search results': 'Suchergebnisse',
  'Nothing matches “{query}”. Try a shorter word.': 'Nichts passt zu „{query}“. Versuche es mit einem kürzeren Wort.',
  Opened: 'Geöffnet',

  // Script (the typed queries “repo” and “road” are parts of file names and stay as they are)
  Expand: 'Aufklappen',
  'Click the search icon': 'Klicke auf das Suchsymbol',
  'The field is there in a single frame; focus moves straight into the input': 'Das Feld ist in einem einzigen Bild da; der Fokus springt direkt in die Eingabe',
  'The chosen file is opened, and the icon is back at once': 'Die gewählte Datei wird geöffnet, und das Icon ist sofort wieder da',
  'An empty field is an icon again when it loses focus': 'Ein leeres Feld ist wieder ein Icon, wenn es den Fokus verliert',
  'The field grows from the icon and focus moves straight into the input': 'Das Feld wächst aus dem Icon, und der Fokus springt direkt ins Eingabefeld',
  'Typing filters the files live': 'Tippen filtert die Dateien live',
  'The matching part of each name is highlighted': 'Der passende Teil jedes Namens wird hervorgehoben',
  'The clear button resets the query and keeps focus in the field': 'Der Button zum Leeren setzt die Suche zurück und lässt den Fokus im Feld',
  'Arrow keys move through the results; Enter opens one': 'Pfeiltasten wandern durch die Ergebnisse; Enter öffnet eines',
  'The chosen file is opened and the field collapses back to an icon': 'Die gewählte Datei wird geöffnet, und das Feld klappt wieder zum Icon zusammen',
  Collapse: 'Einklappen',
  'An empty field collapses when it loses focus': 'Ein leeres Feld klappt zusammen, wenn es den Fokus verliert',
  'An empty field stays open when it loses focus': 'Ein leeres Feld bleibt offen, wenn es den Fokus verliert',
} satisfies Dictionary

export const keep: Keep = [
  // File names of the sample project (the search matches them, so they read the same in German).
  'Design System.fig',
  'Monthly Report.pdf',
  'Product Roadmap.md',
  'Brand Guidelines.pdf',
  'Onboarding Flow.mp4',
  'Q4 Report.xlsx',
  'Roadmap Q1 2027.pdf',
  'Customer Interviews.docx',
  'API Reference.md',
  'Meeting Notes.md',
  'Pricing Page Mockup.fig',
  'Release Checklist.md',
  'User Research Report.pdf',
  'Icon Library.svg',
  // Product names used as file kinds.
  'Figma',
  'Markdown',
  // Initials on the avatar.
  'MK',
]
