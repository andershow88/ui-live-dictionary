import type { Dictionary } from '@/i18n'
import type { Keep } from '@/i18n/demo'

export default {
  // Columns and statuses
  Invoice: 'Rechnung',
  Client: 'Kunde',
  Status: 'Status',
  'Due date': 'Fälligkeit',
  Amount: 'Betrag',
  Paid: 'Bezahlt',
  Pending: 'Offen',
  Overdue: 'Überfällig',
  Draft: 'Entwurf',

  Invoices: 'Rechnungen',
  'Invoices, sortable by column': 'Rechnungen, nach Spalte sortierbar',
  'Sorted by {column}, ascending': 'Sortiert nach {column}, aufsteigend',
  'Sorted by {column}, descending': 'Sortiert nach {column}, absteigend',
  '{count} invoices': '{count} Rechnungen',
  '{count} invoices · original order': '{count} Rechnungen · ursprüngliche Reihenfolge',

  // Script
  'Sort ascending': 'Aufsteigend sortieren',
  'Activate a column header to sort by it': 'Aktiviere eine Spaltenüberschrift, um danach zu sortieren',
  'Rows jump to the new order; nothing shows which column is sorted': 'Die Zeilen springen in die neue Reihenfolge; nichts zeigt, nach welcher Spalte sortiert ist',
  'The header shows direction; rows glide to their new positions': 'Die Überschrift zeigt die Richtung; die Zeilen gleiten an ihre neuen Positionen',
  Reverse: 'Umkehren',
  'Activating the same header reverses the order': 'Dieselbe Überschrift erneut aktivieren kehrt die Reihenfolge um',
  'Another column': 'Andere Spalte',
  'Sorting by text works the same way: no feedback': 'Nach Text sortieren funktioniert genauso: keine Rückmeldung',
  'Another column becomes the sort key; the status line shows it': 'Eine andere Spalte wird zum Sortierschlüssel; die Statuszeile zeigt es an',
  'The status text is repeated as a polite announcement for screen readers': 'Der Statustext wird zusätzlich als zurückhaltende (polite) Ansage für Screenreader wiederholt',
  'The header stays in place while the body scrolls': 'Die Kopfzeile bleibt stehen, während der Tabellenkörper scrollt',
} satisfies Dictionary

export const keep: Keep = [
  // Sample company names.
  'Northwind Labs',
  'Harbor & Pine',
  'Lumen Studio',
  'Atlas Freight',
  'Copperleaf Co.',
  'Brightside Dental',
  'Orbit Analytics',
  'Fernwood Books',
  'Quill & Anchor',
  'Meridian Health',
  'Saltmarsh Foods',
  'Tidewater Energy',
  'Kestrel Aviation',
  'Juniper Learning',
  // Due dates formatted by Intl in German: "28. Nov. 2026", "28. Nov.".
  /^\d{1,2}\. [A-ZÄÖÜ][a-zäöü]+\.?( \d{4})?$/,
]
