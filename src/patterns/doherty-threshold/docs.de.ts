import type { DocsTranslation } from '@/registry/localize'
import type { DohertyConfig } from './index'

const documentation: DocsTranslation<DohertyConfig>['documentation'] = {
  overview: {
    whatItIs:
      'Der Doherty Threshold ist eine Faustregel aus der Forschung zur interaktiven Computernutzung: Antwortet ein System so schnell, dass weder Nutzer noch Computer aufeinander warten müssen, steigt die Produktivität. Meist wird er als Antwortzeit von etwa 400 ms angegeben, entnommen aus Doherty und Thadani, „The Economic Value of Rapid Response Time“ (IBM-Bericht GE20-0752-0, 1982).',
    howItWorks:
      'In diesem Experiment lässt sich dieselbe Aktion – eine Aufgabe zu einer Liste hinzufügen – mit simulierten Antwortzeiten von 50 ms, 100 ms, 200 ms, 400 ms, 800 ms, 1,5 s und 3 s ausführen, und zwar mit sechs Feedback-Strategien: keinem Feedback, sofortigem visuellem Feedback, einem Lade-Spinner, einem Skeleton-Platzhalter, Optimistic UI und einem determinierten Fortschrittsbalken. Die Verzögerung wird auf der Uhr der Demo geplant, sodass sie bei 1× Wiedergabegeschwindigkeit in Echtzeit läuft; andere Geschwindigkeiten skalieren sie. Eine Zeitachse markiert die häufig zitierten Bezugspunkte 0,1 s und ≈400 ms. Wiederholte Klicks, während die Aktion aussteht, werden gezählt – als einfache Veranschaulichung dessen, wozu eine stumme Oberfläche verleitet.',
    trigger: 'Eine Aktion anklicken und auf ihr simuliertes Ergebnis warten.',
    whyUseful:
      'Es zeigt, dass die Länge der Wartezeit und das, was die Oberfläche währenddessen tut, getrennte Hebel der Gestaltung sind. Schnelle Antworten brauchen wenig Feedback; langsame brauchen eine klare Bestätigung, ein Gefühl von Fortschritt oder ein optimistisches Ergebnis.',
    userExperience:
      'Bei 50 – 100 ms fühlt sich die Aktion wie direkte Manipulation an. Um 400 ms wirkt die Oberfläche noch reaktionsschnell, wenn etwas den Klick bestätigt. Bei 1,5 – 3 s wirkt eine stumme Oberfläche kaputt, während ein Skeleton, ein Spinner oder ein Fortschrittsbalken dasselbe Warten beabsichtigt wirken lässt.',
    commonlyUsed: ['Suche beim Tippen und Filtern', 'Button-Aktionen, die eine API aufrufen', 'Seiten- und Routenwechsel', 'Laden von Listen und Dashboards', 'Absenden von Formularen'],
  },
  technical: {
    animationProperties: ['opacity', 'width (Fortschrittsbalken, per Web Animations)', 'transform: rotate() (Spinner)'],
    implementationTechniques: [
      'Simulierte Latenz mit einem pausierbaren, geschwindigkeitsabhängigen Timer (der Uhr der Demo) statt setTimeout',
      'Sofortige Bestätigung: den eigenen Zustand des Bedienelements im selben Frame wie den Klick ändern',
      'Spinner für kurze, unbestimmte Wartezeiten; Skeleton für Inhalte mit bekanntem Layout; determinierte Fortschrittsanzeige, wenn Dauer oder Anteil bekannt sind',
      'Optimistic UI: das erwartete Ergebnis sofort anwenden, als ausstehend markieren und abgleichen oder zurückrollen, wenn die Antwort eintrifft',
      'Wiederholte Auslösungen ignorieren, solange eine Aktion aussteht',
    ],
    suggestedTiming:
      'Innerhalb von etwa 100 ms bestätigen; ≈400 ms als historischen Bezugspunkt für „fühlt sich noch reaktionsschnell an“ betrachten, nicht als Anforderung; bei Wartezeiten ab etwa einer Sekunde Fortschritt oder einen ausdrücklichen Zustand zeigen. Keinen Spinner aufblitzen lassen, wenn Antworten fast sofort fertig sind – Lade-UI eventuell erst nach einer kurzen Verzögerung zeigen und dann für eine Mindestzeit sichtbar lassen.',
    suggestedEasing: 'Linear für determinierten Fortschritt; ease-out (etwa 150 – 200 ms) für Zeilen, die in die Liste kommen.',
    performance: [
      'Spinner und Skeleton können reines CSS sein und auf dem Compositor laufen (opacity und transform).',
      'width nur bei einem kleinen Balken mit der Web Animations API animieren; bei großen Flächen besser transform: scaleX().',
    ],
    accessibility: [
      'Ausstehende und abgeschlossene Zustände an assistive Technologien melden, z. B. mit einer Live-Region im Modus „polite“ oder mit aria-busy am Bereich, der sich aktualisiert.',
      'Den Fokus nicht entfernen und den Button nicht deaktivieren, ohne den Grund zu nennen; einen zugänglichen Namen wie „Aufgabe wird hinzugefügt…“ beibehalten.',
      'prefers-reduced-motion bei Spinnern und Shimmer berücksichtigen: einen statischen Indikator oder einen Textstatus verwenden.',
    ],
    compatibility: ['useOptimistic ist in React 19 verfügbar. Die Web Animations API (Element.animate) wird in allen aktuellen großen Browsern unterstützt.'],
  },
  bestPractices: {
    whenToUse: [
      'Performance-Budgets und Ladezustände für Interaktionen festlegen',
      'Zwischen Spinner, Skeleton, Fortschritt und optimistischen Updates wählen',
      'Erklären, warum wahrgenommene Geschwindigkeit nicht nur rohe Latenz ist',
    ],
    whenNotToUse: [
      'Als Garantie, dass Antworten unter 400 ms immer in Ordnung und langsamere immer schlecht sind',
      'Als Ersatz dafür, die echte Performance mit den eigenen Nutzern und Aufgaben zu messen',
      'Optimistic UI für Aktionen, die häufig fehlschlagen oder sich nicht rückgängig machen lassen',
    ],
    recommendedBehavior: [
      'Jede Aktion sofort bestätigen, auch wenn das Ergebnis länger dauert',
      'Die Strategie an die Wartezeit anpassen: nichts Zusätzliches für sehr schnelle Antworten, Skeleton für Inhalte, Fortschritt für lange Vorgänge',
      'Bei optimistischen Updates einen ausstehenden Zustand zeigen und Fehler sichtbar behandeln',
      'Doppeltes Absenden verhindern, solange eine Aktion aussteht',
    ],
    commonMistakes: [
      'Einen Spinner aufblitzen lassen für eine Antwort, die innerhalb weniger Dutzend Millisekunden eintrifft',
      'Eine stumme Oberfläche, die zu wiederholten Klicks verleitet',
      'Ein Skeleton, das dem endgültigen Layout nicht ähnelt, sodass beim Eintreffen des Inhalts alles springt',
      '400 ms als harte Grenze zwischen Bestehen und Durchfallen behandeln',
    ],
    mobile: ['Die Netzwerklatenz schwankt mobil stark; optimistische oder Skeleton-Patterns bevorzugen und ausdrückliche Offline- oder Wiederholungszustände zeigen, statt stumm zu warten.'],
    reducedMotion:
      'Alles, was das Warten nur schmückt, entfällt, während das Experiment identisch bleibt (dieselben Antwortzeiten, dieselben Feedback-Strategien, dasselbe Protokoll). Der Spinner wird zu einer statischen Sanduhr neben dem Text „… wird hinzugefügt…“, die Skeleton-Zeile pulsiert nicht mehr, neue Zeilen erscheinen ohne Hineingleiten, der gedrückte Button verliert seinen Skalierungs- und Farbübergang (er wird weiterhin abgedunkelt und zeigt „Wird hinzugefügt…“), und die Füllung der Zeitachse zeigt die Antwortzeit als statische Spanne, statt über die Achse zu laufen. Die Fortschritts-Strategie rückt in fünf diskreten Schritten vor statt kontinuierlich.',
  },
  useCases: [
    { context: 'Aufgaben- und Issue-Tracker', example: 'Eine neue Aufgabe erscheint sofort (optimistisch) und wird bestätigt, wenn der Server antwortet.' },
    { context: 'Dashboards', example: 'Skeleton-Karten, während Kennzahlen laden, die an Ort und Stelle durch echte Werte ersetzt werden.' },
    { context: 'Dateiexport', example: 'Eine Fortschrittsanzeige für einen Vorgang, der mehrere Sekunden dauert.' },
  ],
  interpretationNote:
    'Der „Doherty Threshold“ ist ein populärer Name für einen Wert aus Doherty und Thadani (1982), die Antwortzeiten bei der interaktiven Computernutzung jener Zeit untersuchten. Der Wert von ≈400 ms ist ein historischer Bezugspunkt und wird oft zu stark vereinfacht; er ist weder eine allgemeingültige Performance-Garantie noch eine harte Grenze der Usability. Häufig zitierte Faustregeln von etwa 0,1 s, 1 s und 10 s (zusammengefasst von der Nielsen Norman Group) beschreiben unterschiedliche Wahrnehmungsbereiche und ergänzen ihn. Die beschreibenden Bezeichnungen in dieser Demo (etwa „Reaktionsschnell“ oder „Träge“) sind illustrative Formulierungen, keine gemessenen Schwellenwerte, und das Erleben der Verzögerungen ist subjektiv.',
}

