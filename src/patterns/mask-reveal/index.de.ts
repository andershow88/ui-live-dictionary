import { definePatternTranslation } from '@/registry/localize'

export default definePatternTranslation({
  aliases: ['Masken-Animation', 'Aufdeck-Animation', 'Wischblende', 'Text zeilenweise einblenden'],
  shortDescription: 'Inhalt erscheint durch einen animierten Beschneidungsbereich oder eine Maske, etwa als Wischblende, Kreis oder Diagonale.',
  description:
    'Der Inhalt liegt bereits in seiner endgültigen Größe im Layout und wird von einem wandernden clip-path oder einer Verlaufsmaske aufgedeckt. Horizontale, vertikale, kreisförmige und diagonale Formen lenken die Aufmerksamkeit in eine bestimmte Richtung; die Textvariante deckt eine Überschrift Zeile für Zeile hinter Masken auf.',
  tags: ['Maske', 'clip-path', 'Aufdecken', 'Wischblende', 'Beschneidung', 'Text zeilenweise', 'Kreis', 'Diagonale', 'mask-image'],
  searchKeywords: [
    'clip-path',
    'Maske',
    'Wischblende',
    'Aufdeck-Animation',
    'Vorhang-Effekt',
    'Text Zeile für Zeile einblenden',
    'Bild beim Scrollen aufdecken',
    'diagonale Wischblende',
    'Kreis aufdecken',
  ],
  performanceNote:
    'Eine clip-path-Animation vermeidet Layout, zeichnet den beschnittenen Inhalt aber neu; mask-image-Verläufe sind beim Neuzeichnen teurer, besonders auf großen Elementen. Das Aufdecken kurz halten und auf wenige Elemente gleichzeitig beschränken.',
  interactionLabel: 'Zustandswechsel',
  trigger: 'Inhalt erscheint oder ändert sich (Eintritt in den sichtbaren Bereich, Klick, Laden der Seite)',
  techniques: ['clip-path inset()', 'clip-path circle()', 'clip-path polygon()', 'mask-image-Verläufe', 'Textmasken pro Zeile'],
  parameters: {
    type: {
      label: 'Art der Aufdeckung',
      description: 'Die Form des Beschneidungsbereichs oder ein zeilenweises Aufdecken der Überschrift.',
      options: { horizontal: 'Horizontal', vertical: 'Vertikal', circular: 'Kreis', diagonal: 'Diagonal', text: 'Text (zeilenweise)' },
    },
    direction: {
      label: 'Richtung',
      description: 'Umgekehrt beginnt auf der gegenüberliegenden Seite; beim Kreis in der oberen linken Ecke.',
      options: { forward: 'Vorwärts', reverse: 'Umgekehrt' },
    },
    edge: {
      label: 'Kante',
      description: 'Eine harte clip-path-Kante oder eine weich auslaufende Verlaufsmaske. Gilt nicht für das Aufdecken von Text.',
      options: { hard: 'Hart (clip-path)', soft: 'Weich (mask-image)' },
    },
    duration: { label: 'Dauer', description: 'Wie lange das Aufdecken (bzw. jede Textzeile) dauert.' },
    lineStagger: { label: 'Zeilenstaffelung', description: 'Verzögerung zwischen den Zeilen beim Aufdecken von Text.' },
    easing: { label: 'Easing', description: 'Beschleunigungskurve des Aufdeckens.' },
  },
  presets: {
    balanced: { name: 'Ausgewogen' },
    'soft-wipe': { name: 'Weiche Wischblende', description: 'Ein diagonaler Wisch mit weicher Kante.' },
    spotlight: { name: 'Spotlight', description: 'Ein Kreis, der aus der Mitte wächst.' },
    headline: { name: 'Überschrift', description: 'Zeilen steigen aus ihren Masken auf.' },
  },
  comparison: {
    baselineLabel: 'Erscheint sofort',
    enhancedLabel: 'Aufdecken mit Maske',
    description: 'Ohne Maske ist der Inhalt einfach da; das Aufdecken gibt ihm eine Richtung und einen Moment des Ankommens.',
  },
  instruction: 'Wähle unter dem Banner eine Art der Aufdeckung oder drücke „Wiederholen“.',
  related: {
    'circular-theme-reveal': 'Nutzt denselben kreisförmigen clip-path, um statt Inhalt ein neues Erscheinungsbild aufzudecken.',
    'scroll-reveal': 'Das Aufdecken mit Maske wird häufig ausgelöst, wenn Inhalt in den sichtbaren Bereich scrollt.',
    'text-scramble': 'Ein weiterer Effekt für erscheinenden Text, pro Zeichen statt pro Zeile.',
    'skeleton-to-content': 'Ein anderer Weg, von einem Platzhalter zum geladenen Inhalt überzugehen.',
  },
})
