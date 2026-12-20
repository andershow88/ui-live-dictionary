import { definePatternTranslation } from '@/registry/localize'

export default definePatternTranslation({
  aliases: ['Gleitender Auswahlindikator', 'Animierter Tab-Indikator', 'Gleitende Tab-Markierung', 'Animierte Tab-Unterstreichung'],
  shortDescription: 'Ein einziger Auswahlindikator gleitet zum gewählten Tab und passt seine Größe an, statt zwischen den Tabs zu springen.',
  description:
    'Ein einzelnes Indikator-Element – eine Pill, eine Unterstreichung oder der Schieber eines Segmented Controls – wird am ausgewählten Tab gemessen und animiert Position und Breite mit einer Feder. Weil es echte Tabs misst, kommt es mit unterschiedlich breiten Beschriftungen von selbst zurecht, und die Auswahl bleibt als ein durchgehendes Objekt lesbar.',
  tags: ['Tabs', 'Indikator', 'Pill', 'Segmented Control', 'Unterstreichung', 'Feder', 'Roving Tabindex', 'Auswahl'],
  searchKeywords: [
    'gleitende Pill beim Tippen',
    'Tab-Indikator',
    'Segmented Control',
    'gleitende Pill',
    'Animation der Unterstreichung',
    'animierte Tabs',
    'Tab-Unterstreichung gleitet',
    'Markierung wandert zwischen Tabs',
    'Animation des aktiven Tabs',
  ],
  performanceNote:
    'Pro Tab-Liste wird ein absolut positioniertes Element animiert. Die Position nutzt transform; die Breite ändert sich um wenige Pixel an einem einzigen, isolierten Element, was bei den Tabs keinen Reflow auslöst. Gemessen wird einmal pro Auswahlwechsel.',
  interactionLabel: 'Zustandswechsel',
  trigger: 'Auswahl eines Tabs per Klick, Tippen oder Pfeiltasten',
  techniques: ['Messen des ausgewählten Elements', 'Federanimation von x und Breite', 'Roving Tabindex', 'Gemeinsames Indikator-Element'],
  parameters: {
    style: {
      label: 'Indikatorstil',
      description: 'Visuelle Form des Indikators: gefüllte Pill, Unterstreichungsbalken oder erhabener Schieber eines Segmented Controls.',
      options: { pill: 'Pill', underline: 'Unterstreichung', segmented: 'Segmentiert' },
    },
    stiffness: { label: 'Federsteifigkeit', group: 'Feder', description: 'Eine höhere Steifigkeit zieht den Indikator schneller zum ausgewählten Tab.' },
    damping: { label: 'Federdämpfung', group: 'Feder', description: 'Eine geringere Dämpfung lässt den Indikator überschwingen und sich einpendeln; eine höhere Dämpfung stoppt ihn sauber.' },
    equalWidths: { label: 'Gleiche Tab-Breiten', description: 'Gibt jedem Tab dieselbe Breite, statt ihn an seine Beschriftung anzupassen.' },
    showPanel: { label: 'Inhaltsbereich anzeigen', description: 'Zeigt das Tab-Panel, das zum ausgewählten Tab gehört.' },
  },
  presets: {
    balanced: { name: 'Ausgewogen', description: 'Schnelles Gleiten mit einem Hauch Überschwingen.' },
    snappy: { name: 'Zackig' },
    smooth: { name: 'Sanft', description: 'Langsamer, kein Überschwingen.' },
    bouncy: { name: 'Federnd', description: 'Sichtbares Überschwingen vor dem Einpendeln.' },
    underline: { name: 'Unterstreichung' },
  },
  comparison: {
    baselineLabel: 'Auswahl springt',
    enhancedLabel: 'Gleitender Indikator',
    description: 'Ohne gemeinsamen Indikator verschwindet die Markierung an einem Tab und erscheint an einem anderen; mit ihm kann das Auge einem einzigen Objekt folgen.',
  },
  instruction: 'Klicke auf einen Tab oder fokussiere die Tabs und nutze die Pfeiltasten.',
  related: {
    'dropdown-menu': 'Ein weiteres zentrales Navigationselement, bei dem Auswahlzustand und Tastaturverhalten wichtig sind.',
    'shared-element-transition': 'Der Indikator ist ein kleines gemeinsames Element, das sich zwischen zwei Layoutpositionen bewegt.',
    'sticky-navigation': 'Tab-Leisten sitzen oft in einer Sticky-Navigation; der Indikator zeigt den aktuellen Abschnitt.',
    'toggle-squash': 'Beide geben einem Bedienelement mit zwei Zuständen eine physische, federbasierte Reaktion.',
    'bottom-tab-bar': 'Der gleitende Aktiv-Indikator, angewandt auf die untere Navigation eines Smartphones.',
    scrollspy: 'Ein Indikator, der zum Eintrag des sichtbaren Abschnitts im Inhaltsverzeichnis wandert.',
  },
})
