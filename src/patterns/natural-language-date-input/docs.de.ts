import type { DocsTranslation } from '@/registry/localize'
import type { NaturalLanguageDateInputConfig } from './index'

const documentation: DocsTranslation<NaturalLanguageDateInputConfig>['documentation'] = {
  overview: {
    whatItIs:
      'Eine Datumseingabe in natürlicher Sprache ist ein Textfeld, das Daten so annimmt, wie Menschen sie sagen, etwa „morgen“, „nächsten fr“, „in 2 wochen“ oder „24. dez“, und daraus ein Kalenderdatum macht. Der Name ist beschreibend: Es gibt keinen Standardbegriff, Produkte nennen es ein intelligentes Datumsfeld oder eine Datumsauswahl mit natürlicher Sprache.',
    howItWorks:
      'Bei jedem Tastendruck normalisiert ein regelbasierter Parser den Text (Groß- und Kleinschreibung, Leerzeichen, Abkürzungspunkte, Ordnungszahl-Endungen) und probiert eine feste Liste von Formen durch: relative Tage, „nächste woche“ und „nächsten monat“, „monatsende“, Wochentage mit diesen / nächsten / letzten, Zeitabstände wie „in 3 tagen“ oder „vor 2 wochen“ sowie Kalenderdaten mit Monatsnamen, Schrägstrichen, Punkten oder im ISO-Format. Das Ergebnis ist ein Tag zusammen mit der Regel, die ihn ergeben hat, ein Problem (ein Datum, das es nicht gibt) oder „nicht verstanden“. Das Feld zeigt das vollständige Datum und seinen Abstand zu heute unter der Eingabe, vervollständigt angefangene Wörter in einer Vorschlagsliste und übernimmt mit Enter: Die Eingabe zeigt dann das ermittelte Datum, und eine Zeile sagt, wie der Text verstanden wurde. Die Regeln für mehrdeutige Eingaben stehen fest: Ein Wochentag allein ist der kommende, und am selben Wochentag getippt entscheidet eine Einstellung zwischen heute und einer Woche später; „nächsten freitag“ ist der Freitag der folgenden Kalenderwoche (Wochen beginnen am Montag); „letzten montag“ ist der letzte Montag vor heute; „nächste woche“ ist der Montag der folgenden Woche und „nächsten monat“ dessen erster Tag; „in 1 monat“ behält den Tag des Monats und kürzt ihn bei Bedarf auf den letzten Tag des Monats; ein Datum ohne Jahr ist das nächste ab heute; zwei Zahlen mit Schrägstrich werden in der einzigen Reihenfolge gelesen, die ein gültiges Datum ergibt, und eine Einstellung entscheidet, wenn beide Reihenfolgen gültig sind; Daten mit Punkten (24.12.) sind immer Tag zuerst, ISO-Daten (2026-12-24) Jahr zuerst.',
    trigger: 'Tippen im Feld; Pfeil nach unten / Pfeil nach oben und Enter in der Vorschlagsliste; Enter, um die getippte Phrase zu übernehmen.',
    whyUseful:
      'Viele Daten, die Menschen eingeben, liegen nahe bei heute und werden relativ gedacht („nächsten Freitag“), nicht als Zahlen. Die Phrase zu tippen erspart das Rechnen im Kalender und die Frage nach dem Format, und die Live-Deutung bestätigt das Datum, bevor es übernommen wird, sodass ein Missverständnis schon beim Tippen auffällt.',
    userExperience:
      'Sobald die Wörter einen Sinn ergeben, erscheint darunter das vollständige Datum mit seinem Abstand zu heute. Angefangene Wörter bieten Vervollständigungen an, jede mit ihrem Datum. Text, der noch nicht verstanden wird, bekommt einen ruhigen Hinweis mit Beispielen statt eines Fehlers. Nach Enter zeigt das Feld das Datum vollständig, sodass kein Zweifel bleibt, was gespeichert wurde, und durch Tippen lässt es sich wieder bearbeiten.',
    commonlyUsed: ['Fälligkeitsdaten in Aufgaben- und Projekttools', 'Erinnerungen, Zurückstellen und Nachfassen', 'Terminfelder in Kalender- und Buchungstools', 'Datumsfilter in Suche und Reporting'],
  },
  technical: {
    animationProperties: ['opacity und transform: translateY() für das Vorschlags-Popup', 'opacity und ein Anheben um 3 px, wenn sich die Deutung ändert (bei reduzierter Bewegung nur opacity)'],
    implementationTechniques: [
      'Eine reine Parser-Funktion, parseDate(text, language, today, options), die eine Tagesnummer mit der angewandten Regel, ein Problem oder „nicht verstanden“ zurückgibt, sodass sie sich mit einer Tabelle von Phrasen testen lässt',
      'Ganzzahlige UTC-Tagesnummern für die gesamte Arithmetik; der Bezugstag wird übergeben und nie im Parser gelesen',
      'Eine geordnete Liste von Formen mit einer festgeschriebenen Regel für jede Mehrdeutigkeit: ein Wochentag am selben Tag, „nächsten freitag“, die Reihenfolge zweier Zahlen, ein fehlendes Jahr',
      'role="combobox" mit aria-autocomplete="list", aria-expanded, aria-controls und aria-activedescendant; die Listbox vervollständigt angefangene Wörter (Listen-Autovervollständigung mit manueller Auswahl)',
      'Die Deutungszeile ist über aria-describedby verknüpft und wird nach einer Tipppause in einer Live-Region mit aria-live="polite" angesagt',
      'Formatierung, die sich zurücklesen lässt: Das Feld zeigt das übernommene Datum in einer Form, die der Parser wieder liest, sodass Enter darauf dasselbe Datum behält',
    ],
    suggestedTiming: 'Bei jedem Tastendruck ohne Verzögerung deuten; die Deutung nach etwa 900 ms ohne Tippen für Screenreader ansagen; das Vorschlags-Popup in 140 – 180 ms öffnen.',
    suggestedEasing: 'ease-out, zum Beispiel cubic-bezier(0.22, 1, 0.36, 1), für das Popup und die Deutungszeile.',
    performance: [
      'Das Parsen sind einige reguläre Ausdrücke über einen kurzen Text; es braucht kein Debouncing.',
      'Vorschläge aus einer kurzen Liste von Phrasen bilden, begrenzen (hier auf fünf) und das Datum jedes Vorschlags mit demselben Parser berechnen.',
      'Ganzzahlige Tagesnummern und Date.UTC reichen für die Arithmetik; Intl.DateTimeFormat mit timeZone: "UTC" formatiert sie, ohne den Tag zu verschieben.',
    ],
    accessibility: [
      'Dem Feld eine sichtbare Beschriftung geben und die Deutungszeile mit aria-describedby verknüpfen; ein Platzhalter allein ist keine Anleitung (WCAG 3.3.2 Labels or Instructions).',
      'Dem Combobox-Pattern des APG folgen: Der Fokus bleibt in der Eingabe, Pfeil nach unten und Pfeil nach oben bewegen die aktive Option, Enter übernimmt sie, Esc schließt die Liste.',
      'Die Deutung nach einer Tipppause höflich ansagen und das übernommene Datum nach Enter; nicht bei jedem Tastendruck ansagen.',
      'Keinen Fehlerton verwenden, solange noch getippt wird; nach Enter sagen, was nicht stimmt, und eine funktionierende Form vorschlagen (WCAG 3.3.3 Error Suggestion).',
      'Das ermittelte Datum vollständig mit Wochentag und Jahr zeigen, damit eine falsch gelesene Phrase sichtbar ist, bevor sie gespeichert wird, und den Zustand nicht allein über Farbe vermitteln.',
    ],
  },
  bestPractices: {
    whenToUse: [
      'Daten, die meist nahe bei heute liegen und relativ gedacht werden: Fälligkeiten, Erinnerungen, Nachfassen',
      'Tastaturlastige Tools, in denen Menschen lieber tippen, als sich durch einen Kalender zu klicken',
      'Als zweiter Weg zur Datumseingabe neben einem Kalender-Button',
    ],
    whenNotToUse: [
      'Genaue Daten weit weg von heute, etwa ein Geburtsdatum (ein segmentiertes Datumsfeld oder drei Felder sind klarer)',
      'Formulare, in denen Menschen in einer Sprache schreiben können, die der Parser nicht kennt',
      'Als einziger Weg zur Datumseingabe: Manche möchten den Monat sehen',
    ],
    recommendedBehavior: [
      'Vor dem Übernehmen das vollständige Datum mit Wochentag und Jahr sowie seinen Abstand zu heute zeigen',
      'Die Regeln für mehrdeutige Phrasen aufschreiben und überall gleich anwenden',
      'Angefangene Wörter mit Vorschlägen vervollständigen, die ihre Daten zeigen',
      'Das formatierte Datum, das das Feld zeigt, wieder annehmen, damit es sich bearbeiten und erneut übernehmen lässt',
      'Das Vokabular der Oberflächensprache verwenden und ISO-Daten in jeder Sprache annehmen',
    ],
    commonMistakes: [
      'Stillschweigend raten: „05/06“ oder „freitag“ an einem Freitag speichern, ohne zu zeigen, welches Datum gewählt wurde',
      'Eine Fehlermeldung bei jedem Tastendruck, solange die Phrase noch unvollständig ist',
      'Tagesarithmetik mit Date-Objekten in Ortszeit, die rund um Sommerzeitumstellungen einen Tag überspringen oder doppeln kann',
      'Text, der nicht verstanden wurde, in irgendein Datum verwandeln, statt zu sagen, dass er nicht verstanden wurde',
      '„Heute“ einmal beim Laden der Seite lesen und über Mitternacht hinaus behalten',
    ],
    mobile: [
      'Die Vorschlagsliste kurz halten, mit Zeilen, die groß genug zum Antippen sind; das Datum in jeder Zeile erlaubt die Wahl, ohne die ganze Phrase zu tippen.',
      'Einen Kalender-Button neben dem Feld anbieten: Lange Phrasen sind auf einer Bildschirmtastatur langsamer zu tippen.',
    ],
    reducedMotion:
      'Bei reduzierter Bewegung erscheinen das Vorschlags-Popup und die Deutungszeile mit einer kurzen Änderung der opacity und bewegen sich nicht. Das Datum wird immer als Text gezeigt, daher hängt keine Information von Bewegung ab.',
  },
  useCases: [
    { context: 'Aufgabenverwaltung', example: 'Ein Fälligkeitsfeld, das „nächsten fr“ oder „monatsende“ annimmt.' },
    { context: 'Kundensupport', example: 'Ein Ticket „in 3 tagen“ oder bis „montag“ zurückstellen.' },
    { context: 'Reporting', example: '„letzten montag“ oder „2026-12-01“ als Beginn eines Filters tippen.' },
  ],
  interpretationNote:
    'Für dieses Pattern gibt es keinen etablierten Namen; „Natural Language Date Input“ beschreibt es. Die Demo versteht darunter einen deterministischen, regelbasierten Parser mit einem begrenzten, dokumentierten Vokabular auf Englisch und Deutsch, kein Sprachmodell. Sie behandelt den 18. Dezember 2026, einen Freitag, als heute, sodass jeder Durchlauf dieselben Daten zeigt.',
}

