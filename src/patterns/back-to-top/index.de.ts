import { definePatternTranslation } from '@/registry/localize'

export default definePatternTranslation({
  aliases: ['Nach-oben-Button', 'Zurück nach oben', 'Nach oben scrollen', 'Zum Seitenanfang', 'Button mit Scroll-Fortschritt'],
  shortDescription: 'Ein kontextbezogener Button, der nach dem Scrollen über eine Schwelle erscheint und sanft an den Anfang zurückführt.',
  description:
    'Ein kompakter Button bleibt verborgen, solange man sich nahe am Anfang eines langen Scrollbereichs befindet, und blendet sich mit einer Skalierung ein, sobald über eine Schwelle hinaus gescrollt wurde. Ein optionaler Ring um ihn zeigt, wie weit man im Inhalt ist. Das Aktivieren animiert zurück nach oben und verschiebt den Tastaturfokus an den Anfang des Inhalts.',
  tags: ['Scrollen', 'Nach oben', 'Fortschritt', 'Ring', 'Schwebend', 'Button', 'Schwelle', 'Navigation'],
  searchKeywords: [
    'nach oben',
    'nach oben scrollen',
    'Scroll-Fortschritt',
    'Button zurück nach oben',
    'kreisförmige Anzeige für den Scroll-Fortschritt',
    'schwebender Button erscheint beim Scrollen',
    'Button zum Seitenanfang',
  ],
  performanceNote:
    'Der Scroll-Handler liest nur scrollTop und aktualisiert einen SVG-Stroke-Offset und einen booleschen Wert. Das Erscheinen nutzt opacity und transform. Eine scrollgesteuerte Animation (animation-timeline: scroll()) könnte den Ring ganz vom Main Thread verlagern; die Browserunterstützung ist zu prüfen.',
  interactionLabel: 'Scroll-Interaktion',
  trigger: 'Die Scrollposition überschreitet eine Schwelle',
  techniques: ['Scroll-Schwelle', 'Fortschrittsring mit SVG stroke-dashoffset', 'Unterbrechbares Scroll-Tween', 'Fokusmanagement', 'Auftritt mit Überblenden und Skalieren'],
  parameters: {
    threshold: { label: 'Schwelle zum Erscheinen', description: 'Wie weit der Inhalt gescrollt sein muss, bevor der Button erscheint.' },
    showProgress: { label: 'Fortschrittsring', description: 'Zeigt in einer kreisförmigen Anzeige, wie weit man im Inhalt ist.' },
    duration: { label: 'Dauer der Rückkehr', group: 'Rückkehranimation', description: 'Wie lange die animierte Rückkehr dauert. Bei 0 springt sie sofort.' },
    easing: { label: 'Easing der Rückkehr', group: 'Rückkehranimation', description: 'Easing-Kurve der animierten Rückkehr.' },
    position: { label: 'Position', description: 'Wo der Button im Scrollbereich sitzt.', options: { right: 'Rechts', center: 'Mitte' } },
    moveFocus: {
      label: 'Fokus nach oben verschieben',
      description: 'Verschiebt den Tastaturfokus nach der Rückkehr an den Anfang des Inhalts, sodass Tab dort weitermacht.',
    },
  },
  presets: {
    balanced: { name: 'Ausgewogen' },
    minimal: { name: 'Minimal', description: 'Kein Fortschrittsring und eine kurze Rückkehr.' },
    eager: { name: 'Früh', description: 'Erscheint fast sofort.' },
    relaxed: { name: 'Gelassen', description: 'Erscheint spät und kehrt langsam zurück.' },
  },
  comparison: {
    baselineLabel: 'Abrupt',
    enhancedLabel: 'Nach-oben-Button',
    description:
      'Die einfache Variante erscheint ohne Übergang, zeigt keinen Fortschritt und springt sofort zurück; der verbesserte Button blendet sich ein, zeigt den Fortschritt und kehrt sanft zurück.',
  },
  instruction: 'Scrolle in der Vorschau nach unten und drücke dann den Button, der erscheint.',
  related: {
    'smooth-scrolling': 'Zurück nach oben ist der Fall des animierten Scrollens zu Ankern mit nur einem Ziel.',
    'sticky-navigation': 'Der alternative Weg, Navigation in langen Inhalten erreichbar zu halten.',
    'scroll-reveal': 'Eine weitere Reaktion auf die Scrollposition, angewendet auf Inhalte statt auf Bedienelemente.',
    'hover-feedback': 'Der Button sollte klares Feedback bei Hover, Fokus und Drücken geben.',
    'scroll-progress': 'Eine weitere Orientierungshilfe auf langen Seiten: wie viel gelesen ist und wie viel noch bleibt.',
  },
})
