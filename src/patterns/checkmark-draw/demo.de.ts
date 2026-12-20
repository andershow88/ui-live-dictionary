import type { Dictionary } from '@/i18n'
import type { Keep } from '@/i18n/demo'

export default {
  'Pro plan · billed annually': 'Pro-Abo · jährliche Abrechnung',
  '$48.00': '48,00 $',
  Subtotal: 'Zwischensumme',
  Tax: 'Steuer',
  '$0.00': '0,00 $',
  'Pay $48.00': '48,00 $ bezahlen',
  'Processing…': 'Wird verarbeitet…',
  'Payment complete': 'Zahlung abgeschlossen',
  '$48.00 paid · Receipt #20418': '48,00 $ bezahlt · Beleg Nr. 20418',
  Done: 'Fertig',
  'Payment complete. $48.00 paid to Northwind Studio.': 'Zahlung abgeschlossen. 48,00 $ an Northwind Studio bezahlt.',

  // Script
  Checkout: 'Bezahlen',
  'Paying for the order': 'Die Bestellung wird bezahlt',
  Draw: 'Zeichnen',
  'The circle is drawn first': 'Zuerst wird der Kreis gezeichnet',
  'The path is drawn by animating stroke-dashoffset from full length to zero': 'Der Pfad entsteht, indem stroke-dashoffset von der vollen Länge auf null animiert wird',
  'Then the check follows in a second stroke': 'Dann folgt das Häkchen in einem zweiten Strich',
  Reveal: 'Einblendung',
  'The details appear once the mark is complete': 'Die Details erscheinen, sobald das Zeichen vollständig ist',
  'The result is stated in words too — motion alone is not enough': 'Das Ergebnis steht auch in Worten da – Bewegung allein reicht nicht',
} satisfies Dictionary

export const keep: Keep = [
  // Sample company name of the payment.
  'Northwind Studio',
]
