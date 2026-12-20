import { definePatternTranslation } from '@/registry/localize'

export default definePatternTranslation({
  aliases: ['Datumsauswahl', 'Datumswähler', 'Kalenderauswahl', 'Datumsfeld mit Kalender', 'Kalender-Popup'],
  shortDescription: 'Ein Datumsfeld, in das du tippst oder das du aus einem aufklappenden Monatskalender füllst – für genau einen Tag.',
  description:
    'Ein beschriftetes Textfeld enthält ein Datum, und ein Kalender-Button öffnet daneben ein Monatsraster. Das Raster folgt dem Tastaturmodell des Date Pickers aus dem APG mit einem einzigen Tab-Stopp, markiert heute und den gewählten Tag und deaktiviert nicht erlaubte Tage, deren Grund assistive Technologien erfahren. Ein eingetipptes Datum wird bei Enter oder beim Verlassen des Felds geprüft, und der Kalender folgt ihm.',
  tags: ['Datumsauswahl', 'einzelnes Datum', 'Kalender', 'Datumsfeld', 'Combobox', 'Dialog', 'Raster', 'Roving Tabindex', 'Validierung'],
  searchKeywords: [
    'ein einzelnes Datum wählen',
    'einen Tag im Kalender auswählen',
    'Datumsfeld mit Kalender-Button',
    'Kalender-Popup für ein Datumsfeld',
    'Datum eintippen oder auswählen',
    'Liefertermin auswählen',
    'vergangene Tage und Sonntage sperren',
    'Datumsfeld für Termine',
  ],
  performanceNote:
    'Ein Monat sind 42 Zellen, abgeleitet aus wenigen ganzen Zahlen. Eine Fokusbewegung rendert eine kleine Tabelle neu, und Panel und Monatswechsel animieren nur opacity und transform.',
  interactionLabel: 'Komponente',
  trigger: 'Klick auf den Kalender-Button, Pfeil nach unten im Feld oder ein eingetipptes Datum mit Enter',
  techniques: ['Combobox mit Dialog-Popup', 'Raster mit Roving Tabindex', 'Tolerantes Einlesen von Daten', 'Nicht verfügbare Tage mit Begründung', 'Tagesarithmetik mit ganzen Zahlen in UTC', 'Prüfung beim Übernehmen'],
  parameters: {
    weekStart: { label: 'Woche beginnt am', description: 'Die erste Wochentagsspalte des Kalenders.', options: { monday: 'Montag', sunday: 'Sonntag' } },
    format: {
      label: 'Format im Feld',
      description: 'Die Reihenfolge von Tag, Monat und Jahr im Feld; eingetippte Daten werden in derselben Reihenfolge gelesen.',
      options: { dmy: 'TT.MM.JJJJ', mdy: 'MM/TT/JJJJ', ymd: 'JJJJ-MM-TT' },
    },
    closeOnSelect: { label: 'Bei Auswahl schließen', description: 'Die Wahl eines Tages schließt den Kalender und gibt den Fokus an das Feld zurück; sonst bleibt er offen bis „Fertig“ oder Esc.' },
    disablePast: { label: 'Vergangene Tage sperren', description: 'Tage vor heute sind nicht verfügbar und teilen das assistiven Technologien mit.' },
    showWeekNumbers: { label: 'Kalenderwochen', description: 'Zeigt am Anfang jeder Zeile die ISO-Kalenderwoche.' },
    showOutsideDays: { label: 'Tage der Nachbarmonate', description: 'Füllt die erste und die letzte Zeile mit gedämpften Tagen des vorigen und des nächsten Monats.' },
  },
  presets: {
    delivery: { name: 'Lieferung', description: 'Wochen ab Montag, Tag zuerst, schließt bei Auswahl.' },
    us: { name: 'US-Konventionen', description: 'Wochen ab Sonntag und Monat zuerst.' },
    planner: { name: 'Planer', description: 'ISO-Daten und Kalenderwochen; bleibt nach einer Wahl offen.' },
    minimal: { name: 'Minimal', description: 'Nur die Tage des angezeigten Monats.' },
  },
  comparison: {
    baselineLabel: 'Textfeld',
    enhancedLabel: 'Date Picker',
    description:
      'Ein einfaches Textfeld mit Formathinweis meldet ein unmögliches oder nicht verfügbares Datum erst nach dem Absenden; der Date Picker zeigt nicht verfügbare Tage von vornherein und prüft ein eingetipptes Datum, sobald es eingegeben ist.',
  },
  instruction: 'Öffne den Kalender mit dem Button oder Pfeil nach unten und wähle einen Tag, oder tippe ein Datum ein und drücke Enter.',
  related: {
    'date-range-picker': 'Dasselbe Kalenderraster und Tastaturmodell, aber für ein Start- und ein Enddatum statt eines Tages.',
    'segmented-date-field': 'Gibt ein Datum Segment für Segment ein statt als freien Text, der danach eingelesen wird.',
    'month-year-picker': 'Erreicht einen fernen Monat oder ein fernes Jahr in wenigen Schritten, wo Bild auf und Bild ab viele Tastendrücke bräuchten.',
    'roving-tabindex': 'Die Technik, die das ganze Monatsraster zu einem einzigen Tab-Stopp macht.',
    'inline-validation': 'Wie das eingetippte Datum direkt am Feld geprüft und erklärt wird.',
  },
})
