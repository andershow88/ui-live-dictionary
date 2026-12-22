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
  'Choosing an option applies it; the menu stays open for the next choice': 'Eine Auswahl wird sofort angewandt; das Menü bleibt für die nächste offen',
  'Choosing an option applies it, closes the menu and returns focus to the button': 'Eine Auswahl wird sofort angewandt, schließt das Menü und gibt den Fokus an den Button zurück',
  Keyboard: 'Tastatur',
  'The same menu works from the keyboard': 'Dasselbe Menü funktioniert auch per Tastatur',
  'Typeahead: pressing “S” jumped to “Size”': 'Typeahead: Die Taste „G“ springt zu „Größe“',
  'The arrow keys move through the options and Enter chooses one': 'Die Pfeiltasten bewegen sich durch die Optionen, Enter wählt eine aus',
  'Escape closes the menu and keeps focus on the button': 'Esc schließt das Menü und lässt den Fokus auf dem Button',
  Dismiss: 'Schließen',
  'Only a box: no menu role and no aria-expanded': 'Nur ein Kasten: keine Menürolle und kein aria-expanded',
  'It opens below the button, where there is no room for it': 'Es öffnet sich unter dem Button, wo kein Platz dafür ist',
  'Only a box: no menu role, no aria-expanded, and the edge cuts it off': 'Nur ein Kasten: keine Menürolle, kein aria-expanded, und der Rand schneidet ihn ab',
  'The options cannot be reached: all that is left is to close it again': 'Die Optionen sind nicht erreichbar: Es bleibt nur, es wieder zu schließen',
  'Choosing an option applies it; the focus is lost with the menu': 'Eine Auswahl wird angewandt; mit dem Menü geht der Fokus verloren',
  'From the keyboard, nothing happens': 'Per Tastatur passiert nichts',
  'Arrow keys, letters, Enter: the menu does not listen': 'Pfeiltasten, Buchstaben, Enter: Das Menü hört nicht zu',
  'Escape does nothing either': 'Auch Esc bewirkt nichts',
  'Clicking outside leaves it open': 'Ein Klick daneben lässt es offen',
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
