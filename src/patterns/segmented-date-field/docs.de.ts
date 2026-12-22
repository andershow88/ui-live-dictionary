import type { DocsTranslation } from '@/registry/localize'
import type { SegmentedDateFieldConfig } from './index'
import { exampleOf } from './docs'

const ORDER_WORDS: Record<string, string> = { dmy: 'Tag, Monat, Jahr', mdy: 'Monat, Tag, Jahr', ymd: 'Jahr, Monat, Tag' }

const documentation: DocsTranslation<SegmentedDateFieldConfig>['documentation'] = {
  overview: {
    whatItIs:
      'Ein segmentiertes Datumsfeld zerlegt ein Datum in seine Teile (Tag, Monat und Jahr) und lässt Menschen jeweils einen Teil bearbeiten, ähnlich wie das Feld, das Browser für <input type="date"> zeichnen. Jeder Teil ist ein Spinbutton: Man kann hineintippen oder ihn mit den Pfeiltasten schrittweise ändern.',
    howItWorks:
      'Der Fokus liegt auf einem Segment. Ziffern sammeln sich darin, bis keine weitere Ziffer mehr passen kann: „3“ in einem Monat kann nur März sein und springt sofort weiter, während „1“ wartet, weil 10, 11 und 12 noch möglich sind; ein Tag wartet nach „3“ auf 30 oder 31. Pfeil nach oben und Pfeil nach unten ändern den Wert schrittweise (auf Wunsch umlaufend vom letzten zum ersten Wert), Bild auf und Bild ab machen größere Schritte, Pos1 und Ende springen an die Grenzen, Pfeil nach links und Pfeil nach rechts wechseln zwischen den Segmenten, die Rücktaste leert ein Segment und springt zurück, wenn es schon leer ist, und ein Trennzeichen wie „.“ schließt ein Segment vorzeitig ab. Sobald sich Monat oder Jahr ändern, wird der Tag mit der Länge dieses Monats verglichen und bei Bedarf begrenzt (aus dem 31. wird im April der 30., aus dem 29. im Februar eines Gemeinjahrs der 28.), mit einem sichtbaren und angesagten Hinweis. Darunter steht das vollständige Datum ausgeschrieben.',
    trigger: 'Fokussieren eines Segments per Klick oder Tab, dann Ziffern tippen oder Pfeiltasten drücken.',
    whyUseful:
      'Wer ein Datum kennt (aus einem Dokument, von einer Karte oder aus dem Gedächtnis), tippt es schneller ein, als sich durch einen Kalender zu bewegen. Feste Segmente beseitigen Mehrdeutigkeit im Format: Reihenfolge und Trennzeichen sind sichtbar, nur gültige Zeichen werden angenommen, und ein Datum, das es nicht gibt, lässt sich gar nicht erst eingeben, sodass hinterher kein Fehler zu beheben ist.',
    userExperience:
      'Wer „31“, „3“ und „2027“ tippt, füllt das Feld von links nach rechts, ohne Tab zu drücken. Das fokussierte Segment ist hervorgehoben, Platzhalter zeigen, was noch fehlt, und sobald das Datum vollständig ist, bestätigt eine Zeile wie „Mittwoch, 31. März 2027“, was verstanden wurde.',
    commonlyUsed: ['Native Datumsfelder in Desktop-Browsern', 'Felder für Geburtsdatum und Ablaufdatum von Dokumenten', 'Datumsfelder in Komponentenbibliotheken und Designsystemen', 'Buchungs-, Rechnungs- und Berichtsformulare, in denen das Datum schon bekannt ist'],
  },
  technical: {
    animationProperties: ['transform: translateY() und opacity eines Werts, der nach einem Schritt hereinrollt', 'opacity einer Hervorhebung hinter einem korrigierten Tag', 'border-color und box-shadow des Felds, solange ein Segment den Fokus hat'],
    implementationTechniques: [
      'Ein Element pro Segment mit role="spinbutton", tabindex="0", aria-valuenow, aria-valuemin, aria-valuemax und aria-valuetext („März“ oder „Leer“ für ein leeres Segment)',
      'Ein Ziffernpuffer für das fokussierte Segment: Eine Ziffer, die die Zahl nicht fortsetzen kann, beginnt eine neue, und das Segment ist vollständig, wenn es alle Ziffern hat oder das Zehnfache seines Werts das Maximum überschreitet',
      'Das Maximum des Tags folgt Monat und Jahr; eine Änderung von Monat oder Jahr begrenzt den Tag und hält die Korrektur fest',
      'Ein Jahr wird erst übernommen, wenn es vollständig ist oder verlassen wird, damit das Tippen von „2028“ den 29. Februar nicht beim Zwischenstand Jahr 2 begrenzt',
      'Reihenfolge der Segmente und Trennzeichen aus der Konfiguration oder aus Intl.DateTimeFormat.formatToParts() für das Gebietsschema der Nutzer',
      'Eine Live-Region mit aria-live="polite" für Korrekturen; das ausgeschriebene Datum ist mit aria-describedby an die Gruppe gebunden',
      'Die Tastaturlogik als reine Funktion von Zustand und Taste zum nächsten Zustand, ohne Timer',
    ],
    suggestedTiming: 'Etwa 150 – 200 ms für das Hereinrollen eines geänderten Werts; etwa 1 – 1,5 s, bis die Hervorhebung eines korrigierten Tags verblasst, damit sie bemerkt wird; etwa 280 ms für das Einblenden des ausgeschriebenen Datums.',
    suggestedEasing: 'ease-out, zum Beispiel cubic-bezier(0.22, 1, 0.36, 1), für das Rollen und das ausgeschriebene Datum; ease-out für die verblassende Hervorhebung.',
    performance: [
      'Drei kleine Elemente und ein paar Zahlen als Zustand: Ein Tastendruck rendert ein Feld neu.',
      'Die Logik rein und synchron halten; sie braucht keine Timer und ist leicht zu testen.',
      'Nur transform und opacity animieren, einmal pro Änderung; im Ruhezustand läuft nichts.',
    ],
    accessibility: [
      'Die Segmente mit role="group" und aria-labelledby auf die sichtbare Beschriftung gruppieren; jedes Segment benennen („Tag“, „Monat“, „Jahr“).',
      'aria-valuenow, aria-valuemin, aria-valuemax und aria-valuetext aktuell halten; bei einem leeren Segment aria-valuenow weglassen und „Leer“ in aria-valuetext angeben.',
      'Dem Tastaturmodell des Spinbuttons aus dem APG folgen: Pfeil nach oben und unten ändern den Wert, Bild auf und Bild ab machen größere Schritte, Pos1 und Ende setzen Minimum und Maximum.',
      'Die Korrektur eines anderen Segments (der Tag nach einem Monatswechsel) sagt der fokussierte Spinbutton nicht an: Sie in einer Live-Region mit aria-live="polite" ansagen und als Text zeigen.',
      'Das fokussierte Segment mit einer deutlichen Hervorhebung und das Feld mit einem Fokusring zeigen, auch wenn der Fokus nach dem automatischen Weiterspringen von selbst wandert.',
      'Jedes Segment als Tab-Stopp behalten wie bei nativen Datumsfeldern und Tastendrücke mit Strg, Alt oder Meta ignorieren, damit Tastenkürzel weiter funktionieren.',
    ],
    compatibility: [
      'Das native <input type="date"> zeigt das Datum im Format des Browser-Gebietsschemas, liefert seinen Wert aber immer als yyyy-mm-dd; sein Aussehen unterscheidet sich zwischen Browsern und Betriebssystemen.',
      'Elemente mit role="spinbutton" sind kein bearbeitbarer Text, daher zeigen Touchscreens für sie von selbst keine Tastatur. Ein eigenes segmentiertes Feld für Touch braucht bearbeitbare Segmente (zum Beispiel contenteditable mit inputmode="numeric") oder das native Datumsfeld.',
    ],
  },
  bestPractices: {
    whenToUse: ['Daten, die Menschen kennen oder abschreiben: Geburtsdatum, Ablaufdatum von Dokumenten und Karten', 'Formulare mit viel Tastaturarbeit, in denen Tippen schneller ist als ein Kalender', 'Wenn das Datumsformat für Menschen aus verschiedenen Ländern eindeutig sein muss'],
    whenNotToUse: [
      'Daten, die Menschen mit Blick auf einen Kalender wählen, etwa Termine oder Reisedaten (eine Datumsauswahl verwenden oder beides anbieten)',
      'Daten, die Menschen in Worten beschreiben („nächsten Freitag“)',
      'Touch-Oberflächen, in denen die Segmente keine Zifferntastatur öffnen würden',
    ],
    recommendedBehavior: [
      'Reihenfolge der Segmente und Trennzeichen aus dem Gebietsschema der Nutzer übernehmen oder die erwartete Reihenfolge deutlich zeigen',
      'Automatisch weiterspringen, wenn ein Segment nicht weiter wachsen kann, und ein Trennzeichen ein Segment vorzeitig abschließen lassen',
      'Einen unmöglichen Tag begrenzen, wenn sich Monat oder Jahr ändern, und das mitteilen',
      'Das vollständige Datum ausgeschrieben zeigen, damit 03/04 nicht falsch gelesen werden kann',
      'Ein leeres Segment beim Druck auf eine Pfeiltaste mit dem heutigen Wert beginnen',
    ],
    commonMistakes: [
      'Erst beim Absenden prüfen, nachdem ein unmögliches Datum wie der 31. April schon angenommen wurde',
      'Den Tag begrenzen, während das Jahr noch getippt wird, wodurch aus dem 29. Februar der 28. wird',
      'Nach jeder Ziffer weiterspringen, sodass „1“ in einem Monat weiterspringt, bevor 10, 11 oder 12 getippt werden können',
      'Nichts mitteilen, wenn ein anderes Segment den Tag ändert',
      'Die Reihenfolge Monat zuerst für alle fest einbauen',
    ],
    mobile: [
      'Sicherstellen, dass eine Zifferntastatur erscheint: ein bearbeitbares Segment mit inputmode="numeric" oder das native Datumsfeld.',
      'Jedes Segment mindestens 24 × 24 px groß halten und die Trennzeichen außerhalb der Touch-Ziele.',
    ],
    reducedMotion:
      'Ein geänderter Wert wird sofort ausgetauscht, statt hereinzurollen, und das ausgeschriebene Datum erscheint ohne Bewegung. Die Hervorhebung eines korrigierten Tags ist nur eine Farbänderung und bleibt erhalten, zusammen mit dem geschriebenen Hinweis.',
  },
  useCases: [
    { context: 'Reisen', example: 'Das Ablaufdatum eines Reisepasses von der Datenseite eingeben.' },
    { context: 'Registrierung', example: 'Ein Geburtsdatum, für das ein Kalender Dutzende Schritte durch die Jahre zurück bräuchte.' },
    { context: 'Finanzen', example: 'Das Datum eines Belegs oder einer Rechnung vom Papier abtippen.' },
  ],
  interpretationNote:
    'Für dieses Bedienelement gibt es keinen Standardnamen. „Segmented Date Field“ beschreibt, was es ist: ein Datumsfeld aus einzeln bearbeitbaren Segmenten. React Aria nennt seine Variante DateField, und Browser zeichnen für <input type="date"> ein ähnliches segmentiertes Bedienelement.',
}

