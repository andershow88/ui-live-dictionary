import type { Dictionary } from '@/i18n'
import type { Keep } from '@/i18n/demo'

export default {
  // Prices of the sample products
  $48: '48 $',
  $32: '32 $',
  $89: '89 $',
  $64: '64 $',
  $55: '55 $',
  $28: '28 $',
  $18: '18 $',
  $120: '120 $',
  $42: '42 $',
  $24: '24 $',
  $22: '22 $',
  $38: '38 $',

  // Shop
  Cart: 'Warenkorb',
  'Filter products': 'Produkte filtern',
  '{count} result': '{count} Ergebnis',
  '{count} results': '{count} Ergebnisse',
  '{count} products': '{count} Produkte',
  Add: 'Hinzufügen',
  'No products match your filter.': 'Keine Produkte passen zu deinem Filter.',
  'Saving…': 'Wird gespeichert…',
  'Save changes': 'Änderungen speichern',

  // Announcements
  '{name} added to cart. {count} item in cart.': '{name} in den Warenkorb gelegt. {count} Artikel im Warenkorb.',
  '{name} added to cart. {count} items in cart.': '{name} in den Warenkorb gelegt. {count} Artikel im Warenkorb.',
  'No results': 'Keine Ergebnisse',
  'Couldn’t save changes. Check your connection.': 'Speichern fehlgeschlagen. Prüfe deine Verbindung.',

  // Simulated log
  'Simulated announcement log': 'Protokoll simulierter Ansagen',
  'Simulated announcements': 'Simulierte Ansagen',
  'A simulation of what the live regions announce. Real screen reader output varies.': 'Eine Simulation dessen, was die Live-Regionen ansagen. Echte Screenreader-Ausgaben variieren.',
  Silent: 'Stumm',
  Assertive: 'Dringlich',
  Polite: 'Höflich',
  'Nothing announced · {text}': 'Nichts angesagt · {text}',
  '“{text}”': '„{text}“',
  'Nothing has been announced yet.': 'Bisher wurde nichts angesagt.',
  'Visual updates <b>{count}</b>': 'Sichtbare Änderungen <b>{count}</b>',
  'Announcements <b>{count}</b>': 'Ansagen <b>{count}</b>',

  // Step Through
  'Visual update only': 'Nur sichtbare Änderung',
  'The cart badge changes. A sighted user sees it at once; a screen reader user gets no signal because focus did not move.':
    'Das Warenkorb-Badge ändert sich. Sehende Nutzer bemerken es sofort; Screenreader-Nutzer bekommen kein Signal, weil sich der Fokus nicht bewegt hat.',
  'visual change, no announcement': 'sichtbare Änderung, keine Ansage',
  'Polite region': 'Höfliche Region',
  'The same update is written into an existing role="status" region. It is announced when the user is idle, without interrupting speech.':
    'Dieselbe Änderung wird in eine vorhandene Region mit role="status" geschrieben. Sie wird angesagt, wenn der Nutzer gerade nichts tut, ohne die Sprachausgabe zu unterbrechen.',
  'Debounced results': 'Entprellte Ergebnisse',
  'While typing, the list updates on every keystroke, but the result count is announced once after typing pauses.':
    'Beim Tippen aktualisiert sich die Liste mit jedem Tastendruck, die Zahl der Ergebnisse wird aber nur einmal angesagt, sobald das Tippen pausiert.',
  'debounce → one announcement': 'Entprellung → eine Ansage',
  'Assertive error': 'Dringlicher Fehler',
  'A failed save is critical: role="alert" interrupts and is announced immediately.': 'Ein fehlgeschlagenes Speichern ist kritisch: role="alert" unterbricht und wird sofort angesagt.',
  'Cart badge: 1': 'Warenkorb-Badge: 1',
  'Ceramic Pour-Over Set added to cart. 1 item in cart.': 'Ceramic Pour-Over Set in den Warenkorb gelegt. 1 Artikel im Warenkorb.',
  '2 results': '2 Ergebnisse',

  // Script
  'Add to cart': 'In den Warenkorb',
  'The badge changes, but nothing is announced': 'Das Badge ändert sich, aber nichts wird angesagt',
  'A status update is written into a polite live region': 'Eine Statusmeldung wird in eine höfliche Live-Region geschrieben',
  'Visual only: screen reader users get no feedback': 'Nur visuell: Screenreader-Nutzer bekommen keine Rückmeldung',
  'Announced politely, without moving focus': 'Höflich angesagt, ohne den Fokus zu verschieben',
  'Filter results': 'Ergebnisse filtern',
  'The list changes with every keystroke, silently': 'Die Liste ändert sich mit jedem Tastendruck, lautlos',
  'Rapid updates are debounced into one announcement': 'Schnelle Änderungen werden zu einer einzigen Ansage entprellt',
  'No result count is announced': 'Die Zahl der Ergebnisse wird nicht angesagt',
  'The result count is announced while the typing goes on': 'Die Zahl der Ergebnisse wird angesagt, während noch getippt wird',
  'Five keystrokes, three announcements: every new number is spoken': 'Fünf Tastendrücke, drei Ansagen: Jede neue Zahl wird gesprochen',
  'Errors use role="status" so they wait for the speech in progress': 'Fehler nutzen role="status" und warten deshalb, bis die laufende Ansage zu Ende ist',
  'Polite: spoken when the screen reader is free': 'Höflich: gesprochen, sobald der Screenreader frei ist',
  'Five keystrokes, one announcement': 'Fünf Tastendrücke, eine Ansage',
  Error: 'Fehler',
  'A failed save is only shown visually': 'Ein fehlgeschlagenes Speichern wird nur visuell angezeigt',
  'Errors use role="alert" so they interrupt immediately': 'Fehler nutzen role="alert" und unterbrechen deshalb sofort',
  'The error is invisible to assistive technology': 'Für assistive Technologien ist der Fehler unsichtbar',
  'Assertive: spoken straight away': 'Dringlich: sofort gesprochen',
} satisfies Dictionary

export const keep: Keep = [
  // Name of the sample shop (short form in the card) and its products, the same in both languages.
  'Northwind Market',
  'Market',
  'Ceramic Pour-Over Set',
  'Ceramic Mug Pair',
  'Walnut Desk Shelf',
  'Linen Throw Blanket',
  'Cast Iron Skillet',
  'Glass Water Carafe',
  'Wool Felt Coasters',
  'Brass Desk Lamp',
  'Cedar Storage Box',
  'Stoneware Dinner Plate',
  'Cotton Tea Towel Set',
  'Oak Serving Board',
  // The role attribute shown as code in the log.
  /^· role=“(status|alert)”$/,
]
