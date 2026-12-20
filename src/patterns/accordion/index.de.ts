import { definePatternTranslation } from '@/registry/localize'

export default definePatternTranslation({
  name: 'Akkordeon',
  aliases: ['Aufklappbare Abschnitte', 'Ausklappbare Bereiche', 'FAQ-Akkordeon', 'Klappbereich'],
  shortDescription: 'Gestapelte Überschriften, die jeweils einen Inhaltsbereich auf- oder zuklappen, einzeln oder mehrere gleichzeitig.',
  description:
    'Ein Akkordeon ist eine Liste von Abschnittsüberschriften, von denen jede einen Inhaltsbereich steuert. Das Aktivieren einer Überschrift klappt ihren Bereich mit einer animierten Höhenänderung auf und dreht einen Chevron; im Einzelmodus schließen sich die anderen Abschnitte. Die Überschriften sind Buttons in Überschriftenelementen mit aria-expanded und aria-controls.',
  tags: ['Akkordeon', 'Aufklappen', 'Zuklappen', 'FAQ', 'Disclosure', 'Panel', 'Chevron', 'Höhe'],
  searchKeywords: [
    'Abschnitte auf- und zuklappen',
    'FAQ-Antwort aufklappen',
    'einklappbare Bereiche',
    'Inhaltsabschnitte ein- und ausblenden',
    'height auto animieren',
    'immer nur ein Abschnitt offen',
  ],
  performanceNote:
    'Eine Animation von grid-template-rows berechnet das Layout des Bereichs und der Inhalte darunter neu, was bei wenigen kurzen Abschnitten günstig ist. Die Drehung des Chevrons läuft nur im Compositor.',
  interactionLabel: 'Zustandswechsel',
  trigger: 'Klick, Tippen oder Enter/Leertaste auf eine Abschnittsüberschrift',
  techniques: ['grid-template-rows von 0fr zu 1fr', 'Disclosure-Semantik', 'Roving Focus zwischen den Überschriften', 'Verzögerte Sichtbarkeit'],
  parameters: {
    selection: { label: 'Geöffnete Abschnitte', description: 'Ob das Öffnen eines Abschnitts die anderen schließt.', options: { single: 'Immer nur einer', multiple: 'Mehrere' } },
    duration: { label: 'Dauer', description: 'Länge der Animation beim Auf- und Zuklappen.' },
    easing: { label: 'Easing', description: 'Zeitkurve für die Höhenänderung und den Chevron.' },
    rotateChevron: { label: 'Chevron drehen', description: 'Dreht den Chevron nach oben, solange ein Abschnitt geöffnet ist.' },
  },
  presets: {
    balanced: { name: 'Ausgewogen' },
    snappy: { name: 'Zackig', description: 'Kurz und knackig, für dichte Einstellungsseiten.' },
    smooth: { name: 'Sanft', description: 'Langsamer, mit weicherer Landung für lange Antworten.' },
    multi: { name: 'Mehrere offen', description: 'Abschnitte bleiben unabhängig voneinander geöffnet.' },
  },
  comparison: {
    baselineLabel: 'Sofortiges Ein-/Ausblenden',
    enhancedLabel: 'Animierte Höhe',
    description: 'Ohne Übergang springt der Bereich auf, und der Inhalt darunter macht einen Sprung; die animierte Variante bewegt ihn sanft und dreht den Chevron.',
  },
  instruction: 'Klicke auf eine Überschrift, um ihren Abschnitt zu öffnen, oder fokussiere eine und nutze die Pfeiltasten, Enter und die Leertaste.',
  related: {
    'expandable-search': 'Ein weiterer Übergang zum Auf- und Zuklappen, der die Größe eines Containers animiert.',
    'sliding-indicator': 'Wird oft mit Akkordeons und Tabs kombiniert, um den aktiven Abschnitt zu markieren.',
    'list-item-removal': 'Klappt ebenfalls Inhalte zu, ohne einen sichtbaren Sprung im umgebenden Layout zu hinterlassen.',
    'reasoning-disclosure': 'Derselbe Disclosure-Mechanismus, hier genutzt, um die Arbeitsschritte eines Assistenten hinter einer einzeiligen Zusammenfassung zu verstauen.',
    'tree-view': 'Verschachtelte Disclosure: Jede Ordnerzeile klappt ihre Kinder auf und zu und wird mit aria-expanded angesagt.',
  },
})
