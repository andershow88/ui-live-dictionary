import type { DocsTranslation } from '@/registry/localize'
import type { InfiniteScrollConfig } from './index'

const documentation: DocsTranslation<InfiniteScrollConfig>['documentation'] = {
  overview: {
    whatItIs:
      'Endloses Scrollen hängt die nächste Seite einer Liste automatisch an, wenn sich die Nutzer dem Ende des geladenen Inhalts nähern. So liest sich eine lange Sammlung wie ein durchgehender Feed statt wie eine Folge nummerierter Seiten.',
    howItWorks:
      'Ein unsichtbares Sentinel-Element steht nach dem letzten Eintrag. Ein IntersectionObserver, dessen root der Scroll-Container und nicht der Viewport des Browsers ist, meldet, wenn das Sentinel-Element innerhalb eines Vorlade-Abstands an den sichtbaren Bereich herankommt. Die Komponente fordert dann die nächste Seite an, zeigt Skeleton-Zeilen mit der Höhe echter Zeilen und blendet die neuen Einträge unterhalb der vorhandenen ein. Wenn keine Daten mehr kommen, ersetzt eine Meldung am Ende der Liste das Ladeelement.',
    trigger: 'Scrollen, bis ein Sentinel-Element am Ende der Liste im Scroll-Container sichtbar wird.',
    whyUseful:
      'Das Stöbern fühlt sich durchgehend an: Es gibt keine Entscheidung zum Umblättern, kein Neuladen und keine verlorene Scrollposition. Es passt zu Inhalten, die erkundet statt gezielt gesucht werden.',
    userExperience:
      'Die Liste geht beim Lesen einfach weiter. Unten erscheint kurz ein Skeleton, neue Einträge blenden ein, und der gerade gelesene Teil bewegt sich nie.',
    commonlyUsed: ['Social- und Aktivitäts-Feeds', 'Benachrichtigungs- und Update-Streams', 'Bild- und Videogalerien', 'Suchergebnisse in Produkten zum Erkunden'],
  },
  technical: {
    animationProperties: ['opacity', 'transform: translateY()', 'Pulsieren des Skeletons (nur während des Ladens)'],
    implementationTechniques: [
      'IntersectionObserver mit dem Scroll-Container als root und einem unteren rootMargin als Vorlade-Abstand',
      'Eine Sperre für die laufende Anfrage, damit das Sentinel-Element dieselbe Seite nicht zweimal auslösen kann',
      'Skeleton-Zeilen mit genau der Höhe echter Zeilen, damit der Ladezustand keine Layoutverschiebung verursacht',
      'Den Observer nach jedem Ladevorgang neu erzeugen, damit ein weiterhin sichtbares Sentinel-Element die nächste Seite auslöst',
      'Ein sichtbarer Button „Mehr laden“ als Weg für die Tastatur und als Ausweichlösung, der optional nach einigen automatischen Ladevorgängen übernimmt',
      'Eine Live-Region mit aria-live="polite", die ansagt, wie viele Einträge hinzugekommen sind',
    ],
    suggestedTiming:
      '100 – 400 px vor dem Ende vorladen, damit die nächste Seite bei der Ankunft oft schon bereit ist; neue Zeilen über etwa 300 ms mit einer Staffelung von 40 – 50 ms einblenden.',
    suggestedEasing: 'Ease-out (zum Beispiel cubic-bezier(0.22, 1, 0.36, 1)) für das Einblenden und die kleine Bewegung nach oben.',
    performance: [
      'Observer-Callbacks laufen abseits des Scroll-Handlers: keine Scroll-Listener und kein Auslesen des Layouts bei jedem Scroll-Ereignis.',
      'Bei den neuen Zeilen nur opacity und transform animieren.',
      'Das DOM wächst mit jeder Seite. Für sehr lange Feeds dieses Pattern mit Listenvirtualisierung kombinieren oder weit entfernte Seiten entfernen.',
    ],
    accessibility: [
      'Einen echten Button „Mehr laden“ anbieten: Er gibt Tastatur- und Screenreader-Nutzern einen verlässlichen Weg weiterzumachen und funktioniert auch, wenn der Observer nie auslöst.',
      'Geladene Einträge über eine Live-Region mit aria-live="polite" ansagen („5 weitere Updates geladen. 15 von 25 werden angezeigt“) und während des Ladens aria-busy an der Liste setzen.',
      'Inhalte der Fußzeile außerhalb des Scrollbereichs halten, damit sie erreichbar bleiben; eine endlos wachsende Seite schiebt eine Fußzeile außer Reichweite.',
      'Den Fokus nicht verschieben, wenn Einträge angehängt werden, und die Scrollposition stabil halten.',
      'Das Ende der Liste ausdrücklich zeigen, damit klar ist, dass es nichts mehr zu finden gibt.',
    ],
    compatibility: ['IntersectionObserver ist in aktuellen Browsern breit verfügbar; die Unterstützung prüfen und auf den Button „Mehr laden“ zurückfallen.'],
  },
  bestPractices: {
    whenToUse: [
      'Erkundendes Stöbern, bei dem Nutzer überfliegen, statt einen bestimmten Eintrag zu suchen',
      'Chronologische Feeds und Streams',
      'Touch-Oberflächen, auf denen das Antippen von Seitenzahlen umständlich ist',
    ],
    whenNotToUse: [
      'Zielgerichtete Aufgaben, bei denen Menschen zu einer Position zurückkehren oder Einträge über Seiten hinweg vergleichen müssen',
      'Inhalte mit einer wichtigen Fußzeile, die erreichbar bleiben muss',
      'Tabellen und Datenbestände, die Nutzer sortieren, filtern oder in denen sie springen; Paginierung oder eine virtualisierte Liste verwenden',
    ],
    recommendedBehavior: [
      'Einen Vorlade-Abstand verwenden, damit die nächste Seite ankommt, bevor das Ende erreicht ist',
      'Platz mit Skeleton-Zeilen in der echten Zeilenhöhe reservieren',
      'Einen Button „Mehr laden“ anbieten und erwägen, nach einigen automatischen Ladevorgängen auf ihn umzuschalten',
      'Scrollposition und URL-Zustand wiederherstellbar halten, wenn Nutzer wegnavigieren und zurückkommen',
      'Eine Meldung am Ende der Liste zeigen',
    ],
    commonMistakes: [
      'Den Viewport des Browsers beobachten, obwohl die Liste in einem Container scrollt (die Option root muss der Container sein)',
      'Mehrere Anfragen für dieselbe Seite auslösen, weil das Sentinel-Element sichtbar bleibt',
      'Eine Fußzeile hinter die Liste setzen, sodass sie nie erreicht werden kann',
      'Einträge während des Ladens ersetzen oder ihre Höhe ändern, sodass der Inhalt springt',
      'Nichts ansagen, sodass Screenreader-Nutzer nicht erfahren, dass weitere Inhalte angekommen sind',
    ],
    mobile: [
      'Scrollen per Touch fühlt sich bei Feeds natürlich an. Zeilen mindestens 44 px hoch halten, verschachtelte Scroll-Fallen vermeiden und den Button „Mehr laden“ groß genug zum Antippen machen.',
    ],
    reducedMotion:
      'Bei reduzierter Bewegung erscheinen neue Zeilen mit einer kurzen Überblendung der opacity von etwa 120 ms, ohne Bewegung und ohne Staffelung, und das Lade-Skeleton pulsiert nicht.',
  },
  useCases: [
    { context: 'Aktivitäts-Feeds', example: 'Ein Changelog oder Status-Feed, der beim Weiterlesen ältere Updates lädt.' },
    { context: 'Medienbibliotheken', example: 'Ein Fotoraster, das nahe dem unteren Ende die nächste Reihe Vorschaubilder lädt.' },
    { context: 'Suche', example: 'Ergebnisse zum Erkunden, bei denen nach einigen automatischen Seiten ein Button „Mehr laden“ übernimmt.' },
  ],
  interpretationNote:
    'Die Demo scrollt in ihrem eigenen Container, daher wird das Sentinel-Element mit diesem Container als root des Observers beobachtet. Auf einer ganzen Seite ist root normalerweise der Viewport (root: null).',
}

