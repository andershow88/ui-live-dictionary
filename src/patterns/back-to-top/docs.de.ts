import type { DocsTranslation } from '@/registry/localize'
import type { BackToTopConfig } from './index'

const documentation: DocsTranslation<BackToTopConfig>['documentation'] = {
  overview: {
    whatItIs:
      'Ein Nach-oben-Button ist ein kontextbezogener Button, der verborgen bleibt, solange man sich nahe am Anfang einer langen Seite befindet, und erscheint, sobald über eine Schwelle hinaus gescrollt wurde. Mit einer einzigen Aktion führt er zurück an den Anfang. Ein optionaler Ring um ihn zeigt, wie weit man im Inhalt ist.',
    howItWorks:
      'Ein Scroll-Handler liest scrollTop des Containers. Überschreitet der Wert die Schwelle, wechselt der Button vom verborgenen Zustand (transparent, leicht verkleinert und versetzt, visibility: hidden) in den sichtbaren. Der Fortschrittsring ist ein SVG-Kreis, dessen stroke-dashoffset sich aus scrollTop geteilt durch die scrollbare Strecke ergibt. Das Aktivieren des Buttons animiert scrollTop mit einer Easing-Kurve auf 0; jede Eingabe per Mausrad, Touch oder Taste bricht die Animation ab. Ist sie beendet, wandert der Fokus auf eine Überschrift am Anfang des Inhalts, damit der nächste Druck auf Tab oben weitermacht statt beim nun verborgenen Button.',
    trigger: 'Die Scrollposition überschreitet eine Schwelle; Aktivieren per Klick, Tippen oder Tastatur.',
    whyUseful:
      'Auf einer langen Seite ist das Zurückscrollen an den Anfang langsam und mühsam, besonders auf Touch-Geräten. Ein einziges, vorhersehbares Bedienelement erspart diese Mühe, ohne Platz zu belegen, solange es nicht gebraucht wird.',
    userExperience:
      'Das Bedienelement erscheint erst, wenn es nützlich wird. Der Fortschrittsring dient zugleich als dezenter Hinweis auf die Leseposition, und die animierte Rückkehr erhält die Orientierung.',
    commonlyUsed: ['Lange Artikel und Dokumentationen', 'Changelogs und Archive', 'Endlose oder sehr lange Feeds', 'Mobile Webseiten'],
  },
  technical: {
    animationProperties: ['opacity', 'transform: translate3d() scale()', 'stroke-dashoffset (Fortschrittsring)', 'scrollTop (Rückkehranimation)'],
    implementationTechniques: [
      'Scroll-Schwelle mit einem booleschen Zustand und visibility: hidden, solange der Button inaktiv ist',
      'SVG-Kreis mit stroke-dasharray gleich dem Umfang und einem stroke-dashoffset, der vom Scroll-Fortschritt gesteuert wird, um −90° gedreht, damit er oben beginnt',
      'Rückkehr per Tween im Skript oder mit window.scrollTo({ top: 0, behavior: "smooth" }) / element.scrollTo',
      'Nach der Rückkehr den Anfang des Inhalts fokussieren (tabindex="-1")',
      'Optional: scrollgesteuerte CSS-Animation (animation-timeline: scroll()) für den Ring, wo sie unterstützt wird',
    ],
    suggestedTiming: 'Erscheinen und Verschwinden 200 – 260 ms; Rückkehranimation 400 – 800 ms unabhängig von der Strecke, durch Eingaben unterbrechbar.',
    suggestedEasing: 'Ease-out (cubic-bezier(0.22, 1, 0.36, 1)) für das Erscheinen; Ease-in-out für die Rückkehr.',
    performance: [
      'scrollTop in einem passiven Scroll-Listener lesen und nur aktualisieren, was sich geändert hat; nicht bei jedem Pixel neu rendern.',
      'Den stroke-dashoffset des Rings direkt in das SVG-Attribut schreiben statt über den State.',
      'Nur opacity und transform animieren; nach dem Ausblenden mit visibility: hidden verbergen, damit der Button aus der Tab-Reihenfolge verschwindet.',
    ],
    accessibility: [
      'Einen echten <button> mit einem zugänglichen Namen wie „Nach oben“ verwenden; ein Icon allein ist kein Name.',
      'Das Ziel auf Touch-Oberflächen mindestens 44 × 44 px groß machen (WCAG 2.2 verlangt mindestens 24 × 24 px).',
      'Den Button im verborgenen Zustand aus der Tab-Reihenfolge und dem Accessibility-Tree heraushalten (visibility: hidden).',
      'Nach der Rückkehr den Fokus an den Anfang des Inhalts verschieben; sonst geht der Fokus verloren, wenn der Button verschwindet.',
      'Die Position nicht allein über den Ring vermitteln: Er ist dekorativer Fortschritt, nicht der einzige Weg zu verstehen, wo man sich befindet.',
      'Bei prefers-reduced-motion: reduce ohne Animation nach oben springen und auf die Skalierung verzichten.',
    ],
    compatibility: [
      'Scrollgesteuerte CSS-Animationen (animation-timeline: scroll()) sind neuer als die hier verwendeten Techniken; vor dem Einsatz die Kompatibilitätstabelle auf MDN prüfen und einen Fallback per Skript behalten.',
    ],
  },
  bestPractices: {
    whenToUse: [
      'Seiten, die mehrere Bildschirmhöhen lang sind',
      'Inhalte, zu deren Anfang Lesende zurückkehren, etwa Archive und Changelogs',
      'Mobile Seiten ohne dauerhaft sichtbare Kopfzeile',
    ],
    whenNotToUse: [
      'Kurze Seiten, die auf ein oder zwei Bildschirmhöhen passen',
      'Oberflächen, die bereits eine Sticky-Navigation oder ein Tastenkürzel (Pos1 bzw. „nach oben“) für denselben Zweck haben',
      'Seiten, auf denen der Button Inhalte oder Bedienelemente in der Ecke verdecken würde',
    ],
    recommendedBehavior: [
      'Erst nach einer nennenswerten Strecke zeigen, typischerweise nach ein oder zwei Bildschirmhöhen',
      'So platzieren, dass er keine Inhalte verdeckt, meist unten rechts oder unten in der Mitte',
      'Klein, dezent und stets an derselben Stelle halten',
      'Die Rückkehr kurz animieren und durch Eingaben unterbrechen lassen',
    ],
    commonMistakes: [
      'Den Button immer zeigen, auch ganz oben, wo er nichts bewirkt',
      'Inhalte, Cookie-Banner oder andere schwebende Bedienelemente verdecken',
      'Den Button verbergen, aber fokussierbar lassen',
      'Den Tastaturfokus nach der Rückkehr auf einem verschwundenen Button lassen',
      'Sehr langsame Rückkehranimationen auf langen Seiten',
      'Ein Ziel, das zum Tippen zu klein ist',
    ],
    mobile: [
      'Den Button von Browser-Symbolleisten, dem Home-Indikator und anderen schwebenden Bedienelementen fernhalten. Ihn dort platzieren, wo der Daumen bequem hinkommt, und das Ziel mindestens 44 × 44 px groß machen.',
    ],
    reducedMotion:
      'Sofort nach oben springen, den Button nur mit einer kurzen Überblendung zeigen und verbergen und die Aktualisierung des Rings beibehalten (sie ist an sich keine Bewegung).',
  },
  useCases: [
    { context: 'Dokumentation', example: 'Nach dem ersten Bildschirm einer langen Referenzseite erscheint ein Button.' },
    { context: 'Blogs', example: 'Ein Button mit Fortschrittsring zeigt, wie viel vom Artikel noch übrig ist.' },
    { context: 'Produkt-Changelog', example: 'Nach dem Lesen weit unten im Archiv zur neuesten Version zurückkehren.' },
  ],
  interpretationNote:
    '„Back to top“ ist eine gängige UI-Bezeichnung für dieses Bedienelement (auch „scroll to top“). Die kreisförmige Fortschrittsanzeige ist eine optionale Erweiterung; der Kern des Patterns ist der kontextbezogene Button, der nach einer Schwelle erscheint und an den Anfang zurückführt.',
}

