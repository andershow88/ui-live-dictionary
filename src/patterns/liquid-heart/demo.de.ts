import type { Dictionary } from '@/i18n'
import type { Keep } from '@/i18n/demo'

export default {
  Like: 'Gefällt mir',
  '@maya · 2h': '@maya · 2 Std.',
  'Finally finished the type specimen for our new typeface.': 'Endlich das Schriftmuster für unsere neue Schrift fertig.',
  'Finally finished the type specimen for our new typeface. Six weights, one very opinionated ampersand.':
    'Endlich das Schriftmuster für unsere neue Schrift fertig. Sechs Strichstärken, ein sehr eigenwilliges Et-Zeichen.',

  // Script
  Press: 'Drücken',
  'Liking the post': 'Ein Like für den Beitrag',
  'The button squashes under the press': 'Der Button wird beim Drücken gestaucht',
  Fill: 'Füllen',
  'A wavy liquid rises inside the heart-shaped clip': 'Eine wellige Flüssigkeit steigt im herzförmigen Clip auf',
  'The liquid rises inside the heart-shaped clip': 'Die Flüssigkeit steigt im herzförmigen Clip auf',
  'A count roll confirms the like': 'Ein rollender Zähler bestätigt das Like',
  'A small burst and a count roll confirm the like': 'Ein kleiner Partikelstoß und ein rollender Zähler bestätigen das Like',
  Unlike: 'Like entfernen',
  'A filled heart replaces the outline in a single frame': 'Ein gefülltes Herz ersetzt den Umriss in einem einzigen Bild',
  'The number changes without a transition': 'Die Zahl ändert sich ohne Übergang',
  'Unliking swaps the heart back': 'Beim Zurücknehmen wird das Herz wieder ausgetauscht',
  'Unliking drains the heart': 'Wird das Like entfernt, leert sich das Herz',
} satisfies Dictionary

export const keep: Keep = [
  // Sample person's name.
  'Maya Lindqvist',
  // Like count formatted with formatNumber (1.248 in German).
  /^\d{1,3}(\.\d{3})*$/,
]
