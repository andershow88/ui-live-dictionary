import type { DocsTranslation } from '@/registry/localize'
import type { ScrollShadowsConfig } from './index'

/** Decimal comma for numbers in German running text (never inside code). */
const num = (value: number) => String(value).replace('.', ',')

const documentation: DocsTranslation<ScrollShadowsConfig>['documentation'] = {
  overview: {
    whatItIs:
      'Scroll-Schatten sind weiche Verläufe an den Rändern eines scrollbaren Bereichs, die nur an den Seiten erscheinen, hinter denen weiterer Inhalt liegt. Sie zeigen, dass eine Liste oder Tabelle weitergeht, und verschwinden, sobald das Ende erreicht ist.',
    howItWorks:
      'Gezeigt werden zwei Techniken. Die reine CSS-Technik legt vier Verläufe als Hintergründe des Scroll-Containers übereinander: Zwei „Schatten“-Verläufe sind an den Rändern des Containers fixiert (background-attachment: scroll), und zwei „Abdeck“-Verläufe in der Seitenfarbe hängen am Inhalt (background-attachment: local). Oben liegt die Abdeckung genau über dem oberen Schatten und verbirgt ihn; scrollt der Inhalt, wandert die Abdeckung weg, und der Schatten wird sichtbar. Für links und rechts wiederholt sich derselbe Trick. Die JavaScript-Variante misst scrollTop, scrollLeft und die scrollbare Größe, leitet vier boolesche Werte ab und blendet vier Overlay-Elemente ein und aus. Die CSS-Version braucht kein Skript und aktualisiert sich fortlaufend; die Skriptversion gibt volle Kontrolle über Aussehen und Timing und lässt andere Teile der Oberfläche auf denselben Zustand reagieren.',
    trigger: 'Scrollen eines Containers, der mehr Inhalt hat, als hineinpasst.',
    whyUseful:
      'Eine abgeschnittene Liste wirkt abgeschlossen, auch wenn sie es nicht ist. Randschatten sind eine Affordance: Sie zeigen, dass und in welche Richtung gescrollt werden kann, ohne sichtbare Bedienelemente hinzuzufügen.',
    userExperience:
      'In Ruhe wirken die Ränder unauffällig und bekommen einen sanften Schatten, wo der Inhalt weitergeht. In der letzten Zeile verschwindet der Schatten, was sich liest wie „du hast alles gesehen“.',
    commonlyUsed: ['Tabellen und Listen in Karten', 'Dropdown-Menüs und Popovers mit langem Inhalt', 'Seitenleisten und Chat-Panels', 'Horizontale Tab-Listen und Chip-Reihen'],
  },
  technical: {
    animationProperties: ['background-position fixierter und lokaler Verläufe (erste Technik)', 'opacity von Overlay-Elementen (zweite Technik)'],
    implementationTechniques: [
      'Vier geschichtete Verläufe mit background-attachment: local (Abdeckungen) und scroll (Schatten)',
      'Abdeckverläufe, die dem Hintergrund des Containers entsprechen; sie müssen mit dem Erscheinungsbild aktualisiert werden',
      'Overlays über jedem Rand mit pointer-events: none und einer opacity, die der Scroll-Zustand steuert',
      'Ein ResizeObserver, damit der Zustand schon vor dem ersten Scrollen und nach einer Größenänderung stimmt',
      'Optional: Scrollgesteuerte Animationen können Overlay-Schatten in unterstützenden Browsern ohne Scroll-Handler ein- und ausblenden',
    ],
    suggestedTiming: 'Sofort und fortlaufend bei der CSS-Technik; Überblendungen der opacity von 120 – 200 ms bei Overlays.',
    suggestedEasing: 'ease-out für die Überblendung; keines bei der CSS-Technik.',
    performance: [
      'Geschichtete Hintergründe sind günstig, werden beim Scrollen aber neu gezeichnet; Verläufe klein und die Zahl der Ebenen gering halten.',
      'Die JavaScript-Variante sollte Scroll-Maße in einem passiven Handler lesen und den Zustand nur setzen, wenn sich ein boolescher Wert ändert.',
      'Änderungen der opacity von Overlays laufen auf dem Compositor.',
    ],
    accessibility: [
      'Schatten sind ein rein visueller Hinweis; sie tragen keine Information, die nicht auch anders verfügbar ist.',
      'Der Scroll-Container sollte per Tastatur erreichbar sein (tabindex="0" mit Rolle und Namen), wenn er keine fokussierbaren Inhalte hat.',
      'Die Abdeckfarbe im hellen und dunklen Erscheinungsbild mit dem Hintergrund synchron halten, sonst wird die Abdeckung als Streifen sichtbar.',
      'Sich bei wichtigen Inhalten nicht allein auf Schatten als Hinweis auf verborgenen Inhalt verlassen; ein sichtbares „Mehr anzeigen“ oder eine Paginierung erwägen.',
    ],
    compatibility: [
      'background-attachment: local wird in aktuellen Browsern unterstützt. Die Technik funktioniert nur, wenn der Hintergrund des Containers eine einfarbige Fläche ist, die die Abdeckung nachbilden kann, und der Inhalt darf keinen deckenden Hintergrund darüber zeichnen.',
    ],
  },
  bestPractices: {
    whenToUse: ['Scrollbare Bereiche innerhalb einer größeren Seite', 'Tabellen und Listen mit fester Höhe', 'Horizontal scrollende Reihen oder breite Tabellen'],
    whenNotToUse: [
      'Scrollen der ganzen Seite, bei dem der Browser einen eigenen Hinweis liefert',
      'Bereiche mit einer immer sichtbaren Scrollleiste, die die Scrollbarkeit bereits anzeigt',
      'Container, deren Hintergrund ein Bild oder ein Verlauf ist',
    ],
    recommendedBehavior: [
      'Schatten dezent und kurz halten (10 – 16 px)',
      'Sie nur an Seiten mit weiterem Inhalt zeigen',
      'Die Abdeckung an die Farbe der Fläche anpassen',
      'Fixierte Kopfzeilen außerhalb des Schattenbereichs lassen oder ihnen einen eigenen Schatten geben',
    ],
    commonMistakes: [
      'Eine weiße Abdeckung auf einer dunklen Fläche fest einprogrammieren',
      'Zeilen mit deckenden Hintergründen, die die Abdeckverläufe verbergen',
      'Overlay-Schatten, die Zeiger-Ereignisse blockieren',
      'Schwere Schatten, die wie eine eigene Ebene wirken',
      'Bei breiten Tabellen die horizontale Achse vergessen',
    ],
    mobile: ['Touch-Geräte zeigen überlagernde Scrollleisten nur während des Scrollens, daher sind Randschatten dort besonders wertvoll.'],
    reducedMotion:
      'Die Schatten sind ein Zustand, keine Bewegung. Die CSS-Technik hat keine Animation; die Skriptvariante verkürzt ihre Überblendung bei reduzierter Bewegung auf 100 ms.',
  },
  useCases: [
    { context: 'Finanzen', example: 'Eine Rechnungstabelle, die in einer Karte in beide Richtungen scrollt.' },
    { context: 'Messaging', example: 'Eine Liste von Unterhaltungen mit Schatten oben und unten.' },
    { context: 'Navigation', example: 'Ein langes Dropdown-Menü, das unterhalb des sichtbaren Bereichs weitergeht.' },
  ],
}

