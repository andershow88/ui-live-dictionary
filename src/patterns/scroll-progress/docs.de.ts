import type { DocsTranslation } from '@/registry/localize'
import type { ScrollProgressConfig } from './index'

const documentation: DocsTranslation<ScrollProgressConfig>['documentation'] = {
  overview: {
    whatItIs:
      'Eine Lesefortschrittsanzeige ist ein dünner Balken, meist am oberen Rand des Viewports oder eines Artikels, der sich beim Scrollen füllt. Oft steht eine Schätzung wie „noch 4 Min.“ daneben.',
    howItWorks:
      'Der Fortschritt ist die Scrollposition geteilt durch die maximale Scroll-Distanz. In Browsern, die scrollgesteuerte Animationen unterstützen, ist der Balken eine gewöhnliche CSS-Animation, deren Timeline die Scrollposition des Artikel-Containers ist (animation-timeline: scroll() oder eine benannte scroll-timeline); sie läuft also abseits des Main Threads und ohne Skript. Fehlt die Funktion, berechnet ein Scroll-Listener denselben Anteil und setzt transform: scaleX(). Die Demo erkennt die Unterstützung mit CSS.supports und zeigt, welcher Weg aktiv ist; beide Wege liefern dasselbe Ergebnis. Die verbleibende Lesezeit wird per Skript aus demselben Anteil berechnet, weil CSS keinen Text erzeugen kann.',
    trigger: 'Scrollen des Artikel-Containers.',
    whyUseful:
      'Ein Fortschrittshinweis sagt Lesenden, wie viel noch übrig ist. Das lässt lange Inhalte weniger abschreckend wirken und hilft bei der Entscheidung, jetzt weiterzulesen oder später. Er ist passiv: Er braucht keine Interaktion und keinen Platz über ein paar Pixel hinaus.',
    userExperience:
      'Der Balken wandert beim Lesen am oberen Rand entlang, erreicht mit dem Artikel sein Ende, und die Restzeit in der Ecke zählt herunter.',
    commonlyUsed: ['Blogbeiträge und lange Artikel', 'Dokumentationsseiten', 'Nutzungsbedingungen und Richtlinien', 'Fallstudien und Berichte'],
  },
  technical: {
    animationProperties: ['transform: scaleX() mit transform-origin: left (auf dem Compositor)', 'animation-timeline: scroll() oder eine benannte scroll-timeline'],
    implementationTechniques: [
      '@keyframes von scaleX(0) bis scaleX(1) mit animation-timeline: scroll(nearest block), wenn der Balken im Scroller liegt',
      'scroll-timeline-name am Scroller plus timeline-scope an einem gemeinsamen Vorfahren, wenn der Balken außerhalb liegt (wie in der Demo)',
      'Feature-Erkennung mit CSS.supports("animation-timeline: scroll()") oder @supports',
      'Ausweichlösung in JavaScript: scrollTop / (scrollHeight − clientHeight), geschrieben in transform: scaleX(), mit einem passiven Scroll-Listener',
      'Schätzung der Lesezeit aus der Wortzahl geteilt durch eine angenommene Lesegeschwindigkeit',
    ],
    suggestedTiming: 'Keine: Der Balken folgt direkt der Scrollposition. Üblich ist eine Balkendicke von 2 – 4 px.',
    suggestedEasing: 'linear. Der Fortschritt muss genau der Scrollposition entsprechen.',
    performance: [
      'Scrollgesteuerte Animationen von transform laufen auf dem Compositor und kommen ohne Scroll-Event-Handler aus.',
      'Der JavaScript-Weg sollte nur Scroll-Maße lesen (keine Layout-Schreibzugriffe) und ein transform schreiben; width nicht animieren.',
      'Text nur aktualisieren, wenn sich sein sichtbarer Wert ändert.',
    ],
    accessibility: [
      'Der Balken ist für assistive Technologien dekorativ (aria-hidden); er wiederholt eine Information, die das Scrollen bereits vermittelt. Nicht als progressbar bereitstellen, außer er steht für eine Aufgabe, auf die die Nutzer warten.',
      'Wenn die Restzeit wichtig ist, sie als Text zeigen und nicht nur über Farbe oder Länge.',
      'Für ausreichenden Kontrast von Spur und Füllung gegenüber der Seite sorgen (3:1 für grafische Objekte).',
      'Der Scroll-Container muss per Tastatur erreichbar sein, wenn er keine fokussierbaren Inhalte hat.',
    ],
    compatibility: [
      'Scrollgesteuerte CSS-Animationen sind in aktuellen Chromium-basierten Browsern verfügbar, andere Engines fügen die Unterstützung hinzu. Die Unterstützung prüfen und die JavaScript-Ausweichlösung behalten, bis alle Zielbrowser sie haben.',
    ],
  },
  bestPractices: {
    whenToUse: ['Lange Artikel, Dokumentationen und Berichte', 'Seiten, bei denen Lesende sich fragen könnten, wie viel noch kommt'],
    whenNotToUse: [
      'Kurze Seiten, die auf einen Bildschirm passen',
      'Seiten mit endloser oder unvorhersehbarer Länge, auf denen der Balken nie zur Ruhe käme',
      'Oberflächen, in denen er eine stärkere Anzeige doppeln würde',
    ],
    recommendedBehavior: [
      'Den Balken dünn und am oberen Rand halten',
      'Den Fortschritt am Artikelinhalt messen, nicht an der ganzen Seite samt Kommentaren und Fußzeilen',
      'Ihn ab dem ersten Pixel Scrollen zeigen',
      'Ihn nur mit einer Schätzung kombinieren, wenn sie einigermaßen genau ist',
    ],
    commonMistakes: [
      'Das ganze Dokument messen, sodass der Balken am Ende des Artikels nie ankommt',
      'width animieren, was bei jedem Scroll-Ereignis ein Layout auslöst',
      'Skript und Timeline gleichzeitig verwenden, sodass der Balken zittert',
      'Den Balken so dick oder bunt machen, dass er mit dem Inhalt konkurriert',
      'Restzeit-Schätzungen zeigen, die springen, weil sie aus unzuverlässigen Daten berechnet werden',
    ],
    mobile: ['Mobile Browser verschieben beim Scrollen ihre eigenen Symbolleisten; den Balken im Inhaltsbereich halten und auf einem Gerät testen.'],
    reducedMotion:
      'Der Balken hat keine eigene Animation; er folgt der Scrollposition. Bei reduzierter Bewegung zeigt die Beschriftung zusätzlich den Prozentwert, sodass der Fortschritt auch als Text verfügbar ist und nicht nur als sich bewegender Balken.',
  },
  useCases: [
    { context: 'Redaktion', example: 'Ein Balken über einem langen Artikel mit „noch 4 Min.“.' },
    { context: 'Dokumentation', example: 'Ein Fortschrittsbalken auf einem langen Leitfaden neben dem Seitentitel.' },
    { context: 'Recht', example: 'Eine Leseanzeige auf Seiten mit allgemeinen Geschäftsbedingungen.' },
  ],
}

