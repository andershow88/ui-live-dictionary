import type { DocsTranslation } from '@/registry/localize'
import type { MonthYearPickerConfig } from './index'

const documentation: DocsTranslation<MonthYearPickerConfig>['documentation'] = {
  overview: {
    whatItIs:
      'Eine Monats- und Jahresauswahl ist ein Kalender mit drei Ebenen: Tage, Monate und Jahre. Die Überschrift jeder Ebene öffnet die nächstgrößere, und die Wahl einer Zelle öffnet wieder die feinere, sodass sich Jahrzehnte in wenigen Schritten überbrücken lassen. Als Monatsauswahl endet sie auf der Monatsebene, etwa für einen Berichtsmonat.',
    howItWorks:
      'Die Tagesansicht zeigt einen Monat. Ihre Überschrift („Dezember 2026“) ist ein Button, der zu einem Raster mit den zwölf Monaten dieses Jahres wechselt; die Überschrift des Monatsrasters („2026“) wechselt zu einer Seite mit Jahren. Die Pfeile neben der Überschrift blättern auf der aktuellen Ebene: um einen Monat, ein Jahr oder einen Block von Jahren. Die Wahl eines Jahres führt zurück zu seinen Monaten, die Wahl eines Monats zu seinen Tagen, und die Wahl eines Tages schließt die Auswahl ab. Ein kurzer Zoom, verankert an dem Monat oder Jahr, das zwei Ebenen verbindet, zeigt die Richtung jedes Wechsels. Jedes Raster ist ein einziger Tab-Stopp: Pfeiltasten bewegen den Fokus, Bild auf und Bild ab blättern, Enter geht eine Ebene tiefer und Esc eine Ebene höher.',
    trigger: 'Klick auf die Kalenderüberschrift oder auf eine Monats- oder Jahreszelle; im Raster Enter, Esc, Bild auf und Bild ab.',
    whyUseful:
      'Monatspfeile genügen für nahe Daten, machen aus einem Geburtsdatum aber Hunderte Klicks. Das Herauszoomen verringert das auf eine Handvoll: In der Demo braucht der 14. März 1988 ab Dezember 2026 acht Klicks bei zwölf Jahren pro Seite und 466 mit Pfeilen, die jeweils einen Monat weitergehen. Wird nur ein Monat gebraucht, ist die Monatsebene allein das natürliche Bedienelement.',
    userExperience:
      'Der Kalender verhält sich wie eine Karte: Die Ansicht zoomt heraus, um mehr Zeit zu zeigen, und zoomt dort wieder hinein, wohin man zeigt. Der aktuelle Monat und das aktuelle Jahr bleiben auf jeder Ebene markiert, ebenso der gewählte, sodass die Orientierung erhalten bleibt.',
    commonlyUsed: ['Felder für das Geburtsdatum in Registrierungs- und Identitätsformularen', 'Auswahl des Monats für Berichte und Kontoauszüge', 'Filter in Archiven und Verläufen', 'Kalenderkomponenten mit Monats- und Jahresansicht'],
  },
  technical: {
    animationProperties: ['transform: scale() an der ankommenden und der abgehenden Ebene', 'opacity für die Überblendung', 'transform-origin an der Monats- oder Jahreszelle, die die beiden Ebenen verbindet'],
    implementationTechniques: [
      'Ein einziges Cursor-Datum steuert alle Ebenen: Das Tagesraster zeigt dessen Monat, das Monatsraster dessen Jahr, das Jahresraster dessen Seite mit Jahren; ein Ebenenwechsel behält den Cursor bei',
      'Seiten mit Jahren an Vielfachen der Seitengröße ausgerichtet (bei zwölf: 2016 – 2027), sodass ein Jahr immer auf derselben Seite erscheint',
      'Tages-, Monats- und Jahresraster mit role="grid", Roving Tabindex, aria-selected an den Zellen und aria-current="date" an heute, dem aktuellen Monat und dem aktuellen Jahr',
      'Die abgehende Ebene bleibt für die Dauer des Zooms als inerte Kopie mit aria-hidden erhalten und wird an seinem Ende entfernt',
      'Element.animate() für den Zoom, abgebrochen, sobald der nächste Ebenenwechsel beginnt',
      'Eine Live-Region mit aria-live="polite", die „Monate im Jahr 1988“, „Jahre 1980 bis 1991“ und das gewählte Datum ansagt',
      'Daten als ganzzahlige Tagesnummern in UTC; beim Springen um Monate oder Jahre bleibt der Tag erhalten, wo es ihn gibt, und wird sonst begrenzt (31. Januar + 1 Monat = 28. Februar)',
    ],
    suggestedTiming: 'Etwa 200 – 300 ms pro Ebenenwechsel: lang genug, um die Richtung zu zeigen, kurz genug, um niemanden aufzuhalten, der zweimal hintereinander herauszoomt.',
    suggestedEasing: 'Eine abbremsende Kurve wie cubic-bezier(0.2, 0, 0, 1) für beide Ebenen; die abgehende Ebene endet früher (bei etwa 70 % der Dauer), damit die beiden nicht konkurrieren.',
    performance: [
      'Eine Ebene hat höchstens 42 Zellen; sie bei jedem Tastendruck neu zu rendern ist günstig.',
      'Nur transform und opacity animieren, nie Breite, Höhe oder Schriftgröße des Rasters.',
      'Die abgehende Kopie entfernen, sobald ihre Animation endet, damit nur ein Raster im DOM bleibt.',
    ],
    accessibility: [
      'Dem Überschrift-Button einen Namen geben, der seine Wirkung nennt und seinen sichtbaren Text enthält, zum Beispiel „Dezember 2026, Monat wählen“.',
      'Jedes Raster zu einem Tab-Stopp mit Pfeiltasten machen. Bild auf und Bild ab blättern, Enter geht eine Ebene tiefer und Esc eine höher; das Tagesraster folgt dem Date Picker des APG (Umschalt + Bild auf / Bild ab für das Jahr).',
      'Nach einem Ebenenwechsel den Fokus in das neue Raster setzen, auf die Zelle, die der vorherigen Position entspricht: denselben Monat, dasselbe Jahr.',
      'Die Ebene und den sichtbaren Zeitraum in einer Live-Region mit aria-live="polite" ansagen und die Auswahl als vollständiges Datum.',
      'Heute, den aktuellen Monat und das aktuelle Jahr mit aria-current="date" markieren und die Auswahl mit aria-selected; die aktuelle Zelle erhält zusätzlich einen Ring und fette Schrift, damit Farbe nicht das einzige Signal ist.',
      'Daten außerhalb des erlaubten Bereichs mit dem Attribut disabled versehen und den Tastaturfokus innerhalb des Bereichs halten.',
    ],
    compatibility: [
      'Das native <input type="month"> liefert einen Wert im Format YYYY-MM, doch MDN beschreibt die Unterstützung als begrenzt: Brauchbare Umsetzungen gibt es in Chromium-basierten Browsern und mobilen Browsern, anderswo fällt es auf ein Textfeld zurück. Eine eigene Monatsebene verhält sich in jedem Browser gleich.',
      'Element.animate() ist laut MDN Baseline „widely available“; trotzdem darauf prüfen und die Ebenen ohne Animation wechseln, wo es fehlt.',
    ],
  },
  bestPractices: {
    whenToUse: [
      'Daten, die Jahre entfernt liegen können: Geburtsdaten, Eintrittsdaten, Archivmonate',
      'Ein Monat oder ein Jahr ist die eigentliche Eingabe (ein Berichtsmonat, ein Geschäftsjahr)',
      'Ein Kalender ist bereits die gewohnte Eingabe, und es werden sowohl nahe als auch ferne Daten gebraucht',
    ],
    whenNotToUse: [
      'Das genaue Datum ist bekannt und schneller eingetippt: zusätzlich ein segmentiertes Datumsfeld oder ein Textfeld anbieten',
      'Es kommen nur nahe Daten infrage (nächste Woche): Die Tagesansicht mit Monatspfeilen genügt',
      'Ein Ablaufdatum einer Karte: Zwei kurze Felder für Monat und Jahr sind schneller als jeder Kalender',
    ],
    recommendedBehavior: [
      'Die Überschrift klickbar aussehen lassen (ein Chevron) und nach ihrer Wirkung benennen',
      'Das Cursor-Datum über alle Ebenen beibehalten, damit Heraus- und wieder Hineinzoomen an dieselbe Stelle zurückführt',
      'Den aktuellen und den gewählten Monat und das jeweilige Jahr auf jeder Ebene markieren',
      'Daten außerhalb des erlaubten Bereichs sperren statt ausblenden und den Pfeil sperren, der nur dorthin führen würde',
      'Ein Geburtsdatum auf der Jahresebene öffnen oder Tippen anbieten, wenn die typische Antwort Jahrzehnte zurückliegt',
    ],
    commonMistakes: [
      'Eine Überschrift, die wie einfacher Text aussieht, sodass niemand die Monats- und Jahresebene entdeckt',
      'Eine Jahresliste, die durch ein Jahrhundert scrollt statt zu blättern, was mit dem Zeiger langsam und für Screenreader lang ist',
      'Den Cursor beim Ebenenwechsel verlieren, sodass der Fokus auf der ersten Zelle landet',
      'Die Größe des Rasters animieren, sodass das Panel springt und sich das Layout verschiebt',
      'Monate mit Date-Arithmetik in Ortszeit weiterschalten, was rund um Sommerzeitumstellungen und am Monatsende Tage überspringt oder wiederholt',
    ],
    mobile: [
      'Die Monats- und Jahreszellen groß genug für einen Finger machen und den Überschrift-Button in Reichweite des Daumens halten.',
      'Auf kleinen Bildschirmen ein Geburtsdatum eher auf der Jahresebene öffnen: Jede gesparte Ebene ist ein gesparter Tipp.',
    ],
    reducedMotion:
      'Bei reduzierter Bewegung wechseln die Ebenen sofort, ohne Skalierung. Die Überschrift ändert sich, und die neue Ebene und ihr Zeitraum werden angesagt, sodass der Wechsel wahrnehmbar bleibt.',
  },
  useCases: [
    { context: 'Registrierungs- und Identitätsformulare', example: 'Ein Geburtsdatum vor Jahrzehnten mit wenigen Klicks eingeben.' },
    { context: 'Reporting', example: 'Den Monat eines Kontoauszugs oder Berichts wählen, ohne Tag.' },
    { context: 'Archive', example: 'Zu den Beiträgen oder Rechnungen eines Monats vor Jahren springen.' },
  ],
  interpretationNote:
    '„Month and Year Picker“ bezeichnet sowohl eine eigenständige Monatsauswahl als auch die Monats- und Jahresansichten eines Kalenders. Dieser Eintrag zeigt beides: den Kalender, der auf Monate und Jahre herauszoomt, und (mit „Auswahl von: Monat“) die Monatsauswahl, die auf der Monatsebene endet.',
}

