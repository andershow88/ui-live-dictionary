import type { Dictionary } from '@/i18n'
import type { Keep } from '@/i18n/demo'

export default {
  'Deploy preview ready': 'Deploy-Vorschau bereit',
  '3 changes · Built in 42 s': '3 Änderungen · Build in 42 s',
  // Shown on the card too: the short German word keeps the button about as wide as in English.
  'Publish changes': 'Veröffentlichen',

  // Step Through
  'At rest': 'Ruhelage',
  'The pointer is outside the activation radius. The button sits at its original position.': 'Der Zeiger ist außerhalb des Aktivierungsradius. Der Button steht an seiner ursprünglichen Position.',
  'Pointer enters the radius': 'Zeiger erreicht den Radius',
  'Attraction begins gently: near the edge of the radius only a small part of the offset is applied, so there is no jump.':
    'Die Anziehung setzt sanft ein: Nahe dem Rand des Radius wirkt nur ein kleiner Teil des Versatzes, daher gibt es keinen Sprung.',
  Attraction: 'Anziehung',
  'The button’s visual layer moves by the pointer offset multiplied by the attraction strength.': 'Die visuelle Ebene des Buttons bewegt sich um den Zeigerversatz multipliziert mit der Anziehungsstärke.',
  'Clamped displacement': 'Begrenzte Verschiebung',
  'However far the pointer moves inside the radius, the button never travels further than the maximum displacement.':
    'Wie weit sich der Zeiger innerhalb des Radius auch bewegt, der Button wandert nie weiter als bis zur maximalen Verschiebung.',
  'Spring back': 'Zurückfedern',
  'The pointer leaves the radius. A spring animation returns the button to its resting position.': 'Der Zeiger verlässt den Radius. Eine Federanimation bringt den Button in seine Ruhelage zurück.',

  // Script
  Approach: 'Annäherung',
  'A pointer approaches the button': 'Ein Zeiger nähert sich dem Button',
  'However close the pointer comes, the button does not react': 'Wie nah der Zeiger auch kommt, der Button reagiert nicht',
  'The pointer moves around it; the button stays where it is': 'Der Zeiger kreist um ihn; der Button bleibt, wo er ist',
  'A conventional hover: only the colour changes': 'Ein gewöhnlicher Hover: Nur die Farbe ändert sich',
  'The pointer leaves — the colour goes back': 'Der Zeiger geht – die Farbe geht zurück',
  'Inside the activation radius, the button starts moving toward the pointer': 'Innerhalb des Aktivierungsradius beginnt der Button, sich zum Zeiger zu bewegen',
  Follow: 'Folgen',
  'The button follows as the pointer moves around it': 'Der Button folgt, während sich der Zeiger um ihn herum bewegt',
  'Only the visual layer moves — the clickable area stays in place': 'Nur die visuelle Ebene bewegt sich – die klickbare Fläche bleibt an ihrem Platz',
  Release: 'Loslassen',
  'The pointer leaves — a spring returns the button to rest': 'Der Zeiger entfernt sich – eine Feder bringt den Button in die Ruhelage zurück',
  'The spring settles without a hard stop': 'Die Feder kommt ohne harten Stopp zur Ruhe',
} satisfies Dictionary

export const keep: Keep = []
