import type { Dictionary } from '@/i18n'
import type { Keep } from '@/i18n/demo'

export default {
  Songs: 'Songs',
  '{count} track': '{count} Titel',
  '{count} tracks': '{count} Titel',
  'Songs, scrollable': 'Songs, scrollbar',
  'Resistance curve': 'Widerstandskurve',
  'Reduced motion: hard stop, offset = 0 beyond the edge': 'Reduzierte Bewegung: harter Stopp, offset = 0 jenseits des Rands',
  'Hard stop: offset = 0 beyond the edge': 'Harter Stopp: offset = 0 jenseits des Rands',
  'finger pull →': 'Fingerzug →',
  'content offset ↑': 'Inhaltsversatz ↑',
  'Within bounds: content follows 1 : 1': 'Innerhalb der Grenzen: Inhalt folgt 1 : 1',
  'Edge reached: content stops, the edge is highlighted': 'Rand erreicht: Inhalt stoppt, der Rand wird hervorgehoben',
  'Finger {pull} px → content {over} px ({ratio}%)': 'Finger {pull} px → Inhalt {over} px ({ratio} %)',

  // Script
  'Pull past the top': 'Über den oberen Rand ziehen',
  'Drag down while the list is already at the top': 'Ziehe nach unten, während die Liste schon ganz oben ist',
  'The finger travels 240 px, but the content moves far less and approaches a limit':
    'Der Finger legt 240 px zurück, der Inhalt bewegt sich aber viel weniger und nähert sich einer Grenze',
  'Spring back': 'Zurückfedern',
  'The finger travels 240 px, and the content does not move at all': 'Der Finger legt 240 px zurück, und der Inhalt bewegt sich überhaupt nicht',
  'Release: there is nothing to return from': 'Loslassen: Die Liste hat sich nicht bewegt, also kehrt nichts zurück',
  'A flick scrolls with momentum and stops dead at the end': 'Schnelles Wischen scrollt mit Schwung und stoppt am Ende abrupt',
  'Is this the end, or has it frozen? The stop does not say': 'Ist hier das Ende, oder hängt etwas? Der Stopp verrät es nicht',
  'The same hard stop at the bottom': 'Derselbe harte Stopp am unteren Ende',
  'Release: a spring returns the list to its edge': 'Loslassen: Eine Feder bringt die Liste an ihren Rand zurück',
  Flick: 'Schnelles Wischen',
  'A flick scrolls with momentum and bounces softly at the end': 'Schnelles Wischen scrollt mit Schwung und federt am Ende sanft ab',
  'Momentum that reaches the edge turns into a damped bounce, not a hard stop':
    'Schwung, der den Rand erreicht, wird zu einem gedämpften Abprallen statt zu einem harten Stopp',
  'Bottom edge': 'Unterer Rand',
  'The same resistance applies at the bottom': 'Am unteren Rand gilt derselbe Widerstand',
  Wheel: 'Mausrad',
  'Mouse wheel and trackpad input is handled the same way': 'Eingaben per Mausrad und Trackpad werden genauso behandelt',
} satisfies Dictionary

export const keep: Keep = [
  // The formula is shown as code.
  'offset = (1 − 1 / (x·c / d + 1)) · d',
  // Song titles and artist names of the sample playlist.
  'Midnight Drive', 'Luna Park',
  'Paper Planes', 'The Hollows',
  'Golden Hour', 'Ada Rivers',
  'Static Bloom', 'Northern Lights',
  'Slow Tide', 'Mara Ellis',
  'City of Glass', 'Odd Harbor',
  'Quiet Rooms', 'Julien Vale',
  'Afterglow', 'Neon Fields',
  'Low Orbit', 'Kite & Co.',
  'Paper Moon', 'Sunday Club',
  'Tidal', 'Ines Moreau',
  'Open Window', 'Field Notes',
  'Understory', 'Wren',
  'Red Line', 'Harbor Lights',
  'Long Way Home',
  'Last Light',
]
