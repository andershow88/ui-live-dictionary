import { definePatternTranslation } from '@/registry/localize'

export default definePatternTranslation({
  aliases: ['Wochenleiste', 'Wochenstreifen', 'Kalenderleiste', 'Horizontaler Wochenkalender', 'Wischbare Wochenansicht'],
  shortDescription: 'Sieben Tage in einer Reihe mit Punkten für Einträge, gleitender Auswahl und Wischen zur vorherigen oder nächsten Woche.',
  description:
    'Eine waagerechte Leiste zeigt die sieben Tage einer Woche, jeweils mit dem Buchstaben des Wochentags, der Tageszahl und einem Punkt, wenn es Einträge gibt. Der ausgewählte Tag ist mit einer Markierung hervorgehoben, die zum neuen Tag gleitet, und darunter erscheinen die Einträge dieses Tages. Ziehen der Leiste über eine Schwelle, die Pfeil-Buttons oder die Tastatur wechseln mit einer Gleitbewegung zur benachbarten Woche; kurzes Ziehen federt zurück.',
  tags: ['Wochenleiste', 'Kalender', 'Datumsauswahl', 'Agenda', 'Wischen', 'Zieh-Schwelle', 'gleitende Markierung', 'Roving Tabindex', 'Kalenderwoche', 'Mobil'],
  searchKeywords: [
    'horizontaler Wochenkalender',
    'zwischen Wochen wischen',
    'Tag in der Woche auswählen',
    'Tagesauswahl im mobilen Kalender',
    'Wochenansicht mit Eintrags-Punkten',
    'Leiste mit Wochentagen',
    'Agenda mit Wochenauswahl',
    'Kalenderwoche wischen',
  ],
  performanceNote:
    'Drei Wochen mit je sieben Zellen werden gerendert. Beim Ziehen ändert sich nur der transform eines einzigen Track-Elements; die Gleitbewegung der Woche und der Markierung animiert ausschließlich transform, daher wird kein Layout ausgelöst.',
  interactionLabel: 'Geste',
  trigger: 'Tippen auf einen Tag, seitliches Ziehen der Leiste, die Wochen-Buttons oder Pfeil- und Bildtasten auf einem fokussierten Tag',
  techniques: ['Ziehen mit Abstandsschwelle', 'Zurückfedern unterhalb der Schwelle', 'Wochenwechsel mit Web Animations', 'Beschnittene gleitende Markierung', 'Roving Tabindex über Wochen hinweg', 'Tagesarithmetik mit ganzen Zahlen in UTC'],
  parameters: {
    weekStart: { label: 'Woche beginnt am', description: 'Der erste Tag jeder Leiste mit sieben Tagen.', options: { monday: 'Montag', sunday: 'Sonntag' } },
    dragThreshold: { label: 'Zieh-Schwelle', description: 'Wie weit die Leiste gezogen werden muss, damit das Loslassen die Woche wechselt; kürzeres Ziehen federt zurück.' },
    slideDuration: { label: 'Gleitdauer', description: 'Dauer der Gleitbewegung beim Wochenwechsel und der Markierung zwischen den Tagen.' },
    swipeSelects: {
      label: 'Nach Wochenwechsel',
      description: 'Welcher Tag nach dem Ziehen oder einem Wochen-Button ausgewählt ist: derselbe Wochentag oder der erste Tag der neuen Woche.',
      options: { 'same-weekday': 'Gleicher Wochentag', 'first-day': 'Erster Tag' },
    },
    showDots: { label: 'Einträge als Punkte', description: 'Zeigt unter jedem Tag mit Einträgen einen Punkt.' },
    showWeekNumber: { label: 'Kalenderwoche', description: 'Zeigt die Kalenderwoche nach ISO 8601 neben dem Monatsnamen.' },
  },
  presets: {
    balanced: { name: 'Ausgewogen', description: 'Wochen ab Montag, mittlere Schwelle und ruhiges Gleiten.' },
    sunday: { name: 'Start am Sonntag', description: 'Wochen beginnen am Sonntag, ohne Kalenderwoche.' },
    snappy: { name: 'Zackig', description: 'Kurzes Ziehen genügt, und die Woche gleitet schnell.' },
    deliberate: { name: 'Bedacht', description: 'Längeres Ziehen nötig; der erste Tag der neuen Woche wird ausgewählt.' },
    minimal: { name: 'Minimal', description: 'Keine Punkte für Einträge und keine Kalenderwoche.' },
  },
  comparison: {
    baselineLabel: 'Monatsraster',
    enhancedLabel: 'Wochenleiste',
    description: 'Ein vollständiges Monatsraster braucht für die Wahl eines Tages ein Vielfaches der Höhe, sodass darunter nur ein Eintrag der Agenda Platz hat; die Wochenleiste lässt Raum für den ganzen Tag.',
  },
  instruction: 'Tippe auf einen Tag, ziehe die Leiste zur Seite, um die Woche zu wechseln, oder fokussiere einen Tag und nutze die Pfeiltasten, Bild auf und Bild ab.',
  related: {
    'date-range-picker': 'Ein vollständiges Kalenderraster mit derselben Tagesarithmetik und dem Tastaturmodell aus dem APG, zur Wahl eines Zeitraums.',
    'sliding-indicator': 'Der ausgewählte Tag ist mit derselben Art Markierung hervorgehoben, die zwischen Optionen gleitet.',
    'snap-carousel': 'Blättert ebenfalls eine waagerechte Reihe per Ziehen und rastet auf ganzen Seiten ein.',
    'roving-tabindex': 'Die Tage bilden einen Tab-Stopp, und Pfeiltasten bewegen den Fokus, wie bei dieser Tastaturtechnik.',
    'date-stepper': 'Blättert Tag für Tag mit Pfeilen und einem Heute-Button, statt eine ganze Woche zu zeigen.',
  },
})
