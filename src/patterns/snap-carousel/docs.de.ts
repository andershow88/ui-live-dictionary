import type { DocsTranslation } from '@/registry/localize'
import type { SnapCarouselConfig } from './index'

const documentation: DocsTranslation<SnapCarouselConfig>['documentation'] = {
  overview: {
    whatItIs:
      'Ein Scroll-Snap-Karussell ist eine horizontale Kartenreihe in einem eigenen Scroll-Container. CSS Scroll Snapping lässt die Reihe so zur Ruhe kommen, dass eine Karte am Rand des Containers ausgerichtet ist, statt an einer beliebigen Position stehen zu bleiben.',
    howItWorks:
      'Der Scroll-Container setzt scroll-snap-type auf der x-Achse; jede Karte setzt scroll-snap-align. Nach jeder Scroll-Geste (Wischen auf dem Touchscreen, Trackpad, Mausrad, Ziehen, Tastatur) rastet der Browser an der nächstgelegenen Snap-Position ein. Die Buttons für zurück und weiter rufen scrollTo() um eine Seite auf, und ein Scroll-Listener leitet die aktuelle Seite für die Punkte und für den deaktivierten Zustand der Buttons ab. Eine Kartenbreite, die einen Teil der nächsten Karte sichtbar lässt, signalisiert, dass es mehr zu scrollen gibt.',
    trigger: 'Wischen, Ziehen, Scrollen mit Trackpad oder Mausrad, Pfeiltasten, die Buttons für zurück und weiter oder ein Seitenpunkt.',
    whyUseful:
      'Es zeigt mehr Elemente, als auf den Bildschirm passen, ohne Seitenwechsel, hält jede Karte vollständig lesbar, wenn die Reihe stoppt, und arbeitet mit nativem Scrollen, sodass sich Schwung, Touch und assistive Technologien so verhalten, wie Nutzer es erwarten.',
    userExperience:
      'Die Reihe gleitet und rastet mit einer Karte bündig am Rand ein; der schmale Streifen der nächsten Karte lädt zum nächsten Wischen ein, und die Punkte zeigen, wo man sich befindet.',
    commonlyUsed: ['Reihen mit empfohlenen Inhalten in Streaming- und Shopping-Apps', 'Bildergalerien und Story-Leisten auf Mobilgeräten', 'Hervorgehobene Funktionen und Kundenstimmen', 'Onboarding-Karten'],
  },
  technical: {
    animationProperties: ['scrollLeft (natives Scrollen)', 'scroll-behavior: smooth oder scrollTo({ behavior: "smooth" })', 'Breite des aktiven Seitenpunkts'],
    implementationTechniques: [
      'scroll-snap-type: x mandatory (oder proximity) am Scroll-Container und scroll-snap-align: start an jeder Karte',
      'Kartenbreite als Bruchteil des Containers abzüglich eines „Anschnitts“, damit die nächste Karte teilweise sichtbar ist',
      'scrollTo({ left, behavior }) für die Buttons und Punkte; das Ziel ist der offsetLeft der ersten Karte einer Seite',
      'Ein Scroll-Listener, der Seite, Anfangs- und Endzustand ableitet; den React-State nur aktualisieren, wenn sich diese Werte ändern',
      'aria-disabled statt disabled an den Buttons, damit der Fokus nicht verloren geht, wenn das Ende erreicht ist',
      'Optionales Ziehen mit dem Zeiger für Mausnutzer: das Einrasten während des Ziehens abschalten und beim Loslassen zur nächstgelegenen Karte scrollen',
    ],
    suggestedTiming: 'Das Timing des sanften Scrollens bestimmt der Browser. Den Übergang der Punkte bei etwa 150 – 200 ms halten.',
    suggestedEasing: 'Das Easing des Scrollens dem Browser überlassen. Für die Punkteanzeige ease-out verwenden.',
    performance: [
      'Scrollen und Einrasten übernimmt der Scroll-Thread oder der Compositor des Browsers; außer dem Scroll-Listener läuft kein JavaScript im kritischen Pfad.',
      'Den Scroll-Listener günstig halten: scrollLeft und clientWidth lesen und den State nur setzen, wenn sich die abgeleitete Seite ändert.',
      'Für Bilder Lazy Loading und feste Abmessungen verwenden, damit sich Karten beim Scrollen nicht verschieben.',
    ],
    accessibility: [
      'Dem Bereich die Rolle region (oder group) mit aria-roledescription="carousel" und einen zugänglichen Namen geben; jede Folie beschriften, zum Beispiel „3 von 8“.',
      'Den Scroll-Container fokussierbar machen (tabindex="0") mit einem sichtbaren Fokusindikator und Pfeil nach links und rechts, Pos1 und Ende unterstützen.',
      'Nicht automatisch abspielen. Bewegte Inhalte, die sich nicht pausieren lassen, sind eine Barriere (WCAG Pause, Stop, Hide); eine von Nutzern gesteuerte Reihe braucht keine Pause-Funktion.',
      'Die Buttons für zurück und weiter brauchen zugängliche Namen und müssen mindestens 24 × 24 CSS-Pixel groß sein.',
      'Die Seite über eine höfliche Live-Region oder sichtbaren Text wie „Seite 2 von 4“ ansagen.',
      'Karten außerhalb des sichtbaren Bereichs, die Links oder Buttons enthalten, bleiben fokussierbar; wird eine fokussiert, scrollt sie ins Bild, was das erwartete Verhalten ist.',
    ],
    compatibility: [
      'CSS Scroll Snapping ist eine seit Langem breit implementierte Funktion, aber die Einzelheiten, wie der Browser nach programmatischem Scrollen einrastet und wie sich das mit sanftem Scrollen verbindet, unterscheiden sich; das Verhalten in den unterstützten Browsern testen.',
      'scroll-snap-stop, scroll-padding und scroll-margin verfeinern das Verhalten; neuere Ergänzungen per Feature Detection prüfen, bevor man sich darauf verlässt.',
    ],
  },
  bestPractices: {
    whenToUse: [
      'Eine Sammlung durchstöbern, die Menschen überfliegen statt der Reihe nach zu lesen',
      'Der Platz ist begrenzt, besonders auf Mobilgeräten',
      'Die Elemente sind in sich geschlossene Karten ähnlicher Größe',
    ],
    whenNotToUse: [
      'Wichtige Inhalte, die alle Nutzer sehen müssen (nicht außerhalb des sichtbaren Bereichs verstecken)',
      'Ein einziger, langer Lesefluss',
      'Elemente, die Menschen nebeneinander vergleichen müssen (ein Raster verwenden)',
    ],
    recommendedBehavior: [
      'Einen Teil der nächsten Karte zeigen, damit der Hinweis ohne Anleitung sichtbar ist',
      'Zurück und Weiter an den Enden deaktivieren und die aktuelle Position anzeigen',
      'Für gleichförmige Karten mandatory bevorzugen und proximity für Reihen mit gemischten Inhalten',
      'Nie automatisch abspielen; muss die Reihe automatisch weiterlaufen, eine Pause-Funktion anbieten und bei Fokus und Hover anhalten',
    ],
    commonMistakes: [
      'Die Scrollleiste ausblenden und keinen anderen Hinweis geben, dass die Reihe scrollt',
      'disabled an den Buttons verwenden, sodass der Tastaturfokus auf der ersten und letzten Seite verloren geht',
      'Die Reihe automatisch abspielen oder endlos wiederholen, was Lesen und Bedienen erschwert',
      'Große Karten auf einem schmalen Bildschirm einrasten lassen, sodass mandatory die Nutzer zwischen sehr langen Schritten festhält',
      'Bei jedem Scroll-Event das Layout lesen, ohne die State-Aktualisierungen zu drosseln',
    ],
    mobile: ['Natives Touch-Scrollen mit Einrasten fühlt sich natürlich an; touch-action großzügig halten, damit vertikales Scrollen der Seite auch auf der Reihe funktioniert.'],
    reducedMotion:
      'Bei reduzierter Bewegung scrollen die Buttons und Punkte mit behavior: "auto", sodass die Reihe zum Ziel springt, statt zu gleiten, und die Breite der Punkte ändert sich sofort. Direkte Manipulation (Ziehen oder Wischen) funktioniert weiterhin.',
  },
  useCases: [
    { context: 'Outdoor- und Reise-Apps', example: 'Eine Reihe empfohlener Wanderwege mit einem Anschnitt der nächsten Karte.' },
    { context: 'Streaming und Shopping', example: 'Horizontale Regale mit Titeln oder Produkten.' },
    { context: 'Onboarding', example: 'Karten mit Funktionen, durch die Nutzer in ihrem eigenen Tempo wischen.' },
  ],
}

