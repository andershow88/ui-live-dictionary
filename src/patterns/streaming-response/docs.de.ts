import type { DocsTranslation } from '@/registry/localize'
import type { StreamingResponseConfig } from './index'

const documentation: DocsTranslation<StreamingResponseConfig>['documentation'] = {
  overview: {
    whatItIs:
      'Eine Streaming-Antwort zeigt eine generierte Antwort, während sie noch entsteht: Der Text kommt in kleinen Chunks an und wird an das angehängt, was schon zu sehen ist. Eine Schreibmarke zeigt die Einfügeposition, und die Generierung lässt sich jederzeit stoppen.',
    howItWorks:
      'Der Client liest den Response-Body schrittweise (zum Beispiel mit der Streams API oder Server-Sent Events) und hängt jeden decodierten Chunk an die Nachricht an. Die Markdown-Struktur wird aus dem bisher empfangenen Text gerendert. Solange der Stream offen ist, ist die Nachricht als beschäftigt markiert, und die Ansicht folgt dem Ende des Textes; scrollt man nach oben, pausiert das Folgen, und ein Bedienelement „Zum Neuesten springen“ erscheint. Endet der Stream, erscheinen Aktionen wie Kopieren und Neu generieren, und der Abschluss wird einmal angesagt.',
    trigger: 'Die Person sendet eine Nachricht oder fordert eine neue Generierung an; danach treffen nach und nach Chunks vom Server ein.',
    whyUseful:
      'Die ersten Wörter sind lesbar, lange bevor die vollständige Antwort existiert. Die Wartezeit fühlt sich dadurch kürzer an, und man kann früh beurteilen, ob die Antwort nützlich ist, sie stoppen oder schon mit dem Lesen beginnen. Verglichen mit einem langen Spinner, auf den eine Textwand folgt, erklärt die Oberfläche außerdem, was gerade passiert.',
    userExperience:
      'Die Antwort wird vor den Augen der Lesenden geschrieben. Oberhalb der Einfügeposition bewegt sich nichts, und man behält die Kontrolle: Scrollen, Stoppen und Kopieren funktionieren, während Text ankommt.',
    commonlyUsed: ['Chat-Assistenten', 'Assistenten für Code und Texte', 'Antworten und Zusammenfassungen in der Suche', 'Ansichten für Log- und Build-Ausgaben'],
  },
  technical: {
    animationProperties: ['opacity (Blinken der Schreibmarke, nur während des Streamings)', 'scrollTop (dem Stream folgen)'],
    implementationTechniques: [
      'Den Body mit response.body.getReader() und einem TextDecoder mit { stream: true } lesen oder einen Server-Sent-Events-Stream mit EventSource verarbeiten; decodierten Text an den State anhängen.',
      'Updates bündeln: höchstens einmal pro Animation Frame (oder alle 50 – 100 ms) rendern statt einmal pro Netzwerk-Chunk.',
      'Markdown aus dem gesammelten Text rendern. Offene Konstrukte (ein nicht abgeschlossener Listeneintrag oder Code-Fence) sollten in ihrer endgültigen Form erscheinen, damit das Layout nicht springt, wenn der schließende Text ankommt.',
      'Dem Stream nur folgen, solange man am Ende des Scroll-Containers ist (Abstand zum Ende unter einem kleinen Schwellenwert). Das Folgen beenden, sobald nach oben gescrollt wird, und ein Bedienelement „Zum Neuesten springen“ anbieten.',
      'Mit einem AbortController abbrechen, damit die Netzwerkanfrage endet, wenn Stopp gedrückt wird; den Teiltext behalten und als gestoppt markieren.',
      'Die Schreibmarke nur zeigen, solange der Stream offen ist, und sie bei Abschluss, Stopp oder Fehler entfernen.',
    ],
    suggestedTiming: 'Chunks alle 30 – 120 ms wirken kontinuierlich. Die Schreibmarke ab der Anfrage zeigen, nicht erst ab dem ersten Chunk. Aktionen sofort zeigen, wenn der Stream endet.',
    suggestedEasing: 'Keines für den Text selbst. Ein kurzes Ease-out (150 – 200 ms) genügt für den Button „Zum Neuesten springen“.',
    performance: [
      'Das Anhängen von Text rendert eine Nachricht neu; frühere Blöcke memoisieren, damit lange Antworten nicht langsamer werden.',
      'Einmal pro gerendertem Bündel zum Ende scrollen, nicht einmal pro Zeichen.',
      'Nicht jedes Zeichen animieren; Einblendungen pro Chunk erzeugen viele Knoten und verbessern die Lesbarkeit selten.',
    ],
    accessibility: [
      'Die wachsende Nachricht während des Streamings mit aria-busy="true" markieren und aria-live nicht an die Nachricht selbst setzen: Eine Live-Region würde jeden Chunk ansagen.',
      'Das Ergebnis einmal über eine separate Live-Region (polite, role="status") ansagen, wenn die Antwort vollständig oder gestoppt ist.',
      'Den Scroll-Container per Tastatur fokussierbar halten und den Bedienelementen für Stopp und „Zum Neuesten springen“ sichtbare Fokusstile und zugängliche Namen geben.',
      'Nie nur über die Schreibmarke oder Farbe zeigen, dass die Generierung noch läuft; zusätzlich Text wie „Schreibt…“ oder einen Stopp-Button zeigen.',
    ],
    compatibility: [
      'Die Streams API (response.body, ReadableStream) und EventSource sind in aktuellen Evergreen-Browsern verfügbar; response.body per Feature Detection prüfen und andernfalls die ganze Antwort auf einmal lesen.',
    ],
  },
  bestPractices: {
    whenToUse: ['Generierte Antworten, die mehrere Sekunden dauern', 'Jede lange Antwort, bei der früher Inhalt nützlich ist', 'Ausgaben, die schrittweise entstehen, etwa Logs'],
    whenNotToUse: [
      'Kurze Antworten, die fast sofort da sind',
      'Inhalte, die nur als Ganzes sinnvoll sind (zum Beispiel ein strukturiertes Formular, das vollständig geprüft werden muss)',
    ],
    recommendedBehavior: [
      'Die Generierung stoppen lassen und die Teilantwort behalten.',
      'Auto-Scroll pausieren, wenn nach oben gescrollt wird, und einen Weg zurück zum Ende anbieten.',
      'Platz für noch offene Struktur reservieren, damit früherer Inhalt nie verrutscht.',
      'Kopieren und Neu generieren erst zeigen, wenn die Antwort vollständig oder gestoppt ist.',
    ],
    commonMistakes: [
      'Jeden Chunk für Screenreader ansagen',
      'Die Ansicht ans Ende zwingen, während jemand zurückscrollt',
      'Die Schreibmarke weiterblinken lassen, nachdem die Antwort beendet oder fehlgeschlagen ist',
      'Die ganze Nachricht bei jedem Chunk von oben neu rendern, was Flackern verursacht',
      'Die Teilantwort verwerfen, wenn die Generierung gestoppt wird',
    ],
    mobile: ['Das Stopp-Bedienelement in Daumennähe erreichbar halten und sicherstellen, dass die Bildschirmtastatur den neuesten Text nicht verdeckt.'],
    reducedMotion:
      'Die Schreibmarke bleibt durchgehend sichtbar statt zu blinken, und sonst bewegt sich nichts: Text wird einfach angehängt, und die Ansicht springt ans Ende, statt sanft zu scrollen. Das Streaming selbst ist Inhalt, keine Dekoration, und läuft daher weiter.',
  },
  useCases: [
    { context: 'Chat-Assistenten', example: 'Eine Antwort mit einem Absatz, einer Liste und einem kurzen Codeblock, Chunk für Chunk geschrieben.' },
    { context: 'Dokumentationssuche', example: 'Eine zusammengefasste Antwort, die schon erscheint, während die Suche noch läuft.' },
    { context: 'Entwicklerwerkzeuge', example: 'Gestreamte Build- oder Deployment-Logs, die dem Ende folgen, bis nach oben gescrollt wird.' },
  ],
}

