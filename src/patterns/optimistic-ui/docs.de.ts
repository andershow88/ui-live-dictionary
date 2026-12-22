import type { DocsTranslation } from '@/registry/localize'
import type { OptimisticUiConfig } from './index'

const documentation: DocsTranslation<OptimisticUiConfig>['documentation'] = {
  overview: {
    whatItIs:
      'Optimistic UI übernimmt das erwartete Ergebnis einer Aktion sofort in die Oberfläche, bevor der Server es bestätigt hat. Die Änderung wird als vorläufig gekennzeichnet und dann bestätigt oder zurückgenommen, sobald die Antwort eintrifft.',
    howItWorks:
      'Beim Absenden aktualisiert der Client seinen lokalen Zustand (fügt die Zeile hinzu, hakt die Checkbox ab) und sendet die Anfrage. Solange sie unterwegs ist, wird die Änderung mit einem dezenten Ausstehend-Stil gezeigt. Ein Erfolg entfernt diesen Stil; ein Fehlschlag stellt den vorherigen Zustand wieder her und zeigt neben dem betroffenen Element einen Fehler mit einer Möglichkeit zum erneuten Versuch.',
    trigger: 'Eine Aktion, die Serverdaten ändert und sehr wahrscheinlich gelingt: Hinzufügen, Erledigen, Umbenennen, Umsortieren, Liken.',
    whyUseful:
      'Die Oberfläche antwortet im Tempo des Geräts statt im Tempo des Netzwerks, sodass sich häufige Aktionen mit geringem Risiko unmittelbar anfühlen. Der Preis ist, dass der Client Fehlschläge ehrlich behandeln muss.',
    userExperience: 'Aktionen fühlen sich sofort an. Gelegentlich springt ein Element mit einer klaren Meldung und einem Button „Erneut versuchen“ zurück, statt stillschweigend zu verschwinden.',
    commonlyUsed: ['Aufgaben- und To-do-Listen', 'Kommentar-Threads und Chatnachrichten', 'Likes, Reaktionen und Lesezeichen', 'Umsortieren per Ziehen in Boards und Listen'],
  },
  technical: {
    animationProperties: ['opacity (Ausstehend-Stil)', 'Farbe der Zeile bei einem Fehlschlag', 'optional height/transform für Einfügen und Rollback'],
    implementationTechniques: [
      'Zwei Zustandsebenen führen: den bestätigten Serverzustand und einen davon abgeleiteten optimistischen Zustand, der unbestätigte Änderungen enthält. useOptimistic aus React 19 macht genau das innerhalb einer Action (einer Form-Action oder einer Transition) und setzt automatisch zurück, wenn die Action endet.',
      'Jedes vorläufige Element mit einem Pending-Flag und einer vom Client erzeugten ID kennzeichnen; bei Erfolg durch den Datensatz des Servers ersetzen (Abgleich).',
      'Zurücknehmen, indem der vorherige Wert genau dieses Elements wiederhergestellt wird, nicht durch Neuladen der ganzen Liste, und die Eingabe behalten, damit sie erneut gesendet werden kann.',
      'Einen Idempotenzschlüssel senden (eine vom Client erzeugte ID pro beabsichtigter Änderung), damit ein erneuter Versuch nach einem Timeout kein Duplikat erzeugen kann.',
      'Reihenfolge: Sind mehrere Änderungen am selben Element unterwegs, sie der Reihe nach anwenden, Antworten auf überholte Anfragen ignorieren oder Anfragen pro Element nacheinander ausführen. Eine späte Antwort auf eine ältere Anfrage darf keinen neueren Zustand überschreiben.',
      'Nach einer Reihe optimistischer Änderungen neu laden oder die Darstellung des Servers übernehmen, damit der Client sich nicht von der Wahrheit entfernt.',
    ],
    suggestedTiming: 'Die Änderung im selben Frame wie die Aktion übernehmen. Der Ausstehend-Stil sollte sichtbar, aber zurückhaltend sein (opacity etwa 0,6 – 0,7). Einen Fehlschlag zeigen, sobald er bekannt ist.',
    suggestedEasing: 'Kurzes ease-out (100 – 200 ms) für Änderungen der Deckkraft; keine federnde Bewegung für etwas, das vielleicht zurückgenommen wird.',
    performance: [
      'Vor der Antwort ändert sich nur lokaler Zustand, daher ist die Aktualisierung so günstig wie jedes Rendern.',
      'Nur das betroffene Element aktualisieren, statt die ganze Liste neu zu rendern.',
    ],
    accessibility: [
      'Ergebnisse in einer höflichen Live-Region ansagen („Gespeichert“, „Speichern fehlgeschlagen, erneuter Versuch möglich“); den Ausstehend-Zustand nicht allein durch Abblenden vermitteln.',
      'Eine Fehlermeldung muss Text sein und per Tastatur erreichbar und bedienbar sein (ein echter Button „Erneut versuchen“ neben dem Element).',
      'Bei einem Rollback den Fokus nicht von der Stelle wegbewegen, an der gerade gearbeitet wird.',
      'Der Ausstehend-Zustand braucht einen Hinweis, der nicht auf Farbe beruht (eine Beschriftung „Wird gespeichert…“ oder ein Icon), nicht nur verringerte Deckkraft, die den Kontrast verschlechtern kann.',
    ],
    compatibility: ['useOptimistic ist Teil von React 19. In anderen Frameworks ist dieselbe Idee schlichter lokaler Zustand plus ein Weg zum Zurücknehmen.'],
  },
  bestPractices: {
    whenToUse: [
      'Die Aktion lässt sich leicht rückgängig machen und gelingt sehr wahrscheinlich',
      'Sie wird oft ausgeführt, und Latenz wäre spürbar',
      'Das Ergebnis ist auf dem Client vorhersagbar (die neue Zeile, der umgeschaltete Zustand)',
    ],
    whenNotToUse: [
      'Zahlungen, Überweisungen und andere finanzielle Aktionen',
      'Unumkehrbare oder destruktive Aktionen (endgültiges Löschen, Senden einer E-Mail, Veröffentlichen)',
      'Aktionen, deren Ergebnis nur der Server entscheiden kann (Verfügbarkeit im Lager, eindeutige Namen, Berechtigungen)',
      'Alles, wobei ein Rollback verwirrend oder schädlich wäre, zum Beispiel wenn bereits auf Grundlage des vorläufigen Ergebnisses gehandelt wurde',
    ],
    recommendedBehavior: [
      'Vorläufigen Zustand anders als bestätigten zeigen und den Unterschied zurückhaltend gestalten.',
      'Das fehlgeschlagene Element mit einer Erklärung und „Erneut versuchen“ sichtbar lassen, statt es stillschweigend zu entfernen.',
      'Erneute Versuche mit einem vom Client erzeugten Schlüssel idempotent machen.',
      'Mit der Antwort des Servers abgleichen: dessen ID, Zeitstempel und kanonische Werte verwenden.',
    ],
    commonMistakes: [
      'Stillschweigend zurücknehmen, sodass niemand weiß, warum die eigene Änderung verschwunden ist',
      'Jeden Fehlschlag gleich behandeln: Validierungsfehler brauchen eine Korrektur, Netzwerkfehler einen erneuten Versuch',
      'Späte Antworten, die neueren optimistischen Zustand überschreiben',
      'Das Pattern für Aktionen verwenden, die sich nicht rückgängig machen lassen',
    ],
    mobile: ['Mobile Verbindungen schlagen häufiger fehl; Fehlschlag und erneuten Versuch deutlich machen und Zielflächen mindestens 24 × 24 px groß halten (größer bei Touch).'],
    reducedMotion:
      'Der Ausstehend-Stil ist eine schlichte Änderung der Deckkraft mit kurzem Übergang (100 ms) und ohne Bewegung; nichts hängt von Bewegung ab, denn die Beschriftung „Wird gespeichert…“, der Fehlertext und das Anfrageprotokoll tragen den Zustand.',
  },
  useCases: [
    { context: 'Aufgabenverwaltung', example: 'Das Hinzufügen oder Erledigen einer Aufgabe wird sofort übernommen und im Hintergrund bestätigt.' },
    { context: 'Kommentare und Chat', example: 'Eine gesendete Nachricht erscheint sofort mit einer Markierung „wird gesendet“ und einer Option zum erneuten Versuch, falls sie fehlschlägt.' },
    { context: 'Soziale Aktionen', example: 'Ein Like oder Lesezeichen schaltet sofort um; ein Fehlschlag stellt den vorherigen Zustand wieder her.' },
  ],
}

