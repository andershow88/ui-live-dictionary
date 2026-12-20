import { definePatternTranslation } from '@/registry/localize'

export default definePatternTranslation({
  aliases: ['Terminauswahl', 'Zeitfensterauswahl', 'Uhrzeitauswahl für Termine', 'Terminbuchung', 'Freie Termine'],
  shortDescription: 'Eine Reihe von Tagen und die freien Uhrzeiten des gewählten Tags als Buttons, um einen Termin zu buchen.',
  description:
    'Eine kurze Reihe der nächsten Tage steht über den Zeitfenstern des gewählten Tags, gruppiert nach Vormittag, Nachmittag und Abend. Belegte Zeiten bleiben sichtbar, lassen sich aber nicht wählen; ein ausgebuchter Tag sagt das und bietet den nächsten freien an, und das gewählte Zeitfenster wird vor dem Bestätigen mit Tag, Beginn und Ende und Zeitzone zusammengefasst.',
  tags: ['Zeitfenster', 'Termin', 'Buchung', 'Terminplanung', 'Verfügbarkeit', 'Radio-Gruppe', 'Uhrzeitauswahl', 'Kalender', 'Zeitzone'],
  searchKeywords: [
    'Termin buchen',
    'Uhrzeit für ein Meeting wählen',
    'Zeitfenster auswählen',
    'freie Zeiten eines Tages',
    'Terminauswahl wie bei Calendly',
    'Termine online buchen',
    'belegte Zeiten anzeigen',
    'Rückruf vereinbaren',
  ],
  performanceNote:
    'Ein Tag hat höchstens einige Dutzend Zeitfenster, die mit einfacher Arithmetik aus Öffnungszeiten und belegten Intervallen entstehen. Ein Tageswechsel rendert ein kleines Raster neu; die Übergänge animieren nur opacity und transform.',
  interactionLabel: 'Komponente',
  trigger: 'Einen Tag und dann eine freie Uhrzeit mit dem Zeiger oder den Pfeiltasten wählen; „Bestätigen“ bucht sie',
  techniques: [
    'Zeitfenster aus Öffnungszeiten und belegten Intervallen',
    'Radio-Gruppen mit einem Tab-Stopp und Pfeiltasten',
    'Gruppierung nach Tageszeit',
    'Auswahl bleibt beim Tageswechsel nur, wenn das Zeitfenster frei ist',
    'Ansagen über eine Live-Region mit aria-live="polite"',
    'Zusammenfassung mit Tag, Zeitraum und Zeitzone',
  ],
  parameters: {
    slotLength: {
      label: 'Länge eines Zeitfensters',
      description: 'Die Dauer eines Termins: Sie bestimmt, wie viele Zeitfenster ein Tag hat und wann sie beginnen.',
      options: { '15': '15 Min.', '30': '30 Min.', '60': '60 Min.' },
    },
    clock: { label: 'Uhrzeitformat', description: 'Zeigt Uhrzeiten als 14:00 oder als 2:00 PM.', options: { '24h': '24 Stunden', '12h': '12 Stunden' } },
    groupByPart: { label: 'Nach Tageszeit gruppieren', description: 'Teilt die Zeitfenster in Vormittag, Nachmittag und Abend mit je einer Überschrift.' },
    showTaken: { label: 'Belegte Zeitfenster zeigen', description: 'Belegte Zeiten bleiben sichtbar, aber nicht wählbar; aus zeigt nur die freien Zeiten.' },
    columns: { label: 'Spalten', description: 'Wie viele Zeitfenster in der großen Ansicht nebeneinanderstehen (die Karte zeigt höchstens vier).' },
  },
  presets: {
    balanced: { name: 'Ausgewogen', description: 'Halbstündige Zeitfenster, gruppiert, belegte Zeiten sichtbar.' },
    'short-calls': { name: 'Kurze Gespräche', description: 'Viertelstündige Zeitfenster in fünf Spalten.' },
    'hour-sessions': { name: 'Einstündige Termine', description: 'Einstündige Zeitfenster im 12-Stunden-Format.' },
    'free-only': { name: 'Nur freie Zeiten', description: 'Eine Liste ohne Überschriften und ohne belegte Zeiten.' },
  },
  comparison: {
    baselineLabel: 'Freies Uhrzeitfeld',
    enhancedLabel: 'Zeitfensterauswahl',
    description: 'Ein einfaches Uhrzeitfeld nimmt jede Uhrzeit an und meldet erst nach dem Absenden, dass sie belegt ist; die Zeitfensterauswahl zeigt vorher, was frei ist.',
  },
  instruction: 'Wähle einen Tag, dann eine freie Uhrzeit, und bestätige sie. Die Pfeiltasten bewegen sich durch die Tage und durch die Uhrzeiten.',
  related: {
    'date-range-picker': 'Ein weiteres Bedienelement für Buchungen, für einen Zeitraum aus Tagen statt einer Uhrzeit an einem Tag.',
    'week-strip': 'Eine Reihe von Tagen zur Auswahl, wie die Tagesreihe über den Zeitfenstern.',
    'date-picker': 'Wenn der Tag weiter in der Zukunft liegen kann, ersetzt ein vollständiger Kalender die kurze Reihe von Tagen.',
    'roving-tabindex': 'Die Technik hinter dem einzigen Tab-Stopp der Tagesreihe und des Zeitfensterrasters.',
    'inline-validation': 'Die Ausgangslösung meldet eine belegte Zeit erst nach dem Absenden; die Verfügbarkeit vorher zu zeigen, verhindert den Fehler.',
  },
})
