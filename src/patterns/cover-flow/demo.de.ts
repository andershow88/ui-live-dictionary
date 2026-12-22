import type { Dictionary } from '@/i18n'
import type { Keep } from '@/i18n/demo'

export default {
  // Screen-reader text between title and artist: “Midnight Drive by Luna Park”.
  by: 'von',
  carousel: 'Karussell',
  Albums: 'Alben',
  'Previous album': 'Vorheriges Album',
  'Next album': 'Nächstes Album',

  // Script
  Drag: 'Ziehen',
  'Drag the covers sideways': 'Die Cover seitwärts ziehen',
  'The centre cover faces you; neighbours turn and fade by their distance from the centre': 'Das mittlere Cover schaut dich an; seine Nachbarn drehen sich und verblassen mit dem Abstand zur Mitte',
  'The centre cover is in front; neighbours recede and fade by their distance from the centre': 'Das mittlere Cover liegt vorn; seine Nachbarn treten zurück und verblassen mit dem Abstand zur Mitte',
  'The centre cover stands out; neighbours fade by their distance from the centre': 'Das mittlere Cover sticht hervor; seine Nachbarn verblassen mit dem Abstand zur Mitte',
  'Covers of equal size side by side, without depth or rotation': 'Gleich große Cover nebeneinander, ohne Tiefe und Drehung',
  'The centre cover faces you; neighbours turn, recede and fade by their distance from the centre':
    'Das mittlere Cover ist dir zugewandt; die Nachbarn drehen sich, treten zurück und verblassen je nach Abstand zur Mitte',
  Flick: 'Schnipsen',
  'A quick flick travels further and snaps to the nearest cover': 'Ein schneller Schnipser trägt weiter und rastet am nächstgelegenen Cover ein',
  'Release velocity decides where it lands; a spring settles it': 'Das Tempo beim Loslassen bestimmt, wo das Karussell landet; eine Feder bringt es zur Ruhe',
  Click: 'Klicken',
  'Click a side cover to bring it to the centre': 'Ein Klick auf ein seitliches Cover holt es in die Mitte',
  Keyboard: 'Tastatur',
  'Arrow keys move one cover at a time': 'Die Pfeiltasten wechseln jeweils um ein Cover',
} satisfies Dictionary

/** Fictional album titles and artists: names of works and people stay as they are. */
export const keep: Keep = [
  'Midnight Drive',
  'Luna Park',
  'Paper Planes',
  'The Hollows',
  'Golden Hour',
  'Ada Rivers',
  'Static Bloom',
  'Northern Lights',
  'Slow Tide',
  'Mara Ellis',
  'City of Glass',
  'Odd Harbor',
  'Quiet Rooms',
  'Julien Vale',
  'Afterglow',
  'Neon Fields',
  'Low Orbit',
  'Kite & Co.',
]
