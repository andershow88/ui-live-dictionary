import type { Dictionary } from '@/i18n'
import type { Keep } from '@/i18n/demo'

export default {
  // Facets and their options (the English values stay the filter values)
  Brand: 'Marke',
  Type: 'Bauart',
  Price: 'Preis',
  'Over-ear': 'Over-Ear',
  'On-ear': 'On-Ear',
  'In-ear': 'In-Ear',
  'Under $100': 'Unter 100 $',
  '$100–$199': '100 – 199 $',
  '$200 and up': 'Ab 200 $',

  Filters: 'Filter',
  'Apply filters': 'Filter anwenden',
  Headphones: 'Kopfhörer',
  '{count} result': '{count} Ergebnis',
  '{count} results': '{count} Ergebnisse',
  '<sr>Remove filter: </sr>{value}': '<sr>Filter entfernen: </sr>{value}',
  'Clear all': 'Alle entfernen',
  'No filters applied': 'Keine Filter aktiv',
  Results: 'Ergebnisse',
  'No products match these filters.': 'Keine Produkte passen zu diesen Filtern.',

  // Screen reader announcements
  '{count} product matches': '{count} Produkt passt',
  '{count} products match': '{count} Produkte passen',
  'Filters cleared. {count} products match': 'Filter entfernt. {count} Produkte passen',

  // Script
  Choose: 'Auswählen',
  'Choose filters without knowing what they will return': 'Filter wählen, ohne zu wissen, was dabei herauskommt',
  'No counts: you cannot tell that this combination returns very little': 'Keine Anzahlen: Du siehst nicht, dass diese Kombination kaum etwas liefert',
  Apply: 'Anwenden',
  'Nothing changes until Apply is pressed': 'Bis „Filter anwenden“ gedrückt wird, ändert sich nichts',
  'The results replace the list abruptly, and the filters are not summarised': 'Die Ergebnisse ersetzen die Liste schlagartig, und die Filter werden nicht zusammengefasst',
  Facet: 'Facette',
  'Every option shows how many results it would give': 'Jede Option zeigt, wie viele Ergebnisse sie liefern würde',
  'The list updates at once: cards that drop out fade, the rest glide into place': 'Die Liste aktualisiert sich sofort: Wegfallende Karten blenden aus, die übrigen gleiten an ihren Platz',
  Combine: 'Kombinieren',
  'Facets combine: choices across groups narrow the list': 'Facetten wirken zusammen: Eine Auswahl in mehreren Gruppen grenzt die Liste ein',
  'Options that would return nothing are disabled, with their count shown': 'Optionen ohne Ergebnisse sind deaktiviert, ihre Anzahl bleibt sichtbar',
  'Options that would return nothing are hidden': 'Optionen ohne Ergebnisse werden ausgeblendet',
  Remove: 'Entfernen',
  'Applied filters appear as chips that can be removed': 'Aktive Filter erscheinen als Chips, die sich entfernen lassen',
} satisfies Dictionary

/** Sample brands and product names: the same in both languages. */
export const keep: Keep = [
  'Aurelle',
  'Kestrel',
  'Lumio',
  'Northpeak',
  'Tandem',
  'Studio 700',
  'Studio 300',
  'Pulse',
  'Air',
  'K1',
  'K1 Lite',
  'Tune',
  'Core',
  'Summit',
  'Ridge',
  'Trail',
  'Base',
  'Halo',
  'Spark',
  'Glow',
  'Orbit',
  'Duo',
  'Solo',
]
