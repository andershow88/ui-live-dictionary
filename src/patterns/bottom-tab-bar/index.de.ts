import { definePatternTranslation } from '@/registry/localize'

export default definePatternTranslation({
  aliases: ['Untere Tab-Leiste', 'Tab-Leiste', 'Untere Navigationsleiste', 'Mobile Tab-Leiste'],
  shortDescription: 'Eine Leiste mit den Hauptzielen am unteren Rand eines mobilen Bildschirms, mit gleitendem Indikator und eigenem Zustand pro Tab.',
  description:
    'Eine untere Tab-Leiste hält drei bis fünf Ziele der obersten Ebene in Reichweite des Daumens. Die Wahl eines Tabs lässt einen pillenförmigen Indikator gleiten, füllt das aktive Icon und überblendet den Inhalt; jeder Tab behält seine eigene Scrollposition, und erneutes Wählen des aktiven Tabs scrollt seine Liste nach oben. Die Dokumentation erklärt, wann nav mit aria-current und wann das Tabs-Pattern passt.',
  tags: ['Tab-Leiste', 'Untere Navigation', 'Mobil', 'Indikator', 'Badge', 'Scrollposition', 'aria-current', 'Daumenzone', 'Navigationsleiste'],
  searchKeywords: [
    'untere Navigation auf dem Smartphone',
    'mobile Tab-Leiste mit Badge',
    'gleitender Tab-Indikator',
    'Scrollposition pro Tab behalten',
    'aktiven Tab antippen, um nach oben zu scrollen',
    'App-Navigation am unteren Rand',
    'daumenfreundliche Navigation',
  ],
  performanceNote: 'Der Indikator bewegt sich mit einem einzigen transform, und der Inhalt wird per opacity überblendet; während des Übergangs entsteht keine Layoutarbeit.',
  interactionLabel: 'Zustandsübergang',
  trigger: 'Tippen auf einen Tab; erneutes Wählen des aktiven Tabs scrollt ihn nach oben',
  techniques: [
    'Ein einziger gleitender Indikator',
    'Gefülltes aktives Icon',
    'Überblendung gemounteter Bildschirme',
    'Scroll-Container pro Tab',
    'Erneut wählen, um nach oben zu scrollen',
    'Badge mit Textalternative',
  ],
  parameters: {
    duration: { label: 'Animationsdauer', description: 'Dauer des Gleitens des Indikators; die Überblendung des Inhalts folgt ihr.' },
    labels: { label: 'Beschriftungen', description: 'Jede Beschriftung zeigen oder nur die des aktiven Tabs.', options: { always: 'Immer', active: 'Nur aktiver Tab' } },
    resetOnReselect: { label: 'Erneut wählen scrollt nach oben', description: 'Erneutes Wählen des aktiven Tabs scrollt seine Liste wieder nach oben.' },
  },
  presets: {
    standard: { name: 'Standard' },
    snappy: { name: 'Zackig' },
    relaxed: { name: 'Entspannt' },
    minimal: { name: 'Nur aktive Beschriftung' },
  },
  comparison: {
    baselineLabel: 'Hamburger-Menü',
    enhancedLabel: 'Tab-Leiste',
    description:
      'Ein Hamburger-Menü versteckt die Ziele hinter einem Tippen und setzt jeden Bildschirm beim erneuten Öffnen zurück; die Tab-Leiste hält sie sichtbar und bewahrt die Scrollposition jedes Tabs.',
  },
  instruction: 'Tippe auf die Tabs, scrolle eine Liste, wechsle weg und wieder zurück, und tippe dann erneut auf den aktiven Tab.',
  related: {
    'sliding-indicator': 'Dieselbe Technik mit einem einzigen Indikator, hier in einer unteren Leiste.',
    'collapsible-sidebar': 'Das Desktop-Gegenstück für die Hauptnavigation.',
    'icon-crossfade': 'Der Wechsel des Icons von der Kontur zur gefüllten Form kann dieselbe Überblendung nutzen.',
    'back-to-top': 'Erneutes Wählen des aktiven Tabs ist ein weiterer Weg zurück nach oben.',
    'swipe-actions': 'Eine weitere Touch-first-Interaktion in mobilen App-Oberflächen.',
  },
})