function implementation(config: BackToTopConfig): ReturnType<DocsTranslation<BackToTopConfig>['implementation']> {
  return {
    css: {
      explanation: 'Der verborgene und der sichtbare Zustand des Buttons. Zum Verbergen dient visibility, damit der Button die Tab-Reihenfolge verlässt.',
    },
    html: {
      explanation: config.showProgress ? 'Markup mit einem zugänglichen Namen und einem SVG-Fortschrittsring.' : 'Markup mit einem zugänglichen Namen.',
    },
    typescript: {
      explanation: 'Schwelle, Fortschritt und eine unterbrechbare Rückkehranimation mit Fokusmanagement.',
    },
    react: {
      explanation: 'Dasselbe Verhalten als Komponente; mit dem CSS-Tab kombinieren.',
      notes: ['Eine beliebige Easing-Funktion übergeben, zum Beispiel den Helfer cubicBezier() aus dem TypeScript-Tab.'],
    },
  }
}

function prompt(config: BackToTopConfig): string {
  const { threshold, showProgress, duration, easing, position, moveFocus } = config
  return `Implementiere einen Nach-oben-Button für einen langen scrollenden Inhaltsbereich.

Verhalten
- Ein runder Button mit 44 × 44 px, ${position === 'center' ? 'unten in der Mitte' : 'unten rechts'} im Wrapper des Scrollbereichs positioniert (absolute, nicht position: fixed), mit dem zugänglichen Namen „Nach oben“.
- Er bleibt verborgen, bis der Scroll-Container um mehr als ${threshold} px gescrollt wurde. Dann blendet er sich mit einer Skalierung ein (opacity 0 → 1, scale 0.8 → 1, 10 px Bewegung nach oben, etwa 220 – 260 ms, ease-out) und blendet sich wieder aus, wenn über die Schwelle zurückgescrollt wird. Im verborgenen Zustand nutzt er visibility: hidden, damit er nicht fokussierbar ist.
- ${showProgress ? 'Ein SVG-Ring um das Icon zeigt den Scroll-Fortschritt (scrollTop ÷ scrollbare Strecke) über stroke-dashoffset an einem Kreis, dessen stroke-dasharray seinem Umfang entspricht, beginnend oben (um −90° gedreht). Aktualisiere ihn in einem passiven Scroll-Listener direkt am SVG-Element.' : 'Kein Fortschrittsring; der Button enthält nur ein Pfeil-Icon.'}
- Das Aktivieren des Buttons animiert scrollTop über ${duration} ms mit dem Easing ${easing} auf 0. Jede Eingabe per wheel, touchstart oder Taste bricht die Animation sofort ab.
- ${moveFocus ? 'Verschiebe nach Ende der Rückkehr den Fokus (preventScroll) auf die Überschrift am Anfang des Inhalts (tabindex="-1"), damit der nächste Druck auf Tab oben weitermacht.' : 'Verschiebe den Fokus nach der Rückkehr nicht.'}

Barrierefreiheit und Performance
- Verwende einen echten <button>. Halte den Ring dekorativ (aria-hidden).
- Springe bei prefers-reduced-motion: reduce sofort nach oben und verwende nur einen kurzen opacity-Übergang.
- Animiert werden nur opacity und transform; der Scroll-Handler rechnet nur und aktualisiert den State nur bei Bedarf.

Das Ergebnis soll ruhig und ausgefeilt wirken: unsichtbar, bis es nützlich ist, offensichtlich, wenn es gebraucht wird.`
}

export { documentation, implementation, prompt }
