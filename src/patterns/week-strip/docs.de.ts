import type { DocsTranslation } from '@/registry/localize'
import type { WeekStripConfig } from './index'

const documentation: DocsTranslation<WeekStripConfig>['documentation'] = {
  overview: {
    whatItIs:
      'Eine Wochenleiste ist eine kompakte Datumsauswahl, die die sieben Tage einer Woche in einer Reihe zeigt, wie in der Tagesansicht mobiler Kalender-Apps. Jeder Tag zeigt den Buchstaben seines Wochentags, seine Zahl und einen Punkt, wenn es Einträge gibt; der ausgewählte Tag ist hervorgehoben, und seine Einträge erscheinen unter der Leiste.',
    howItWorks:
      'Die Leiste rendert die aktuelle Woche zwischen ihren beiden Nachbarn, die direkt außerhalb des sichtbaren Bereichs warten. Beim Ziehen bewegen sich alle drei mit dem Zeiger; beim Loslassen schiebt ein Ziehen über die Schwelle (oder ein schnelles Wischen) die benachbarte Woche herein, ein kürzeres Ziehen federt zurück. Buttons für die vorherige und nächste Woche wechseln die Woche mit einem Klick, und ein Heute-Button führt zur aktuellen Woche und zum heutigen Tag zurück. Der ausgewählte Tag ist mit einer Markierung hervorgehoben, die zum neuen Tag gleitet. Per Tastatur bilden die Tage einen Tab-Stopp: Die Pfeiltasten bewegen um einen Tag und laufen in die benachbarte Woche weiter, Bild auf und Bild ab springen um eine Woche, Pos1 und Ende zum ersten und letzten Tag der Woche.',
    trigger: 'Tippen auf einen Tag, seitliches Ziehen der Leiste, die Buttons für die vorherige und nächste Woche, der Heute-Button oder Pfeiltasten, Bild auf/ab und Pos1/Ende auf einem fokussierten Tag.',
    whyUseful:
      'Sie hält den Datumsbezug mit einem Bruchteil der Höhe eines Monatskalenders sichtbar, sodass der Inhalt des gewählten Tages (eine Agenda, eine Liste von Buchungen, ein Trainingsprotokoll) den meisten Platz bekommt. Benachbarte Tage sind einen Tipp entfernt, benachbarte Wochen ein Wischen.',
    userExperience:
      'Die Leiste verhält sich wie ein physisches Band: Sie folgt dem Finger, wechselt zur nächsten Woche, wenn sie weit genug gezogen wird, und gleitet zurück, wenn man früh loslässt. Die Markierung wandert mit der Auswahl, sodass das Auge der Änderung folgt, und die Monatsbeschriftung darüber nennt immer den Monat (oder beide Monate) der sichtbaren Woche.',
    commonlyUsed: ['Mobile Kalender- und Agenda-Apps', 'Termin- und Buchungs-Apps', 'Fitness- und Gewohnheits-Tracker', 'Planungs-Tools für Mahlzeiten und Schichten'],
  },
  technical: {
    animationProperties: [
      'transform: translate3d() des Tracks für das Ziehen, den Wochenwechsel und das Zurückfedern',
      'transform: translateX() der Markierung und, in Gegenrichtung, ihrer invertierten Kopie',
      'background-color der Markierung (heute oder ein anderer Tag)',
      'opacity für den Wechsel bei reduzierter Bewegung',
    ],
    implementationTechniques: [
      'Drei Wochen nebeneinander gerendert (vorherige, aktuelle, nächste); nur die aktuelle ist im Barrierefreiheitsbaum, die Nachbarn sind aria-hidden und inert',
      'Pointer Events mit Pointer Capture, sobald sich der Zeiger bewegt hat, und touch-action: pan-y, damit waagerechtes Ziehen bei der Leiste ankommt und senkrechtes Scrollen weiter funktioniert',
      'Beim Loslassen entscheiden eine Abstandsschwelle und eine Wischgeschwindigkeit, ob die Woche wechselt; eine Totzone von 4 px verhindert, dass Tippen zum Ziehen wird',
      'Die neue Woche wird sofort gerendert und von dem Versatz aus animiert, an dem das Ziehen endete (ein Gleiten im Stil von FLIP mit Element.animate()), sodass das Loslassen nie springt',
      'Die Markierung ist ein beschnittenes Fenster auf eine invertierte Kopie der Reihe: Fenster und Kopie bewegen sich in Gegenrichtung, sodass der helle Text darin ausgerichtet bleibt, während das Fenster gleitet',
      'Daten als ganzzahlige UTC-Tagesnummern; Beschriftungen mit Intl.DateTimeFormat, Zeiträume mit formatRange()',
      'role="grid" mit einer Zeile, aria-selected an den Zellen und Roving Tabindex an den Tages-Buttons',
    ],
    suggestedTiming: 'Etwa 250 – 400 ms für den Wochenwechsel und die Markierung; etwa 250 ms für das Zurückfedern. Während des Ziehens folgt die Leiste dem Zeiger ohne Verzögerung.',
    suggestedEasing: 'Ein kräftiges Ease-out wie cubic-bezier(0.22, 1, 0.36, 1) für das Gleiten und die Markierung; ein leichtes Überschwingen wie cubic-bezier(0.34, 1.36, 0.64, 1) für das Zurückfedern; kein Easing beim Ziehen.',
    performance: [
      'Den Zieh-Versatz direkt in style.transform des Tracks schreiben statt in React-State, sodass eine Zeigerbewegung ein einziges Element ändert und nichts rendert.',
      'Nur transform und opacity animieren. Die Leiste hat eine feste Höhe, sodass sich der Inhalt darunter beim Wochenwechsel nie verschiebt.',
      'Ob ein Tag Einträge hat, in einem Set oder einer Map nach Tag nachschlagen, statt für jede der 21 Zellen alle Einträge zu durchsuchen.',
    ],
    accessibility: [
      'Ziehen darf nicht der einzige Weg sein, die Woche zu wechseln (WCAG 2.5.7 Dragging Movements): Buttons für die vorherige und nächste Woche sowie Tastaturnavigation anbieten.',
      'Die Tage zu einem Tab-Stopp mit Roving Tabindex machen. Pfeiltasten bewegen um einen Tag und laufen in die nächste oder vorherige Woche weiter, Bild auf und Bild ab springen um eine Woche, Pos1 und Ende zum ersten und letzten Tag der Woche, nach dem Vorbild des Datumsrasters im Date-Picker-Beispiel des APG.',
      'Jedem Tag einen vollständigen zugänglichen Namen geben (Wochentag, Datum, Jahr, „heute“, Anzahl der Termine): Der einzelne Buchstabe des Wochentags ist mehrdeutig (D, M, S). Die sichtbare Tageszahl in diesem Namen behalten (WCAG 2.5.3 Label in Name). Die Buchstaben der Wochentage außerhalb der Tages-Buttons zeichnen, in einer vor assistiven Technologien verborgenen Ebene (aria-hidden), weil jeder Name den Wochentag ausschreibt.',
      'Einen Wochenwechsel in einer Live-Region mit aria-live="polite" ansagen („Woche vom 21. – 27. Dezember 2026“), denn das Gleiten selbst ist ohne Sehen nicht wahrnehmbar.',
      'Heute mit aria-current="date" und im Text der Agenda-Überschrift kennzeichnen, nicht allein über Farbe.',
      'Den Heute-Button fokussierbar lassen, während heute angezeigt wird (aria-disabled statt disabled), damit der Tastaturfokus beim Drücken nicht verloren geht.',
    ],
  },
  bestPractices: {
    whenToUse: [
      'Der Inhalt eines Tages zählt am meisten, und benachbarte Tage werden oft gewählt (Agenda, Buchungen, Trainings)',
      'Kleine Bildschirme oder schmale Panels, in denen ein Monatskalender diesen Inhalt aus dem Blick schieben würde',
      'Tage tragen einen einfachen Zustand, der in einen Punkt passt (hat Einträge, erledigt, verfügbar)',
    ],
    whenNotToUse: [
      'Weit entfernte Daten wie ein Geburtsdatum oder ein Archivmonat: eine Datumsauswahl oder ein getipptes Datum verwenden',
      'Auswahl eines Zeitraums über mehrere Tage: eine Zeitraumauswahl verwenden',
      'Ansichten, die alle Wochen eines Monats auf einen Blick vergleichen',
    ],
    recommendedBehavior: [
      'Die Leiste dem Zeiger eins zu eins folgen lassen und erst beim Loslassen entscheiden',
      'Eine Schwelle wählen, die groß genug ist, dass ein Tippen nie die Woche wechselt, und zusätzlich ein schnelles Wischen akzeptieren',
      'Die neue Woche von der Seite hereingleiten lassen, von der sie kommt: spätere Wochen von rechts, frühere von links',
      'Die Monatsbeschriftung synchron halten und beide Monate nennen, wenn eine Woche über zwei Monate reicht',
      'Ein Heute-Bedienelement anbieten, das zur aktuellen Woche und zum heutigen Tag zurückführt',
      'Die Höhe der Leiste fest halten, damit der Inhalt darunter nie springt',
    ],
    commonMistakes: [
      'Die Woche bei jeder kleinen waagerechten Bewegung wechseln, sodass Tippen auf Tage zu versehentlichem Wischen wird',
      'Wischen zum einzigen Weg für den Wochenwechsel machen, ohne Buttons und ohne Tastaturunterstützung',
      'Jeden Tag zu einem Tab-Stopp machen oder die Pfeiltasten an den Enden der Woche anhalten lassen',
      'In der Beschriftung nur einen Monat nennen, obwohl die Woche über zwei Monate reicht',
      'Date-Arithmetik in Ortszeit für Tage verwenden, was Daten rund um Sommerzeitumstellungen verschiebt',
      'left oder width statt transform animieren, was in jedem Frame das Layout neu berechnet',
    ],
    mobile: [
      'touch-action: pan-y auf die Leiste setzen, damit die Seite weiter senkrecht scrollt, während waagerechtes Ziehen die Woche wechselt.',
      'Die ganze Spalte (Buchstabe, Zahl und Punkt) zum Tippziel machen statt nur die Zahl.',
    ],
    reducedMotion:
      'Bei reduzierter Bewegung wechseln die Wochen ohne Gleiten (mit einer kurzen Überblendung von 120 ms), die Markierung springt sofort zum neuen Tag, und ein früh losgelassenes Ziehen kehrt ohne Federn zurück. Das Ziehen selbst folgt weiter dem Zeiger, weil die Person diese Bewegung steuert.',
  },
  useCases: [
    { context: 'Kalender', example: 'Die Tagesansicht eines Teamkalenders: oben die Woche, darunter die Termine des gewählten Tages.' },
    { context: 'Buchung', example: 'Den Tag eines Termins wählen, bevor die freien Zeiten dieses Tages aufgelistet werden.' },
    { context: 'Fitness', example: 'Ein Trainingsprotokoll, in dem Punkte die Tage mit abgeschlossenem Training markieren.' },
  ],
  interpretationNote:
    '„Week Strip“ (Wochenleiste) ist ein beschreibender Name; Produkte und Bibliotheken sprechen auch von Calendar Strip, horizontalem Kalender oder Wochenansicht. Dieser Eintrag zeigt die blätternde Form: eine Woche auf einmal, Wischen zur benachbarten Woche und eine gleitende Auswahl. Manche Apps scrollen die Tage stattdessen fortlaufend.',
}

