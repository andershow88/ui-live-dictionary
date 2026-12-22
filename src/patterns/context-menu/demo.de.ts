import type { Dictionary } from '@/i18n'
import type { Keep } from '@/i18n/demo'

export default {
  // File sizes and counts (the file names stay)
  '24 items': '24 Elemente',
  '48.2 MB': '48,2 MB',
  '2.4 MB': '2,4 MB',
  '6.1 MB': '6,1 MB',
  '1.8 MB': '1,8 MB',
  '{name} copy': '{name} Kopie',
  '{name} copy {number}': '{name} Kopie {number}',

  // Folders of the submenu
  Archive: 'Archiv',
  'Shared with Team': 'Mit dem Team geteilt',

  // Menu and toolbar
  Open: 'Öffnen',
  'Quick Look': 'Schnellansicht',
  Duplicate: 'Duplizieren',
  'Move to': 'Verschieben nach',
  'Copy Link': 'Link kopieren',
  'Move to Trash': 'In den Papierkorb',
  'Move to Archive': 'Ins Archiv verschieben',
  Trash: 'In den Papierkorb',
  'File actions': 'Dateiaktionen',
  'Project Files': 'Projektdateien',
  '{count} item': '{count} Element',
  '{count} items': '{count} Elemente',
  Files: 'Dateien',
  'Actions for {name}': 'Aktionen für {name}',
  'Actions for file': 'Aktionen für die Datei',

  // Status line
  'Right-click a file, or focus one and press Shift+F10': 'Datei rechtsklicken oder fokussieren und Umschalt+F10 drücken',
  'Opened {name}': '{name} geöffnet',
  'Previewing {name}': 'Vorschau von {name}',
  'Link to {name} copied': 'Link zu {name} kopiert',
  'Duplicated {name}': '{name} dupliziert',
  'Moved {name} to Trash': '{name} in den Papierkorb verschoben',
  'Moved {name} to {folder}': '{name} nach „{folder}“ verschoben',
  'Moved {name} to folder': '{name} in einen Ordner verschoben',

  // Script
  Select: 'Auswählen',
  'Right-clicking a file does nothing here': 'Ein Rechtsklick auf eine Datei bewirkt hier nichts',
  'No menu opens — the file is only selected': 'Es öffnet sich kein Menü – die Datei wird nur ausgewählt',
  Toolbar: 'Symbolleiste',
  'Actions live in the toolbar, far from the file': 'Die Aktionen liegen in der Symbolleiste, weit weg von der Datei',
  'Every action means a long trip to the toolbar': 'Jede Aktion bedeutet einen langen Weg zur Symbolleiste',
  Pointer: 'Zeiger',
  'Right-click a file to open its menu at the pointer': 'Ein Rechtsklick auf eine Datei öffnet ihr Menü am Zeiger',
  'The menu opens where the pointer is and acts on this file only': 'Das Menü öffnet sich dort, wo der Zeiger ist, und wirkt nur auf diese Datei',
  Submenu: 'Untermenü',
  'A submenu opens beside its parent item': 'Ein Untermenü öffnet sich neben seinem übergeordneten Eintrag',
  'The file moved and the status line announces it': 'Die Datei wurde verschoben, und die Statuszeile sagt es an',
  Keyboard: 'Tastatur',
  'Keyboard: Shift+F10 or the Menu key opens it for the focused file': 'Tastatur: Umschalt+F10 oder die Menütaste öffnet es für die fokussierte Datei',
  'Arrow keys move through items; → opens the submenu, ← closes it': 'Pfeiltasten wechseln zwischen den Einträgen; → öffnet das Untermenü, ← schließt es',
  'Escape closes the menu and returns focus to the file': 'Esc schließt das Menü und gibt den Fokus an die Datei zurück',
  Edges: 'Ränder',
  'Without flipping, a menu near an edge is cut off': 'Ohne Umklappen wird ein Menü nahe am Rand abgeschnitten',
  'Near an edge the menu flips so it stays visible': 'Nahe einem Rand klappt das Menü um, damit es sichtbar bleibt',
  Touch: 'Touch',
  'On touch, a long press opens the same menu': 'Per Touch öffnet langes Drücken dasselbe Menü',
} satisfies Dictionary

export const keep: Keep = [
  // Sample file and folder names.
  /\.(fig|pdf|md|mp4|xlsx|png)$/,
  'Project Assets',
  // Key caps of the shortcut hints (MOD from lib/utils is Ctrl or ⌘).
  'Space',
  /^(Ctrl|⌘)⇧?[A-Z⌫]$/,
]
