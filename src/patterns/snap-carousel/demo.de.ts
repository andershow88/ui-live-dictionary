import type { Dictionary } from '@/i18n'
import type { Keep } from '@/i18n/demo'

export default {
  // Lengths and walking times of the sample trails
  '8.4 km': '8,4 km',
  '2 h 30': '2:30 h',
  '5.1 km': '5,1 km',
  '1 h 20': '1:20 h',
  '3.7 km': '3,7 km',
  '55 min': '55 Min.',
  '12.9 km': '12,9 km',
  '5 h 10': '5:10 h',
  '6.2 km': '6,2 km',
  '1 h 45': '1:45 h',
  '9.8 km': '9,8 km',
  '3 h 05': '3:05 h',
  '7.0 km': '7,0 km',
  '2 h 00': '2:00 h',
  '10.6 km': '10,6 km',
  '3 h 40': '3:40 h',

  'Recommended for you': 'Für dich empfohlen',
  'Featured trails': 'Top-Wanderwege',
  'Page {page} of {pages}': 'Seite {page} von {pages}',
  'Previous page': 'Vorherige Seite',
  'Next page': 'Nächste Seite',
  carousel: 'Karussell',
  slide: 'Folie',
  '{index} of {total}': '{index} von {total}',
  'Go to page {page}': 'Zu Seite {page}',
  'Drag, use the arrows or press Left and Right: the row always settles on a card.':
    'Zieh, nutze die Pfeile oder drücke Pfeil nach links und rechts: Die Reihe rastet immer an einer Karte ein.',
  'Without snapping the row stops wherever the gesture ends, often between two cards.': 'Ohne Einrasten stoppt die Reihe dort, wo die Geste endet, oft zwischen zwei Karten.',

  // Script
  Buttons: 'Buttons',
  'The next button scrolls the row by one page': 'Der Weiter-Button scrollt die Reihe um eine Seite',
  'Cards settle on a snap point when a scroll ends near one; the next card stays partly visible': 'Die Karten rasten auf einem Snap-Punkt ein, wenn ein Scrollen in dessen Nähe endet; die nächste Karte bleibt teilweise sichtbar',
  'Cards land exactly on their snap points; the next card stays partly visible': 'Die Karten landen genau auf ihren Snap-Punkten; die nächste Karte bleibt teilweise sichtbar',
  Drag: 'Ziehen',
  'A button knows where the next page begins; a gesture does not': 'Ein Button weiß, wo die nächste Seite beginnt, eine Geste nicht',
  'A drag stays where it ends: the cards are cut in half': 'Ein Ziehen bleibt, wo es endet: Die Karten sind angeschnitten',
  'A drag that ends between two cards settles on the nearest one': 'Endet das Ziehen zwischen zwei Karten, rastet die Reihe an der nächstgelegenen ein',
  Keyboard: 'Tastatur',
  'Left and Right Arrow move by one page; the dots follow': 'Pfeil nach links und rechts blättern um eine Seite; die Punkte folgen',
  'The pagination dots and the page counter follow the scroll position': 'Die Seitenpunkte und der Seitenzähler folgen der Scrollposition',
} satisfies Dictionary

export const keep: Keep = [
  // Names of the sample trails and their areas (fictional places).
  'Cedar Ridge Loop',
  'Glass Lake Shore',
  'Fern Hollow',
  'Summit Saddle',
  'Old Quarry Path',
  'Meadow Traverse',
  'Harbor Headland',
  'Ember Canyon',
  'Alder Hills',
  'North Basin',
  'High Range',
  'Stone Valley',
  'East Coast',
]
