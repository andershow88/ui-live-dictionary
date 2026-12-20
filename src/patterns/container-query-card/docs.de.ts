import type { DocsTranslation } from '@/registry/localize'
import type { ContainerQueryConfig } from './index'

const documentation: DocsTranslation<ContainerQueryConfig>['documentation'] = {
  overview: {
    whatItIs:
      'Eine Container-Query-Karte ist eine Komponente, die ihr Layout selbst anhand der Breite des Containers wählt, in dem sie steht, nicht anhand der Breite des Browserfensters. Dieselbe Karte kann in einer schmalen Seitenleiste gestapelt, in einer Rasterzelle kompakt und in einer breiten Spalte horizontal sein.',
    howItWorks:
      'Der Wrapper der Karte wird als Query-Container deklariert (container-type: inline-size). Regeln in einem @container-Block reagieren dann auf die Breite des Wrappers. Wächst oder schrumpft der Container, wertet der Browser die Bedingungen neu aus, und die Karte wechselt ohne JavaScript zwischen ihrem gestapelten, kompakten und horizontalen Layout.',
    trigger: 'Eine Änderung der Inline-Größe des Containers: ein in der Größe verändertes Panel, eine andere Spaltenzahl im Raster, eine sich öffnende Seitenleiste oder eine gezogene geteilte Ansicht.',
    whyUseful:
      'Komponenten bleiben wiederverwendbar. Eine Viewport-Media-Query kennt nur das Fenster, daher wählt eine Karte in einer schmalen Seitenleiste auf einem breiten Bildschirm trotzdem ihr breites Layout und bricht. Mit einer Container Query beschreibt die Komponente ihre Umbruchpunkte einmal und verhält sich überall richtig, wo sie verwendet wird.',
    userExperience:
      'Die Karte wirkt immer bewusst für den verfügbaren Platz gestaltet: das Bild oben, wenn es schmal ist, das Bild neben dem Text, wenn Platz ist, und zusätzliche Details erscheinen, sobald die Breite es erlaubt.',
    commonlyUsed: [
      'Produkt- und Profilkarten in Rastern und Seitenleisten',
      'Dashboard-Widgets, deren Größe und Anordnung sich ändern lassen',
      'Komponenten eines Designsystems, die in verschiedenen Layouts genutzt werden',
      'Inhalte in größenveränderbaren Panels und geteilten Ansichten',
    ],
  },
  technical: {
    animationProperties: [
      'Keine Animation nötig: Das Layout wechselt, wenn eine Breitenschwelle überschritten wird',
      'Optional: einzelne Eigenschaften wie padding mit einem Übergang versehen, wenn ein weicherer Wechsel gewünscht ist',
    ],
    implementationTechniques: [
      'container-type: inline-size am Wrapper, optional mit container-name',
      'Regeln mit @container (min-width: 320px) { … } für das kompakte Layout und eine weitere Schwelle für das horizontale Layout',
      'Tailwind CSS 4 bietet dieselbe Funktion als @container am Wrapper und als Varianten @xs: / @lg: an den Kindelementen',
      'Zuerst das gestapelte Layout gestalten und dann Regeln hinzufügen, während der Container wächst (Mobile First, aber relativ zum Container)',
      'Den Container nicht aus sich selbst heraus abfragen: Die gestalteten Elemente müssen Nachfahren des Query-Containers sein',
    ],
    suggestedTiming: 'Nicht zeitbasiert. Umbruchpunkte nach dem Inhalt wählen: dort, wo ein Layout gedrängt zu wirken beginnt, nicht nach Gerätebreiten.',
    suggestedEasing: 'Nicht nötig. Werden Eigenschaften zwischen Layouts mit Übergängen versehen, diese kurz halten (100 – 200 ms) und eine ease-out-Kurve verwenden.',
    performance: [
      'Size Containment (inline-size) erlaubt dem Browser, Container Queries auszuwerten, ohne zuerst die Nachfahren zu messen, bedeutet aber auch, dass der Container seine Größe nicht aus der Inline-Größe seines Inhalts ableiten kann; ihm eine Breite vom Elternelement geben.',
      'Eine Größenänderung des Containers wertet seine Queries beim Layout neu aus; die Zahl verschachtelter Query-Container klein halten.',
    ],
    accessibility: [
      'Wesentliche Informationen in schmalen Layouts nicht verbergen; stattdessen zusätzliche Details reduzieren.',
      'Lese- und Fokusreihenfolge in jedem Layout gleich halten: das Layout mit CSS ändern, nicht durch Umsortieren des DOM.',
      'Zielflächen müssen auch im schmalsten Layout mindestens 24 × 24 CSS-Pixel groß bleiben.',
      'Text sollte bei schmalem Container ohne horizontales Scrollen umbrechen (die WCAG-Vorgaben zu Reflow gelten für den Inhalt, egal welche Query ihn umschaltet).',
    ],
    compatibility: [
      'Container Queries gehören zu CSS und sind in aktuellen Evergreen-Browsern verfügbar; vor dem Einsatz die eigenen Zielbrowser prüfen.',
      'In Browsern ohne Unterstützung dienen die Grundstile (gestapelt) außerhalb jeder @container-Regel als Fallback.',
    ],
  },
  bestPractices: {
    whenToUse: [
      'Eine Komponente erscheint an Stellen unterschiedlicher Breite',
      'Die Komponente, nicht die Seite, entscheidet, wie sie sich anordnet',
      'Karten stehen in größenveränderbaren Panels, Seitenleisten oder Dashboards',
    ],
    whenNotToUse: [
      'Struktur auf Seitenebene wie die Spaltenzahl der ganzen Seite (eine Viewport-Media-Query passt besser)',
      'Eigenschaften des Viewports selbst, etwa die Ausrichtung, oder Nutzereinstellungen wie prefers-reduced-motion',
    ],
    recommendedBehavior: [
      'Den Container auf einen Wrapper legen, nicht auf das Element, dessen Layout sich ändern soll',
      'Mit dem schmalsten Layout als Standard beginnen und Regeln für größere Container hinzufügen',
      'Umbruchpunkte dort wählen, wo der Inhalt bricht, und sie auf zwei oder drei beschränken',
      'Mit einer größenveränderbaren Vorschau testen, damit die Übergänge zwischen den Layouts sichtbar sind',
    ],
    commonMistakes: [
      'Viewport-Media-Queries für Komponenten verwenden, wodurch Karten in schmalen Containern brechen',
      'container-type auf dasselbe Element setzen, das die @container-Regel gestaltet (sie kann nur Nachfahren gestalten)',
      'Vergessen, dass Inline-Size Containment die intrinsische Breite entfernt, sodass in Eltern mit Shrink-to-fit ein Container mit Breite null entsteht',
      'Im schmalen Layout wichtige Inhalte verbergen, nicht nur Dekoration',
    ],
    mobile: ['Dieselbe Karte funktioniert in einer einzigen Spalte in voller Breite und in einem mehrspaltigen Raster, ohne getrennte Versionen für Mobilgeräte und Desktop.'],
    reducedMotion:
      'Der Layoutwechsel ist eine sofortige, von der Containerbreite gesteuerte Änderung, daher gibt es nichts zu entfernen. In der Demo steuern Zeiger oder Tastatur die Größenänderung selbst, und es kommen weder Easing noch Schwung hinzu.',
  },
  useCases: [
    { context: 'E-Commerce', example: 'Eine Produktkarte, die in einem dreispaltigen Raster gestapelt und in einer einspaltigen Liste horizontal ist.' },
    { context: 'Dashboards', example: 'Ein Widget, das klein nur eine Zahl zeigt und vergrößert ein Diagramm und eine Legende ergänzt.' },
    { context: 'Designsysteme', example: 'Eine Profilkarte, die ohne zusätzliche Varianten in eine Seitenleiste, ein Modal oder eine ganze Seite passt.' },
  ],
  interpretationNote:
    '„Container Query Card“ ist ein beschreibender Name: Die Plattformfunktion heißt Container Queries, und dieser Eintrag zeigt ihre häufigste Anwendung, eine Kartenkomponente, die sich selbst neu anordnet.',
}

