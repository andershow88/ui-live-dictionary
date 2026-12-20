import { definePatternTranslation } from '@/registry/localize'

export default definePatternTranslation({
  aliases: ['Anheben beim Ziehen', 'Feedback beim Ziehen und Ablegen', 'Sortierbare Liste', 'Liste per Drag and Drop sortieren', 'Aufnehmen und Ablegen'],
  shortDescription: 'Ein gegriffenes Element hebt sich von seiner Fläche ab, die anderen machen Platz, und es landet federnd im Zielplatz.',
  description:
    'Wird ein Element gegriffen, wird es etwas größer, erhält einen größeren Schatten und eine leichte Drehung, sodass es über der Liste zu schweben scheint. Es folgt dem Zeiger, während die übrigen Elemente auseinandergleiten, um Platz zu machen. Beim Loslassen federt es an seinen neuen Platz, und Schatten, Skalierung und Drehung kehren in die Ruhelage zurück.',
  tags: ['Ziehen', 'Anheben', 'Erhebung', 'Schatten', 'Neu anordnen', 'Sortierbar', 'Ablegen', 'FLIP', 'Feder', 'Kanban'],
  searchKeywords: [
    'Ziehen',
    'Drag and Drop',
    'Anheben beim Ziehen',
    'Neu anordnen',
    'Liste per Ziehen neu anordnen',
    'Karte hebt sich beim Ziehen',
    'Animation einer sortierbaren Liste',
    'Feedback am Ziehgriff',
    'Kanban-Karte ziehen',
  ],
  performanceNote:
    'Das angehobene Element und die verschobenen Nachbarn werden nur per transform bewegt, sodass der Compositor sie animieren kann. Die Trefferprüfung während des Ziehens liest die Layout-Offsets einiger weniger Zeilen.',
  interactionLabel: 'Geste',
  trigger: 'Drücken und Ziehen eines Elements oder Leertaste und Pfeiltasten auf einem fokussierten Element',
  techniques: ['Pointer Capture', 'FLIP-Layout-Animation', 'Einrasten mit Feder', 'Schatten als Erhebung', 'Trefferprüfung an Mittelpunkten'],
  parameters: {
    liftScale: { label: 'Skalierung beim Anheben', description: 'Wie stark das gegriffene Element wächst, solange es angehoben ist.' },
    rotation: { label: 'Drehung beim Anheben', description: 'Neigung des angehobenen Elements, die andeutet, dass es in der Hand gehalten wird.' },
    elevation: { label: 'Schattenhöhe', description: 'Unschärferadius des Schattens unter dem angehobenen Element; größere Werte wirken höher.' },
    stiffness: { label: 'Steifigkeit beim Einrasten', group: 'Feder beim Ablegen', description: 'Eine höhere Steifigkeit zieht das abgelegte Element schneller an seinen Platz.' },
    damping: { label: 'Dämpfung beim Einrasten', group: 'Feder beim Ablegen', description: 'Eine geringere Dämpfung lässt das Element leicht über seinen Platz hinausschwingen, bevor es zur Ruhe kommt.' },
    reorderDuration: { label: 'Dauer des Platzmachens', description: 'Dauer der FLIP-Animation, die die anderen Elemente aus dem Weg schiebt.' },
  },
  presets: {
    subtle: { name: 'Dezent', description: 'Ruhiges Feedback für dichte Listen.' },
    balanced: { name: 'Ausgewogen' },
    playful: { name: 'Verspielt', description: 'Stärkeres Anheben, sichtbare Neigung und ein federndes Ablegen.' },
    snappy: { name: 'Zackig' },
  },
  comparison: {
    baselineLabel: 'Ohne Anheben',
    enhancedLabel: 'Anheben und Einrasten',
    description: 'Ohne Feedback gleitet das Element flach unter dem Zeiger, die Liste springt, wenn sich die Reihenfolge ändert, und das Element springt beim Loslassen schlagartig an seinen Platz.',
  },
  instruction: 'Drücke auf eine Aufgabe und ziehe sie, um die Liste neu anzuordnen, oder fokussiere eine, drücke die Leertaste und verwende dann die Pfeiltasten.',
  related: {
    'list-item-removal': 'Nutzt dieselbe FLIP-Technik, damit die verbleibenden Elemente eine Lücke schließen.',
    'swipe-actions': 'Eine weitere Geste der direkten Manipulation an Listenzeilen.',
    'rubber-band-overscroll': 'Teilt die Behandlung des Ziehens und das federbasierte Verhalten beim Loslassen.',
    'tilt-card': 'Nutzt ebenfalls Drehung und Tiefe, damit sich eine Karte physisch anfühlt.',
    'shared-element-transition': 'Verwandte, layoutbewusste Bewegung, die die Identität eines Elements zwischen Zuständen bewahrt.',
    'file-dropzone': 'Ein Ablageziel für Dateien, die von außerhalb der Seite hereingezogen werden, mit Feedback für gültige und ungültige Dateien.',
    'resizable-panels': 'Eine weitere Zieh-Interaktion: Ein Trenner wird verschoben, um die Bereiche auf beiden Seiten in der Größe zu ändern.',
  },
})