function implementation(config: MonthYearPickerConfig): ReturnType<DocsTranslation<MonthYearPickerConfig>['implementation']> {
  const monthMode = config.granularity === 'month'
  return {
    react: {
      explanation:
        'Ein Kalender mit Tages-, Monats- und Jahresebene, einem Cursor-Datum für alle, dem Tastaturmodell für Raster nach APG, einer Live-Region mit aria-live="polite" und dem Zoom zwischen den Ebenen. Daten sind ganzzahlige Tagesnummern in UTC; heute wird aus der Uhr der Nutzer gelesen.',
      notes: [
        'Den gewählten Wert außerhalb des Kalenders zusätzlich als Text zeigen („14. März 1988“) und den Kalender in einem Dialog oder Popover halten, wenn er sich von einem Feld aus öffnet.',
        monthMode
          ? 'In dieser Konfiguration schließt die Wahl eines Monats die Auswahl ab; der gewählte Wert ist der erste Tag dieses Monats (als YYYY-MM speichern).'
          : "Um ein Geburtsdatum näher an der Antwort zu öffnen, den Kalender auf der Jahresebene starten: useState<Level>('year').",
      ],
    },
    css: {
      explanation: 'Die feste Fläche, die sich beide Ebenen während des Zooms teilen, die Raster und die Markierungen für heute, den aktuellen Monat und das aktuelle Jahr sowie die Auswahl.',
    },
    html: {
      label: 'Natives Monatsfeld',
      explanation: monthMode
        ? 'Für einen einzelnen Monat ist das native Monatsfeld der einfachste Einstieg, wo Browser es unterstützen; anderswo fällt es auf ein Textfeld zurück, daher das Format YYYY-MM prüfen.'
        : 'Das native Monatsfeld als einfacher Einstieg für die Monatsebene; für ein vollständiges Geburtsdatum ist ein Text- oder segmentiertes Feld die native Alternative.',
    },
  }
}