function implementation(_config: SegmentedDateFieldConfig): ReturnType<DocsTranslation<SegmentedDateFieldConfig>['implementation']> {
  return {
    react: {
      explanation:
        'Ein vollständiges Feld: Die Tastaturlogik ist eine reine Funktion (Zustand und Taste hinein, nächster Zustand heraus), und die Komponente rendert einen Spinbutton pro Segment, das ausgeschriebene Datum und eine Live-Region. Reihenfolge, Trennzeichen und Optionen kommen aus der aktuellen Konfiguration.',
      notes: [
        '.segment:focus mit einer gefüllten Hervorhebung und die Gruppe mit :focus-within gestalten, damit das fokussierte Segment immer sichtbar ist.',
        'Auf Touchscreens die Segmente bearbeitbar machen (zum Beispiel contenteditable mit inputmode="numeric"), damit eine Zifferntastatur erscheint, oder auf <input type="date"> zurückgreifen.',
        'Den gespeicherten Wert als Zahlen (oder als yyyy-mm-dd) führen und für die Anzeige mit Intl.DateTimeFormat im Gebietsschema der Nutzer formatieren.',
      ],
    },
    html: {
      label: 'Natives Datumsfeld',
      explanation:
        'Das segmentierte Feld der Plattform selbst: Der Browser zeichnet die Segmente im Gebietsschema der Nutzer und liefert den Wert immer als yyyy-mm-dd. Reihenfolge und Aussehen lassen sich nicht einstellen, deshalb gibt es eigene Felder.',
    },
  }
}

