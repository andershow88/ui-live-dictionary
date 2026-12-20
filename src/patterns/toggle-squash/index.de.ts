import { definePatternTranslation } from '@/registry/localize'

export default definePatternTranslation({
  aliases: ['Federnder Schalter', 'Elastischer Schalter', 'Schalter mit Stauchen und Strecken', 'Wackelnder Schalter', 'Schalter mit Feder'],
  shortDescription: 'Ein Schalter, dessen Knopf sich während der Bewegung streckt und beim Ankommen staucht, angetrieben von einer Feder.',
  description:
    'Ein echtes Schalter-Bedienelement, dessen Knopf mit Federphysik animiert wird. Während sich der Knopf bewegt, streckt er sich proportional zu seiner Geschwindigkeit in Bewegungsrichtung; erreicht er das Ende der Bahn, staucht ihn eine zweite, schnellere Feder kurz und lässt ihn wieder los. Die Verformung ist klein und flächenerhaltend, sodass sich das Bedienelement greifbar anfühlt, ohne comichaft zu wirken.',
  tags: ['Toggle', 'Schalter', 'Stauchen', 'Strecken', 'Feder', 'Knopf', 'Einstellungen', 'Animationsprinzip'],
  searchKeywords: [
    'Toggle',
    'Schalter-Animation',
    'federnder Schalter',
    'Squash and Stretch',
    'Stauchen und Strecken',
    'elastischer Schalter',
    'An-/Aus-Schalter animieren',
    'Schalter in den Einstellungen',
    'Schalter mit Feder',
  ],
  performanceNote: 'Pro Frame ändert sich nur transform (Verschiebung und Skalierung) eines einzigen kleinen Elements, und die Federschleife läuft nur, solange sich der Knopf bewegt.',
  interactionLabel: 'Zustandswechsel',
  trigger: 'Klick, Tippen oder Leertaste / Enter auf dem Schalter',
  techniques: ['Federphysik', 'Geschwindigkeitsabhängiges Strecken', 'Stauchen beim Aufprall', 'Flächenerhaltende Skalierung', 'role="switch"'],
  parameters: {
    stiffness: { label: 'Federsteifigkeit', group: 'Feder', description: 'Eine höhere Steifigkeit bewegt den Knopf schneller und verkürzt die Animation.' },
    damping: { label: 'Federdämpfung', group: 'Feder', description: 'Eine geringere Dämpfung lässt den Knopf über das Ende der Bahn hinausschwingen und nachwackeln.' },
    stretch: { label: 'Strecken', group: 'Verformung', description: 'Wie stark sich der Knopf bei höchster Geschwindigkeit in Bewegungsrichtung verlängert.' },
    squash: { label: 'Stauchen beim Ankommen', group: 'Verformung', description: 'Wie stark sich der Knopf beim Ankommen am Ende der Bahn abflacht.' },
  },
  presets: {
    subtle: { name: 'Dezent', description: 'Kaum sichtbare Verformung, kommt knapp zur Ruhe.' },
    balanced: { name: 'Ausgewogen' },
    bouncy: { name: 'Federnd', description: 'Schwingt über das Ende hinaus und wackelt zurück.' },
    jelly: { name: 'Wackelpudding', description: 'Übertrieben, für verspielte Oberflächen.' },
  },
  comparison: {
    baselineLabel: 'Linearer Schalter',
    enhancedLabel: 'Stauchen und Strecken',
    description:
      'In der einfachen Variante gleitet der Knopf mit konstanter Geschwindigkeit und verformt sich nicht; in der anderen treibt ihn eine Feder an, und er verformt sich mit seiner Geschwindigkeit.',
  },
  instruction: 'Klicke auf einen Schalter, oder fokussiere ihn und drücke die Leertaste.',
  related: {
    'press-and-hold': 'Ein weiteres Bedienelement, dessen Zustandswechsel durch eine physisch wirkende Bewegung vermittelt wird.',
    'confirmation-pulse': 'Bestätigt eine abgeschlossene Interaktion mit ein wenig Bewegung.',
    'sliding-indicator': 'Ein federgetriebenes, bewegtes Element, das zwischen Zuständen gleitet.',
    'magnetic-button': 'Nutzt ebenfalls Federphysik, damit sich ein Bedienelement physisch anfühlt.',
  },
})
