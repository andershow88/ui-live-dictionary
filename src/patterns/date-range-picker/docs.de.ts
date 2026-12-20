import type { DocsTranslation } from '@/registry/localize'
import type { DateRangePickerConfig } from './index'

const documentation: DocsTranslation<DateRangePickerConfig>['documentation'] = {
  overview: {
    whatItIs:
      'Mit einer Zeitraumauswahl wählen Menschen ein Start- und ein Enddatum auf einem oder zwei Kalendermonaten. Sie dient für Buchungen, Berichte und Filter, bei denen ein Zeitraum wichtiger ist als ein einzelner Tag.',
    howItWorks:
      'Der erste Klick (oder Enter) setzt das Startdatum. Solange das Enddatum offen ist, zeigen Hovern oder das Bewegen des Tastaturfokus den Zeitraum als Vorschau, und der zweite Klick setzt das Enddatum. Ein Datum vor dem Start beginnt den Zeitraum neu. Vordefinierte Zeiträume wie „Letzte 7 Tage“ oder „Dieser Monat“ setzen beide Daten in einem Schritt. Der Kalender ist ein Raster: ein Tab-Stopp mit Roving Tabindex; Pfeiltasten bewegen um einen Tag oder eine Woche, Pos1 und Ende springen zum Anfang und Ende der Woche, Bild auf und Bild ab wechseln den Monat (mit Umschalt das Jahr). „Übernehmen“ überträgt den Zeitraum in das Feld.',
    trigger: 'Aktivieren des Datumsfelds, dann Klicken oder Tastatur im Kalenderraster.',
    whyUseful:
      'Ein sichtbarer Zeitraum mit Live-Vorschau zeigt vor dem Bestätigen, was ausgewählt wird, hilft, Fehler wie einen falschen Monat zu erkennen, und ist viel schneller, als zwei Daten einzutippen.',
    userExperience:
      'Das Panel öffnet sich neben dem Feld und zeigt den aktuellen Zeitraum. Der Zeiger malt ein Vorschauband zwischen dem Start und dem gehoverten Tag; der zweite Klick vervollständigt es, und eine Zusammenfassung in klarer Sprache bestätigt die Auswahl.',
    commonlyUsed: ['Hotel- und Flugbuchung', 'Analytics- und Reporting-Dashboards', 'Filter in Kalendern und Terminplanung', 'Datumsfilter für Rechnungen und Exporte'],
  },
  technical: {
    animationProperties: ['opacity und transform: translateY() für das Panel', 'background-color des Zeitraumbands'],
    implementationTechniques: [
      'Eine Tabelle mit role="grid", Spaltenköpfen mit abbr und Tages-Buttons in role="gridcell"',
      'Roving Tabindex: Nur der fokussierte Tag hat tabindex="0"; Pfeiltasten bewegen den Fokus per Skript',
      'Daten als ganzzahlige Tagesnummern in UTC, damit die Darstellung nie von der Zeitzone oder der Sommerzeit der Nutzer abhängt',
      'Ein Zeitraumband pro Zelle: in der Startzelle die rechte Hälfte, in der Endzelle die linke Hälfte, in den Zellen dazwischen die volle Breite',
      'Eine Live-Region mit aria-live="polite" und eine Statuszeile, die „Ausgewählter Zeitraum: 4. – 11. Januar 2027“ ansagen',
      'Vordefinierte Zeiträume als einfache Buttons, die beide Daten setzen',
    ],
    suggestedTiming: 'Das Panel in etwa 150 – 200 ms öffnen; die Vorschau muss sich sofort aktualisieren (kein Übergang am gehoverten Tag).',
    suggestedEasing: 'ease-out für das Panel; kein Easing für die Vorschau.',
    performance: [
      'Zwei Monate sind höchstens etwa 84 Zellen; sie beim Hovern neu zu rendern ist günstig, aber die Zellen sollten memoisiert werden, sobald Termine oder Preise hinzukommen.',
      'Den Vorschauzustand auf eine einzige Zahl (den gehoverten Tag) beschränken und das Band daraus ableiten.',
      'Schwere Datumsbibliotheken für das Raster selbst vermeiden; Tagesarithmetik ist einfach, wenn Daten ganze Zahlen sind.',
    ],
    accessibility: [
      'Dem Date-Picker-Pattern des APG folgen: Das Raster ist ein einziger Tab-Stopp; Pfeiltasten, Pos1, Ende, Bild auf und Bild ab navigieren; Enter oder Leertaste wählen aus; Esc schließt und gibt den Fokus an das Feld zurück.',
      'Jedem Tag einen vollständigen zugänglichen Namen geben (Wochentag, Monat, Tag, Jahr) und die Rolle im Zeitraum nennen („Beginn des ausgewählten Zeitraums“).',
      'Das Ergebnis („Ausgewählter Zeitraum: 4. – 11. Januar 2027“) in einer Live-Region mit aria-live="polite" ansagen und als Text zeigen.',
      'Nicht allein auf Farbe setzen: Endpunkte haben einen gefüllten Kreis, und der Zeitraum erscheint auch als Text.',
      'Für eine modale Verwendung den Fokus einschließen und aria-modal setzen wie beim Dialog im APG; diese Demo ist nicht modal und bleibt innerhalb ihrer Fläche.',
    ],
    compatibility: [
      'Das native <input type="date"> ist die richtige Wahl für ein einzelnes Datum, bietet aber keine Zeitraumauswahl, keine vordefinierten Zeiträume und keine Vorschau; zwei native Felder sind die übliche Ausgangslösung.',
      'In echten Produkten das Panel im Top Layer rendern (Popover API oder ein <dialog>), damit es nie von Vorfahren mit overflow: hidden abgeschnitten wird; diese Demo hält es bewusst innerhalb ihrer Fläche.',
    ],
  },
  bestPractices: {
    whenToUse: ['Der Zeitraum selbst ist die Eingabe (Buchungen, Berichte, Filter)', 'Nutzer profitieren davon, benachbarte Tage und Wochentage zu sehen', 'Gängige Zeiträume lassen sich als Vorgaben anbieten'],
    whenNotToUse: [
      'Ein einzelnes bekanntes Datum wie ein Geburtstag (ein natives Datumsfeld oder drei Felder verwenden)',
      'Daten weit in der Vergangenheit oder Zukunft, bei denen Tippen schneller ist',
      'Sehr kleine Bildschirme ohne Alternative als Vollbild-Sheet',
    ],
    recommendedBehavior: [
      'Die Vorschau zwischen dem Start und dem gehoverten oder fokussierten Tag zeigen',
      'Ein Datum vor dem Start den Zeitraum neu beginnen lassen, statt einen Fehler zu melden',
      'Vordefinierte Zeiträume für die häufigsten Perioden anbieten und den aktiven markieren',
      'Den ausgewählten Zeitraum zusätzlich zum Raster als Text zeigen',
      'Den Fokus an das Feld zurückgeben, wenn sich das Panel schließt',
    ],
    commonMistakes: [
      'Date-Objekte in Ortszeit für die Tagesarithmetik verwenden, was rund um Sommerzeitumstellungen fehlschlägt',
      'Jeden Tag zu einem Tab-Stopp machen, sodass Tastaturnutzer Dutzende Male Tab drücken müssen',
      'Die Vorschau nur für die Maus zeigen und nicht für den Tastaturfokus',
      'Die Wochentagsköpfe oder den Monat in den zugänglichen Namen vergessen',
      'Das Panel nach dem ersten Klick schließen, sodass Nutzer das Enddatum nicht korrigieren können',
    ],
    mobile: ['Einen Vollbild- oder Bottom-Sheet-Kalender mit größeren Zellen und jeweils einem Monat verwenden.', 'Vordefinierte Zeiträume über dem Raster und „Übernehmen“ in Daumenreichweite platzieren.'],
    reducedMotion: 'Das Panel erscheint mit einer kurzen Änderung der opacity und ohne Gleiten, und das Zeitraumband ändert sich sofort. Der ausgewählte Zeitraum wird immer auch als Text gezeigt.',
  },
  useCases: [
    { context: 'Analytics', example: 'Den Berichtszeitraum für ein Shop-Dashboard wählen.' },
    { context: 'Reisen', example: 'An- und Abreisedatum über zwei benachbarte Monate wählen.' },
    { context: 'Finanzen', example: 'Rechnungen oder Transaktionen nach Zeitraum filtern.' },
  ],
}

