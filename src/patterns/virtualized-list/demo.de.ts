import type { Dictionary } from '@/i18n'
import type { Keep } from '@/i18n/demo'

export default {
  // Transactions
  'Payment received': 'Zahlungseingang',
  Income: 'Einnahme',
  'Food & drink': 'Essen & Trinken',
  Transport: 'Verkehr',
  Groceries: 'Lebensmittel',
  Software: 'Software',
  Housing: 'Wohnen',
  Utilities: 'Nebenkosten',
  Health: 'Gesundheit',
  Entertainment: 'Unterhaltung',

  Transactions: 'Transaktionen',
  '{mounted} rendered of {total}': '{mounted} von {total} gerendert',
  'Use ↑ ↓ after focusing the list': 'Fokussiere die Liste und nutze ↑ ↓',
  'Every row is in the DOM': 'Jede Zeile ist im DOM',
  'Render window': 'Render-Fenster',
  'rows of {total}': 'Zeilen von {total}',
  'Rendered rows (in the DOM)': 'Gerenderte Zeilen (im DOM)',
  'Rendered rows, capped at {cap}': 'Gerenderte Zeilen, begrenzt auf {cap}',
  'Mounted range': 'Bereich im DOM',
  'Visible rows': 'Sichtbare Zeilen',
  Overscan: 'Overscan',
  '{above} above · {below} below': '{above} darüber · {below} darunter',
  none: 'keiner',
  'Row height': 'Zeilenhöhe',
  'Scroll height': 'Scrollhöhe',
  'Active row': 'Aktive Zeile',
  '{count} rows are represented only by the spacer height.': '{count} Zeilen sind nur über die Höhe des Spacers vertreten.',
  'Cost grows with the row count: this is why the baseline is capped.': 'Der Aufwand wächst mit der Zeilenzahl: Deshalb ist die einfache Variante begrenzt.',

  // Script
  Scroll: 'Scrollen',
  'Every row exists in the DOM, even the ones far from the viewport': 'Jede Zeile existiert im DOM, auch die weit außerhalb des Viewports',
  'Only the rows near the viewport are rendered': 'Nur die Zeilen nahe am Viewport werden gerendert',
  'The count is constant but large: the browser lays out every row': 'Die Anzahl bleibt gleich, ist aber groß: Der Browser berechnet das Layout jeder Zeile',
  'The mounted range follows the scroll position; the count stays small': 'Der gemountete Bereich folgt der Scrollposition; die Anzahl bleibt klein',
  Keyboard: 'Tastatur',
  'Arrow keys move the active row and keep it in view': 'Pfeiltasten bewegen die aktive Zeile und halten sie im sichtbaren Bereich',
  'The active row stays mounted even if it leaves the window': 'Die aktive Zeile bleibt gemountet, auch wenn sie das Fenster verlässt',
} satisfies Dictionary

export const keep: Keep = [
  // Sample merchant names.
  'Cedar & Co. Coffee',
  'Northline Transit',
  'Greenfield Market',
  'Pixel Forge Software',
  'Harborview Rentals',
  'Lumen Utilities',
  'Bluebird Pharmacy',
  'Atlas Cloud Services',
  'Willow Books',
  'Summit Fitness',
  'Fable Cinemas',
  'Orchard Bakery',
  'Meridian Insurance',
  'Tandem Cycles',
  // Timestamps formatted by Intl in German: "18. Dez., 17:40".
  /^\d{1,2}\. [A-ZÄÖÜ][a-zäöü]+\.?, \d{2}:\d{2}$/,
]