function implementation(_config: OptimisticUiConfig): ReturnType<DocsTranslation<OptimisticUiConfig>['implementation']> {
  return {
    'react-use-optimistic': {
      explanation: 'useOptimistic leitet die angezeigte Liste aus der bestätigten Liste plus den ausstehenden Ergänzungen ab und setzt automatisch zurück, wenn die Action abgeschlossen ist.',
      notes: [
        'Die optimistische Aktualisierung muss innerhalb einer Action laufen (einer Form-Action oder startTransition).',
        'Endet die Transition, wird der optimistische Zustand verworfen und der bestätigte Zustand gezeigt – das ist das Rollback.',
        'Um eine fehlgeschlagene Zeile mit „Erneut versuchen“ sichtbar zu halten (wie in der Demo), sie im eigenen Zustand mit einem Failed-Flag speichern.',
      ],
    },
    'react-manual': {
      label: 'React · expliziter Rollback',
      explanation: 'Die Variante, die die Demo verwendet: Jedes Element trägt seinen eigenen Status, ein Fehlschlag stellt den vorherigen Wert wieder her und lässt das Element erneut versuchen.',
      notes: [
        'Eine Antwort ignorieren, wenn für dasselbe Element bereits eine neuere Anfrage gesendet wurde (einen Anfragezähler pro Element vergleichen). Die Demo vermeidet den Fall, indem sie keinen weiteren Klick auf ein Element annimmt, solange dessen Anfrage läuft (aria-disabled, damit der Tastaturfokus auf der Checkbox bleibt).',
        'Der Header Idempotency-Key ist eine Konvention, die manche APIs unterstützen; die eigene API muss ihn umsetzen, damit erneute Versuche sicher sind.',
      ],
    },
  }
}

