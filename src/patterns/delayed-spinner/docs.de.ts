import type { DocsTranslation } from '@/registry/localize'
import type { DelayedSpinnerConfig } from './index'

const documentation: DocsTranslation<DelayedSpinnerConfig>['documentation'] = {
  overview: {
    whatItIs:
      'Ein verzögerter Ladeindikator erscheint nur, wenn eine Anfrage nach Ablauf einer kurzen Schwelle noch läuft, und bleibt, sobald er gezeigt wird, eine Mindestzeit lang sichtbar. Er beseitigt das kurze Aufblitzen eines Spinners, das schnelle Antworten sonst verursachen würden.',
    howItWorks:
      'Startet eine Anfrage, wartet ein Timer die Verzögerung ab (zum Beispiel 400 ms). Trifft die Antwort zuerst ein, wird der Inhalt direkt gezeigt, und die Anzeige erscheint nie. Läuft die Verzögerung ab, wird die Anzeige gezeigt und merkt sich, wann sie erschienen ist; trifft die Antwort ein, wird sie erst entfernt, wenn die Mindestanzeigedauer vergangen ist, sodass ein Spinner, der gerade erst erschienen ist, nicht sofort wieder verschwindet.',
    trigger: 'Jeder asynchrone Vorgang mit unbekannter Dauer: Daten laden, speichern, navigieren.',
    whyUseful:
      'Sehr schnelle Antworten wirken ohne jede Anzeige sofort, während ein Spinner, der für den Bruchteil einer Sekunde aufblinkt, ablenkt und eine schnelle Oberfläche langsamer wirken lassen kann. Langsamere Antworten erhalten trotzdem klares Feedback.',
    userExperience: 'Schnelle Aktionen wirken unmittelbar und ruhig. Langsamere zeigen eine ruhige Anzeige, die nicht flackert.',
    commonlyUsed: ['Laden von Routen und Daten in Single-Page-Apps', 'Suchergebnisse während der Eingabe', 'Buttons zum Speichern und Absenden', 'Nachgeladene Bereiche'],
  },
  technical: {
    animationProperties: ['opacity (optionales Einblenden der Anzeige)', 'die Drehung des Spinners, solange er sichtbar ist'],
    implementationTechniques: [
      'Zwei Timer pro Anfrage: ein Anzeige-Timer (Verzögerung) und nach der Antwort ein Ausblende-Timer, der bis shownAt + Mindestanzeigedauer wartet.',
      'Den Anzeige-Timer abbrechen, wenn die Antwort zuerst eintrifft. Beide Timer löschen, wenn die Komponente entfernt wird oder eine neue Anfrage die alte ablöst.',
      'Das Layout stabil halten: den Platz der Anzeige reservieren, damit Ein- und Ausblenden keine anderen Inhalte verschiebt.',
      'In React markiert useTransition eine Zustandsänderung als nicht dringend und stellt ein isPending-Flag bereit; es mit einem verzögerten abgeleiteten Flag kombinieren, um bei schnellen Übergängen keine Warte-Oberfläche zu zeigen.',
      'Den Spinner nur drehen, solange er sichtbar ist; eine ruhende Anzeige darf nicht animieren.',
    ],
    suggestedTiming:
      'Eine Verzögerung von etwa 100 – 500 ms und eine Mindestanzeigedauer von etwa 300 – 800 ms sind übliche Ausgangswerte; sie anhand eigener Latenzdaten abstimmen. Die Grenzen für Antwortzeiten der Nielsen Norman Group (etwa 0,1 s wirkt unmittelbar, etwa 1 s erhält den Gedankenfluss, etwa 10 s ist die Grenze der Aufmerksamkeit) erklären, warum eine kurze Verzögerung meist nicht wahrnehmbar ist.',
    suggestedEasing: 'Ein kurzes opacity-Einblenden mit ease-out (100 – 150 ms) für das Erscheinen; keine Bewegung nötig.',
    performance: ['Zwei Timer und ein boolescher Zustandswert pro Anfrage.', 'Keine Layoutarbeit: Die Anzeige belegt reservierten Platz.'],
    accessibility: [
      'Den Ladezustand über eine Live-Region (polite, role="status") und aria-busy am aktualisierten Bereich bereitstellen.',
      'Sich nicht allein auf den Spinner verlassen; Text wie „Wird geladen…“ hilft Screenreader-Nutzern und Menschen mit Sehbeeinträchtigung.',
      'prefers-reduced-motion respektieren, indem die Drehung durch einen unbewegten Hinweis ersetzt wird (zum Beispiel pulsierende Punkte oder statischen Text).',
    ],
  },
  bestPractices: {
    whenToUse: ['Anfragen, deren Dauer von sehr schnell bis langsam schwankt', 'Oberflächen, in denen ein aufblitzender Spinner auffallen würde (inline in Buttons, kleine Bereiche)'],
    whenNotToUse: ['Vorgänge, die immer langsam sind: sofort Feedback zeigen', 'Aktionen mit messbarem Fortschritt: einen Fortschrittsbalken zeigen', 'Erstes Laden einer Seite mit bekannter Struktur: Ein Skeleton ist meist besser'],
    recommendedBehavior: [
      'Die Verzögerung so wählen, dass typische schnelle Antworten vorher fertig sind.',
      'Eine Mindestanzeigedauer wählen, die lang genug ist, um als ruhiger Zustand wahrgenommen zu werden, nicht als Blinken.',
      'Das auslösende Bedienelement während des Ladens deaktivieren oder absichern, damit keine doppelten Anfragen gesendet werden können.',
      'Das Ergebnis zeigen, sobald die Mindestzeit vergangen ist.',
    ],
    commonMistakes: [
      'Bei jeder Anfrage sofort einen Spinner zeigen, sodass schnelle Antworten flackern',
      'Eine so lange Mindestzeit, dass schnelle Ergebnisse unnötig zurückgehalten werden',
      'Das Layout verschieben, wenn der Spinner erscheint oder verschwindet',
      'Vergessen, die Timer abzubrechen, wenn die Anfrage abgelöst wird',
    ],
    mobile: ['Mobile Netzwerke schwanken stark: etwas längere Verzögerungen erwägen und sicherstellen, dass die Anzeige sichtbar ist, ohne den Inhalt zu verdecken.'],
    reducedMotion: 'Ohne die Drehung des Spinners wird die Anzeige durch statischen Text „Wird geladen…“ ersetzt, und die Balken der Zeitachse ändern sich nur über opacity; die Verzögerung und die Mindestanzeigedauer selbst bleiben unverändert, weil sie Timing sind, keine Bewegung.',
  },
  useCases: [
    { context: 'Datentabellen', example: 'Das Neuladen einer Tabelle nach einer Filteränderung zeigt nur dann einen Spinner, wenn die Antwort langsam ist.' },
    { context: 'Buttons', example: 'Ein Button „Speichern“ zeigt einen Inline-Spinner erst nach der Verzögerung und hält ihn lange genug, um ihn wahrzunehmen.' },
    { context: 'Navigation', example: 'Ein Routenwechsel zeigt eine Fortschrittsanzeige oben nur bei langsamen Seiten.' },
  ],
}