function implementation(_config: DateRangePickerConfig): ReturnType<DocsTranslation<DateRangePickerConfig>['implementation']> {
  return {
    react: {
      explanation: 'Logik der Zeitraumauswahl und ein per Tastatur bedienbares Raster. Daten sind ganzzahlige Tagesnummern (UTC), sodass die Darstellung deterministisch ist.',
      notes: [
        'In der Produktion die Zusammenfassung mit Intl.DateTimeFormat formatieren, zum Beispiel mit formatRange(), und in einer Live-Region mit aria-live="polite" ansagen.',
        'In einem echten Produkt das Panel mit der Popover API oder einem <dialog> rendern, damit es nicht von Vorfahren abgeschnitten wird.',
      ],
    },
    html: {
      label: 'Native Ausgangslösung',
      explanation: 'Der einfachste barrierefreie Einstieg: zwei native Datumsfelder. Das Attribut min verhindert, dass das Ende vor dem Start liegt.',
    },
  }
}

function prompt(config: DateRangePickerConfig): string {
  return `Baue eine Zeitraumauswahl für ein Analytics-Dashboard in React und TypeScript.

Behandle den 18. Dezember 2026 als „heute“, damit die Demo deterministisch ist. Ein Button mit der Beschriftung „Berichtszeitraum“ zeigt den übernommenen Zeitraum (zum Beispiel „12. Dez. – 18. Dez. 2026“) und öffnet ein nicht modales Dialog-Panel (role="dialog", aria-expanded und aria-controls am Button). Halte das Panel innerhalb seines Containers (kein Portal, keine feste Positionierung).

Kalender: Zeige ${config.visibleMonths} ${config.visibleMonths > 1 ? 'Monate nebeneinander' : 'Monat'} mit Buttons für den vorherigen und den nächsten Monat; Wochen beginnen am ${config.weekStart === 'monday' ? 'Montag' : 'Sonntag'}. Setze das Raster als Tabelle mit role="grid", Spaltenköpfen mit abbr und einem Button in jeder role="gridcell" um. Daten sind ganzzahlige UTC-Tagesnummern; verwende nie Arithmetik in Ortszeit.

Auswahl: Der erste Klick oder Enter setzt den Start. ${config.previewHover ? 'Solange das Ende offen ist, malt Hovern (und der Tastaturfokus) ein Vorschauband vom Start bis zu diesem Tag.' : 'In dieser Konfiguration gibt es keine Hover-Vorschau.'} Der zweite Klick setzt das Ende; ein Klick auf ein Datum vor dem Start beginnt den Zeitraum neu. Endpunkte sind gefüllte Kreise, die Tage dazwischen erhalten ein durchgehendes Band. Jeder Tag hat einen zugänglichen Namen wie „Montag, 4. Januar 2027, Beginn des ausgewählten Zeitraums“. Zeige „Ausgewählter Zeitraum: 4. – 11. Januar 2027 · 8 Tage“ als Text und sage es in einer Live-Region mit aria-live="polite" an.

${config.showPresets ? 'Schnellauswahl: „Letzte 7 Tage“, „Letzte 30 Tage“, „Dieser Monat“ und „Nächste 7 Tage“ setzen beide Daten auf einmal; der passende Button wird mit aria-pressed markiert.' : 'In dieser Konfiguration gibt es keine Schnellauswahl.'}

Tastatur (WAI-ARIA APG Date Picker): ein Tab-Stopp im Raster mit Roving Tabindex; Pfeiltasten bewegen um einen Tag oder eine Woche; Pos1 und Ende springen zum ersten und letzten Tag der Woche; Bild auf und Bild ab wechseln den Monat (mit Umschalt das Jahr); Enter oder Leertaste wählen aus; Esc schließt das Panel und gibt den Fokus an den Button zurück. „Übernehmen“ überträgt den Zeitraum und schließt das Panel; „Löschen“ setzt ihn zurück.

Gestaltung: ein abgerundetes Popover mit weichem Schatten, Tageszellen von 32 px, ein dezentes Akzentband, Endpunkte in der Primärfarbe und ein sichtbarer Fokusring. Blende das Panel über 200 ms ein und lasse es dabei hineingleiten; bei prefers-reduced-motion nur opacity.`
}

export { documentation, implementation, prompt }
