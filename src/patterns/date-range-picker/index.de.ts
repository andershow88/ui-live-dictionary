import { definePatternTranslation } from '@/registry/localize'

export default definePatternTranslation({
  aliases: ['Datumsbereichsauswahl', 'Zeitraumauswahl', 'Kalender-Zeitraumauswahl', 'Von-bis-Datumsauswahl', 'An- und Abreisekalender'],
  shortDescription: 'Ein Kalender zur Auswahl von Start- und Enddatum mit Hover-Vorschau, vordefinierten Zeiträumen und Tastaturnavigation im Raster.',
  description:
    'Der erste Klick setzt das Startdatum, Hovern zeigt den Zeitraum als Vorschau, und der zweite Klick setzt das Enddatum. Eine Schnellauswahl setzt gängige Zeiträume, und das Kalenderraster folgt dem Tastaturmodell des Date Pickers aus dem APG mit einem einzigen Tab-Stopp. Der ausgewählte Zeitraum wird als Text gezeigt und als „Ausgewählter Zeitraum: 4. – 11. Januar 2027“ angesagt.',
  tags: ['Datumsauswahl', 'Zeitraum', 'Kalender', 'Buchung', 'Schnellauswahl', 'Raster', 'Roving Tabindex', 'Analytics', 'Popover'],
  searchKeywords: [
    'Start- und Enddatum auswählen',
    'Kalender für An- und Abreise',
    'Zeitraumauswahl mit Vorgaben',
    'Kalender mit hervorgehobenem Zeitraum',
    'Zeitraum wählen',
    'Kalender mit zwei Monaten',
    'Auswahl letzte 7 Tage',
    'Datumsauswahl für Buchungen',
  ],
  performanceNote:
    'Zwei Monate sind etwa achtzig Zellen. Die Hover-Vorschau wird aus einer einzigen Zahl abgeleitet, sodass eine Zeigerbewegung nur ein kleines Raster neu rendert; das Panel animiert nur opacity und transform.',
  interactionLabel: 'Zeiger-Interaktion',
  trigger: 'Klick auf Tage im Kalender, Wahl eines vordefinierten Zeitraums oder Navigation im Raster per Tastatur',
  techniques: ['Zustandsautomat für den Zeitraum', 'Hover-Vorschau', 'Raster mit Roving Tabindex', 'Tagesarithmetik mit ganzen Zahlen in UTC', 'Zeitraumband pro Zelle', 'Schnellauswahl'],
  parameters: {
    weekStart: { label: 'Woche beginnt am', description: 'Die erste Wochentagsspalte des Kalenders.', options: { monday: 'Montag', sunday: 'Sonntag' } },
    visibleMonths: { label: 'Sichtbare Monate', description: 'Wie viele Monate in der großen Ansicht nebeneinander erscheinen.' },
    previewHover: { label: 'Hover-Vorschau', description: 'Zeigt den Zeitraum zwischen dem Start und dem gehoverten oder fokussierten Tag als Vorschau.' },
    showPresets: { label: 'Schnellauswahl', description: 'Zeigt Buttons mit vordefinierten Zeiträumen wie „Letzte 7 Tage“ über dem Kalender.' },
  },
  presets: {
    balanced: { name: 'Ausgewogen', description: 'Zwei Monate mit Schnellauswahl und Vorschau.' },
    booking: { name: 'Buchung', description: 'Wochen beginnen am Sonntag, keine Schnellauswahl.' },
    compact: { name: 'Kompakt', description: 'Ein Monat mit Schnellauswahl.' },
  },
  comparison: {
    baselineLabel: 'Zwei Datumsfelder',
    enhancedLabel: 'Zeitraumauswahl',
    description: 'Zwei getrennte native Datumsfelder zeigen keine Vorschau des Zeitraums und erlauben ein Ende vor dem Start; die Zeitraumauswahl zeigt den ganzen Zeitraum auf einen Blick.',
  },
  instruction: 'Öffne die Auswahl, klicke ein Start- und ein Enddatum an oder fokussiere einen Tag und nutze die Pfeiltasten.',
  related: {
    'dropdown-menu': 'Ein weiteres verankertes Panel, das sich über einen Button öffnet und mit Esc schließt.',
    'range-slider': 'Ein weiteres Bedienelement zur Wahl einer unteren und einer oberen Grenze.',
    combobox: 'Ein Formularelement mit Auswahl in einem Popup und einem Tastaturmodell nach APG.',
    'origin-aware-menu': 'Platzierung eines Popups innerhalb eines Containers ohne Top Layer.',
    popover: 'Das allgemeine Pattern hinter dem Kalender-Panel: nicht modaler Inhalt, verankert an dem Feld, das ihn geöffnet hat.',
  },
})
