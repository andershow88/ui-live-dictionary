import { definePatternTranslation } from '@/registry/localize'

export default definePatternTranslation({
  aliases: ['Datumseingabe in natürlicher Sprache', 'Intelligente Datumseingabe', 'Relative Datumseingabe', 'Freitext-Datumseingabe'],
  shortDescription: 'Ein Datumsfeld, das „morgen“, „nächsten fr“ oder „in 2 wochen“ versteht und das erkannte Datum zeigt.',
  description:
    'Menschen tippen ein Datum so, wie sie es sagen würden. Ein regelbasierter Parser liest relative Wörter, Wochentage, Zeitabstände sowie ausgeschriebene und numerische Daten, zeigt beim Tippen das vollständige Datum und seinen Abstand zu heute unter dem Feld und vervollständigt angefangene Wörter in einer Vorschlagsliste. Enter übernimmt: Das Feld zeigt dann das ermittelte Datum und wie der Text verstanden wurde, und mehrdeutige Eingaben folgen dokumentierten Regeln.',
  tags: ['Datumseingabe', 'natürliche Sprache', 'Datums-Parser', 'relative Daten', 'Combobox', 'Vorschläge', 'Autovervollständigung', 'Fälligkeitsdatum', 'Tastatur'],
  searchKeywords: [
    'morgen in ein Datumsfeld tippen',
    'Datumsfeld, das Wörter versteht',
    'Datum aus Text erkennen',
    'nächsten Freitag als Datum eingeben',
    'in 3 Tagen als Datum',
    'intelligentes Fälligkeitsdatum',
    'relative Datumsangaben verstehen',
    'Datum in eigenen Worten eingeben',
  ],
  performanceNote:
    'Jeder Tastendruck lässt einige reguläre Ausdrücke über einen kurzen Text laufen und filtert etwa vierzig Phrasen für die Vorschläge; Daten sind ganzzahlige Tagesnummern, daher braucht es keine Datumsbibliothek und keine Zeitzonenlogik. Animiert werden nur opacity und transform.',
  interactionLabel: 'Tastatur-Interaktion',
  trigger: 'Ein Datum in Wörtern oder Zahlen tippen; Pfeiltasten und Enter in der Vorschlagsliste',
  techniques: [
    'Regelbasierter Datums-Parser',
    'Tagesarithmetik mit ganzen Zahlen in UTC',
    'Combobox mit Listen-Autovervollständigung',
    'Live-Deutung über aria-describedby',
    'Formatierung, die sich zurücklesen lässt',
    'Live-Region mit aria-live="polite"',
  ],
  parameters: {
    suggestions: { label: 'Vorschläge', description: 'Zeigt eine Liste, die angefangene Wörter vervollständigt, jeder Eintrag mit dem Datum, für das er steht.' },
    liveInterpretation: { label: 'Live-Deutung', description: 'Zeigt das erkannte Datum schon beim Tippen unter dem Feld; ausgeschaltet erscheint das Datum erst nach Enter.' },
    weekdayRule: {
      label: 'Wochentag am selben Tag',
      description: 'Was „freitag“ bedeutet, wenn heute Freitag ist: heute oder der Freitag eine Woche später.',
      options: { today: 'Heißt heute', next: 'Heißt nächste Woche' },
    },
    numericOrder: {
      label: 'Mehrdeutige Zahlen',
      description: 'Wie 05/06 gelesen wird, wenn beide Zahlen der Monat sein könnten. Daten mit Punkten wie 24.12. sind immer Tag zuerst.',
      options: { 'day-first': 'Tag zuerst', 'month-first': 'Monat zuerst' },
    },
  },
  presets: {
    balanced: { name: 'Ausgewogen', description: 'Vorschläge und Live-Deutung, Tag zuerst.' },
    'us-dates': { name: 'US-Daten', description: 'Mehrdeutige Zahlen werden Monat zuerst gelesen: 05/06 ist der 6. Mai.' },
    forward: { name: 'Vorausschauend', description: 'Ein Wochentag, der an genau diesem Tag getippt wird, heißt nächste Woche.' },
    quiet: { name: 'Zurückhaltend', description: 'Keine Liste und keine Live-Deutung: Das Datum erscheint nach Enter.' },
  },
  comparison: {
    baselineLabel: 'Nur JJJJ-MM-TT',
    enhancedLabel: 'Natürliche Sprache',
    description:
      'Ein strenges Feld akzeptiert nur JJJJ-MM-TT und meldet einen Fehler erst nach Enter, sodass man das Datum selbst ausrechnen muss; das Feld mit natürlicher Sprache liest „nächsten fr“ und zeigt das Datum, bevor es übernommen wird.',
  },
  instruction: 'Tippe ein Datum in deinen eigenen Worten, etwa „morgen“, „nächsten fr“ oder „in 2 wochen“, und drücke Enter.',
  related: {
    combobox: 'Die Vorschlagsliste folgt demselben Tastaturmodell aus Combobox und Listbox.',
    'date-picker': 'Der Weg über den Kalender zu einem einzelnen Datum; beides wird oft im selben Feld angeboten.',
    'segmented-date-field': 'Eine strukturierte Alternative, um ein genaues Datum ohne jede Mehrdeutigkeit einzutippen.',
    'inline-validation': 'Wartet ebenfalls, bis die Eingabe fertig ist, bevor es im Fehlerton spricht.',
    'ghost-text': 'Eine weitere Art, angefangene Eingaben beim Tippen zu vervollständigen.',
  },
})
