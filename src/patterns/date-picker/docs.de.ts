import type { DocsTranslation } from '@/registry/localize'
import type { DatePickerConfig } from './index'

const FORMAT_HINT: Record<string, string> = { dmy: 'TT.MM.JJJJ', mdy: 'MM/TT/JJJJ', ymd: 'JJJJ-MM-TT' }

const documentation: DocsTranslation<DatePickerConfig>['documentation'] = {
  overview: {
    whatItIs:
      'Mit einem Date Picker geben Menschen ein einzelnes Datum ein: Sie tippen es in ein Textfeld oder wählen es in einem Monatskalender, der sich am Feld öffnet. Er ist das Gegenstück zur Zeitraumauswahl für genau einen Tag: ein Wert, gewählt mit einem Klick oder einem Enter.',
    howItWorks:
      'Das Feld ist eine Combobox, deren Popup ein Dialog mit einem Monatsraster ist. Der Kalender-Button oder Pfeil nach unten öffnet den Dialog mit dem Fokus auf dem gewählten Tag oder, wenn es keinen gibt, auf heute. Das Raster ist ein Tab-Stopp mit Roving Tabindex: Pfeiltasten bewegen um einen Tag oder eine Woche, Pos1 und Ende zum Anfang und Ende der Woche, Bild auf und Bild ab um einen Monat, mit Umschalt um ein Jahr. Enter, Leertaste oder ein Klick wählen einen Tag; Esc schließt den Dialog und setzt den Fokus zurück ins Feld. Tage, die nicht gewählt werden können, bleiben sichtbar und erreichbar, sind aber als nicht verfügbar markiert und nennen den Grund. Eingetippter Text wird bei Enter oder beim Verlassen des Felds eingelesen: Ein gültiges, erlaubtes Datum wird formatiert, und der Kalender folgt ihm; alles andere bekommt eine Meldung direkt am Feld, die sagt, was falsch ist.',
    trigger: 'Klick auf den Kalender-Button oder Pfeil nach unten im Feld; ein Datum eintippen und Enter drücken oder das Feld verlassen.',
    whyUseful:
      'Ein Kalender zeigt Wochentage, heute und welche Tage verfügbar sind – das kann ein bloßes Textfeld nicht. Wer das Datum schon kennt, ist mit Tippen am schnellsten. Beides anzubieten, mit einem einzigen Wert dahinter, hilft Zeiger-, Tastatur- und Screenreader-Nutzern gleichermaßen.',
    userExperience:
      'Das Feld sieht aus wie jedes Texteingabefeld mit einem Kalendersymbol. Das Panel öffnet sich darunter im richtigen Monat, nicht verfügbare Tage sind sichtbar gedämpft, und die Wahl eines Tages füllt das Feld. Ein vertipptes Datum bekommt eine ruhige, genaue Meldung unter dem Feld statt eines stillen Fehlschlags beim Absenden des Formulars.',
    commonlyUsed: ['Liefer- und Abholtermine im Checkout', 'Termin- und Buchungsformulare', 'Fälligkeitsdaten in Aufgaben- und Projekttools', 'Filter für einen einzelnen Berichtstag', 'Das Datum einer Ausgabe oder einer Rechnung'],
  },
  technical: {
    animationProperties: ['opacity und transform: translateY() scale() für das Panel', 'opacity und transform: translateX() für den Monatswechsel', 'background-color des gehoverten und des gewählten Tages'],
    implementationTechniques: [
      'Ein Eingabefeld mit role="combobox", aria-haspopup="dialog", aria-expanded und aria-controls, wie im Date-Picker-Combobox-Beispiel des APG',
      'Ein Dialog mit einer Tabelle mit role="grid": Spaltenköpfe mit abbr, ein Button pro Tag in role="gridcell", aria-selected am gewählten Tag und aria-current="date" an heute',
      'Roving Tabindex: Nur der fokussierte Tag hat tabindex="0"; Tastaturbewegungen ändern eine Tagesnummer, und der DOM-Fokus folgt ihr',
      'Nicht verfügbare Tage verwenden aria-disabled statt des Attributs disabled, damit sie mit den Pfeiltasten erreichbar bleiben und ihren Grund ansagen können',
      'Ein toleranter Parser: / . - oder ein Leerzeichen als Trenner, einstellige Tage und Monate, zweistellige Jahre, und ein fehlendes Jahr bedeutet das nächste solche Datum',
      'Daten als ganzzahlige Tagesnummern in UTC; Intl.DateTimeFormat mit timeZone: "UTC" macht daraus Wörter',
      'Sechs Zeilen in jedem Monat, damit das Panel beim Blättern seine Höhe behält',
    ],
    suggestedTiming: 'Das Panel in 150 – 200 ms öffnen und einen neuen Monat in etwa 200 ms hereingleiten lassen; den Fokus im Raster ohne Übergang bewegen.',
    suggestedEasing: 'ease-out, zum Beispiel cubic-bezier(0.22, 1, 0.36, 1), für das Panel und den Monatswechsel.',
    performance: [
      'Ein Monat sind 42 Zellen; sie bei jeder Fokusbewegung neu zu rendern ist günstig, wenn alles aus wenigen Zahlen abgeleitet wird (angezeigter Monat, fokussierter Tag, Wert).',
      'Intl.DateTimeFormat-Instanzen einmal erzeugen und wiederverwenden; einen Formatierer pro Zelle zu erzeugen ist der teure Teil.',
      'Nur opacity und transform animieren, nie das Layout des Rasters.',
    ],
    accessibility: [
      'Dem Tastaturmodell des Date Pickers aus dem WAI-ARIA APG folgen: ein Tab-Stopp im Raster; Pfeiltasten, Pos1, Ende, Bild auf und Bild ab (mit Umschalt für Jahre) bewegen den Fokus; Enter oder Leertaste wählen; Esc schließt und gibt den Fokus an das Feld zurück.',
      'Jedem Tag einen vollständigen zugänglichen Namen geben (Wochentag, Tag, Monat, Jahr) und seinen Zustand ergänzen: heute, ausgewählt oder nicht verfügbar mit Grund.',
      'Das erwartete Format als Text in der Nähe des Felds zeigen, nicht nur als Platzhalter, und es mit aria-describedby verknüpfen.',
      'Einen Fehler als Text neben dem Feld zeigen, aria-invalid setzen, die Meldung mit aria-describedby verknüpfen und sagen, was falsch ist und wie es sich beheben lässt.',
      'Das gewählte Datum in einer Live-Region mit aria-live="polite" ansagen; die Monatsüberschrift zu einer Live-Region machen, damit das Blättern angesagt wird.',
      'Nicht allein auf Farbe setzen: Nicht verfügbare Tage sind gedämpft, geschlossene Wochentage durchgestrichen; heute trägt einen Punkt und wird als heute angesagt.',
    ],
    compatibility: [
      'Das native <input type="date"> unterstützt min und max und liefert seinen Wert als yyyy-mm-dd, kann aber keine einzelnen Wochentage sperren oder erklären, warum ein Tag nicht verfügbar ist, und sein Anzeigeformat folgt der Spracheinstellung des Browsers.',
      'In einem echten Produkt das Panel im Top Layer rendern (Popover API oder ein <dialog>), damit Vorfahren mit overflow: hidden es nicht abschneiden; diese Demo hält es bewusst innerhalb ihrer Fläche.',
    ],
  },
  bestPractices: {
    whenToUse: ['Ein bestimmter Tag ist die Eingabe: eine Lieferung, ein Termin, ein Fälligkeitsdatum', 'Die Verfügbarkeit zählt und soll vor der Wahl sichtbar sein', 'Es hilft, Wochentage und heute rund um das Datum zu sehen'],
    whenNotToUse: [
      'Ein Datum weit in der Vergangenheit wie ein Geburtsdatum: Getrennte Felder oder ein segmentiertes Datumsfeld sind schneller, als durch Jahrzehnte zurückzublättern',
      'Ein Zeitraum mit Anfang und Ende: eine Zeitraumauswahl verwenden',
      'Eine Wahl zwischen wenigen festen Optionen wie „Morgen“ oder „Nächster Montag“: Buttons oder Optionsfelder verwenden',
    ],
    recommendedBehavior: [
      'Tippen und Kalender für denselben Wert anbieten und beide synchron halten',
      'Den Kalender beim gewählten Tag öffnen oder, wenn es keinen gibt, bei heute',
      'Nicht verfügbare Tage sichtbar lassen und erklären, warum sie nicht wählbar sind',
      'Ein eingetipptes Datum bei Enter oder beim Verlassen des Felds prüfen, nicht bei jedem Tastendruck',
      'Den Fokus an das Feld zurückgeben, wenn sich der Kalender schließt',
      'Das Datum in Worten in der Nähe des Felds zeigen, damit eine Verwechslung von Tag und Monat auffällt',
    ],
    commonMistakes: [
      'Das Format nur als Platzhalter zeigen, der beim Tippen verschwindet',
      '„1/2/27“ ablehnen, statt es tolerant in der Reihenfolge des Felds zu lesen',
      'Das Attribut disabled an Tagen verwenden, das sie aus der Tastaturnavigation nimmt und den Grund verstummen lässt',
      'Date-Arithmetik in Ortszeit, die rund um Sommerzeitumstellungen einen Tag verschiebt',
      'Jeden Tag zu einem Tab-Stopp machen, sodass Tastaturnutzer Dutzende Male Tab drücken müssen',
      'Eine allgemeine Meldung „Ungültiges Datum“, die nicht sagt, was zu ändern ist',
    ],
    mobile: ['Den Kalender-Button und die Tageszellen groß genug zum bequemen Tippen machen und das Panel auf schmalen Bildschirmen die volle Breite nutzen lassen.', 'Auf Touch-Geräten das native Datumsfeld in Betracht ziehen, wenn kein Tag gesperrt werden muss.'],
    reducedMotion: 'Panel und Monatswechsel erscheinen mit einer kurzen Überblendung der opacity, ohne Bewegung oder Skalierung; Fokus, Auswahl und Feld aktualisieren sich genau wie mit Bewegung.',
  },
  useCases: [
    { context: 'Checkout', example: 'Einen Liefertermin wählen, wenn vergangene Tage und Sonntage nicht verfügbar sind.' },
    { context: 'Gesundheitswesen', example: 'Den Tag eines Termins wählen, bevor die Uhrzeit gewählt wird.' },
    { context: 'Projekttools', example: 'Das Fälligkeitsdatum einer Aufgabe festlegen, indem man „15.1.“ eintippt oder es im Kalender wählt.' },
  ],
}

