import { definePatternTranslation } from '@/registry/localize'

export default definePatternTranslation({
  aliases: ['Sichtbarer Fokusindikator', 'Fokusrahmen', 'Fokusring', 'Fokusanzeige'],
  shortDescription: 'Ein kontrastreicher Fokusrahmen, der bei Tastaturnavigation erscheint, aber nicht bei Mausklicks.',
  description:
    'Der Fokusindikator zeigt Tastaturnutzern, wo sie sich befinden. Mit :focus-visible (oder derselben Heuristik zur Eingabemodalität im Skript) wird der Rahmen bei Tastaturfokus und in Textfeldern gezeichnet, aber nicht, wenn ein Button mit der Maus angeklickt wird. Der Rahmen ist eine kräftige Outline mit Abstand, und Sticky-Header dürfen das fokussierte Element nicht verdecken.',
  tags: ['Fokus', 'focus-visible', 'Tastatur', 'Outline', 'Fokusrahmen', 'Sticky-Header', 'Scroll-Padding', 'Eingabemodalität'],
  searchKeywords: [
    'Fokusrahmen nur bei Tastatur',
    'Outline beim Klicken entfernen',
    'outline none Barrierefreiheit',
    'Fokus beim Tabben anzeigen',
    'Sticky-Header verdeckt fokussiertes Element',
    'fokussierten Button hervorheben',
  ],
  performanceNote: 'Ein Rahmen ist eine Outline; der wandernde Rahmen in der Demo animiert ein einziges Element über transform und Größe und liest das Layout einmal pro Fokuswechsel.',
  interactionLabel: 'Tastatur-Interaktion',
  trigger: 'Bewegung des Tastaturfokus; bei Mausklicks auf Buttons nicht angezeigt',
  techniques: [':focus-visible', 'Verfolgen der Eingabemodalität', 'Outline mit Abstand', 'scroll-padding', 'Fokus-Token'],
  parameters: {
    ringWidth: { label: 'Rahmenbreite', description: 'Stärke des Fokusrahmens.' },
    ringOffset: { label: 'Rahmenabstand', description: 'Lücke zwischen Bedienelement und Rahmen.' },
    transitionMs: { label: 'Rahmenübergang', description: 'Wie lange der Rahmen braucht, um zum nächsten Bedienelement zu wandern.' },
    scrollPadding: { label: 'Scroll-Padding', description: 'Reserviert Platz für den Sticky-Header, damit fokussierte Bedienelemente nicht verdeckt werden.' },
  },
  presets: {
    standard: { name: 'Standard' },
    bold: { name: 'Kräftig', description: 'Ein dickerer Rahmen mit größerer Lücke, gut zu sehen.' },
    instant: { name: 'Sofort', description: 'Keine Wanderanimation.' },
    obscured: { name: 'Vom Header verdeckt', description: 'Ohne Scroll-Padding kann der Sticky-Header das fokussierte Bedienelement verdecken.' },
  },
  comparison: {
    baselineLabel: 'outline: none',
    enhancedLabel: ':focus-visible-Rahmen',
    description: 'Das Entfernen der Outline macht den Tastaturfokus unsichtbar; ein :focus-visible-Rahmen erscheint nur für Tastaturnutzer.',
  },
  instruction: 'Klicke auf einen Button, drücke dann Tab und vergleiche. Gehe mit Tab bis nach unten, um den Sticky-Header zu sehen.',
  related: {
    'skip-link': 'Ein Skip-Link muss deutlich sichtbar sein, wenn er Fokus erhält.',
    'roving-tabindex': 'Elemente, die per Pfeiltasten fokussiert werden, brauchen denselben sichtbaren Indikator.',
    'sticky-navigation': 'Ein Sticky-Header kann fokussierte Inhalte verdecken; Scroll-Padding gleicht das aus.',
    'hover-feedback': 'Fokusstile vervollständigen die Hover- und Drückzustände interaktiver Bedienelemente.',
    'toggle-squash': 'Ein schalterartiges Bedienelement, das einen sichtbaren Fokuszustand braucht.',
  },
})