function prompt(config: SegmentedDateFieldConfig): string {
  const order = ORDER_WORDS[config.order] ?? ORDER_WORDS.dmy
  const named = config.monthFormat === 'short'
  return `Baue ein segmentiertes Datumsfeld in React und TypeScript: eine Datumseingabe aus einzeln bearbeitbaren Segmenten, wie das Feld, das Browser für <input type="date"> zeichnen. Verwende es für das Ablaufdatum eines Reisepasses in einem Formular.

Segmente und Format: Die Segmente sind ${order}, dargestellt als ${exampleOf(config)}${named ? ', mit dem Monat als kurzem, lokalisiertem Namen (der Monat nimmt auch seine Anfangsbuchstaben an: „a“ wählt April, „au“ August)' : ' mit zweistelligem Tag und Monat und vierstelligem Jahr'}. Trennzeichen sind nicht bearbeitbar. Leere Segmente zeigen Platzhalter (dd, mm, yyyy). Halte die Reihenfolge konfigurierbar und biete eine Hilfsfunktion an, die sie mit Intl.DateTimeFormat.formatToParts() aus dem Gebietsschema der Nutzer ableitet.

Tippen: Ziffern sammeln sich im fokussierten Segment. Eine Ziffer, die die Zahl nicht fortsetzen kann, beginnt eine neue („1“ und dann „3“ in einem Monat ergibt März, nicht 13). Ein Segment ist vollständig, wenn es alle Ziffern hat oder das Zehnfache seines Werts das Maximum überschreiten würde („3“ in einem Monat, „4“ in einem Tag). ${config.autoAdvance ? 'Ist ein Segment vollständig, springt der Fokus automatisch zum nächsten Segment.' : 'Das automatische Weiterspringen ist aus: Der Fokus bleibt im Segment, bis Pfeil nach rechts, Tab oder ein Trennzeichen gedrückt wird.'} Ein Trennzeichen („/“, „.“, „-“) schließt ein Segment vorzeitig ab. Übernimm ein Jahr erst, wenn es vollständig ist oder verlassen wird, damit das Tippen von „2028“ den 29. Februar nicht beim Zwischenstand Jahr 2 begrenzt.

Tastatur: Pfeil nach oben und Pfeil nach unten ändern den Wert schrittweise${config.wrap ? ' und laufen bei Tag und Monat um (Dezember → Januar, letzter Tag → 1)' : ' und halten an den Grenzen an (kein Umlauf)'}; das Jahr läuft nie um. Bild auf und Bild ab machen größere Schritte (7 Tage, 3 Monate, 10 Jahre), Pos1 und Ende setzen Minimum und Maximum, Pfeil nach links und Pfeil nach rechts wechseln zwischen den Segmenten, die Rücktaste leert ein Segment und springt zum vorherigen, wenn es schon leer ist, Entf leert. Eine Pfeiltaste in einem leeren Segment beginnt mit dem heutigen Datum. Jedes Segment ist ein Tab-Stopp.

Das Feld darf nie ein Datum enthalten, das es nicht gibt: Das Maximum des Tags folgt Monat und Jahr (29 für Februar ohne Jahr). Ändern sich Monat oder Jahr und passt der Tag nicht mehr, begrenze ihn (31 → 30 im April, 29 → 28 im Februar 2027), zeige einen kurzen Hinweis („Tag auf 30 geändert: April hat 30 Tage.“) und sage ihn in einer Live-Region mit aria-live="polite" an.

Ausgeschriebenes Datum: Sind alle Segmente gefüllt, zeige das vollständige Datum in Worten unter dem Feld („Mittwoch, 31. März 2027“, formatiert mit Intl.DateTimeFormat) und binde es mit aria-describedby an die Gruppe.

Barrierefreiheit: role="group" mit aria-labelledby auf die sichtbare Beschriftung; jedes Segment ist ein Element mit role="spinbutton", tabindex="0", aria-label („Tag“, „Monat“, „Jahr“), aria-valuemin, aria-valuemax, aria-valuenow (bei leerem Segment weggelassen) und aria-valuetext („März“ oder „Leer“). Das fokussierte Segment hat eine deutliche, gefüllte Hervorhebung und das Feld einen Fokusring, auch wenn der Fokus von selbst wandert. Ignoriere Tasten, die mit Strg, Alt oder Meta gedrückt werden.

Bewegung: Lass nach einem Schritt den neuen Wert aus der Richtung der Änderung hereinrollen (transform und opacity, etwa 180 ms, ease-out); lass eine Hervorhebung hinter einem korrigierten Tag über etwa 1,4 s verblassen; lass das ausgeschriebene Datum von unten einblenden. Bei prefers-reduced-motion tausche Werte sofort aus und behalte die Hervorhebung nur als Farbänderung.

Sorge auf Touchscreens dafür, dass eine Zifferntastatur erscheint (bearbeitbare Segmente mit inputmode="numeric" oder Rückgriff auf <input type="date">). Speichere den Wert als Zahlen oder als yyyy-mm-dd; verlasse dich nie auf die lokale Zeitzone.`
}

export { documentation, implementation, prompt }
