import type { DocsTranslation } from '@/registry/localize'
import type { ScrollspyConfig } from './index'

const documentation: DocsTranslation<ScrollspyConfig>['documentation'] = {
  overview: {
    whatItIs:
      'Scrollspy hebt den Eintrag eines Inhaltsverzeichnisses (oder einer anderen Abschnittsnavigation) hervor, der zum gerade gelesenen Abschnitt gehört, und aktualisiert ihn beim Scrollen. Das Aktivieren eines Eintrags scrollt zu seinem Abschnitt.',
    howItWorks:
      'Jeder Abschnitt wird mit einem IntersectionObserver beobachtet. Die root des Observers ist der scrollende Container selbst, und ein negativer rootMargin verkleinert den beobachteten Bereich auf ein schmales Band nahe dem oberen Rand, die Aktivierungslinie. Der Abschnitt, der dieses Band gerade schneidet, ist der aktive; bei mehreren der erste in der Reihenfolge des Dokuments. Der passende Link erhält aria-current="true", und ein gleitender Indikator bewegt sich zu ihm. Ganz am Ende des Scrollbereichs wird der letzte Abschnitt aktiviert, auch wenn er das Band nie erreicht. Wird ein Link aktiviert, scrollt der Container sanft zum Abschnitt; die Hervorhebung bleibt während des Scrollens auf dem Ziel gesperrt, damit sie nicht durch die Abschnitte dazwischen flackert, und der Fokus wandert am Ende des Scrollens auf die Überschrift des Abschnitts.',
    trigger: 'Scrollen des Inhaltsbereichs oder Aktivieren eines Links im Inhaltsverzeichnis.',
    whyUseful:
      'In langen Dokumenten dient das Inhaltsverzeichnis zugleich als Karte: Es zeigt, wo man sich befindet und wie viel noch folgt, und erlaubt den Sprung zu einem anderen Teil, ohne zurückzuscrollen.',
    userExperience:
      'Die Seitenleiste bleibt sichtbar, während die Seite scrollt, und der aktuelle Abschnitt ist markiert. Ein Klick auf einen Eintrag gleitet zu seinem Abschnitt, und die Markierung ist schon dort, wenn man ankommt.',
    commonlyUsed: ['API- und Produktdokumentation', 'Lange Artikel mit Abschnitten', 'Einstellungsseiten mit Kategorienavigation', 'Rechtstexte und Richtlinien'],
  },
  technical: {
    animationProperties: ['transform: translateY() und height für den gleitenden Indikator', 'scrollTop für den sanften Sprung', 'color und background-color für den aktiven Link'],
    implementationTechniques: [
      'IntersectionObserver mit root auf dem Scroll-Container und einem rootMargin wie "-20% 0px -75% 0px", der ein Aktivierungsband erzeugt',
      'Ein Set der gerade schneidenden Abschnitts-IDs; der erste in der Reihenfolge des Dokuments gewinnt',
      'position: sticky für das Inhaltsverzeichnis im selben Scroll-Container',
      'aria-current="true" am aktiven Link',
      'Eine Sperre während des programmatischen Scrollens, damit die Hervorhebung den Abschnitten dazwischen nicht folgt',
      'Fokusverwaltung: Die Überschrift des Abschnitts hat tabindex="-1" und erhält nach dem Sprung den Fokus',
    ],
    suggestedTiming: '400 – 600 ms für den Sprung; 200 – 300 ms für den Indikator.',
    suggestedEasing: 'cubic-bezier(0.22, 1, 0.36, 1) (Ease-out).',
    performance: [
      'Die Callbacks des IntersectionObserver laufen gebündelt außerhalb des Scroll-Handlers; Layout nicht bei jedem Scroll-Ereignis lesen.',
      'Der Indikator bewegt sich nur mit transform und height. Die Positionen der Links einmal pro Änderung messen, nicht in jedem Frame.',
      'Nur die Abschnittselemente beobachten, nicht jeden Absatz.',
    ],
    accessibility: [
      'aria-current="true" kennzeichnet den aktiven Eintrag für assistive Technologien. Auch „location“ ist für die aktuelle Position innerhalb eines Dokuments gültig; „true“ ist der allgemeine Wert und wird hier verwendet, damit der Zustand einheitlich bereitgestellt wird. „page“ nur für die Navigation zwischen Seiten verwenden.',
      'Sich nicht allein auf Farbe verlassen: Die Demo verbindet Farbe mit einer Positionsmarkierung (dem Indikator).',
      'Den Fokus nach einem Sprung auf die Überschrift zu setzen, lässt Tastatur- und Screenreader-Nutzer an der richtigen Stelle weiterlesen; die Überschrift braucht tabindex="-1".',
      'Das Inhaltsverzeichnis ist eine nav-Landmark mit einem zugänglichen Namen wie „Auf dieser Seite“.',
      'Fixierte Kopfzeilen mit scroll-margin-top oder scroll-padding-top ausgleichen.',
      'Das programmatische Scrollen abbrechen, wenn der Nutzer mit Mausrad, Touch oder Tastatur übernimmt.',
    ],
    compatibility: [
      'IntersectionObserver wird von allen aktuellen Browsern unterstützt. Eine Rückfalllösung über die Scrollposition nur anbieten, wenn Umgebungen ohne ihn unterstützt werden müssen.',
    ],
  },
  bestPractices: {
    whenToUse: ['Lange Seiten mit drei oder mehr Abschnitten', 'Dokumentation und Referenzmaterial', 'Seiten, die nicht linear gelesen werden'],
    whenNotToUse: [
      'Kurze Seiten, auf denen alle Abschnitte gleichzeitig sichtbar sind',
      'Assistentenartige Abläufe, in denen der Fortschritt ausdrücklich angezeigt wird',
      'Seiten, deren Abschnitte kürzer als der Viewport sind, sodass mehrere gleichzeitig sichtbar sind',
    ],
    recommendedBehavior: [
      'Eine Aktivierungslinie im oberen Drittel des Viewports wählen',
      'Die Hervorhebung während des programmatischen Scrollens sperren',
      'Den letzten Abschnitt hervorheben, wenn das Ende erreicht ist',
      'Das Inhaltsverzeichnis fixiert und, wenn es lang ist, scrollbar halten',
    ],
    commonMistakes: [
      'Gegen den Viewport beobachten, obwohl der Inhalt in einem verschachtelten Container scrollt',
      'Ein zu hohes Band, sodass zwei Abschnitte gleichzeitig aktiv sind',
      'Der letzte, kurze Abschnitt wird nie aktiv',
      'Den URL-Hash bei jedem Scrollen aktualisieren, was den Verlauf füllt',
      'Flackernde Hervorhebung, während das Scrollen nach einem Klick durch andere Abschnitte läuft',
    ],
    mobile: [
      'Auf schmalen Bildschirmen klappt das Inhaltsverzeichnis oft in ein Menü oder einen fixierten Chip mit dem aktuellen Abschnitt ein; derselbe Observer steuert es.',
    ],
    reducedMotion:
      'Der Sprung zu einem Abschnitt erfolgt sofort, und der Indikator wechselt seine Position mit einer kurzen Änderung der opacity statt zu gleiten; der aktive Zustand und das Fokusverhalten bleiben unverändert.',
  },
  useCases: [
    { context: 'Dokumentation', example: 'Eine Liste „Auf dieser Seite“ am rechten Rand, in der die aktuelle Überschrift hervorgehoben ist.' },
    { context: 'Einstellungen', example: 'Kategorielinks, die einer langen Seite mit Einstellungen folgen.' },
    { context: 'Rechtliches', example: 'Eine fixierte Liste der Klauseln von Allgemeinen Geschäftsbedingungen.' },
  ],
}

