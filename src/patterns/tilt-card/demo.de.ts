import type { Dictionary } from '@/i18n'
import type { Keep } from '@/i18n/demo'

export default {
  'Reduced motion: the card stays flat': 'Reduzierte Bewegung: Die Karte bleibt flach',
  'No tilt — the card does not react to the pointer': 'Keine Neigung – die Karte reagiert nicht auf den Zeiger',

  // Script
  Approach: 'Annäherung',
  'The pointer enters the card near its top-left corner': 'Der Zeiger erreicht die Karte nahe ihrer oberen linken Ecke',
  'The edge under the pointer tilts away': 'Die Kante unter dem Zeiger kippt weg',
  'The edge under the pointer tilts away; the card rises slightly': 'Die Kante unter dem Zeiger kippt weg; die Karte hebt sich leicht an',
  Track: 'Verfolgen',
  'The card stays flat: it does not notice the pointer': 'Die Karte bleibt flach: Sie bemerkt den Zeiger nicht',
  'The pointer moves across the card; nothing answers': 'Der Zeiger wandert über die Karte; nichts antwortet',
  'Leaving the card changes nothing: it never moved': 'Beim Verlassen ändert sich nichts: Sie hat sich nie bewegt',
  'Rotation follows the pointer position across the card': 'Die Drehung folgt der Zeigerposition über die ganze Karte',
  'The light reflection moves toward the pointer': 'Die Lichtreflexion wandert zum Zeiger',
  Return: 'Rückkehr',
  'Leaving the card returns it to rest': 'Verlässt der Zeiger die Karte, kehrt sie in die Ruhelage zurück',
} satisfies Dictionary

export const keep: Keep = [
  // Sample card: brand and cardholder name.
  'Meridian',
  'Alex Morgan',
  // Live readout of the CSS rotation functions (code).
  /^rotateX\s+-?\d+\.\d°\s+rotateY\s+-?\d+\.\d°$/,
]
