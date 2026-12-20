import type { DocsTranslation } from '@/registry/localize'
import type { SortableTableConfig } from './index'

const documentation: DocsTranslation<SortableTableConfig>['documentation'] = {
  overview: {
    whatItIs:
      'Eine sortierbare Tabelle lässt Menschen die Zeilen nach jeder Spalte ordnen. Jede Spaltenüberschrift enthält einen Button: Einmal aktiviert, sortiert er aufsteigend, erneut aktiviert absteigend, und die Überschrift zeigt, welche Spalte der Sortierschlüssel ist und in welche Richtung sortiert wird.',
    howItWorks:
      'Jede sortierbare Überschrift enthält einen echten Button. Die aktuell sortierte Spalte erhält aria-sort="ascending" oder "descending" an ihrem th-Element und ein Richtungs-Icon; die anderen Spalten zeigen ein neutrales Icon. Die Zeilen werden mit einem stabilen Vergleich sortiert, und eine FLIP-Animation bewegt jede Zeile von ihrer alten an die neue Position, sodass das Auge verfolgen kann, wohin die Zeilen gewandert sind. Die Änderung wird in einer Live-Region mit aria-live="polite" angesagt.',
    trigger: 'Klicken, Tippen oder Drücken von Enter bzw. Leertaste auf einem Button in einer Spaltenüberschrift.',
    whyUseful:
      'Menschen überfliegen Tabellen, um den größten, neuesten oder alphabetisch ersten Eintrag zu finden. Sortieren macht aus einer Liste eine Antwort, und eine sichtbare Richtungsanzeige macht die aktuelle Reihenfolge eindeutig.',
    userExperience:
      'Die Überschrift reagiert sofort mit einem Pfeil, die sortierte Spalte wird dezent hervorgehoben, und die Zeilen gleiten in ihre neue Reihenfolge, statt zu springen.',
    commonlyUsed: ['Rechnungs- und Bestelllisten', 'Verwaltungs- und Benutzertabellen', 'Analyse- und Berichtstabellen', 'Datei- und Dokumentbrowser'],
  },
  technical: {
    animationProperties: ['transform: translate() (FLIP an den Zeilen)', 'background-color (Hervorhebung der sortierten Spalte)', 'opacity (reduzierte Bewegung)'],
    implementationTechniques: [
      'Ein Button in jedem th, damit das Bedienelement fokussierbar und per Tastatur bedienbar ist',
      'aria-sort nur am th der aktiven Spalte, zusätzlich ein sichtbares Icon',
      'Stabile Sortierung mit dem ursprünglichen Index als Entscheidung bei Gleichstand und ein typgerechter Vergleich für Zahlen, Datumsangaben und Aufzählungswerte',
      'FLIP: die Zeilen messen, die Reihenfolge ändern, erneut messen und dann die Differenz mit transform animieren',
      'Ein thead mit position: sticky in einem scrollenden Container; Sticky-Zellen brauchen border-collapse: separate',
      'Zahlenspalten rechtsbündig mit font-variant-numeric: tabular-nums',
    ],
    suggestedTiming: '300 – 450 ms für die Zeilenbewegung.',
    suggestedEasing: 'Ease-out wie cubic-bezier(0.22, 1, 0.36, 1): Die Zeilen bewegen sich sofort und kommen weich zur Ruhe.',
    performance: [
      'Animiert wird nur transform; die Reihenfolge im DOM ändert sich einmal, gleich zu Beginn.',
      'Alle Zeilen einmal vor und einmal nach der Änderung messen; Layout nicht innerhalb einer Schleife auslesen.',
      'Bei Tausenden Zeilen die Daten auf dem Server sortieren oder mit Virtualisierung kombinieren, bei der FLIP nur für sichtbare Zeilen gilt.',
    ],
    accessibility: [
      'Native Buttons in den Überschriften verwenden; der sichtbare Spaltenname ist der zugängliche Name, das Icon ist dekorativ.',
      'aria-sort nur an der Spalte setzen, die gerade sortiert ist.',
      'Das Ergebnis zurückhaltend (polite) ansagen, zum Beispiel „Sortiert nach Betrag, absteigend“.',
      'Sich nicht allein auf die Farbe des Icons verlassen: Die Form des Pfeils zeigt die Richtung.',
      'Die Kopfzeile mit position: sticky sichtbar halten und den Scrollbereich fokussierbar machen, damit Tastaturnutzer ihn scrollen können.',
    ],
  },
  bestPractices: {
    whenToUse: [
      'Tabellen mit mehr als einer Handvoll Zeilen, in denen Nutzer Extremwerte oder eine bestimmte Reihenfolge suchen',
      'Spalten mit vergleichbaren Werten: Zahlen, Datumsangaben, Namen, Status',
    ],
    whenNotToUse: ['Sehr kurze Listen, bei denen Sortieren Bedienelemente ohne Nutzen hinzufügt', 'Inhalte, deren Reihenfolge eine Bedeutung trägt, etwa eine Rangfolge von Schritten'],
    recommendedBehavior: [
      'Die ganze Kopfzelle zu einem bequemen Klickziel machen, nicht nur das Icon',
      'Zahlen numerisch, Datumsangaben chronologisch und Status nach einer sinnvollen Rangfolge sortieren',
      'Stabil sortieren, damit gleiche Werte ihre relative Reihenfolge behalten',
      'Die Sortierung beibehalten, wenn die Daten aktualisiert werden',
      'Zahlenspalten rechtsbündig ausrichten und Tabellenziffern verwenden',
    ],
    commonMistakes: [
      'Die Reihenfolge ändern, ohne Sortierspalte oder Richtung anzuzeigen',
      'Klick-Handler an th-Elemente statt an Buttons hängen',
      'aria-sort an mehreren Spalten gleichzeitig stehen lassen',
      'Zahlen als Text sortieren, sodass 1.000 vor 200 einsortiert wird',
      'Bei sehr großen Tabellen alle Zeilen gleichzeitig animieren',
    ],
    mobile: [
      'Breite Tabellen scrollen in ihrem Container horizontal; die erste Spalte fixiert lassen, wenn sie die Zeilen identifiziert, und die Buttons in den Überschriften mindestens 24 px hoch halten.',
    ],
    reducedMotion:
      'Bei reduzierter Bewegung wandern die Zeilen nicht: Die neue Reihenfolge erscheint sofort mit einer kurzen Opacity-Änderung von 140 ms, während Pfeil, Hervorhebung und Ansage die Sortierung weiterhin vermitteln.',
  },
  useCases: [
    { context: 'Finanzen', example: 'Rechnungen nach Betrag oder Fälligkeitsdatum sortieren, um Überfälliges zu finden.' },
    { context: 'Verwaltung', example: 'Teammitglieder nach Rolle oder letzter Aktivität sortieren.' },
    { context: 'Berichte', example: 'Kampagnen nach Conversion oder Ausgaben ordnen.' },
  ],
}

