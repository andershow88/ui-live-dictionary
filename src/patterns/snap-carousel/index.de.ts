import { definePatternTranslation } from '@/registry/localize'

export default definePatternTranslation({
  aliases: ['Scroll-Snap-Karussell', 'Karussell mit CSS Scroll Snap','Horizontales Kartenkarussell', 'Einrastende Kartenreihe', 'Horizontal scrollende Karten'],
  shortDescription: 'Eine horizontale Kartenreihe, die an einem Snap-Punkt einrastet, mit Buttons für zurück und weiter und Seitenpunkten.',
  description:
    'Die Karten liegen in einem eigenen Scroll-Container mit CSS Scroll Snapping, sodass jedes Wischen, Ziehen oder jeder Tastendruck mit einer am Rand ausgerichteten Karte endet. Eine teilweise sichtbare nächste Karte deutet weitere Inhalte an, Buttons und Punkte blättern um eine Seite, und nichts läuft von selbst weiter.',
  tags: ['Karussell', 'Scroll Snap', 'Horizontales Scrollen', 'Karten', 'Seitenpunkte', 'Anschnitt', 'Slider', 'Wischen'],
  searchKeywords: [
    'horizontal scrollende Karten',
    'Beispiel für CSS Scroll Snap',
    'Karussell ohne JavaScript-Bibliothek',
    'Kartenreihe zum Wischen',
    'nächste Karte schaut hervor',
    'beim Scrollen an Karte einrasten',
  ],
  performanceNote: 'Einrasten und Schwung übernimmt die Scroll-Mechanik des Browsers. Das einzige Skript ist ein Scroll-Listener, der den Zustand aktualisiert, wenn sich die aktuelle Seite ändert.',
  interactionLabel: 'Scroll-Interaktion',
  trigger: 'Wischen, Ziehen oder Pfeiltasten auf der Reihe oder die Buttons für zurück und weiter und die Punkte',
  techniques: ['CSS Scroll Snapping', 'Anschnitt als Hinweis', 'Programmatisches sanftes Scrollen', 'Seitenanzeige aus der Scrollposition', 'Ziehen mit dem Zeiger und Zurückrasten'],
  parameters: {
    perPage: { label: 'Karten pro Seite', description: 'Wie viele Karten vollständig in die sichtbare Reihe passen; die Buttons blättern um diese Anzahl weiter.' },
    peek: { label: 'Anschnitt der nächsten Karte', description: 'Wie viel von der nächsten Karte als Hinweis sichtbar bleibt.' },
    gap: { label: 'Abstand', description: 'Abstand zwischen den Karten.' },
    strictness: {
      label: 'Strenge des Einrastens',
      description: 'Bei „Zwingend“ rastet die Reihe immer an einem Snap-Punkt ein, bei „Bei Nähe“ nur, wenn das Scrollen nahe an einem endet.',
      options: { mandatory: 'Zwingend', proximity: 'Bei Nähe' },
    },
  },
  presets: {
    balanced: { name: 'Ausgewogen' },
    single: { name: 'Einzelne Karte', description: 'Eine Karte pro Seite mit großzügigem Anschnitt.' },
    dense: { name: 'Dichtes Regal', description: 'Drei kleine Karten, lockeres Einrasten.' },
  },
  comparison: {
    baselineLabel: 'Ohne Einrasten',
    enhancedLabel: 'Scroll Snap',
    description: 'Ohne Einrasten stoppt die Reihe dort, wo eine Geste endet, und schneidet Karten in der Mitte ab; mit Einrasten kommt sie immer an einer Karte zur Ruhe.',
  },
  instruction: 'Zieh die Reihe, nutze die Pfeil-Buttons oder fokussiere die Reihe und drücke Pfeil nach links und rechts.',
  related: {
    'cover-flow': 'Ein weiterer horizontaler Browser für Elemente, der am nächstgelegenen Element einrastet, mit einer 3D-Darstellung.',
    'smooth-scrolling': 'Das programmatische sanfte Scrollen, das die Buttons und Punkte verwenden.',
    'rubber-band-overscroll': 'Was auf manchen Plattformen an den Enden eines Scroll-Containers passiert.',
    'container-query-card': 'Karten in einem Karussell passen ihr Aussehen oft mit Container Queries an.',
  },
})