function implementation(_config: DelayedSpinnerConfig): ReturnType<DocsTranslation<DelayedSpinnerConfig>['implementation']> {
  return {
    hook: {
      label: 'React-Hook',
      explanation: 'useDelayedFlag macht aus einem schnell wechselnden Lade-Flag eines, das erst nach einer Verzögerung angeht und dann eine Mindestzeit lang an bleibt.',
      notes: [
        'Der Inhalt wird gezeigt, sobald die Anzeige ausgeblendet ist; ein Ergebnis, das während des Mindestzeitfensters eintrifft, wird also bis zu dessen Ende zurückgehalten. Ist das nicht akzeptabel, den Inhalt sofort zeigen und die Anzeige darüber ausblenden lassen.',
        'Mit useTransition isPending als Lade-Flag übergeben.',
      ],
    },
    css: {
      label: 'CSS (verzögertes Einblenden)',
      explanation: 'Ein reiner CSS-Weg für die Verzögerung: Die Anzeige ist im DOM vorhanden, bleibt aber während der Verzögerung unsichtbar. Die Mindestanzeigedauer braucht weiterhin JavaScript.',
      notes: ['Das Element entfernen, sobald die Antwort eintrifft; wird es vor Ablauf der Verzögerung entfernt, wird es nie sichtbar.'],
    },
  }
}

function prompt(config: DelayedSpinnerConfig): string {
  const { delay, minDisplay } = config
  return `Implementiere einen verzögerten Ladeindikator mit Mindestanzeigedauer.

Verhalten
- Wenn eine Anfrage startet, warte ${delay} ms, bevor der Spinner erscheint. Trifft die Antwort früher ein, zeige das Ergebnis direkt und zeige den Spinner nie.
- Sobald der Spinner sichtbar ist, lass ihn mindestens ${minDisplay} ms sichtbar, auch wenn die Antwort früher eintrifft, damit er nicht flackert. Zeige dann das Ergebnis.
- Veranschauliche das mit drei simulierten Anfragen von etwa 150 ms, 700 ms und 2,5 s. Stelle jede Anfrage auf einer Zeitachse dar: die Dauer der Anfrage, die Verzögerungsschwelle und das Zeitfenster, in dem die Anzeige sichtbar war.
- Brich Timer ab, wenn eine Anfrage abgelöst oder die Komponente entfernt wird. Reserviere Platz für die Anzeige, damit Ein- und Ausblenden das Layout nicht verschiebt.
- Die zu vermeidende einfache Variante: ein Spinner, der sofort erscheint und bei schnellen Antworten aufblitzt.

Barrierefreiheit und Performance
- Verwende role="status" mit dem Text „Wird geladen…“ und aria-busy am aktualisierten Bereich.
- Bei prefers-reduced-motion: reduce den Spinner nicht drehen; statischen Text verwenden.
- Der Spinner animiert nur, solange er sichtbar ist. Verwende zwei Timer pro Anfrage und kein Polling.

Endergebnis: Schnelle Aktionen wirken sofort, und langsame erhalten eine ruhige Anzeige, die nicht flackert.`
}

export { documentation, implementation, prompt }