function prompt(config: MonthYearPickerConfig): string {
  const monthMode = config.granularity === 'month'
  const per = config.yearsPerPage
  const start = Math.floor(2026 / per) * per
  return `Baue eine Monats- und Jahresauswahl in React und TypeScript: einen Kalender, der von Tagen auf Monate und Jahre herauszoomt.

Ebenen: ${monthMode ? 'Dies ist eine Monatsauswahl, es gibt also keine Tagesebene. Sie öffnet bei den zwölf Monaten des aktuellen Jahres; die Wahl eines Monats schließt die Auswahl ab (als YYYY-MM speichern).' : 'Die Tagesansicht zeigt einen Monat (Wochen beginnen am Montag). Ihre Überschrift („Dezember 2026“) ist ein Button, der ein Raster mit den zwölf Monaten dieses Jahres öffnet.'} Die Überschrift des Monatsrasters („2026“) öffnet eine Seite mit ${per} Jahren, ausgerichtet an Vielfachen von ${per} (zum Beispiel ${start} – ${start + per - 1}). Die Wahl eines Jahres führt zurück zu seinen Monaten${monthMode ? '' : ', die Wahl eines Monats zu seinen Tagen, und die Wahl eines Tages wählt ihn aus'}. Pfeil-Buttons neben der Überschrift blättern auf der aktuellen Ebene: ${monthMode ? '' : 'um einen Monat, '}um ein Jahr oder um ${per} Jahre. Gib der Überschrift einen Chevron und einen Namen, der ihre Wirkung nennt („Dezember 2026, Monat wählen“).

Verwende ein einziges Cursor-Datum für alle Ebenen: Das Monatsraster zeigt das Jahr des Cursors, das Jahresraster dessen Seite, und ein Ebenenwechsel behält den Cursor bei, sodass Heraus- und wieder Hineinzoomen an dieselbe Stelle zurückführt. Markiere heute, den aktuellen Monat und das aktuelle Jahr mit aria-current="date" und einem Ring sowie den gewählten Tag, Monat und das gewählte Jahr auf jeder Ebene mit aria-selected und einem gefüllten Hintergrund.${config.limitPast ? ' Nur die Vergangenheit ist erlaubt (ein Geburtsdatum): Tage, Monate und Jahre nach heute sind gesperrt, der Weiter-Pfeil ist auf der aktuellen Seite gesperrt, und der Tastaturfokus geht nie über heute hinaus.' : ' Zukünftige Daten sind erlaubt.'} Das früheste Datum ist der 1. Januar 1900.

Tastatur: Jedes Raster (role="grid") ist ein einziger Tab-Stopp mit Roving Tabindex. Pfeiltasten bewegen um eine Zelle und eine Zeile (im Tagesraster um einen Tag und eine Woche) und setzen sich an den Rändern auf der nächsten Seite fort; Pos1 und Ende springen an die Enden der Zeile (der Woche); Bild auf und Bild ab blättern (im Tagesraster um einen Monat, mit Umschalt um ein Jahr; im Monatsraster um ein Jahr; im Jahresraster um ${per} Jahre); Enter geht eine Ebene tiefer (oder wählt aus); Esc geht eine Ebene höher. Setze nach jedem Ebenenwechsel den Fokus auf die Zelle des Cursors im neuen Raster. Sage die Ebene und den sichtbaren Zeitraum („Monate im Jahr 1988“, „Jahre 1980 bis 1991“) und die Auswahl („Montag, 14. März 1988 ausgewählt“) in einer Live-Region mit aria-live="polite" an.

Bewegung: ${config.zoom ? `ein Zoom von ${config.duration} ms zwischen den Ebenen, nur mit transform und opacity, über Element.animate() und cubic-bezier(0.2, 0, 0, 1). Beim Aufsteigen schrumpft die neue Ebene von 1,22 auf 1, während die alte auf 0,82 schrumpft und ausblendet; beim Absteigen umgekehrt. Verankere beide an der Zelle des Monats oder Jahres, das die beiden Ebenen verbindet (transform-origin), halte die abgehende Ebene während der Animation als inerte Kopie mit aria-hidden in einer Fläche fester Größe mit overflow: hidden und brich die Animation ab, sobald der nächste Wechsel beginnt. Bei prefers-reduced-motion: reduce wechseln die Ebenen sofort.` : 'In dieser Konfiguration gibt es keinen Zoom: Die Ebenen wechseln sofort (auch bei prefers-reduced-motion).'}

Daten sind ganzzahlige Tagesnummern in UTC; verwende Intl.DateTimeFormat mit timeZone: 'UTC' für Monatsnamen und Beschriftungen und die Uhr der Nutzer nur, um heute zu bestimmen. Zeige den gewählten Wert als Text neben dem Kalender.`
}

export { documentation, implementation, prompt }