function implementation(config: ContainerQueryConfig): ReturnType<DocsTranslation<ContainerQueryConfig>['implementation']> {
  return {
    css: {
      explanation: 'Der Wrapper ist der Query-Container. Der Artikel darin wechselt bei zwei Containerbreiten das Layout.',
    },
    tailwind: {
      explanation: 'Tailwind 4 bringt Varianten für Container Queries mit: @container an den Wrapper setzen und @xs:, @lg: usw. an seinen Nachfahren verwenden.',
      notes: ['Im Standard-Theme von Tailwind 4 entspricht @xs 20rem (320 px) und @lg 32rem (512 px).'],
    },
    'react-resize': {
      label: 'React + TypeScript (größenveränderbare Testumgebung)',
      explanation: `Eine kleine Testumgebung, um eine Komponente bei verschiedenen Containerbreiten auszuprobieren (${config.minWidth} – ${config.maxWidth} px). Nützlich im Playground eines Designsystems.`,
    },
  }
}

function prompt(config: ContainerQueryConfig): string {
  return `Baue eine responsive Produktkarte, die sich an die Breite ihres Containers anpasst, nicht an den Viewport, mit CSS Container Queries (eine „Container Query Card“).

Umschließe die Karte mit einem Element mit container-type: inline-size. Darin hat die Karte drei Layouts:
- Gestapelt (Container schmaler als 320 px): Bild oben (etwa 96 px hoch), Titel, Bewertung, Preis und ein Button „In den Warenkorb“ in voller Breite; die Beschreibung ist ausgeblendet.
- Kompakt (320 px bis 511 px): höheres Bild oben, eine zweizeilige Beschreibung sowie Preis und Button in einer Zeile.
- Horizontal (ab 512 px): Bild links (etwa 40 % der Breite), Inhalt rechts mit einer dreizeiligen Beschreibung, Schlagwort-Chips, einem Merken-Icon sowie Preis und Button in einer Zeile.

Verwende @container-Regeln (oder in Tailwind 4 @container mit den Varianten @xs: und @lg:), keine Viewport-Media-Queries. Halte die DOM-Reihenfolge in allen Layouts gleich, damit sich Lese- und Fokusreihenfolge nicht ändern.

Stelle zur Demonstration einen größenveränderbaren Rahmen zwischen ${config.minWidth} px und ${config.maxWidth} px bereit, mit einem Ziehgriff (role="slider" mit aria-valuenow, aria-valuemin und aria-valuemax, Unterstützung der Pfeiltasten) und einer Anzeige der aktuellen Breite und des aktiven Layouts${config.showBreakpoints ? ' sowie Markierungen an den Umbruchpunkten 320 px und 512 px' : ''}.

Barrierefreiheit: Zielflächen von mindestens 24 × 24 px in jedem Layout, Textkontrast von mindestens 4,5:1, sichtbare Fokusringe. Der Layoutwechsel ist sofort und braucht keine Bewegung.`
}

export { documentation, implementation, prompt }