function implementation(config: NaturalLanguageDateInputConfig): ReturnType<DocsTranslation<NaturalLanguageDateInputConfig>['implementation']> {
  return {
    parser: {
      explanation:
        'Ein regelbasierter Parser für englische Phrasen. Er ist rein: Der Bezugstag wird übergeben, sodass er sich mit einer Tabelle von Phrasen testen lässt. Tage sind ganzzahlige Tagesnummern in UTC, daher hängt die Arithmetik nie von der Zeitzone ab.',
      notes: [
        'Für jede Oberflächensprache eine zweite Vokabeltabelle (Wochentage, Monate, Zahlwörter, Einheiten und Phrasen) anlegen und sie nach der Sprache der Anwendung wählen; ISO-Daten funktionieren in jeder Sprache.',
        'Den Parser mit einer Tabelle von Phrasen und einem festen Bezugstag testen, einschließlich Monats- und Jahresenden, des 29. Februar und Text, der nicht verstanden werden darf.',
      ],
    },
    react: {
      explanation: `Das Feld: eine Combobox, deren Listbox ${config.suggestions ? 'angefangene Wörter vervollständigt' : 'in dieser Konfiguration ausgeschaltet ist'}, eine Zeile unter der Eingabe, die ${config.liveInterpretation ? 'die Deutung schon beim Tippen zeigt' : 'das Datum nach Enter zeigt'}, und Enter zum Übernehmen. Das übernommene Datum erscheint in einer Form, die der Parser zurücklesen kann.`,
      notes: [
        'Die Listbox absolut unter dem Feld positionieren (oder mit der Popover API im Top Layer) und der aktiven Option eine sichtbare Hervorhebung geben; .visually-hidden ist die übliche Hilfsklasse für Text nur für Screenreader.',
        'Die Warnungsgestaltung erst nach Enter zeigen (is-warning); beim Tippen bleiben Hinweise neutral.',
      ],
    },
  }
}

