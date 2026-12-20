import { definePatternTranslation } from '@/registry/localize'

export default definePatternTranslation({
  aliases: ['Sprunglink', 'Sprungmarke', 'Zum Hauptinhalt springen', 'Navigation überspringen'],
  shortDescription: 'Ein Link an erster Stelle, der bei Tastaturfokus erscheint und über die wiederholte Navigation hinweg zum Hauptinhalt springt.',
  description:
    'Ein Skip-Link ist das erste fokussierbare Element einer Seite. Er bleibt verborgen, bis er Tastaturfokus erhält, erscheint dann und lässt den Fokus direkt zum Hauptinhalt springen, vorbei am wiederholten Header und an der Navigation. Das Ziel ist eine Landmark mit tabindex="-1", damit es programmatisch fokussiert werden kann.',
  tags: ['Skip-Link', 'Tastatur', 'Fokus', 'Blöcke umgehen', 'Landmark', 'Tab-Reihenfolge', 'Navigation', 'Screenreader'],
  searchKeywords: [
    'zum Hauptinhalt springen',
    'Navigation überspringen',
    'mit der Tastatur am Menü vorbeispringen',
    'wiederholte Navigation umgehen',
    'Link erscheint beim Drücken von Tab',
    'mit Tab durch jeden Navigationslink',
  ],
  performanceNote: 'Reines HTML und CSS; beim Einblenden ändern sich transform und opacity eines einzigen Elements. Ein Skript ist nur für das Fokusmanagement in Single-Page-Apps nötig.',
  interactionLabel: 'Tastatur-Interaktion',
  trigger: 'Erstes Drücken von Tab, dann Enter auf dem eingeblendeten Link',
  techniques: ['Fragment-Link', 'Visuell verborgen bis zum Fokus', 'tabindex="-1" als Fokusziel', 'Programmatischer Fokus', 'scroll-margin-top'],
  parameters: {
    navLinks: { label: 'Navigationslinks', description: 'Wie viele Links der Header hat; ohne Skip-Link ist jeder davon ein Tab-Stopp.' },
    highlightMs: { label: 'Hervorhebung des Ziels', description: 'Wie lange die Hauptüberschrift hervorgehoben bleibt, nachdem der Fokus dort angekommen ist.' },
  },
  presets: {
    standard: { name: 'Standard' },
    compact: { name: 'Kompakter Header', description: 'Eine kurze Navigation, bei der ein Skip-Link weniger ins Gewicht fällt.' },
    long: { name: 'Lange Navigation', description: 'Bei zehn Links wird die Ersparnis offensichtlich.' },
  },
  comparison: {
    baselineLabel: 'Ohne Skip-Link',
    enhancedLabel: 'Mit Skip-Link',
    description: 'Ohne Skip-Link ist jeder Navigationspunkt ein Tab-Stopp vor dem Inhalt; mit ihm genügen ein einziger Tab-Anschlag und Enter, um ihn zu erreichen.',
  },
  instruction: 'Klicke in die Vorschau, drücke dann Tab, um den Link einzublenden, und Enter, um ihn zu verwenden.',
  related: {
    'roving-tabindex': 'Ein weiterer Weg zu weniger Tab-Stopps: Ein zusammengesetztes Widget bietet nur einen einzigen Stopp.',
    'focus-visible': 'Der eingeblendete Link und sein Ziel sind auf einen deutlich sichtbaren Fokusindikator angewiesen.',
    'sticky-navigation': 'Ein Sticky-Header kann das Sprungziel verdecken; beide brauchen einen passenden Scroll-Abstand.',
    'smooth-scrolling': 'Ankernavigation, die den Fokus ebenfalls auf die Zielüberschrift verschiebt.',
  },
})
