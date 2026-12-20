import { definePatternTranslation } from '@/registry/localize'

export default definePatternTranslation({
  aliases: ['Bereichsregler', 'Doppelschieberegler', 'Schieberegler mit zwei Griffen', 'Preisspannen-Regler', 'Min-Max-Regler'],
  shortDescription: 'Ein Schieberegler, dessen zwei Regler einen Bereich über einem Histogramm auswählen, mit verknüpften Feldern und voller Tastaturbedienung.',
  description:
    'Zwei Regler mit role="slider" teilen sich eine Schiene und können sich nie überkreuzen. Ein Druck auf einen Regler oder die Schiene startet ein Ziehen mit Pointer Capture, beim Ziehen erscheinen Wertbeschriftungen, und die Balken des Histogramms innerhalb des Bereichs werden eingefärbt. Jeder Regler folgt dem Tastaturmodell der APG, und verknüpfte Zahlenfelder erlauben eine genaue Eingabe.',
  tags: ['Schieberegler', 'Bereich', 'Zwei Regler', 'Preisfilter', 'Histogramm', 'Pointer Capture', 'Filter', 'Min/Max', 'ARIA-Slider'],
  searchKeywords: [
    'Schieberegler mit zwei Griffen',
    'Filter für Preisspanne',
    'Min-Max-Schieberegler',
    'Slider mit zwei Griffen',
    'Bereichsauswahl mit Histogramm',
    'Bereichseingabe mit zwei Reglern',
    'nach Preis filtern mit Schieberegler',
    'ziehbarer Bereich',
  ],
  performanceNote:
    'Positionsänderungen betreffen pro Pointer-Event nur wenige Elemente. Das Rechteck der Schiene wird einmal beim Pointer-Down gemessen, und das Einfärben von etwa dreißig Histogrammbalken ist günstig.',
  interactionLabel: 'Zeiger-Interaktion',
  trigger: 'Einen Regler oder die Schiene ziehen, Pfeiltasten auf einem fokussierten Regler oder Eingabe in die verknüpften Felder',
  techniques: ['Pointer Capture', 'Abbildung von Wert auf Position mit Einrasten', 'Begrenzte Regler', 'APG-Tastaturmodell für mehrere Regler', 'Einfärben des Histogramms'],
  parameters: {
    step: { label: 'Schrittweite', description: 'Die kleinste Änderung, die ein Regler machen kann, in Dollar.' },
    minGap: { label: 'Mindestabstand', description: 'Wie nah sich die beiden Regler kommen dürfen, in Dollar.' },
    histogram: { label: 'Histogramm anzeigen', description: 'Zeigt die Preisverteilung über der Schiene und färbt den ausgewählten Bereich ein.' },
    labels: {
      label: 'Wertbeschriftungen',
      description: 'Ob die Wertbeschriftungen nur beim Ziehen oder bei Fokus erscheinen oder die ganze Zeit.',
      options: { active: 'Bei Bedienung', always: 'Immer' },
    },
  },
  presets: {
    balanced: { name: 'Ausgewogen' },
    precise: { name: 'Präzise', description: 'Schritte von einem Dollar und Regler, die sich berühren dürfen.' },
    coarse: { name: 'Grob', description: 'Große Schritte für schnelles Filtern.' },
    labelled: { name: 'Immer beschriftet' },
  },
  comparison: {
    baselineLabel: 'Zwei Zahlenfelder',
    enhancedLabel: 'Range Slider',
    description: 'Zwei einfache Zahlenfelder lassen unsinnige Bereiche zu und zeigen keine Verteilung; der Range Slider hält die Grenzen gültig und zeigt die Daten.',
  },
  instruction: 'Ziehe einen Regler, fokussiere einen Regler und nutze die Pfeiltasten oder tippe einen Preis in die Felder.',
  related: {
    'drag-lift': 'Ein weiteres Ziehen mit Pointer Capture und Live-Rückmeldung während des Haltens.',
    'date-range-picker': 'Eine weitere Möglichkeit, eine untere und eine obere Grenze zu wählen.',
    'fitts-law': 'Die Größe von Regler und Trefferfläche folgt den Prinzipien zur Zielgröße.',
    'sliding-indicator': 'Ein positionierter Indikator, der einem Wert entlang einer Schiene folgt.',
  },
})