function implementation(config: DatePickerConfig): ReturnType<DocsTranslation<DatePickerConfig>['implementation']> {
  return {
    react: {
      explanation:
        'Ein vollständiger Date Picker für ein einzelnes Datum: ein bearbeitbares Combobox-Feld, ein Kalenderdialog mit dem Tastaturmodell des APG, tolerantes Einlesen mit genauen Meldungen und nicht verfügbare Tage, die ihren Grund behalten. Daten sind ganzzahlige Tagesnummern in UTC.',
      notes: [
        'unavailable() durch eigene Regeln ersetzen (Öffnungstage, Feiertage, belegte Termine) und weiterhin einen kurzen Grund zurückgeben, damit er angesagt werden kann.',
        'Für eine andere Sprache den Intl.DateTimeFormat-Instanzen ein Gebietsschema übergeben und die Meldungen übersetzen; die Reihenfolge der Teile im Parser muss zum angezeigten Format passen.',
        'In einem echten Produkt den Dialog mit der Popover API oder einem <dialog> rendern, damit kein Vorfahr ihn abschneidet.',
      ],
    },
    css: {
      explanation:
        'Styles für die Komponente: Das Panel ist unter dem Feld verankert, heute trägt einen Punkt, geschlossene Tage sind durchgestrichen, und reduzierte Bewegung ersetzt das Hereingleiten durch eine Überblendung.',
    },
    html: {
      label: 'Native Ausgangslösung',
      explanation:
        'Der einfachste barrierefreie Einstieg: das native Datumsfeld. ' +
        (config.disablePast ? 'Das Attribut min sperrt vergangene Tage; ' : '') +
        'einen Sonntag kann es erst nach der Wahl mit setCustomValidity() ablehnen, weil der native Kalender keine einzelnen Wochentage sperren kann.',
    },
  }
}