function prompt(config: NaturalLanguageDateInputConfig): string {
  const weekday = config.weekdayRule === 'today' ? 'bedeutet er heute' : 'bedeutet er den Freitag eine Woche später'
  const order = config.numericOrder === 'day-first' ? 'Tag zuerst (05/06 ist der 5. Juni)' : 'Monat zuerst (05/06 ist der 6. Mai)'
  return `Baue eine Datumseingabe in natürlicher Sprache in React und TypeScript: ein Textfeld „Fällig am“, das Daten so annimmt, wie Menschen sie sagen, und das erkannte Datum zeigt.

Parser: Schreibe eine reine, regelbasierte Funktion parseDate(text, language, today, options) ohne externe Bibliothek und ohne Uhr darin. Tage sind ganzzahlige Tagesnummern in UTC (Tage seit dem 1.1.1970). Normalisiere den Text zuerst: Groß- und Kleinschreibung, zusätzliche Leerzeichen, Kommas, Abkürzungspunkte („dez.“), Ordnungszahl-Endungen („24th“), deutsche Umlaute. Verstehe mindestens auf Englisch: today, tomorrow, yesterday, Wochentage und ihre Abkürzungen („friday“, „fri“, „this friday“, „next friday“, „last monday“), „in 3 days“, „in 2 weeks“, „3 days ago“, „next week“, „next month“, „end of month“, Monat und Tag in beiden Reihenfolgen mit optionalem Jahr („24 dec“, „dec 24“, „december 24 2027“), numerische Formen („12/24“, „12/24/2026“, „2026-12-24“). Auf Deutsch: heute, morgen, übermorgen, gestern, vorgestern, Wochentage („freitag“, „nächsten freitag“, „letzten montag“), „in 3 tagen“, „in 2 wochen“, „vor 3 tagen“, „nächste woche“, „nächsten monat“, „24. dez“, „24.12.“, „24.12.2026“, „monatsende“. Das Vokabular folgt der Sprache der Oberfläche. Gib entweder einen Tag mit der Regel zurück, die ihn ergeben hat, ein Problem (ein Datum, das es nicht gibt, etwa der 31. April oder der 29. Februar 2027, oder ein Wochentag, der nicht zum Datum passt) oder „nicht verstanden“.

Regeln für mehrdeutige Eingaben (dokumentiere sie): Ein Wochentag allein ist der kommende; am selben Wochentag getippt ${weekday}. „nächsten freitag“ ist immer der Freitag der folgenden Kalenderwoche (Wochen beginnen am Montag); „letzten montag“ ist der letzte Montag vor heute. „nächste woche“ ist der Montag der folgenden Woche, „nächsten monat“ dessen erster Tag, „monatsende“ der letzte Tag des aktuellen Monats. „in 1 monat“ behält den Tag des Monats und kürzt ihn in einem kürzeren Monat auf dessen letzten Tag. Ein Datum ohne Jahr ist das nächste ab heute (29. Februar: das nächste Schaltjahr). Zwei Zahlen mit Schrägstrich werden in der einzigen Reihenfolge gelesen, die ein gültiges Datum ergibt; sind beide Reihenfolgen gültig, lies sie ${order}. Daten mit Punkten sind immer Tag zuerst, ISO-Daten Jahr zuerst.

Feld: eine beschriftete Eingabe mit role="combobox", aria-autocomplete="list", aria-expanded, aria-controls, aria-activedescendant und aria-describedby, das auf eine Zeile darunter zeigt. ${config.liveInterpretation ? 'Beim Tippen zeigt diese Zeile das erkannte Datum vollständig („Donnerstag, 24. Dezember 2026“), wie weit es entfernt ist („in 6 Tagen“) und die angewandte Regel („Verstanden als der kommende Donnerstag“).' : 'Die Live-Deutung ist aus: Beim Tippen sagt die Zeile nur „Drücke Enter, um das Datum zu übernehmen“; das Datum erscheint nach Enter.'} ${config.suggestions ? 'Eine Listbox darunter vervollständigt angefangene Wörter („mor“ → „morgen“, „in 3“ → „in 3 tagen“, „fr“ → „freitag“, „nächsten freitag“, „letzten freitag“), höchstens fünf Einträge, jeder rechts mit seinem kurzen Datum; Pfeil nach unten und Pfeil nach oben bewegen die aktive Option, während der Fokus in der Eingabe bleibt, Enter oder ein Klick übernimmt sie, Esc schließt die Liste.' : 'In dieser Konfiguration gibt es keine Vorschlagsliste.'} Text, der beim Tippen nicht verstanden wird, bekommt einen ruhigen, neutralen Hinweis mit Beispielen, nie einen Fehlerton. Enter übernimmt: Die Eingabe zeigt dann das ermittelte Datum vollständig, eine Zeile sagt, wie der Text verstanden wurde („‚nächsten fr‘ verstanden als Freitag der nächsten Woche“), und Tippen bearbeitet es wieder; der Parser muss das angezeigte Datum zurücklesen können. Enter auf Text, der nicht verstanden wird, zeigt eine klare Meldung direkt am Feld mit Beispielen und setzt aria-invalid.

Barrierefreiheit: Sage die Deutung nach etwa 900 ms ohne Tippen in einer Live-Region mit aria-live="polite" an und das übernommene Datum nach Enter, nie bei jedem Tastendruck. Behalte eine sichtbare Fokusgestaltung am Feld. Zeige Wochentag und Jahr, damit ein Missverständnis sichtbar ist, bevor es gespeichert wird.

Bewegung: Die Listbox blendet über etwa 180 ms mit cubic-bezier(0.22, 1, 0.36, 1) ein und bewegt sich dabei um 4 px; die Deutungszeile blendet mit einem Anheben um 3 px ein, wenn sich die Deutung ändert. Bei prefers-reduced-motion nur opacity.

Tests: eine Tabelle von Phrasen und erwarteten Daten in beiden Sprachen relativ zu einem festen Tag (zum Beispiel Freitag, 18. Dezember 2026), Monats- und Jahresenden, der 29. Februar, abgelehnte Eingaben und das Tastaturmodell der Vorschlagsliste.`
}

export { documentation, implementation, prompt }