function implementation(config: ScrollspyConfig): ReturnType<DocsTranslation<ScrollspyConfig>['implementation']> {
  const { activationLine, scrollMs, indicator } = config
  return {
    html: { explanation: 'Eine fixierte Navigations-Landmark neben Abschnitten, deren Überschriften tabindex="-1" haben.' },
    css: { explanation: `Aktive Gestaltung über aria-current${indicator ? ', dazu ein gleitender Indikator' : ''}.` },
    typescript: {
      explanation: `IntersectionObserver mit dem Container als root, einem Aktivierungsband bei ${activationLine} % und einer Sperre während des Sprungs von ${scrollMs} ms.`,
      notes: ['scrollend ist nicht überall verfügbar; ein Tween, der sein Ende meldet, oder ein kurzer Timeout als Rückfalllösung vermeidet die Abhängigkeit davon.'],
    },
  }
}

function prompt(config: ScrollspyConfig): string {
  return `Baue eine Dokumentationsseite mit einem Scrollspy-Inhaltsverzeichnis.

Layout
- Die Seite scrollt in ihrem eigenen Container (nicht im Fenster). Eine fixierte Navigation „Auf dieser Seite“ listet neben dem Artikel sieben Abschnitte auf (Einführung, Installation, Konfiguration, Authentifizierung, Webhooks, Ratenlimits, Fehlerbehandlung).

Verhalten
- Verwende einen IntersectionObserver mit root auf dem Scroll-Container und dem rootMargin "-${config.activationLine}% 0px -${Math.max(0, 100 - config.activationLine - 5)}% 0px". Der erste Abschnitt in der Reihenfolge des Dokuments, der das Band schneidet, ist aktiv. Erreicht das Scrollen das Ende, ist der letzte Abschnitt aktiv.
- Der aktive Link hat aria-current="true"${config.indicator ? ', und ein Indikatorbalken gleitet zu ihm (transform und height, 260 ms Ease-out)' : ' und einen eingefärbten Hintergrund'}.
- Das Aktivieren eines Links scrollt den Container über ${config.scrollMs} ms mit einer Ease-out-Kurve zum Abschnitt, sperrt die Hervorhebung während des Scrollens auf dem Ziel und setzt danach den Fokus auf die Überschrift des Abschnitts (tabindex="-1", preventScroll). Eingaben per Mausrad, Touch oder Taste brechen die Animation ab.

Barrierefreiheit
- Das Inhaltsverzeichnis ist eine nav-Landmark mit einem zugänglichen Namen. Verlasse dich nicht allein auf Farbe. Beachte prefers-reduced-motion mit einem sofortigen Sprung und einer Überblendung statt eines Gleitens.
- Verwende scroll-margin-top, damit fixierte Bedienelemente die Überschriften nicht verdecken.`
}

export { documentation, implementation, prompt }
