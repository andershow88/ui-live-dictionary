import { definePatternTranslation } from '@/registry/localize'

export default definePatternTranslation({
  aliases: ['3D-Kippkarte', 'Kippeffekt', 'Neigungseffekt', 'Parallax-Karte', '3D-Karte beim Hovern'],
  shortDescription: 'Eine Karte, die sich perspektivisch zum Zeiger hin dreht, mit einer mitwandernden Lichtreflexion.',
  description:
    'Die Zeigerposition über einer Karte wird innerhalb einer perspective-Transformation auf rotateX und rotateY abgebildet. Eine Feder animiert die Neigung und die Rückkehr in die Ruhelage, eine Ebene mit Lichtreflex folgt dem Zeiger, und innere Ebenen können in unterschiedlichen Tiefen schweben.',
  tags: ['Neigung', '3D', 'Perspektive', 'Karte', 'Parallaxe', 'Lichtreflex', 'Hover', 'Drehung', 'Feder'],
  searchKeywords: [
    'Karte kippen',
    '3D-Karte',
    'Parallax-Karte',
    'Perspektive beim Hovern',
    'Karte dreht sich mit der Maus',
    'vanilla tilt',
    'Karte dreht sich beim Hovern',
    'holografische Karte',
  ],
  performanceNote:
    'Drehung und Skalierung sind compositorfreundliche Transformationen. Der wandernde Schatten und der Lichtreflex zeichnen ein einzelnes Element neu; die Karte sollte mäßig groß bleiben und die Animationsschleife nur laufen, solange sie sich bewegt.',
  interactionLabel: 'Zeiger-Interaktion',
  trigger: 'Zeigerbewegung über der Karte',
  techniques: ['Zeigerposition auf Winkel abbilden', 'CSS perspective', 'Rückkehr mit Feder', 'Verlauf für den Lichtreflex', 'Tiefenebenen mit translateZ'],
  parameters: {
    perspective: { label: 'Perspektive', description: 'Abstand des Betrachters; kleinere Werte übertreiben die Tiefe.' },
    maxTilt: { label: 'Neigungsstärke', description: 'Maximale Drehung an den Rändern der Karte.' },
    hoverScale: { label: 'Skalierung beim Hovern', description: 'Wie stark die Karte beim Hovern wächst.' },
    glare: { label: 'Lichtreflex', description: 'Stärke der Lichtreflexion, die dem Zeiger folgt (0 schaltet sie aus).' },
    depth: { label: 'Tiefenebenen', description: 'Lässt Logo, Chip und Text in unterschiedlichem Abstand zur Karte schweben.' },
    returnMode: {
      label: 'Rückkehrverhalten',
      group: 'Rückkehr',
      description: 'Wie die Karte in die Ruhelage zurückkehrt, wenn der Zeiger sie verlässt.',
      options: { spring: 'Feder', smooth: 'Weich', instant: 'Sofort' },
    },
    stiffness: { label: 'Federsteifigkeit', group: 'Rückkehr', description: 'Eine höhere Steifigkeit folgt dem Zeiger enger und kehrt schneller zurück.' },
    damping: { label: 'Federdämpfung', group: 'Rückkehr', description: 'Eine geringere Dämpfung lässt die Karte bei der Rückkehr überschwingen (im Modus „Feder“).' },
  },
  presets: {
    subtle: { name: 'Dezent', description: 'Eine sanfte Neigung.' },
    balanced: { name: 'Ausgewogen' },
    dramatic: { name: 'Dramatisch', description: 'Starke Perspektive und kräftiger Lichtreflex.' },
    snappy: { name: 'Zackig' },
  },
  comparison: {
    baselineLabel: 'Flache Karte',
    enhancedLabel: '3D-Neigung',
    description: 'Eine flache Karte ignoriert den Zeiger; die geneigte Karte reagiert darauf, wo sich der Zeiger befindet, und kehrt in die Ruhelage zurück, wenn er sie verlässt.',
  },
  instruction: 'Bewege den Zeiger über die Karte und dann von ihr weg.',
  related: {
    'velocity-tilt': 'Neigt sich mit der Bewegungsgeschwindigkeit statt mit der Zeigerposition.',
    'pointer-spotlight': 'Positionsabhängiges Licht auf einer Fläche; lässt sich gut mit dem Lichtreflex kombinieren.',
    'magnetic-button': 'Ein weiterer Effekt, der von der Zeigerposition abhängt, mit Rückkehr per Feder.',
    'hover-feedback': 'Die einfacheren, üblichen Hover-Effekte für Karten.',
    'custom-cursor': 'Wird auf ausdrucksstarken Showcase-Seiten oft zusammen eingesetzt.',
  },
})
