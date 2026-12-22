import type { Dictionary } from '@/i18n'
import type { Keep } from '@/i18n/demo'

export default {
  // The plain side of the comparison
  'Two fields, and no picture of what there is to find': 'Zwei Felder und kein Bild davon, was es zu finden gibt',
  'Every number has to be typed in full': 'Jede Zahl muss ganz getippt werden',
  'A maximum below the minimum would be accepted as well': 'Auch ein Maximum unter dem Minimum würde angenommen',
  // Announcements (prices come from formatCurrency: “120 $”)
  'Price range {low} to {high}, {count} stays': 'Preisspanne {low} bis {high}, {count} Unterkünfte',
  'Minimum {price}. {count} stays': 'Minimum {price}. {count} Unterkünfte',
  'Maximum {price}. {count} stays': 'Maximum {price}. {count} Unterkünfte',

  Min: 'Min.',
  Max: 'Max.',
  'Minimum price': 'Mindestpreis',
  'Maximum price': 'Höchstpreis',
  '$500 or more': '500 $ oder mehr',
  Filters: 'Filter',
  'Price per night': 'Preis pro Nacht',
  '<b>{count}</b> of {total} stays': '<b>{count}</b> von {total} Unterkünften',
  'Distribution of nightly prices': 'Verteilung der Preise pro Nacht',
  'The average price is $148 a night. Drag a thumb, use the arrow keys, or type a value.':
    'Der Durchschnittspreis liegt bei 148 $ pro Nacht. Ziehe einen Regler, nutze die Pfeiltasten oder tippe einen Wert ein.',
  'The minimum is above the maximum — nothing stops you.': 'Das Minimum liegt über dem Maximum – nichts hält dich auf.',
  'Numbers only: no distribution, no preview of the range, no limits while typing.': 'Nur Zahlen: keine Verteilung, keine Vorschau des Bereichs, keine Grenzen beim Tippen.',

  // Script
  Drag: 'Ziehen',
  'Drag the minimum thumb — a label shows the value': 'Ziehe den Minimum-Regler – eine Beschriftung zeigt den Wert',
  'The count updates live': 'Die Anzahl aktualisiert sich live',
  'The bars inside the range are tinted and the count updates live': 'Die Balken im Bereich werden eingefärbt, und die Anzahl aktualisiert sich live',
  Limits: 'Grenzen',
  'The thumbs cannot cross': 'Die Regler können sich nicht überkreuzen',
  'The maximum stops at the minimum thumb': 'Das Maximum stoppt am Minimum-Regler',
  Keyboard: 'Tastatur',
  'Arrow keys, Page Up/Down, Home and End work on a focused thumb': 'Pfeiltasten, Bild auf/ab, Pos1 und Ende wirken auf einen fokussierten Regler',
  'Each thumb is a role="slider" with its own label and aria-valuetext': 'Jeder Regler ist ein role="slider" mit eigener Beschriftung und aria-valuetext',
  Type: 'Eingeben',
  'The number fields stay linked to the thumbs': 'Die Zahlenfelder bleiben mit den Reglern verknüpft',
} satisfies Dictionary

export const keep: Keep = []
