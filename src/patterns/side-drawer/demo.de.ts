import type { Dictionary } from '@/i18n'
import type { Keep } from '@/i18n/demo'

export default {
  // Order data
  Paid: 'Bezahlt',
  Pending: 'Ausstehend',
  Overdue: 'Überfällig',
  Refunded: 'Erstattet',
  Card: 'Karte',
  'Bank transfer': 'Überweisung',
  Invoice: 'Rechnung',
  Europe: 'Europa',
  'North America': 'Nordamerika',
  'Asia-Pacific': 'Asien-Pazifik',
  'Latin America': 'Lateinamerika',
  'Any time': 'Gesamter Zeitraum',
  'Last 7 days': 'Letzte 7 Tage',
  'Last 30 days': 'Letzte 30 Tage',
  '$1,240.00': '1.240,00 $',
  '$8,915.50': '8.915,50 $',
  '$640.00': '640,00 $',
  '$2,310.00': '2.310,00 $',
  '$425.75': '425,75 $',
  '$89.00': '89,00 $',
  '$4,780.00': '4.780,00 $',
  '$312.40': '312,40 $',

  // Panel
  'Filters applied: {count} of {total} orders shown': 'Filter angewendet: {count} von {total} Bestellungen angezeigt',
  Filters: 'Filter',
  'Close filters': 'Filter schließen',
  Status: 'Status',
  'Payment method': 'Zahlungsart',
  'Date range': 'Zeitraum',
  Region: 'Region',
  // Clears every selection; the short word keeps both footer buttons inside the narrow card panel.
  Reset: 'Leeren',
  Apply: 'Anwenden',
  'Show {count} order': '{count} Bestellung anzeigen',
  'Show {count} orders': '{count} Bestellungen anzeigen',

  // List
  Orders: 'Bestellungen',
  '{count} of {total} orders': '{count} von {total} Bestellungen',
  'No orders match these filters.': 'Keine Bestellungen passen zu diesen Filtern.',

  // Script
  Open: 'Öffnen',
  'The panel appears instantly and pushes the page aside': 'Das Panel erscheint sofort und drängt die Seite beiseite',
  'No transition and no scrim: the list is squeezed and the page keeps shifting': 'Kein Übergang und kein Scrim: Die Liste wird gestaucht, und die Seite verschiebt sich ständig',
  'Escape does nothing; the only way out is the close button': 'Esc bewirkt nichts; der einzige Ausweg ist der Schließen-Button',
  'Open the filter panel from the toolbar': 'Öffne das Filter-Panel über die Symbolleiste',
  'The panel appears over a scrim; the list behind it stays in place': 'Das Panel erscheint über einem Scrim; die Liste dahinter bleibt an ihrem Platz',
  'The panel slides in over a scrim; the list behind it stays in place': 'Das Panel gleitet über einem Scrim herein; die Liste dahinter bleibt an ihrem Platz',
  Scroll: 'Scrollen',
  'The panel scrolls on its own; the page behind does not': 'Das Panel scrollt für sich; die Seite dahinter nicht',
  'Applying closes the panel and the list is filtered': 'Anwenden schließt das Panel, und die Liste wird gefiltert',
  Dismiss: 'Schließen',
  'Escape, the close button or a click on the scrim dismiss it': 'Esc, der Schließen-Button oder ein Klick auf den Scrim schließen es',
  'Focus returns to the Filters button': 'Der Fokus kehrt zum Button „Filter“ zurück',
} satisfies Dictionary

export const keep: Keep = [
  // Sample customers (company names).
  'Brightwave Design',
  'Kestrel Logistics',
  'Orchard & Pine',
  'Lumen Labs',
  'Harbor Coffee Co.',
  'Fieldnote Press',
  'Nimbus Analytics',
  'Atlas Outfitters',
]
