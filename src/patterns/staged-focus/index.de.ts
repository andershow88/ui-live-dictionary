import { definePatternTranslation } from '@/registry/localize'

export default definePatternTranslation({
  aliases: ['Gestaffelter Fokus', 'Fokus-Modal', 'Hintergrund abdunkeln', 'Inszeniertes Modal', 'Animation der Befehlspalette', 'Fokusmodus'],
  shortDescription: 'Die Aufmerksamkeit wandert in bewussten Stufen zu einem Modal oder einer Palette: abdunkeln, weichzeichnen, anheben, dann Inhalt zeigen.',
  description:
    'Statt ein Modal oder eine Befehlspalette auf einmal erscheinen zu lassen, lenkt die Oberfläche die Aufmerksamkeit über eine kurze Abfolge. Der Hintergrund wird abgedunkelt und weichgezeichnet und tritt zurück, die fokussierte Fläche hebt sich als erhöhte Ebene ab, und ihre Inhalte erscheinen nacheinander.',
  tags: ['Fokus', 'Modal', 'Dialog', 'Befehlspalette', 'Abdunkeln', 'Scrim', 'Weichzeichnen', 'Erhebung', 'Staffelung', 'Abfolge'],
  searchKeywords: [
    'Fokus-Modal',
    'Hintergrund abdunkeln',
    'Spotlight-Modal',
    'Animation der Befehlspalette',
    'Hintergrund hinter dem Modal weichzeichnen',
    'Overlay-Animation für Modals',
    'gestaffelter Inhalt im Modal',
    'Cmd-K-Palette',
    'Aufmerksamkeit auf einen Dialog lenken',
  ],
  performanceNote:
    'Abdunkeln, Skalieren und opacity sind Compositor-freundlich. Das Weichzeichnen des Hintergrunds rastert eine möglicherweise große Fläche neu, daher den Radius moderat halten und nur auf eine einzige Ebene anwenden.',
  interactionLabel: 'Zustandswechsel',
  trigger: 'Öffnen eines Modals oder einer Befehlspalette (Button, Tastenkürzel)',
  techniques: ['Aufeinanderfolgende Übergänge', 'Scrim (Abdunkeln des Hintergrunds)', 'Hintergrund-Unschärfe', 'Erhebung mit Schatten und Skalierung', 'Gestaffeltes Einblenden', 'Fokusverwaltung'],
  parameters: {
    scene: {
      label: 'Szene',
      description: 'Die fokussierte Fläche, die inszeniert wird.',
      options: { palette: 'Befehlspalette', modal: 'Teilen-Dialog' },
    },
    dimming: { label: 'Hintergrund-Abdunklung', description: 'Deckkraft des Scrims hinter der fokussierten Fläche.' },
    blur: { label: 'Hintergrund-Unschärfe', description: 'Unschärferadius für die Oberfläche dahinter.' },
    duration: { label: 'Dauer', description: 'Länge der Phasen Abdunkeln und Anheben.' },
    stagger: { label: 'Staffelung des Inhalts', description: 'Verzögerung zwischen dem Erscheinen der einzelnen Elemente der fokussierten Fläche.' },
    elevation: { label: 'Erhebung', description: 'Hebt die Fläche mit Schatten und Skalierung an und lässt den Hintergrund zurücktreten.' },
  },
  presets: {
    balanced: { name: 'Ausgewogen' },
    subtle: { name: 'Dezent', description: 'Leichtes Abdunkeln, keine starke Unschärfe.' },
    cinematic: { name: 'Filmisch', description: 'Tiefes Abdunkeln und eine langsame, klar getrennte Abfolge.' },
    snappy: { name: 'Zackig' },
  },
  comparison: {
    baselineLabel: 'Sofortiges Pop-up',
    enhancedLabel: 'Gestaffelter Fokus',
    description:
      'Die einfache Variante lässt die Fläche über einer unveränderten Oberfläche aufspringen. Die gestaffelte Variante dunkelt ab, zeichnet weich und hebt an, bevor sie den Inhalt zeigt.',
  },
  instruction: 'Öffne die Fläche mit dem Button und drücke dann Esc, um sie zu schließen.',
  related: {
    'shared-element-transition': 'Eine aufgeklappte Detailansicht nutzt oft dasselbe Abdunkeln und dieselbe Fokusbehandlung.',
    'origin-aware-menu': 'Eine weitere Fläche, die relativ zu ihrem Auslöser erscheint.',
    'dropdown-menu': 'Das leichtere, nicht modale Gegenstück einer fokussierten Fläche.',
    'mask-reveal': 'Eine andere Möglichkeit, Inhalt während der Abfolge aufzudecken.',
    'hick-hyman-law': 'Konkurrierende Optionen hinter dem Modal zurückzunehmen verringert den Entscheidungsaufwand.',
    'modal-dialog': 'Der Dialog, zu dem die Phasen hinführen: Der Fokus wandert hinein, bleibt dort und kehrt beim Schließen zum Auslöser zurück.',
    'product-tour': 'Lenkt die Aufmerksamkeit über eine Abfolge von Schritten auf jeweils ein Element.',
  },
})
