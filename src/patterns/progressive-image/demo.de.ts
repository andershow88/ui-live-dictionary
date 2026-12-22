import type { Dictionary } from '@/i18n'
import type { Keep } from '@/i18n/demo'

export default {
  // Alternative texts of the pictures
  'Cliffs above a calm sea at sunrise': 'Klippen über einem ruhigen Meer bei Sonnenaufgang',
  'Pine forest in morning mist': 'Kiefernwald im Morgennebel',
  'City skyline at dusk': 'Skyline einer Stadt in der Abenddämmerung',
  'Sand dunes in warm light': 'Sanddünen in warmem Licht',
  'Snowy mountains above a lake': 'Verschneite Berge über einem See',
  'Image loaded: {name}': 'Bild geladen: {name}',
  'Not requested yet · below the fold': 'Noch nicht angefordert · weiter unten',
  'Loading…': 'Wird geladen…',

  // Article
  'Content moved: {distance} px': 'Inhalt verschoben: {distance} px',
  Article: 'Artikel',
  'Field notes': 'Reisenotizen',
  'A slow week along the northern coast': 'Eine ruhige Woche an der Nordküste',
  'By Elena Marsh · 6 min read': 'Von Elena Marsh · 6 Min. Lesezeit',
  'We left before sunrise, when the road was still empty and the harbour lights were reflected in the water. The plan was simple: follow the coast for a week and stop wherever the light was good.':
    'Wir brachen vor Sonnenaufgang auf, als die Straße noch leer war und sich die Lichter des Hafens im Wasser spiegelten. Der Plan war einfach: eine Woche lang der Küste folgen und anhalten, wo immer das Licht gut war.',
  'The first morning, looking east from the cliff path.': 'Der erste Morgen, Blick vom Klippenpfad nach Osten.',
  'By the third day the landscape had changed completely. The cliffs gave way to dunes, and the dunes to pine forest, and every stop asked for a slower pace than the one before.':
    'Am dritten Tag hatte sich die Landschaft völlig verändert. Auf die Klippen folgten Dünen, auf die Dünen Kiefernwald, und jeder Halt verlangte ein langsameres Tempo als der vorige.',
  Gallery: 'Galerie',
  'Next week: the inland route, and what we would pack differently.': 'Nächste Woche: die Route durchs Landesinnere und was wir anders packen würden.',

  // Script
  Reserve: 'Reservieren',
  'No space is reserved: the page has no idea how tall the image will be': 'Kein Platz ist reserviert: Die Seite weiß nicht, wie hoch das Bild wird',
  'The image box is reserved and a placeholder fills it': 'Der Bildbereich ist reserviert, und ein Platzhalter füllt ihn',
  'The image box is reserved and a blurred placeholder fills it': 'Der Bildbereich ist reserviert, und ein unscharfer Platzhalter füllt ihn',
  'There is nothing where the picture will be': 'Wo das Bild erscheinen wird, ist noch nichts',
  'The text below stays put because the box already has its final size': 'Der Text darunter bleibt an seinem Platz, weil der Bereich schon seine endgültige Größe hat',
  Crossfade: 'Überblenden',
  'The image pops in and pushes the text down': 'Das Bild taucht schlagartig auf und schiebt den Text nach unten',
  'The full image crossfades over the placeholder': 'Das vollständige Bild blendet über den Platzhalter ein',
  Lazy: 'Lazy Loading',
  'Without lazy loading, every image is requested with the page': 'Ohne Lazy Loading wird jedes Bild mit der Seite angefordert',
  'Below the fold, images are requested only when they get close': 'Unterhalb des sichtbaren Bereichs werden Bilder erst angefordert, wenn sie näher kommen',
  'Each picture that arrives moves the content below it': 'Jedes eintreffende Bild verschiebt den Inhalt darunter',
  'Every box was reserved, so the layout never moves': 'Jeder Bildbereich war reserviert, deshalb bewegt sich das Layout nie',
  'Placeholders appear as the gallery scrolls into range; layout never moves': 'Platzhalter erscheinen, sobald die Galerie in Reichweite scrollt; das Layout bewegt sich nie',
} satisfies Dictionary

export const keep: Keep = []