function implementation(config: SortableTableConfig): ReturnType<DocsTranslation<SortableTableConfig>['implementation']> {
  const { highlightColumn } = config
  return {
    react: {
      explanation: 'Eine sortierbare Tabelle mit aria-sort, einem stabilen Vergleich und einer FLIP-Animation für die Zeilen (die Zeilen tragen data-flip-id).',
    },
    css: {
      explanation: `Sticky-Kopfzeile in einem Scroll-Container, rechtsbündige Tabellenziffern${highlightColumn ? ' und eine dezente Hervorhebung der sortierten Spalte' : ''}.`,
    },
  }
}

function prompt(config: SortableTableConfig): string {
  const { duration, easing, highlightColumn, rowCount } = config
  return `Baue eine barrierefreie sortierbare Tabelle („Sortable Table“) in React und TypeScript.

Inhalt: eine Rechnungstabelle mit ${rowCount} Zeilen und den Spalten Rechnung, Kunde, Status, Fälligkeit und Betrag, in einem scrollbaren Container (fokussierbar, role="region" mit einem Namen) mit einer Sticky-Kopfzeile.

Verhalten
- Jede Spaltenüberschrift enthält einen echten Button. Die erste Aktivierung sortiert aufsteigend, die nächste absteigend und so weiter. Nur die aktuelle Sortierspalte hat aria-sort ("ascending" oder "descending") an ihrem th, dazu ein sichtbares Richtungs-Icon (Pfeil nach oben oder unten; ein neutrales Auf-ab-Icon für die anderen Spalten).
- Die Sortierung ist stabil (bei Gleichstand entscheidet der ursprüngliche Index) und typgerecht: Zahlen numerisch, Datumsangaben chronologisch, Status nach Rang.
- Die Zeilen ordnen sich mit einer FLIP-Animation neu: zuerst messen, die Reihenfolge ändern, zuletzt messen, translateY von der Differenz auf null animieren, über ${duration} ms mit ${easing}. Nur transform animieren.
${highlightColumn ? '- Die Zellen der sortierten Spalte erhalten einen sehr dezent eingefärbten Hintergrund.\n' : ''}- Die numerische Spalte Betrag ist rechtsbündig, mit Tabellenziffern und Währungsformat.
- Jede Änderung in einer Live-Region mit aria-live="polite" ansagen, zum Beispiel „Sortiert nach Betrag, absteigend“.

Barrierefreiheit: Die Namen der Buttons in den Überschriften entsprechen den sichtbaren Spaltennamen, Icons sind aria-hidden, jeder Button hat eine sichtbare Fokusanzeige und ein Klickziel von mindestens 24 px. Bei prefers-reduced-motion: reduce die Zeilenbewegung durch ein sofortiges Umsortieren und eine kurze Opacity-Änderung ersetzen.`
}

export { documentation, implementation, prompt }
