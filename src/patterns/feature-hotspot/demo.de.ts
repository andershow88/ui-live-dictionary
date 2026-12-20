import type { Dictionary } from '@/i18n'
import type { Keep } from '@/i18n/demo'

export default {
  // Toolbar
  Move: 'Verschieben',
  Frame: 'Rahmen',
  Text: 'Text',
  Comment: 'Kommentieren',
  Share: 'Teilen',
  'Edited just now': 'Gerade bearbeitet',
  'Editor tools': 'Editor-Werkzeuge',
  // “Smart align”: a short German label so the toolbar still fits in the card preview.
  'Smart align': 'Auto-Ausrichten',
  New: 'Neu',
  'New feature: Smart align': 'Neue Funktion: Auto-Ausrichten',
  'Snap layers to each other while you drag. Hold Alt to turn it off for a moment.': 'Ebenen rasten beim Ziehen aneinander ein. Halte Alt gedrückt, um es kurz zu deaktivieren.',
  'Got it': 'Verstanden',
  Headline: 'Überschrift',

  // Script
  Badge: 'Badge',
  'A “NEW” badge only says that something is new': 'Ein Badge „NEU“ sagt nur, dass etwas neu ist',
  'The badge gives no hint what the feature does': 'Das Badge verrät nicht, was die Funktion tut',
  Use: 'Nutzung',
  'Nothing explains the feature and the badge stays': 'Nichts erklärt die Funktion, und das Badge bleibt',
  Beacon: 'Signalpunkt',
  'A beacon pulses a few times on the new feature': 'Ein Signalpunkt pulsiert einige Male auf der neuen Funktion',
  'It pulses {count} time and then rests as a steady dot': 'Er pulsiert {count}-mal und bleibt dann als ruhiger Punkt stehen',
  'It pulses {count} times and then rests as a steady dot': 'Er pulsiert {count}-mal und bleibt dann als ruhiger Punkt stehen',
  Explain: 'Erklären',
  'Activating the beacon explains the feature in a small popover': 'Das Aktivieren des Signalpunkts erklärt die Funktion in einem kleinen Popover',
  'Focus moves into the popover; Escape would close it': 'Der Fokus wandert in das Popover; Esc würde es schließen',
  '“Got it” removes the beacon for good': '„Verstanden“ entfernt den Signalpunkt endgültig',
  'Use it': 'Benutzen',
  'The feature itself works as before': 'Die Funktion selbst arbeitet wie zuvor',
} satisfies Dictionary

export const keep: Keep = [
  // Sample file name.
  'Poster.fig',
]
