import type { Dictionary } from '@/i18n'
import type { Keep } from '@/i18n/demo'

export default {
  // File list: sample sizes and dates
  '24 items': '24 Objekte',
  '48.2 MB': '48,2 MB',
  '2.4 MB': '2,4 MB',
  '6.1 MB': '6,1 MB',
  'Dec 17': '17. Dez.',
  'Dec 12': '12. Dez.',
  'Dec 16': '16. Dez.',
  'Dec 18': '18. Dez.',
  'Dec 9': '9. Dez.',
  'Dec 14': '14. Dez.',
  'Dec 5': '5. Dez.',
  'Dec 3': '3. Dez.',

  // Sort labels (menu items, column headers, “Sorted by …”). The script types the first letter of “Size” for typeahead.
  Name: 'Name',
  'Date modified': 'Änderungsdatum',
  Size: 'Größe',
  Kind: 'Art',
  'Sort by': 'Sortieren nach',
  // A checkbox item: “Versteckte Dateien” (checked = shown) keeps the label inside the narrow card menu.
  'Show hidden files': 'Versteckte Dateien',
  Refresh: 'Aktualisieren',
  'Export list…': 'Liste exportieren…',

  'Sorted by {label}': 'Sortiert nach {label}',
  'Hidden files hidden': 'Versteckte Dateien ausgeblendet',
  'Hidden files shown': 'Versteckte Dateien eingeblendet',
  'List refreshed': 'Liste aktualisiert',
  View: 'Ansicht',
  'View options': 'Ansichtsoptionen',
  'Project Files': 'Projektdateien',
  Date: 'Datum',
  Modified: 'Geändert',

  // Script
  Pointer: 'Zeiger',
  'Open the menu with the pointer': 'Öffne das Menü mit dem Zeiger',
  'aria-expanded flips to true and the menu opens inside the window — flipping upward if it would not fit':
    'aria-expanded wechselt auf true, und das Menü öffnet sich innerhalb des Fensters – nach oben umgeklappt, wenn es sonst nicht passen würde',
  'Choosing an option applies it, closes the menu and returns focus to the button': 'Eine Auswahl wird sofort angewandt, schließt das Menü und gibt den Fokus an den Button zurück',
  Keyboard: 'Tastatur',
  'The same menu works from the keyboard': 'Dasselbe Menü funktioniert auch per Tastatur',
  'Typeahead: pressing “S” jumped to “Size”': 'Typeahead: Die Taste „G“ springt zu „Größe“',
  'Escape closes the menu and keeps focus on the button': 'Esc schließt das Menü und lässt den Fokus auf dem Button',
  Dismiss: 'Schließen',
  'Clicking outside also dismisses it': 'Auch ein Klick außerhalb schließt es',
} satisfies Dictionary

export const keep: Keep = [
  // File and folder names of the sample project.
  'Project Assets',
  'Design System.fig',
  'Monthly Report.pdf',
  'Product Roadmap.md',
  'Brand Guidelines.pdf',
  'Onboarding Flow.mp4',
  // File kinds: internal values used only to sort by kind, never shown (Figma and Markdown are product names).
  'Folder',
  'Figma',
  'Markdown',
  'Video',
  'Text',
]
