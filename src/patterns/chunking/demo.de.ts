import type { Dictionary } from '@/i18n'
import type { Keep } from '@/i18n/demo'

export default {
  // Example strings (all values are made up and stay as they are)
  'Licence key': 'Lizenzschlüssel',
  'Licence key (illustrative)': 'Lizenzschlüssel (illustrativ)',
  'Letters and digits, in groups of four': 'Buchstaben und Ziffern, in Vierergruppen',
  Phone: 'Telefon',
  'Phone number (fictional)': 'Telefonnummer (fiktiv)',
  'Ten digits: 3 + 3 + 4': 'Zehn Ziffern: 3 + 3 + 4',
  Reference: 'Referenz',
  'Account reference (example)': 'Kontoreferenz (Beispiel)',
  'Twelve digits, in groups of four': 'Zwölf Ziffern, in Vierergruppen',

  // Shipping and returns policy, as one block and as chunks (amounts in German notation)
  'Orders placed before 2 pm on a working day ship the same day, while later orders ship the next working day. Standard delivery takes three to five working days and costs $4.90, free for orders above $60, and express delivery arrives the next working day for $12. You can return unworn items within 30 days if they are in their original packaging, and the refund reaches your original payment method within five working days after we receive the parcel. Orders to the islands may take up to two days longer.':
    'Bestellungen, die an einem Werktag vor 14 Uhr eingehen, werden noch am selben Tag versandt, spätere Bestellungen am nächsten Werktag. Der Standardversand dauert drei bis fünf Werktage und kostet 4,90 $, für Bestellungen über 60 $ ist er kostenlos, und der Expressversand kommt für 12 $ am nächsten Werktag an. Ungetragene Artikel kannst du innerhalb von 30 Tagen in der Originalverpackung zurückgeben, und die Erstattung geht innerhalb von fünf Werktagen nach Eingang des Pakets auf deine ursprüngliche Zahlungsmethode. Bestellungen auf die Inseln können bis zu zwei Tage länger dauern.',
  'Delivery times': 'Lieferzeiten',
  'Ordered before 2 pm: ships the same working day': 'Bestellt vor 14 Uhr: Versand am selben Werktag',
  'Standard: 3–5 working days': 'Standard: 3–5 Werktage',
  'Express: next working day': 'Express: nächster Werktag',
  'Islands: up to 2 days longer': 'Inseln: bis zu 2 Tage länger',
  Costs: 'Kosten',
  'Standard: $4.90 (free above $60)': 'Standard: 4,90 $ (kostenlos über 60 $)',
  'Express: $12': 'Express: 12 $',
  Returns: 'Rückgabe',
  'Within 30 days, original packaging': 'Innerhalb von 30 Tagen, Originalverpackung',
  'Refund within 5 working days of receipt': 'Erstattung innerhalb von 5 Werktagen nach Eingang',

  'Copy yields {count} characters without separators': 'Kopieren ergibt {count} Zeichen ohne Trennzeichen',
  'Nothing to copy': 'Nichts zu kopieren',
  Unbroken: 'Am Stück',
  Grouped: 'Gruppiert',
  'Type or paste': 'Tippen oder einfügen',
  'Copy value': 'Wert kopieren',
  '{hint}. Groups form as you type; copy gives the value without separators.': '{hint}. Die Gruppen entstehen beim Tippen; beim Kopieren erhältst du den Wert ohne Trennzeichen.',
  'No formatting: what you type is what you get.': 'Keine Formatierung: Du bekommst genau das, was du tippst.',
  'Copy yields <value>{copied}</value> ({count} characters)': 'Kopieren ergibt <value>{copied}</value> ({count} Zeichen)',
  'Nothing typed yet': 'Noch nichts eingegeben',
  'Long strings': 'Lange Zeichenketten',
  'Example string': 'Beispielwert',
  Content: 'Inhalt',
  'One block': 'Ein Block',
  Chunked: 'Gegliedert',
  'Shipping and returns': 'Versand und Rückgabe',
  'Same facts, two structures. Laws of UX describes chunking as breaking information into pieces and grouping them into a meaningful whole. This is an illustration, not a measurement.':
    'Dieselben Fakten, zwei Strukturen. Laws of UX beschreibt Chunking als das Zerlegen von Informationen in Teile, die zu einem sinnvollen Ganzen gruppiert werden. Dies ist eine Veranschaulichung, keine Messung.',

  // Script
  'Unbroken strings and one block of text are hard to scan': 'Ungeteilte Zeichenketten und ein einziger Textblock lassen sich schwer überfliegen',
  'Where does one part end and the next begin?': 'Wo endet ein Teil, wo beginnt der nächste?',
  'The same facts as one paragraph': 'Dieselben Fakten als ein Absatz',
  Strings: 'Zeichenketten',
  'The same value, unbroken and grouped': 'Derselbe Wert, am Stück und gruppiert',
  'Grouped into short chunks, the value is easier to read and compare': 'In kurze Gruppen geteilt, lässt sich der Wert leichter lesen und vergleichen',
  Typing: 'Tippen',
  'Type into the field: it groups as you go': 'Tippe in das Feld: Es gruppiert während der Eingabe',
  'The caret stays in place': 'Die Einfügemarke bleibt an ihrer Stelle',
  Copy: 'Kopieren',
  'Copy yields the value without separators': 'Kopieren ergibt den Wert ohne Trennzeichen',
  'Separators are display only': 'Trennzeichen dienen nur der Anzeige',
  'The same idea for content: one block versus headed chunks': 'Dieselbe Idee für Inhalte: ein Block gegenüber Abschnitten mit Überschriften',
  'Headings and short bullet lists let people scan for what they need': 'Überschriften und kurze Aufzählungen lassen Menschen schnell finden, was sie suchen',
} satisfies Dictionary

export const keep: Keep = []