function implementation(config: ScrollShadowsConfig): ReturnType<DocsTranslation<ScrollShadowsConfig>['implementation']> {
  return {
    css: {
      label: 'Nur CSS',
      explanation: 'Abdeckungen, die am Inhalt hängen, verbergen die fixierten Schatten an den Rändern, bis der Inhalt scrollt.',
      notes: ['--surface durch den Hintergrund des Containers ersetzen; Zeilen und Zellen dürfen keine deckenden Hintergründe zeichnen.'],
    },
    'overlay-css': {
      label: 'CSS (Overlays)',
      explanation: 'Styles für die skriptgesteuerte Variante: vier Rand-Overlays, die über opacity ein- und ausgeblendet werden.',
    },
    typescript: {
      explanation: `Leitet ab, an welchem der ${config.horizontal ? 'vier' : 'zwei'} Ränder weiterer Inhalt liegt, und blendet die passenden Overlays ein und aus.`,
    },
  }
}

function prompt(config: ScrollShadowsConfig): string {
  return `Ergänze eine scrollbare Rechnungstabelle in einer Karte um Scroll-Schatten.

Verhalten
- Ein weicher Schatten (etwa 14 px, Schwarz mit einer Deckkraft von ${num(config.strength)}) erscheint am oberen und unteren Rand ${config.horizontal ? 'sowie am linken und rechten Rand der breiten Tabelle ' : ''}nur dort, wo in dieser Richtung weiterer Inhalt liegt. Am Anfang des Scrollbereichs fehlt der Schatten auf dieser Seite; am Ende verschwindet der gegenüberliegende.
- Umsetzung: ${config.technique === 'css' ? 'nur CSS, mit geschichteten Verläufen, background-attachment: local für die Abdeckungen und scroll für die Schatten; Zeilen dürfen keine deckenden Hintergründe haben, und die Abdeckfarbe entspricht in beiden Erscheinungsbildern der Fläche.' : 'ein kleines Skript, das scrollTop, scrollLeft und die scrollbare Größe misst (passiver Scroll-Listener plus ResizeObserver) und vier Overlays mit pointer-events: none über eine Überblendung der opacity von 160 ms ein- und ausschaltet.'}
- Die Tabelle scrollt in ihrem eigenen Container mit tabindex="0", role="region" und einem zugänglichen Namen.

Qualität
- Passe die Abdeckfarbe im hellen und dunklen Erscheinungsbild an den Hintergrund an.
- Halte den Effekt dezent; Schatten dürfen nie Klicks blockieren.
- Reduzierte Bewegung: Verkürze die Überblendung der Overlays auf 100 ms; die CSS-Technik hat keine Animation.
- Zeige auch die jeweils andere Technik, damit die Abwägung (Kontrolle gegenüber Einfachheit) sichtbar wird.`
}

export { documentation, implementation, prompt }
