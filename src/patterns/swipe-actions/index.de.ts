import { definePatternTranslation } from '@/registry/localize'

export default definePatternTranslation({
  aliases: ['Wischaktionen', 'Swipe-Aktionen', 'Zum Löschen wischen', 'Aktionen durch Wischen aufdecken', 'Wischbare Listenzeile', 'Aktionen am Zeilenanfang und Zeilenende'],
  shortDescription: 'Seitliches Wischen über eine Listenzeile deckt passende Aktionen auf; langes Wischen führt die erste davon aus.',
  description:
    'Eine Listenzeile folgt einem horizontalen Ziehen mit Zeiger oder Finger und deckt dahinterliegende Aktions-Buttons auf: Aktionen am Zeilenanfang beim Wischen nach rechts, Aktionen am Zeilenende beim Wischen nach links. Wird jenseits der Breite der Aktionen losgelassen, rasten sie geöffnet ein; langes Wischen über eine Schwelle hinaus führt die Hauptaktion aus, und wer über die Grenze hinaus zieht, trifft auf einen Gummiband-Widerstand.',
  tags: ['Wischen', 'Zeile', 'Liste', 'Archivieren', 'Löschen', 'Anheften', 'Als gelesen markieren', 'Touch', 'Geste', 'Aufdecken', 'Zeilenanfang', 'Zeilenende'],
  searchKeywords: [
    'Wischen',
    'Zum Löschen wischen',
    'Wischaktionen',
    'Zum Aufdecken wischen',
    'Zum Archivieren wischen',
    'Listeneintrag wischen',
    'Wischbare Zeile',
    'Wischen in Mail-Apps',
    'Buttons hinter einer Zeile aufdecken',
  ],
  performanceNote:
    'Beim Ziehen wird nur die vordere Ebene per transform verschoben; die Aktionsebenen werden beschnitten, und das Zusammenklappen der Zeile nach einer Aktion animiert die Höhe eines einzigen Elements.',
  interactionLabel: 'Geste',
  trigger: 'Horizontales Wischen oder Ziehen auf einer Zeile; Pfeiltasten auf einer fokussierten Zeile',
  techniques: ['Richtungssperre', 'Gummiband-Widerstand', 'Einrasten abhängig von der Geschwindigkeit', 'Schwelle für langes Wischen', 'Ausblenden durch Zusammenklappen der Höhe', 'Rückgängig'],
  parameters: {
    actionWidth: { label: 'Breite der Aktionen', description: 'Breite jedes aufgedeckten Aktions-Buttons.' },
    commitThreshold: { label: 'Schwelle für langes Wischen', description: 'Anteil der Zeilenbreite, der überschritten werden muss, damit die erste Aktion beim Loslassen ausgeführt wird.' },
    resistance: { label: 'Widerstand beim Überziehen', description: 'Wie genau die Zeile dem Finger über die aufgedeckten Aktionen hinaus folgt; kleinere Werte fühlen sich schwerer an.' },
    stiffness: { label: 'Steifigkeit beim Einrasten', group: 'Feder', description: 'Wie schnell die Zeile geöffnet oder geschlossen einrastet oder aus dem Bild gleitet.' },
    damping: { label: 'Dämpfung beim Einrasten', group: 'Feder', description: 'Eine geringere Dämpfung lässt die Zeile beim Einrasten leicht überschwingen.' },
  },
  presets: {
    balanced: { name: 'Ausgewogen' },
    firm: { name: 'Fest', description: 'Stärkerer Widerstand und eine höhere Schwelle verhindern versehentliche Aktionen.' },
    light: { name: 'Leicht', description: 'Folgt dem Finger eng und führt die Aktion früh aus.' },
    bouncy: { name: 'Federnd' },
  },
  instruction: 'Ziehe eine Zeile nach links oder rechts, oder fokussiere eine Zeile und drücke die Pfeiltasten.',
  related: {
    'list-item-removal': 'Das Ausblenden und Zusammenklappen, das auf ein ausgeführtes Archivieren oder Löschen folgt.',
    'drag-lift': 'Eine weitere Geste der direkten Manipulation an Listenzeilen.',
    'rubber-band-overscroll': 'Derselbe elastische Widerstand, angewendet auf eine Scrollgrenze.',
    'toast-stack': 'Wird oft genutzt, um eine Aktion zu bestätigen und Rückgängig anzubieten.',
    'bulk-selection': 'Aktionen auf viele Zeilen gleichzeitig anwenden statt per Wischen auf eine Zeile nach der anderen.',
    'pull-to-refresh': 'Eine weitere Touch-Geste an einer Liste: über den Anfang hinaus nach unten ziehen, um neuere Einträge zu laden.',
  },
})