function prompt(config: OptimisticUiConfig): string {
  const { latency, failOn, showLog } = config
  return `Implementiere eine optimistische Oberfläche für eine Aufgabenliste „Launch-Checkliste“ (eine Aufgabe hinzufügen, eine Aufgabe als erledigt abhaken).

Verhalten
- Beim Hinzufügen oder beim Umschalten einer Checkbox die Änderung sofort, im selben Frame, in die Oberfläche übernehmen. Das Element als vorläufig kennzeichnen: verringerte Deckkraft (etwa 0,6), eine kleine Beschriftung „Wird gespeichert…“ mit Spinner und eine Ansage in einer höflichen Live-Region, sobald das Ergebnis feststeht.
- Die Anfrage an einen simulierten Server senden, der nach ${latency} ms antwortet. ${failOn > 0 ? `Anfrage Nummer ${failOn} wird deterministisch abgelehnt, damit sich der Fehlerfall zeigen lässt.` : 'In dieser Konfiguration schlägt keine Anfrage fehl.'}
- Bei Erfolg den Ausstehend-Stil entfernen und das Element mit dem Datensatz des Servers abgleichen.
- Bei einem Fehlschlag nur das betroffene Element zurücknehmen (den vorherigen Zustand der Checkbox wiederherstellen; eine neue Aufgabe als Zeile im Fehlerzustand sichtbar lassen), daneben eine Fehlermeldung mit einem Button „Erneut versuchen“ zeigen und die Eingabe behalten. Der erneute Versuch sendet denselben Idempotenzschlüssel, damit eine wiederholte Anfrage kein Duplikat erzeugen kann.
- Reihenfolge beachten: Antworten auf Anfragen ignorieren, die durch neuere Änderungen am selben Element überholt wurden.
${showLog ? '- Ein kleines Anfrageprotokoll zeigen (Nummer der Anfrage, Methode und Pfad, ausstehend → bestätigt/fehlgeschlagen, vergangene Millisekunden), damit das Timing sichtbar ist.\n' : ''}
Diesen Ansatz nicht für Zahlungen oder unumkehrbare Aktionen verwenden; dort einen pessimistischen Spinner zeigen.

Barrierefreiheit und Performance
- Checkboxen sind echte Bedienelemente mit zugänglichen Namen; Fehlschläge sind Text mit einem per Tastatur bedienbaren Button „Erneut versuchen“; der Ausstehend-Zustand wird nie allein über die Deckkraft angezeigt.
- prefers-reduced-motion beachten: nur Änderungen der Deckkraft, ≤ 150 ms, keine Bewegung.
- Nur das betroffene Element aktualisieren; die ganze Liste weder neu rendern noch neu laden.

Erwartetes Ergebnis: Aktionen fühlen sich sofort an, und eine fehlgeschlagene Änderung wird klar gemeldet und lässt sich beheben.`
}

export { documentation, implementation, prompt }