function implementation(_config: WeekStripConfig): ReturnType<DocsTranslation<WeekStripConfig>['implementation']> {
  return {
    react: {
      explanation:
        'Eine kontrollierte Wochenleiste: Die Elternkomponente verwaltet den ausgewählten Tag und die Einträge. Drei Wochen werden gerendert; das Ziehen bewegt den Track direkt, und ein Wochenwechsel lässt die neue Woche von dort hereingleiten, wo das Ziehen endete. Zusammen mit dem Stylesheet im CSS-Tab verwenden.',
      notes: [
        'Kontrolliert einsetzen: const [day, setDay] = useState(() => toDay(new Date())), dann <WeekStrip selected={day} onSelect={setDay} countEntries={(d) => entriesByDay.get(d)?.length ?? 0} /> und darunter die Einträge von day rendern.',
        'Die sichtbaren und angesagten Texte („Today“, „Week of …“, „no events“) mit dem Rest der Oberfläche übersetzen; die Datumsangaben folgen über Intl.DateTimeFormat bereits dem Gebietsschema.',
        'Mit Pointer Capture landet der Klick nach dem Ziehen auf der Leiste, nicht auf einem Tag; die Klick-Sperre deckt Browser ab, die ihn trotzdem an den Tag liefern.',
      ],
    },
    css: {
      explanation: 'Das Stylesheet zur Komponente: ein Viewport mit fester Höhe, der die benachbarten Wochen abschneidet, und die beschnittene Markierung mit ihrer invertierten Kopie.',
    },
  }
}