function implementation(config: SnapCarouselConfig): ReturnType<DocsTranslation<SnapCarouselConfig>['implementation']> {
  const { perPage, peek, strictness } = config
  return {
    css: {
      explanation: `Einrasten nur mit CSS: ${perPage} ${perPage > 1 ? 'Karten' : 'Karte'} pro Seite, ${peek} px der nächsten Karte sichtbar, Einrasten mit ${strictness}.`,
    },
    'react-ts': {
      explanation: 'Buttons scrollen um eine Seite; die Seite und die Endzustände werden aus der Scrollposition abgeleitet.',
      notes: ['Der Scroll-Container braucht position: relative, damit offsetLeft von ihm aus gemessen wird.'],
    },
  }
}

function prompt(config: SnapCarouselConfig): string {
  return `Baue ein horizontales Scroll-Snap-Karussell aus Karten (ein „Scroll-Snap Carousel“) in React und TypeScript.

Layout: eine Flex-Reihe in einem eigenen Scroll-Container mit overflow-x: auto, scroll-snap-type: x ${config.strictness} und scroll-snap-align: start an jeder Karte. Zeige ${config.perPage} ${config.perPage > 1 ? 'Karten' : 'Karte'} pro Seite mit einem Abstand von ${config.gap} px und bemiss die Karten so, dass ${config.peek} px der nächsten Karte als Hinweis sichtbar bleiben. Blende die Scrollleiste visuell aus, halte den Container aber per Touch, Trackpad, Mausrad und Tastatur scrollbar.

Bedienelemente: Buttons für zurück und weiter, die mit scrollTo({ left, behavior: 'smooth' }) um eine Seite scrollen, auf der ersten und letzten Seite mit aria-disabled (nicht disabled) und verringerter opacity; Seitenpunkte, die die aus scrollLeft abgeleitete Seite anzeigen und beim Drücken zu einer Seite springen (zugängliche Namen „Zu Seite N“, aria-current am aktiven); sichtbarer Text „Seite N von M“ in einer höflichen Live-Region.

Tastatur: Der Scroll-Container ist fokussierbar und hat einen sichtbaren Fokusring; Pfeil nach links und rechts blättern um eine Seite, Pos1 und Ende springen zur ersten und letzten Seite.

Nicht automatisch abspielen. Berücksichtige prefers-reduced-motion, indem mit behavior: 'auto' gescrollt wird. Der Bereich hat aria-roledescription="carousel" und einen zugänglichen Namen; jede Karte ist eine Gruppe mit aria-roledescription="slide" und einer Beschriftung wie „3 von 8“.

Gestalte es mit ruhigen, abgerundeten Karten, dezenten Rahmen und Design-Tokens für die Farben.`
}

export { documentation, implementation, prompt }
