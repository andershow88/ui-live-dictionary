import type { Dictionary } from '@/i18n'
import type { Keep } from '@/i18n/demo'

export default {
  'API Requests': 'API-Anfragen',
  'Dec 1 – Dec 31': '1. – 31. Dez.',
  Sessions: 'Sitzungen',
  Balance: 'Guthaben',
  Storage: 'Speicher',
  'Simulated traffic batch: 1,250 requests': 'Simulierter Traffic-Batch: 1.250 Anfragen',
  'Remove batch': 'Batch entfernen',
  'Add batch': 'Batch hinzufügen',

  // Script
  Increase: 'Anstieg',
  'A batch of requests arrives and the counters increase': 'Ein Batch mit Anfragen trifft ein, und die Zähler steigen',
  'Only digits that changed roll, always upward': 'Nur geänderte Ziffern rollen, immer nach oben',
  'Only digits that changed roll, always downward': 'Nur geänderte Ziffern rollen, immer nach unten',
  'Only digits that changed roll, in the direction of the change': 'Nur geänderte Ziffern rollen, in Richtung der Änderung',
  'More digits': 'Mehr Stellen',
  'Crossing 999,999 adds a digit and a separator': 'Über 999.999 kommen eine Stelle und ein Trennzeichen hinzu',
  'The number is replaced in one frame: easy to miss': 'Die Zahl wird in einem Bild ersetzt: leicht zu übersehen',
  'The number gets wider with a jump': 'Die Zahl wird mit einem Sprung breiter',
  'Removing a batch looks the same as adding one': 'Ein Batch zu entfernen sieht genauso aus wie einen hinzuzufügen',
  'Up or down? Nothing shows the direction': 'Nach oben oder nach unten? Nichts zeigt die Richtung',
  'The new leading digit and its separator grow in; existing columns keep their identity':
    'Die neue führende Ziffer und ihr Trennzeichen wachsen herein; bestehende Spalten behalten ihre Identität',
  Decrease: 'Rückgang',
  'Removing a batch rolls the digits upward as well': 'Auch beim Entfernen eines Batches rollen die Ziffern nach oben',
  'Removing a batch rolls the digits downward': 'Wird ein Batch entfernt, rollen die Ziffern nach unten',
  'All digits start at the same time': 'Alle Ziffern starten gleichzeitig',
  'Each digit starts {stagger} ms after its neighbour': 'Jede Ziffer startet {stagger} ms nach ihrer Nachbarziffer',
} satisfies Dictionary

/** The counters are formatted with formatNumber / formatCurrency: 998.420 · 1.284,50 $ · 68,4 GB. */
export const keep: Keep = [/^\d[\d.,]*(\s(\$|GB))?$/]
