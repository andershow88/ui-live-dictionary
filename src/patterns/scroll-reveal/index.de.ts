import { definePatternTranslation } from '@/registry/localize'

export default definePatternTranslation({
  aliases: ['Einblenden beim Scrollen', 'Animation beim Scrollen', 'Scroll-Animation', 'Einblendeffekt beim Scrollen'],
  shortDescription: 'Elemente blenden ein, gleiten, skalieren oder werden scharf, sobald sie den sichtbaren Bereich eines Scroll-Containers erreichen.',
  description:
    'Elemente beginnen in einem verborgenen Zustand und wechseln in ihren Endzustand, wenn ein IntersectionObserver meldet, dass genug von ihnen im scrollenden Viewport sichtbar ist. Sichtbarkeitsschwelle, Dauer, Bewegungsstrecke und eine Staffelungsverzögerung zwischen gleichzeitig erscheinenden Elementen lassen sich einstellen, und das Einblenden kann einmal oder bei jedem erneuten Eintreten laufen.',
  tags: ['Scrollen', 'Einblenden', 'Viewport', 'Intersection', 'Überblenden', 'Gleiten', 'Skalieren', 'Unschärfe', 'Staffelung', 'Auftritt'],
  searchKeywords: [
    'Scroll Reveal',
    'Animation beim Scrollen',
    'beim Scrollen einblenden',
    'Intersection Observer',
    'Elemente erscheinen beim Scrollen',
    'einblenden, sobald sichtbar',
    'gestaffelter Auftritt beim Scrollen',
    'Lazy-Animation beim Scrollen',
  ],
  performanceNote:
    'IntersectionObserver meldet die Sichtbarkeit außerhalb des eigentlichen Scrollvorgangs, daher sind weder ein Scroll-Listener noch Layout-Abfragen nötig. opacity und transform sind Compositor-freundlich; filter: blur() ist aufwendiger und sollte auf wenige Elemente gleichzeitig beschränkt bleiben.',
  interactionLabel: 'Scroll-Interaktion',
  trigger: 'Ein Element überschreitet die Sichtbarkeitsschwelle des scrollenden Viewports',
  techniques: [
    'IntersectionObserver',
    'Klassen für verborgenen und sichtbaren Zustand',
    'Staffelungsverzögerung',
    'CSS-Übergänge (transition)',
    'Scrollgesteuerte Animationen (Alternative)',
  ],
  parameters: {
    effect: {
      label: 'Effekt',
      description: 'Die visuelle Behandlung verborgener Elemente.',
      options: { fade: 'Einblenden', slide: 'Nach oben gleiten', scale: 'Skalieren', blur: 'Unschärfe', 'blur-slide': 'Unschärfe + Gleiten' },
    },
    threshold: {
      label: 'Sichtbarkeitsschwelle',
      description: 'Anteil des Elements, der sichtbar sein muss, bevor es eingeblendet wird (threshold des IntersectionObserver).',
    },
    duration: { label: 'Dauer', group: 'Timing', description: 'Wie lange jedes Element braucht, um seinen Endzustand zu erreichen.' },
    easing: { label: 'Easing', group: 'Timing', description: 'Die Easing-Kurve des Übergangs beim Einblenden.' },
    stagger: { label: 'Staffelung', group: 'Timing', description: 'Verzögerung zwischen Elementen, die gleichzeitig sichtbar werden. Bei 0 erscheinen sie zusammen.' },
    distance: { label: 'Gleitstrecke', description: 'Wie weit sich Elemente bei den Gleiteffekten bewegen.' },
    once: {
      label: 'Nur einmal einblenden',
      description: 'An: Ein Element bleibt eingeblendet. Aus: Es verschwindet wieder, wenn es den Bereich verlässt, und animiert beim erneuten Eintreten noch einmal.',
    },
  },
  presets: {
    subtle: { name: 'Dezent', description: 'Ein leises Einblenden für dichte, inhaltsreiche Seiten.' },
    balanced: { name: 'Ausgewogen' },
    expressive: { name: 'Ausdrucksstark', description: 'Unschärfe, Bewegung und eine deutliche Staffelung, die sich wiederholt.' },
    snappy: { name: 'Zackig' },
  },
  comparison: {
    baselineLabel: 'Alles statisch',
    enhancedLabel: 'Beim Scrollen eingeblendet',
    description:
      'Ohne Einblenden sind alle Inhalte einfach da, und neue Inhalte erscheinen ohne jedes Gefühl von Fortschritt; mit Einblenden kündigt sich jedes Element an, sobald es in den Viewport kommt.',
  },
  instruction: 'Scrolle die Seite in der Vorschau mit dem Mausrad oder dem Trackpad.',
  related: {
    'mask-reveal': 'Eine weitere Technik zum Aufdecken, mit Clipping-Masken statt opacity.',
    'skeleton-to-content': 'Bringt Inhalte ebenfalls gestaffelt an ihren Platz, ausgelöst durch eintreffende Daten statt durch Scrollen.',
    'sticky-navigation': 'Ein weiteres scrollabhängiges Pattern, das auf Scrollposition und -richtung reagiert.',
    'back-to-top': 'Erscheint oft auf langen Seiten, deren Inhalte beim Scrollen eingeblendet werden.',
  },
})
