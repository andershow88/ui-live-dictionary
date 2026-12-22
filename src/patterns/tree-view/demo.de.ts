import type { Dictionary } from '@/i18n'
import type { Keep } from '@/i18n/demo'

export default {
  // "Explorer" is also the name of this panel in the German version of VS Code.
  'Explorer · atlas-web': 'Explorer · atlas-web',
  'Tree state': 'Zustand des Baums',
  'Focused item': 'Fokussiertes Element',
  '{pos} of {size}': '{pos} von {size}',
  'not a parent': 'kein Elternknoten',
  'Type-ahead': 'Type-ahead',
  Opened: 'Geöffnet',
  'Press Enter on a file or click it.': 'Drücke Enter auf einer Datei oder klicke sie an.',
  '↑ ↓ move · → expand or enter · ← collapse or parent': '↑ ↓ bewegen · → aufklappen oder hinein · ← zuklappen oder zum Elternknoten',
  'Home / End · type a letter to jump · Enter activates': 'Pos1 / Ende · Buchstabe tippen zum Springen · Enter aktiviert',
  'Nested lists': 'Verschachtelte Listen',
  'Every folder is always expanded, so the list grows with the project. The rows are not focusable and no keys do anything.':
    'Jeder Ordner ist immer aufgeklappt, sodass die Liste mit dem Projekt wächst. Die Zeilen sind nicht fokussierbar, und keine Taste bewirkt etwas.',

  // Script
  'Static list': 'Statische Liste',
  'Everything is expanded: the list is long and cannot be collapsed': 'Alles ist aufgeklappt: Die Liste ist lang und lässt sich nicht zuklappen',
  'Clicking a folder does nothing': 'Ein Klick auf einen Ordner bewirkt nichts',
  'There is no keyboard model: arrow keys do nothing': 'Es gibt kein Tastaturmodell: Pfeiltasten bewirken nichts',
  Expand: 'Aufklappen',
  'Click a folder to expand it': 'Klicke auf einen Ordner, um ihn aufzuklappen',
  'The group has its natural height at once': 'Die Gruppe hat sofort ihre natürliche Höhe',
  'The chevron rotates while the group grows to its natural height': 'Der Chevron dreht sich, während die Gruppe auf ihre natürliche Höhe wächst',
  Keyboard: 'Tastatur',
  'Arrow keys move through the visible nodes': 'Pfeiltasten bewegen sich durch die sichtbaren Knoten',
  'Roving tabindex: only the focused item is a Tab stop': 'Roving Tabindex: Nur das fokussierte Element ist ein Tab-Stopp',
  'Left collapses a folder or moves to the parent; Right expands it': 'Pfeil nach links klappt einen Ordner zu oder springt zum Elternknoten; Pfeil nach rechts klappt ihn auf',
  Jump: 'Springen',
  'Type a letter to jump, Home and End to the ends': 'Tippe einen Buchstaben, um zu springen; Pos1 und Ende springen an die Enden',
} satisfies Dictionary

export const keep: Keep = [
  // The sample project's folders and files, and paths built from them ("src / components / Button.tsx").
  'src',
  'components',
  'hooks',
  'lib',
  'public',
  /^[\w-]+\.(tsx|ts|svg|txt|md|json)$/,
  /^[\w.-]+( \/ [\w.-]+)+$/,
  // ARIA attribute names and the value of aria-expanded, shown as code.
  'aria-level',
  'aria-posinset',
  'aria-expanded',
  'true',
  'false',
]
