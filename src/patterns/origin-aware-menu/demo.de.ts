import type { Dictionary } from '@/i18n'
import type { Keep } from '@/i18n/demo'

export default {
  // Menu items
  'New document': 'Neues Dokument',
  'New folder': 'Neuer Ordner',
  'Upload file…': 'Datei hochladen…',
  'Import from URL…': 'Von URL importieren…',
  Icons: 'Symbole',
  List: 'Liste',
  Gallery: 'Galerie',
  Rename: 'Umbenennen',
  Duplicate: 'Duplizieren',
  'Move to…': 'Verschieben nach…',
  Download: 'Herunterladen',
  Delete: 'Löschen',

  // File list
  'Folder · 24 items': 'Ordner · 24 Objekte',
  'Figma · 48.2 MB': 'Figma · 48,2 MB',
  'PDF · 2.4 MB': 'PDF · 2,4 MB',
  'PDF · 6.1 MB': 'PDF · 6,1 MB',

  '6 items': '6 Objekte',
  '“{item}” selected': '„{item}“ ausgewählt',
  New: 'Neu',
  'Project Files': 'Projektdateien',
  View: 'Ansicht',
  'More actions': 'Weitere Aktionen',

  // Script
  'Top-left': 'Oben links',
  'A trigger in the top-left corner': 'Ein Auslöser in der oberen linken Ecke',
  'The menu grows from the point below the trigger — transform-origin is top left': 'Das Menü wächst aus dem Punkt unter dem Auslöser – transform-origin liegt oben links',
  'Top-right': 'Oben rechts',
  'Near the right edge the menu aligns to the end — and the origin follows': 'Nahe am rechten Rand richtet sich das Menü am Ende aus – und der Ursprung folgt',
  'Not enough room to the right, so the menu flips to end alignment; the origin moves to its top-right':
    'Rechts ist nicht genug Platz, also wechselt das Menü zur Ausrichtung am Ende; der Ursprung wandert nach oben rechts',
  'Bottom-right': 'Unten rechts',
  'At the bottom there is no room below — the menu flips upward': 'Ganz unten ist darunter kein Platz – das Menü klappt nach oben',
  'It opens above the trigger, so the origin is now the bottom-right corner': 'Es öffnet sich über dem Auslöser, daher ist der Ursprung jetzt die untere rechte Ecke',
} satisfies Dictionary

export const keep: Keep = [
  // Folder and file names of the sample project, and a format name with a size that reads the same in German.
  'Project Assets',
  'Design System.fig',
  'Monthly Report.pdf',
  'Product Roadmap.md',
  'Brand Guidelines.pdf',
  'Markdown · 18 KB',
]
