import { definePatternTranslation } from '@/registry/localize'

export default definePatternTranslation({
  aliases: ['Sticky-Navigation', 'Sticky-Header', 'Fixierte Navigationsleiste', 'Fixierter Header', 'Automatisch ausblendender Header', 'Schrumpfender Header'],
  shortDescription: 'Eine Navigationsleiste, die beim Scrollen des Inhalts erreichbar bleibt, wahlweise mit Ausblenden, Wiedereinblenden oder Verkleinern.',
  description:
    'Die Navigationsleiste ist mit position: sticky oben im Scrollbereich angeheftet, damit sie in langen Inhalten erreichbar bleibt. Varianten passen sie an das Scrollen an: immer sichtbar, beim Scrollen nach unten ausgeblendet, beim Scrollen nach oben wieder eingeblendet, zu einer schmaleren Leiste verkleinert oder durchscheinend, sodass der Inhalt durchschimmert. Die Richtung wird mit einem kleinen Schwellenwert erkannt, damit winziges Zittern die Leiste nicht umschaltet.',
  tags: ['Sticky', 'Header', 'Navigationsleiste', 'Scrollen', 'Richtung', 'Headroom', 'Verkleinert', 'Durchscheinend', 'Unschärfe'],
  searchKeywords: [
    'Sticky-Navigation',
    'Sticky-Header',
    'Header beim Scrollen ausblenden',
    'schrumpfender Header',
    'Header verschwindet beim Scrollen nach unten',
    'Navigationsleiste erscheint beim Scrollen nach oben wieder',
    'durchscheinende Navigationsleiste mit Unschärfe',
    'fixierte Navigationsleiste',
  ],
  performanceNote:
    'position: sticky übernimmt der Browser. Das Ausblenden ist ein transform an der Leiste. Eine durchscheinende Leiste nutzt backdrop-filter, das alles, was darunter scrollt, neu weichzeichnen muss, und ist der aufwendigste Teil dieses Patterns.',
  interactionLabel: 'Scroll-Interaktion',
  trigger: 'Scrollposition und Scrollrichtung des Inhaltsbereichs',
  techniques: ['position: sticky', 'Erkennen der Scrollrichtung', 'Hysterese mit Schwellenwert', 'Ausblenden per transform', 'backdrop-filter'],
  parameters: {
    behavior: {
      label: 'Verhalten',
      description: 'Wie die Navigationsleiste auf das Scrollen reagiert.',
      options: {
        always: 'Immer sticky',
        'hide-down': 'Beim Scrollen nach unten ausblenden',
        'reveal-up': 'Beim Scrollen nach oben einblenden',
        condensed: 'Verkleinerter Header',
        translucent: 'Durchscheinender Header',
      },
    },
    threshold: { label: 'Richtungsschwelle', description: 'Scrollstrecke in eine Richtung, die nötig ist, bevor die Leiste reagiert. Größere Werte ignorieren kleines Zittern.' },
    condenseAt: { label: 'Verkleinern ab', description: 'Scrollversatz, ab dem die verkleinerte und die durchscheinende Leiste ihr Aussehen ändern.' },
    duration: { label: 'Dauer', description: 'Dauer der Übergänge beim Ausblenden, Einblenden und Verkleinern.' },
  },
  presets: {
    always: { name: 'Immer sticky', description: 'Das einfachste und vorhersehbarste Verhalten.' },
    headroom: { name: 'Headroom', description: 'Verschwindet beim Lesen nach unten und kehrt beim ersten Scrollen nach oben zurück.' },
    condensed: { name: 'Verkleinert' },
    translucent: { name: 'Durchscheinend' },
  },
  comparison: {
    baselineLabel: 'Scrollt weg',
    enhancedLabel: 'Sticky',
    description: 'Ein Header, der aus dem Bild scrollt, zwingt zum Zurückscrollen an den Anfang, um zu navigieren; der Sticky-Header bleibt erreichbar.',
  },
  instruction: 'Scrolle die Seite in der Vorschau und scrolle dann ein Stück zurück nach oben.',
  related: {
    'back-to-top': 'Die Alternative, wenn ein dauerhafter Header zu viel kostet: ein Bedienelement, das erst nach dem Scrollen erscheint.',
    'smooth-scrolling': 'Sticky-Header verdecken Inhalte, zu denen eine Ankernavigation scrollt; beide brauchen einen passenden Versatz.',
    'sliding-indicator': 'Ein häufiger Begleiter in der Leiste: ein Indikator, der zwischen den Navigationseinträgen gleitet.',
    'scroll-reveal': 'Ein weiteres Pattern, das von der Scrollposition im selben Container gesteuert wird.',
    'scroll-shadows': 'Schatten, die nur erscheinen, wenn Inhalt unter einer Kante hindurchscrollt, etwa unter einem Sticky-Header.',
    'scroll-progress': 'Eine Leiste am oberen Rand, die zeigt, wie weit bereits gescrollt wurde.',
  },
})
