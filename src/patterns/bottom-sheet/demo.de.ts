import type { Dictionary } from '@/i18n'
import type { Keep } from '@/i18n/demo'

export default {
  // Detent names (side scale, handle description and Step Through titles).
  Peek: 'Eingeklappt',
  Half: 'Halb offen',
  Full: 'Ganz offen',
  '{detent} · {percent}%': '{detent} · {percent} %',

  // Sample places: the names stay, distances keep their unit, times are written the German way.
  '0.2 mi · Open until 6 PM': '0,2 mi · Geöffnet bis 18 Uhr',
  '0.4 mi · Open until 8 PM': '0,4 mi · Geöffnet bis 20 Uhr',
  '0.5 mi · Open until 4 PM': '0,5 mi · Geöffnet bis 16 Uhr',
  '0.7 mi · Open until 7 PM': '0,7 mi · Geöffnet bis 19 Uhr',
  '0.9 mi · Open until 5 PM': '0,9 mi · Geöffnet bis 17 Uhr',
  '1.1 mi · Open until 6 PM': '1,1 mi · Geöffnet bis 18 Uhr',
  '1.2 mi · Open until 9 PM': '1,2 mi · Geöffnet bis 21 Uhr',
  '1.4 mi · Open until 3 PM': '1,4 mi · Geöffnet bis 15 Uhr',

  'Search places': 'Orte suchen',
  'Places sheet peeking': 'Orte-Sheet eingeklappt',
  'Places sheet half open': 'Orte-Sheet halb geöffnet',
  'Places sheet fully open': 'Orte-Sheet ganz geöffnet',
  'Nearby places': 'Orte in der Nähe',
  'Resize places sheet': 'Größe des Orte-Sheets ändern',
  'Currently {detent}. Arrow Up and Arrow Down change the height; Enter cycles through the heights.':
    'Aktuell: {detent}. Pfeiltaste nach oben und nach unten ändern die Höhe; Enter wechselt reihum durch die Höhen.',
  'Coffee nearby': 'Cafés in der Nähe',
  '{count} place': '{count} Ort',
  '{count} places': '{count} Orte',
  'Places list': 'Ortsliste',
  'Show places': 'Orte anzeigen',
  'Close places': 'Orte schließen',

  // Script
  Open: 'Öffnen',
  'A modal sheet is either closed or open': 'Ein modales Sheet ist entweder geschlossen oder offen',
  'One fixed height: no peek, no half state, nothing to drag': 'Eine feste Höhe: kein eingeklappter, kein halber Zustand, nichts zum Ziehen',
  'Dismiss it to get back to the map': 'Schließe es, um zur Karte zurückzukehren',
  Drag: 'Ziehen',
  'Drag the handle: the sheet follows the finger one to one': 'Ziehe am Griff: Das Sheet folgt dem Finger eins zu eins',
  'The scrim darkens as the sheet rises': 'Die Abdunkelung nimmt zu, während das Sheet steigt',
  'On release it settles into the nearest detent': 'Beim Loslassen rastet es in der nächstgelegenen Raststufe ein',
  Flick: 'Schwung',
  'Without flick projection, only the position decides, however quick the flick': 'Ohne Wischprojektion entscheidet nur die Position, so schnell du auch wischst',
  'A quick flick carries past the next detent': 'Schnelles Wischen trägt es über die nächste Raststufe hinaus',
  Scroll: 'Scrollen',
  'Only the full sheet scrolls its content': 'Nur das ganz geöffnete Sheet scrollt seinen Inhalt',
  Resistance: 'Widerstand',
  'Pulling past the top meets resistance and springs back': 'Über das obere Ende hinaus bremst ein Widerstand, dann federt es zurück',
  Keyboard: 'Tastatur',
  'The handle is a button: arrow keys move between detents': 'Der Griff ist ein Button: Pfeiltasten wechseln zwischen den Raststufen',
  'Same detents, no dragging required': 'Dieselben Raststufen, ganz ohne Ziehen',
  'The sheet shows just enough to hint at its content. The map stays fully usable and the scrim is off.':
    'Das Sheet zeigt gerade genug, um seinen Inhalt anzudeuten. Die Karte bleibt voll bedienbar, und die Abdunkelung ist aus.',
  'Dragging up or flicking lands on the middle detent: a list preview with the map still visible above.':
    'Ziehen nach oben oder schnelles Wischen landet auf der mittleren Raststufe: eine Vorschau der Liste, darüber bleibt die Karte sichtbar.',
  'At the full detent the scrim is darkest and the inner content scrolls on its own.':
    'Auf der obersten Raststufe ist die Abdunkelung am stärksten, und der innere Inhalt scrollt eigenständig.',
} satisfies Dictionary

export const keep: Keep = [
  // Sample business names.
  'Blue Heron Coffee',
  'Pine & Pour',
  'Fieldhouse Bakery',
  'Common Grounds',
  'Tidewater Roasters',
  'Juniper Tea Room',
  'Lantern Espresso',
  'Morning Table',
  // Ratings, formatted with formatNumber (4,7).
  /^\d,\d$/,
]