function implementation(config: DohertyConfig): ReturnType<DocsTranslation<DohertyConfig>['implementation']> {
  return {
    tsx: {
      explanation: `Simulierte Antwort nach ${Number(config.responseTime)} ms mit der Strategie „${config.feedback}“. fakeRequest durch die echte Anfrage ersetzen.`,
      notes: ['Eine echte Anfrage statt setTimeout verwenden; der Timer simuliert nur die Latenz.', 'Bei einem Fehler den optimistischen Zustand zurückrollen und die Nutzer informieren.'],
    },
    css: {
      explanation: 'Spinner, Skeleton-Shimmer und ein determinierter Fortschrittsbalken, mit einer Alternative für reduzierte Bewegung.',
    },
  }
}

function prompt(config: DohertyConfig): string {
  const labels: Record<string, string> = {
    none: 'keinem Feedback, bis das Ergebnis eintrifft',
    immediate: 'sofortigem visuellem Feedback am Button selbst (gedrückter Zustand und „Wird hinzugefügt…“)',
    spinner: 'einer Zeile mit Lade-Spinner',
    skeleton: 'einer Skeleton-Platzhalterzeile mit derselben Geometrie wie eine echte Zeile',
    optimistic: 'Optimistic UI: Die erwartete Zeile erscheint sofort, als ausstehend markiert, und wird bestätigt, wenn die Antwort eintrifft',
    progress: 'einem determinierten Fortschrittsbalken über die bekannte Dauer',
  }
  return `Baue eine interaktive Demo des Doherty Threshold (Antwortzeit und Feedback) in React und TypeScript.

Szenario: eine Karte „Projektaufgaben“ mit einem Button „Neue Aufgabe“. Ein Klick darauf fügt nach einer simulierten Antwortzeit von ${config.responseTime} ms eine Aufgabe hinzu. Lass die Nutzer zwischen Antwortzeiten von 50, 100, 200, 400, 800, 1500 und 3000 ms und zwischen sechs Feedback-Strategien wechseln: kein Feedback, sofortiges visuelles Feedback, Lade-Spinner, Skeleton Loading, Optimistic UI und Fortschrittsanzeige. Die aktuelle Konfiguration ist ${config.responseTime} ms mit ${labels[config.feedback] ?? labels.none}.

Verhalten: Plane die Verzögerung mit einer pausierbaren, geschwindigkeitsabhängigen Uhr; ignoriere wiederholte Klicks, solange eine Aktion aussteht, zähle sie aber und zeige ihre Anzahl; lass Zeilen über etwa 180 ms hereinanimieren; zeige eine Zeitachse der Antwortzeit mit Bezugsmarken bei 0,1 s und etwa 400 ms auf einer Quadratwurzel-Skala; führe ein kleines Protokoll mit Antwortzeit, Feedback-Strategie und wiederholten Klicks pro Aktion. Stelle einen Vergleich zwischen „kein Feedback“ und der gewählten Strategie bei derselben Antwortzeit bereit.

Wissenschaftliche Redlichkeit: Erkläre, dass der Wert von ~400 ms von Doherty & Thadani (1982) stammt, „The Economic Value of Rapid Response Time“, IBM-Bericht GE20-0752-0, und ein historischer Bezugspunkt ist – keine allgemeingültige Garantie und keine harte Grenze; beschreibe Verzögerungen nur mit qualitativen Worten; erfinde keine Statistiken; gib an, dass die Verzögerungen simuliert sind und der Eindruck subjektiv ist. Kennzeichne jede automatische Demo mit einem simulierten Zeiger.

Barrierefreiheit: Mache ausstehende und abgeschlossene Zustände mit aria-busy und einer Live-Region im Modus „polite“ zugänglich, halte den Button fokussierbar mit einem zugänglichen Namen und ersetze Spinner und Shimmer durch statische Indikatoren, wenn prefers-reduced-motion gesetzt ist. Verwende Design-Tokens für Farben.`
}

export { documentation, implementation, prompt }
