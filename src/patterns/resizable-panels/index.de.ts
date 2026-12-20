import { definePatternTranslation } from '@/registry/localize'

export default definePatternTranslation({
  aliases: ['Geteilte Ansicht', 'Fensterteiler', 'Größenveränderbare Bereiche', 'Ziehbare Trennleiste', 'Bereiche in der Größe ändern'],
  shortDescription: 'Bereiche, getrennt durch ziehbare und per Tastatur bedienbare Trennleisten, mit Grenzen und Einklappen per Einrasten.',
  description:
    'Eine Arbeitsfläche ist durch Trennleisten in Bereiche geteilt, die sich ziehen oder mit den Pfeiltasten bedienen lassen. Die Größen sind durch Minimal- und Maximalwerte begrenzt, ein Bereich, der unter eine Schwelle gezogen wird, schnappt zu, Enter klappt ihn ein und stellt ihn wieder her, und ein Doppelklick setzt ihn zurück. Die Trennleisten folgen dem WAI-ARIA-Muster „Window Splitter“.',
  tags: ['Geteilte Ansicht', 'Größenveränderbar', 'Splitter', 'Trennleiste', 'Panel', 'IDE', 'Ziehen', 'Einklappen', 'Trenner'],
  searchKeywords: [
    'Seitenleiste per Ziehen in der Größe ändern',
    'ziehbare Trennlinie zwischen Panels',
    'Bereiche mit der Maus in der Größe ändern',
    'Seitenleiste per Ziehen einklappen',
    'Layout wie in VS Code',
    'geteilte Ansicht mit Griff',
  ],
  performanceNote:
    'Eine Änderung der Breite eines Bereichs löst bei jeder Zeigerbewegung ein Layout für diesen Bereich und seine Nachbarn aus. Bei leichtem Inhalt ist das günstig; aufwendiger Inhalt wie Karten oder Canvas-Flächen sollte sparsamer in der Größe angepasst werden.',
  interactionLabel: 'Geste',
  trigger: 'Ziehen einer Trennleiste, Pfeiltasten auf einer fokussierten Trennleiste, Enter oder Doppelklick',
  techniques: [
    'Pointer Capture',
    'Begrenzung auf Minimum und Maximum',
    'Einklappen per Einrasten',
    'Window-Splitter-Semantik',
    'Größe beim Einklappen und Wiederherstellen merken',
    'ResizeObserver',
  ],
  parameters: {
    collapseBelow: { label: 'Einklappschwelle', description: 'Ein Bereich, der schmaler als dieser Wert gezogen wird, schnappt zu; 0 schaltet das Einklappen per Ziehen ab.' },
    keyStep: { label: 'Tastaturschritt', description: 'Wie weit eine Pfeiltaste die fokussierte Trennleiste verschiebt.' },
    duration: { label: 'Dauer des Einklappens', description: 'Länge der Breitenanimation beim Einklappen, Wiederherstellen und Zurücksetzen.' },
    showSizes: { label: 'Größen-Badge', description: 'Zeigt ein Badge mit der Größe des Bereichs, solange eine Trennleiste gehalten wird oder den Fokus hat.' },
  },
  presets: {
    balanced: { name: 'Ausgewogen' },
    snappy: { name: 'Zackig', description: 'Sofortiges Einklappen und ein größerer Tastaturschritt.' },
    'no-collapse': { name: 'Kein Einklappen', description: 'Bereiche stoppen bei ihrer Mindestgröße.' },
    eager: { name: 'Frühes Einklappen', description: 'Bereiche schließen sich, sobald sie klein werden.' },
  },
  comparison: {
    baselineLabel: 'Feste Spalten',
    enhancedLabel: 'Größenveränderbare Bereiche',
    description:
      'Feste Spalten lassen sich nicht an die Aufgabe anpassen; mit größenveränderbaren Bereichen geben Menschen dem Editor, der Dateiliste oder der Vorschau den Platz, den sie brauchen.',
  },
  instruction: 'Ziehe eine Trennleiste oder fokussiere sie und nutze die Pfeiltasten. Drücke Enter zum Einklappen oder Wiederherstellen, doppelklicke zum Zurücksetzen.',
  related: {
    'drag-lift': 'Eine weitere Ziehgeste mit Pointer Capture und Rückmeldung am bewegten Element.',
    'rubber-band-overscroll': 'Befasst sich ebenfalls mit Grenzen beim Ziehen, dort als Widerstand jenseits des Rands.',
    'master-detail': 'Die Listen- und Detailbereiche eines Master-Detail-Layouts sind oft durch einen Splitter getrennt.',
    'container-query-card': 'Das Ändern der Größe eines Panels ändert Containerbreiten, auf die Komponenten reagieren können.',
    'sliding-indicator': 'Ein weiteres Pattern, bei dem ein hervorgehobenes Element dem Zustand ruhig und direkt folgt.',
  },
})