function prompt(config: WeekStripConfig): string {
  const weekStart = config.weekStart === 'monday' ? 'Montag' : 'Sonntag'
  return `Baue eine Wochenleiste (Week Strip) in React und TypeScript: eine waagerechte Reihe mit den sieben Tagen einer Woche, wie in der Tagesansicht eines mobilen Kalenders, mit der Agenda des ausgewählten Tages darunter.

Aufbau: eine Kopfzeile mit der Monatsbeschriftung, ${config.showWeekNumber ? 'der Kalenderwoche nach ISO 8601 (bei einer Woche ab Sonntag die Woche ihres Montags), ' : ''}einem Button „Heute“ sowie Buttons für die vorherige und nächste Woche. Darunter eine Leiste mit fester Höhe (etwa 64 px) und sieben gleich breiten Spalten ab ${weekStart}; jede Spalte zeigt den schmalen Wochentagsnamen, die Tageszahl${config.showDots ? ' und einen kleinen Punkt, wenn der Tag Einträge hat' : ''}. Buchstabe und Zahl von heute erscheinen in der Akzentfarbe. Die Monatsbeschriftung nennt beide Monate, wenn die Woche über zwei Monate reicht („Nov. – Dez. 2026“, „Dez. 2026 – Jan. 2027“); verwende Intl.DateTimeFormat und formatRange().

Auswahl: Der ausgewählte Tag ist mit einer kapselförmigen Markierung hervorgehoben, die in ${config.slideDuration} ms mit cubic-bezier(0.22, 1, 0.36, 1) zum neuen Tag gleitet. Baue sie als beschnittenes Fenster (eine Spalte breit, clip-path: inset(2px 12% round 16px), pointer-events: none) auf eine invertierte Kopie der Reihe, die sich in Gegenrichtung bewegt, damit der helle Text darin ausgerichtet bleibt, während das Fenster gleitet. Die Agenda darunter zeigt die Einträge des ausgewählten Tages oder einen ruhigen leeren Zustand.

Wochen: Rendere die vorherige, aktuelle und nächste Woche nebeneinander; nur die aktuelle ist im Barrierefreiheitsbaum (die anderen sind aria-hidden und inert). Das Ziehen der Leiste (Pointer Events, Pointer Capture, touch-action: pan-y, eine Totzone von 4 px; erfasse den Zeiger erst danach, damit ein Tippen weiter den Tag-Button erreicht) bewegt den Track mit dem Zeiger, indem transform direkt geschrieben wird. Beim Loslassen wechselt ein Ziehen von mindestens ${config.dragThreshold} px oder ein schnelles Wischen (etwa 0,45 px/ms in Zieh-Richtung) die Woche; ein kürzeres Ziehen federt mit leichtem Überschwingen zurück. Ein Wochenwechsel rendert die neue Woche sofort und lässt sie mit Element.animate() in ${config.slideDuration} ms von dort hereingleiten, wo das Ziehen endete. Wähle nach dem Ziehen oder einem Wochen-Button ${config.swipeSelects === 'first-day' ? 'den ersten Tag der neuen Woche' : 'denselben Wochentag in der neuen Woche'} aus. „Heute“ führt zur aktuellen Woche und zum heutigen Tag zurück; solange heute ausgewählt ist, bleibt der Button mit aria-disabled fokussierbar. Unterdrücke den Klick, der auf ein Ziehen folgen kann.

Tastatur und Semantik: role="grid" mit einer role="row", aria-selected an den Elementen mit role="gridcell" und ein Button pro Tag mit Roving Tabindex (nur der ausgewählte Tag ist per Tab erreichbar). Rechts- und Linkspfeil bewegen um einen Tag und laufen in die nächste oder vorherige Woche weiter, Bild ab und Bild auf springen um eine Woche, Pos1 und Ende zum ersten und letzten Tag der Woche; die Auswahl folgt dem Fokus. Jeder Tag hat einen vollständigen zugänglichen Namen („Freitag, 18. Dezember 2026, heute, 3 Termine“), und heute hat aria-current="date". Der sichtbare Text eines Tages-Buttons ist seine Zahl, die in diesem Namen vorkommt; zeichne die Buchstaben der Wochentage in einer Ebene mit aria-hidden über den Tagen, außerhalb der Buttons. Sage Wochenwechsel in einer Live-Region mit aria-live="polite" an („Woche vom 21. – 27. Dezember 2026“). Zeige einen sichtbaren Fokusring.

Daten sind ganzzahlige UTC-Tagesnummern (Tage seit dem 1. 1. 1970), nie Arithmetik in Ortszeit. Bei prefers-reduced-motion: reduce wechsle die Wochen mit einer Überblendung von 120 ms statt zu gleiten, bewege die Markierung ohne Übergang und lasse das Zurückfedern weg; das Ziehen folgt weiter dem Zeiger. Animiere nur transform, opacity und background-color.`
}

export { documentation, implementation, prompt }