function implementation(_config: InfiniteScrollConfig): ReturnType<DocsTranslation<InfiniteScrollConfig>['implementation']> {
  return {
    react: {
      explanation:
        'Ein Feed, der ein Sentinel-Element in seinem eigenen Scroll-Container beobachtet, Skeleton-Zeilen zeigt, während eine Seite lädt, und nach der eingestellten Zahl automatischer Ladevorgänge auf einen Button zurückfällt.',
    },
    fade: {
      label: 'Einblenden mit WAAPI',
      explanation: 'Nur die gerade angehängten Zeilen animieren, einmal und mit kurzer Staffelung. Bei gewünschter reduzierter Bewegung nur opacity verwenden.',
    },
  }
}

function prompt(config: InfiniteScrollConfig): string {
  const { pageSize, pages, latency, prefetch, autoLoads } = config
  return `Baue eine Feed-Komponente mit endlosem Scrollen („Infinite Scroll“) in React und TypeScript.

Verhalten
- Der Feed scrollt in seinem eigenen Container (overflow-y: auto, role="region" mit einem zugänglichen Namen, tabIndex 0). Er beginnt mit ${pageSize * 2} Einträgen und enthält insgesamt ${pageSize * pages} Einträge, die jeweils zu ${pageSize} geladen werden.
- Setze ein unsichtbares Sentinel-Element (Höhe 1 px, aria-hidden) nach den letzten Eintrag und beobachte es mit einem IntersectionObserver, dessen root der Scroll-Container ist und dessen rootMargin "0px 0px ${prefetch}px 0px" lautet. Erzeuge den Observer nach jedem Ladevorgang neu, damit ein weiterhin sichtbares Sentinel-Element die nächste Seite auslöst. Verhindere gleichzeitige Anfragen.
- Während eine Seite lädt (etwa ${latency} ms), zeige Skeleton-Zeilen mit genau der Höhe echter Zeilen und setze aria-busy an der Liste. Blende die neuen Zeilen dann ein (opacity und eine Bewegung von 8 px nach oben, 320 ms, ease-out, 45 ms Staffelung). Inhalt darüber darf sich nie bewegen.
- Beende nach ${autoLoads} automatischen Ladevorgängen die Beobachtung und setze auf einen Button „Weitere Updates laden“. Der Button muss immer als Weg für die Tastatur und als Ausweichlösung vorhanden sein; ist IntersectionObserver nicht verfügbar, funktioniert nur der Button.
- Zeige am Ende „Du hast alles gesehen“ statt des Buttons.
- Halte die Fußzeile außerhalb des Scroll-Containers, damit sie erreichbar bleibt.

Barrierefreiheit
- Sage jeden Ladevorgang in einer Live-Region mit aria-live="polite" an, zum Beispiel „${pageSize} weitere Updates geladen. ${pageSize * 3} von ${pageSize * pages} werden angezeigt“ nach dem ersten Laden, das mit zwei Seiten beginnt.
- Verschiebe den Fokus nicht, wenn Einträge angehängt werden. Alle Bedienelemente haben sichtbare Fokusstile und Zielflächen von mindestens 24 x 24 px.
- Bei prefers-reduced-motion: reduce nur eine Überblendung der opacity über 120 ms, ohne Bewegung, Staffelung oder Pulsieren des Skeletons.

Performance
- Keine Scroll-Event-Listener. Animiere nur opacity und transform. Weise für sehr lange Feeds darauf hin, dass Virtualisierung oder das Entfernen weit entfernter Seiten nötig ist.`
}

export { documentation, implementation, prompt }