function prompt(config: DatePickerConfig): string {
  const hint = FORMAT_HINT[config.format] ?? FORMAT_HINT.dmy
  const code = config.format === 'mdy' ? 'MM/DD/YYYY' : config.format === 'ymd' ? 'YYYY-MM-DD' : 'DD/MM/YYYY'
  return `Baue einen Date Picker für ein einzelnes Datum in React und TypeScript, für den Liefertermin eines Checkout-Formulars.

Feld: ein beschriftetes Texteingabefeld („Liefertermin“) mit einem Kalendersymbol-Button rechts im Feld. Das Feld folgt dem Date-Picker-Combobox-Beispiel des WAI-ARIA APG: role="combobox", aria-haspopup="dialog", aria-expanded, aria-controls mit Verweis auf den Kalenderdialog, aria-autocomplete="none". Das Format ${hint} (im Code ${code}) ist der Platzhalter und steht zusätzlich als Text unter dem Feld („Format ${hint}. Wir liefern montags bis samstags.“), verknüpft mit aria-describedby.

Tippen: Lies den Text bei Enter oder beim Verlassen des Felds ein, in der Reihenfolge ${hint}. Sei tolerant: Akzeptiere / . - oder ein Leerzeichen als Trenner, einstellige Tage und Monate, zweistellige Jahre (20xx), ISO-Daten, die mit einem vierstelligen Jahr beginnen, und ein fehlendes Jahr (das nächste solche Datum ab heute). Ein gültiges, erlaubtes Datum wird als ${hint} neu formatiert, und der Kalender wechselt in seinen Monat. Sonst zeige eine ruhige, genaue Meldung unter dem Feld und setze aria-invalid am Feld: „Februar 2027 hat nur 28 Tage.“, „Einen Monat 13 gibt es nicht. Verwende eine Zahl von 1 bis 12.“, ${config.disablePast ? '„Der 10. Dezember 2026 liegt in der Vergangenheit. Wähle heute oder einen späteren Tag.“, ' : ''}„Der 20. Dezember 2026 ist ein Sonntag. Wir liefern montags bis samstags.“ Entferne den Fehler, sobald der Text wieder bearbeitet wird.

Kalender: Der Button oder Pfeil nach unten im Feld öffnet einen Dialog (role="dialog", aria-modal="true", aria-label „Liefertermin auswählen“), verankert unter dem Feld. Er zeigt einen Monat mit Buttons für den vorherigen und den nächsten Monat und eine Monatsüberschrift, die eine Live-Region mit aria-live="polite" ist. Wochen beginnen am ${config.weekStart === 'monday' ? 'Montag' : 'Sonntag'}. Rendere immer sechs Zeilen, damit das Panel seine Höhe nie ändert${config.showOutsideDays ? '; fülle die erste und die letzte Zeile mit gedämpften Tagen der Nachbarmonate' : '; lass Zellen außerhalb des Monats leer'}.${config.showWeekNumbers ? ' Zeige am Anfang jeder Zeile die ISO-Kalenderwoche als Zeilenkopf.' : ''} Setze das Raster als Tabelle mit role="grid" um, mit Spaltenköpfen mit abbr (volle Wochentagsnamen) und einem Button in jeder role="gridcell"; aria-selected an der Zelle des gewählten Tages, aria-current="date" an heute. Verwende für alle Datumsrechnungen ganzzahlige UTC-Tagesnummern und für Namen Intl.DateTimeFormat mit timeZone "UTC".

Nicht verfügbare Tage: ${config.disablePast ? 'Tage vor heute und ' : ''}Sonntage können nicht gewählt werden. Lass sie sichtbar und fokussierbar, verwende aria-disabled (nicht disabled), dämpfe sie, streiche Sonntage durch und schreibe den Grund in den zugänglichen Namen („Sonntag, 20. Dezember 2026, nicht verfügbar: sonntags keine Lieferung“). Die Wahl eines solchen Tages sagt nur den Grund an.${config.disablePast ? ' Der Button für den vorherigen Monat ist im aktuellen Monat deaktiviert, und der Tastaturfokus kann nicht in einen früheren Monat wechseln.' : ''}

Tastatur (APG): Das Raster ist ein Tab-Stopp mit Roving Tabindex. Pfeiltasten bewegen um einen Tag oder eine Woche, Pos1 und Ende springen zum ersten und letzten Tag der Woche, Bild auf und Bild ab bewegen um einen Monat und Umschalt + Bild auf / Bild ab um ein Jahr (gleicher Tag, begrenzt auf die Länge des Monats). Enter, Leertaste oder ein Klick wählen den fokussierten Tag${config.closeOnSelect ? ', schließen den Dialog und geben den Fokus an das Feld zurück' : '; der Dialog bleibt offen bis „Fertig“ oder Esc'}. Esc schließt und gibt den Fokus an das Feld zurück. Tab wechselt reihum innerhalb des Dialogs. Ein Klick außerhalb schließt ihn.

Fußzeile: „Heute“ wählt heute (deaktiviert, wenn heute nicht verfügbar ist), „Leeren“ leert das Feld${config.closeOnSelect ? '' : ', und ein primärer Button „Fertig“ schließt den Dialog'}. Sage das gewählte Datum („Liefertermin: Dienstag, 22. Dezember 2026“) und „Liefertermin geleert“ in einer Live-Region mit aria-live="polite" an.

Gestaltung: ein abgerundetes Popover mit weichem Schatten, runde Tages-Buttons von 32 px, heute mit einem kleinen Akzentpunkt und fetter Zahl, der gewählte Tag in der Primärfarbe gefüllt, ein sichtbarer Fokusring für den Tastaturfokus und ein gedämpfter Hover-Hintergrund. Das Panel blendet über 200 ms mit cubic-bezier(0.22, 1, 0.36, 1) ein, steigt dabei 4 px auf und skaliert von 0,98; ein neuer Monat gleitet 14 px von der Seite herein, in deren Richtung geblättert wird. Bei prefers-reduced-motion: reduce nur Überblendungen der opacity.`
}

export { documentation, implementation, prompt }