function implementation(config: ScrollProgressConfig): ReturnType<DocsTranslation<ScrollProgressConfig>['implementation']> {
  return {
    css: {
      explanation: `Ein Balken von ${config.height} px. Wo unterstützt, treibt die Scrollposition des Artikels die Animation an; sonst bleibt die Füllung bei scaleX(0), bis das Skript sie aktualisiert.`,
      notes: [
        'Die JavaScript-Ausweichlösung behalten, bis jeder unterstützte Browser scrollgesteuerte Animationen hat.',
        'Eine scrollgesteuerte Animation schreitet nur fort, wenn sich die Scrollposition ändert: In Ruhe kostet sie nichts, auch wenn getAnimations() sie weiterhin als laufend meldet.',
      ],
    },
    typescript: { explanation: 'Feature-Erkennung, das transform der Ausweichlösung und die Anzeige der Restzeit.' },
    react: { explanation: 'Ein Hook, der die Ref des Containers, den Fortschrittsanteil und die Beschriftung zurückgibt.' },
  }
}

function prompt(config: ScrollProgressConfig): string {
  const technique =
    config.technique === 'css'
      ? 'ausschließlich eine scrollgesteuerte CSS-Animation (animation-timeline)'
      : config.technique === 'js'
        ? 'ausschließlich einen Scroll-Listener in JavaScript'
        : 'eine scrollgesteuerte CSS-Animation, wo sie unterstützt wird, mit einer Ausweichlösung in JavaScript'
  return `Ergänze einen langen Artikel, der in seinem eigenen Container scrollt, um eine Lesefortschrittsanzeige.

Gestaltung
- Ein Balken von ${config.height} px über den oberen Rand des Artikelrahmens auf einer dezenten Spur. Die Füllung hat die Akzentfarbe und wird mit transform: scaleX() vom linken Rand aus skaliert (nie width animieren).
- Ein kleines abgerundetes Label (Pill) in der Kopfzeile zeigt die Restzeit: oben „noch ${config.minutes} Min.“, beim Scrollen herunterzählend, und am Ende „Gelesen“.

Technik
- Verwende ${technique}. Prüfe die Unterstützung mit CSS.supports("animation-timeline: scroll()") und timeline-scope. Beide Wege müssen gleich aussehen: linear, ohne Easing, ohne Verzögerung.
- Fortschritt = scrollTop / (scrollHeight - clientHeight), gemessen nur am Artikel-Container.

Barrierefreiheit und Performance
- Markiere den Balken mit aria-hidden; die Beschriftung bleibt echter Text. Gib dem Scroll-Container einen Namen und mache ihn per Tastatur fokussierbar, wenn er keine fokussierbaren Inhalte hat.
- Passiver Scroll-Listener; aktualisiere die Beschriftung nur, wenn sich ihr Text ändert.
- Bei prefers-reduced-motion: reduce folgt der Balken weiterhin direkt dem Scrollen; zeige zusätzlich den Prozentwert als Text.`
}

export { documentation, implementation, prompt }