function implementation(config: StreamingResponseConfig): ReturnType<DocsTranslation<StreamingResponseConfig>['implementation']> {
  const { chunkInterval, chunkWords } = config
  return {
    react: {
      explanation:
        'Eine Nachricht, die eine gestreamte Antwort liest, Chunks gebündelt anhängt, dem Ende nur folgt, solange man dort ist, und sich stoppen lässt.',
      notes: [
        'Die Live-Region ist von der Nachricht getrennt, damit nur der abschließende Status angesagt wird.',
        `Die Demo zeigt ${chunkWords} Wörter pro Takt von ${chunkInterval} ms, um Netzwerk-Chunks nachzuahmen.`,
      ],
    },
    css: {
      label: 'CSS (Schreibmarke)',
      explanation: 'Die Schreibmarke ist ein Inline-Element, das nur während des Streamings gerendert wird; ihr Blinken endet, wenn das Element entfernt wird.',
    },
  }
}

function prompt(config: StreamingResponseConfig): string {
  const { chunkInterval, chunkWords, caret, followStream } = config
  return `Implementiere eine Chat-Antwort mit Streaming in React + TypeScript.

Verhalten
- Die Nachricht des Assistenten wächst, während Chunks ankommen (in der Demo etwa ${chunkWords} Wörter alle ${chunkInterval} ms; in der Produktion response.body mit einem TextDecoder lesen und Renders auf höchstens eines pro ${chunkInterval} ms bündeln).
- Die Markdown-Struktur schrittweise rendern (Absatz, Aufzählung, kurzer Codeblock), indem an das bestehende DOM angehängt wird; Inhalt oberhalb der Einfügeposition darf sich nie bewegen.
- ${caret ? 'Eine Schreibmarke an der Einfügeposition nur zeigen, solange der Stream offen ist; sie bei Abschluss, Stopp oder Fehler entfernen.' : 'Keine Schreibmarke zeigen; Aktivität stattdessen mit der Beschriftung „Schreibt…“ anzeigen.'}
- ${followStream ? 'Automatisch zum Ende scrollen, solange man höchstens etwa 32 px davon entfernt ist. Sobald nach oben gescrollt wird, das Folgen pausieren und einen Pill-Button „Zum Neuesten springen“ zeigen, der zurückscrollt und das Folgen fortsetzt.' : 'Nicht automatisch scrollen; einen Pill-Button „Zum Neuesten springen“ zeigen, sobald man nicht am Ende ist.'}
- Ein Button „Generierung stoppen“ bricht die Anfrage ab (AbortController) und behält die Teilantwort, markiert als „Gestoppt“.
- Nach Abschluss oder Stopp „Kopieren“ und „Neu generieren“ zeigen.

Barrierefreiheit
- Der Nachrichten-Container hat während des Streamings aria-busy="true". Kein aria-live an der Nachricht verwenden. Eine separate role="status"-Region verwenden und einmal ansagen: „Antwort vollständig.“ oder „Generierung gestoppt.“
- Der Scroll-Bereich ist per Tastatur fokussierbar; jedes Bedienelement hat einen sichtbaren Fokusstil und einen Namen.
- Bei prefers-reduced-motion: reduce die Schreibmarke nicht blinken lassen und ohne sanftes Scrollen ans Ende springen.

Zu vermeidende einfache Variante: ein langer Spinner, auf den die vollständige Antwort auf einmal folgt, ohne Möglichkeit zu stoppen.`
}

export { documentation, implementation, prompt }
