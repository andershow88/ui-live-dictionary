import type { DocsTranslation } from '@/registry/localize'
import type { FacetedFiltersConfig } from './index'

const documentation: DocsTranslation<FacetedFiltersConfig>['documentation'] = {
  overview: {
    whatItIs:
      'Mit Facettenfiltern grenzt man eine Sammlung entlang mehrerer unabhängiger Dimensionen ein, etwa Marke, Bauart und Preis. Jede Option zeigt, wie viele Ergebnisse sie liefern würde, aktive Filter werden als entfernbare Chips zusammengefasst, und die Ergebnisse aktualisieren sich sofort.',
    howItWorks:
      'Optionen innerhalb einer Facette werden mit ODER verknüpft, Facetten untereinander mit UND. Die Zahl neben einer Option ist die Zahl der Ergebnisse, die man bei ihrer Auswahl erhielte, berechnet aus der Auswahl in den anderen Facetten. Optionen, die nichts liefern würden, sind deaktiviert, zeigen aber weiterhin ihre Anzahl (0). Jede Änderung aktualisiert die Liste sofort: Wegfallende Einträge blenden dort aus, wo sie waren, verbleibende Einträge gleiten an ihre neue Position (FLIP), neue blenden ein, die Zahl der Ergebnisse ändert sich, und eine Live-Region (polite) sagt sie an.',
    trigger: 'Eine Option einer Facette umschalten, einen Chip entfernen oder „Alle entfernen“ wählen.',
    whyUseful:
      'Man kann eine Sammlung erkunden, ohne zu raten: Anzahlen zeigen, wo Ergebnisse liegen, deaktivierte leere Optionen verhindern Sackgassen, und Chips fassen den aktuellen Zustand zusammen.',
    userExperience:
      'Die Auswahl fühlt sich direkt an. Die Liste antwortet auf jeden Klick, Zahlen ändern sich und zeigen, was übrig bleibt, und nichts erfordert einen Button „Anwenden“.',
    commonlyUsed: ['Kategorieseiten im E-Commerce', 'Job- und Kandidatensuche', 'Dokument- und Asset-Bibliotheken', 'Reise- und Buchungsergebnisse'],
  },
  technical: {
    animationProperties: ['transform: translate() (FLIP für verbleibende Ergebnisse)', 'opacity und transform: scale() (erscheinende Ergebnisse und Kopien wegfallender Ergebnisse)', 'opacity (reduzierte Bewegung)'],
    implementationTechniques: [
      'Auswahlzustand pro Facette; UND über Facetten hinweg, ODER innerhalb einer Facette',
      'Anzahlen pro Facette, aus den Daten berechnet, wobei die gezählte Facette selbst ignoriert wird, damit ihre eigenen Alternativen sichtbar bleiben',
      'Optionen mit der Anzahl 0 deaktivieren (oder ausblenden), sofern sie nicht gerade ausgewählt sind',
      'FLIP über data-flip-id für verbleibende Ergebnisse; ein kurzer Auftritt mit scale und opacity für neue Ergebnisse',
      'Wegfallende Ergebnisse sind bereits aus dem DOM entfernt, wenn die Liste neu rendert; deshalb wird zuerst von jedem eine Kopie angelegt, in einem Overlay mit aria-hidden über der Liste ausgeblendet und dann entfernt',
      'Chips für aktive Filter mit echten Buttons und klaren Beschriftungen zum Entfernen',
      'Eine Live-Region (polite) für die Zahl der Ergebnisse',
    ],
    suggestedTiming: '250 – 400 ms für Ergebnisse, die sich bewegen und erscheinen; wegfallende Ergebnisse blenden in etwa 60 % dieser Zeit aus, sodass die Lücken frei werden, bevor die anderen Karten ankommen.',
    suggestedEasing: 'Ease-out wie cubic-bezier(0.22, 1, 0.36, 1) für Ergebnisse, die sich bewegen und erscheinen; eine beschleunigende Kurve wie cubic-bezier(0.4, 0, 1, 1) für Ergebnisse, die verschwinden.',
    performance: [
      'Anzahlen in einem Durchlauf pro Änderung berechnen; bei großen Datenmengen auf dem Server oder mit Indizes berechnen.',
      'Nur transform und opacity animieren und die Animation weglassen, wenn sich viele Einträge gleichzeitig ändern.',
      'Die ausblendenden Kopien aus dem Layout und dem Accessibility-Baum heraushalten (absolute Position, aria-hidden, pointer-events: none) und jede entfernen, sobald ihre Animation endet.',
      'Aktualisierungen per Debounce bündeln, wenn jede Änderung eine Netzwerkanfrage auslöst, und die bisherigen Ergebnisse während des Ladens sichtbar lassen.',
    ],
    accessibility: [
      'Optionen in fieldset- und legend-Elementen gruppieren und native Checkboxen verwenden.',
      'Die neue Zahl der Ergebnisse dezent ansagen („7 Produkte passen“), statt den Fokus zu verschieben.',
      'Deaktivierte Optionen bleiben mit sichtbarer Anzahl im DOM, sodass erklärt ist, warum sie nicht wählbar sind.',
      'Die Buttons zum Entfernen eines Chips enthalten „Filter entfernen:“ als Screenreader-Text und den sichtbaren Filternamen, sodass der zugängliche Name die sichtbare Beschriftung enthält.',
      '„Alle entfernen“ anbieten und den Tastaturfokus nach dem Entfernen eines Chips auf einem sinnvollen Element halten.',
    ],
  },
  bestPractices: {
    whenToUse: ['Sammlungen, die so groß sind, dass Durchblättern mühsam ist', 'Einträge, die durch mehrere unabhängige Merkmale beschrieben werden', 'Seiten, auf denen man den genauen Namen des Gesuchten nicht kennt'],
    whenNotToUse: ['Kleine Listen, bei denen das Filtern mehr Bedienelemente als Einträge hinzufügt', 'Eingrenzung nach nur einem Merkmal, wo ein einfacher Filter oder Tabs besser funktionieren'],
    recommendedBehavior: [
      'Anzahlen zeigen, die die aktuelle Auswahl in den anderen Facetten berücksichtigen',
      'Ergebnisse sofort aktualisieren, statt einen Button „Anwenden“ zu verlangen, es sei denn, jede Aktualisierung ist sehr aufwendig',
      'Aktive Filter als entfernbare Chips mit einer Aktion „Alle entfernen“ anzeigen',
      'Optionen ohne Ergebnisse deaktivieren oder ausblenden und deutlich machen, warum',
      'Ein stabiles Layout beibehalten, damit sich Bedienelemente nicht unter dem Zeiger verschieben',
    ],
    commonMistakes: [
      'Anzahlen, die die übrige Auswahl ignorieren, sodass man nach dem Klick leere Ergebnisse erhält',
      'ODER zwischen Facetten verwenden, sodass mehr Filter die Ergebnisse erweitern',
      'Die Seite neu laden und dabei die Scrollposition oder aufgeklappte Gruppen verlieren',
      'Optionen ganz entfernen, sodass sich die Facette scheinbar von selbst verändert',
      'Kein Hinweis darauf, was gerade aktiv ist',
    ],
    mobile: ['Facetten in ein Panel oder Sheet in voller Höhe mit einem fixierten Button „7 Ergebnisse anzeigen“ verlegen und die Chips über den Ergebnissen halten.'],
    reducedMotion:
      'Bei reduzierter Bewegung wandern und skalieren die Ergebnisse nicht: Die Liste ändert sich sofort mit einer kurzen opacity-Änderung von 140 ms, wegfallende Ergebnisse blenden über dieselben 140 ms aus, und Anzahlen, Chips und Ansagen tragen die Information.',
  },
  useCases: [
    { context: 'Handel', example: 'Kopfhörer nach Marke, Bauart und Preisbereich filtern.' },
    { context: 'Recruiting', example: 'Kandidaten nach Rolle, Standort und Verfügbarkeit eingrenzen.' },
    { context: 'Content-Bibliotheken', example: 'Assets nach Format, Eigentümer und Datum finden.' },
  ],
}

function implementation(config: FacetedFiltersConfig): ReturnType<DocsTranslation<FacetedFiltersConfig>['implementation']> {
  const { duration, emptyOptions } = config
  const exit = Math.max(80, Math.round(duration * 0.6))
  return {
    react: {
      explanation: `Anzahlen pro Facette, die die eigene Facette ignorieren, ${emptyOptions === 'disable' ? 'deaktivierte' : 'ausgeblendete'} leere Optionen und ein FLIP-Übergang für die Ergebnisse: Wegfallende Ergebnisse blenden über ${exit} ms aus, während sich die übrigen über ${duration} ms bewegen.`,
      notes: [
        'Das Overlay schneidet nichts ab: Wird die Liste kürzer, blenden Kopien weiter unten liegender Ergebnisse trotzdem dort aus, wo sie waren.',
        'Scrollen die Ergebnisse in einem eigenen Container, das Overlay über diesen Container legen und auf den sichtbaren Bereich zuschneiden (overflow: hidden).',
      ],
    },
  }
}

function prompt(config: FacetedFiltersConfig): string {
  const { duration, easing, emptyOptions } = config
  return `Baue eine Produktliste mit „Faceted Filters“ in React und TypeScript.

Inhalt: 18 Kopfhörer (Marke, Bauart, Preis, Bewertung) und drei Facettengruppen (Marke, Bauart, Preisbereich), gerendert als fieldset/legend mit nativen Checkboxen.

Verhalten
- Optionen innerhalb einer Facette werden mit ODER verknüpft, Facetten untereinander mit UND. Jede Option zeigt eine Live-Anzahl: die Zahl der Ergebnisse, die sie bei der Auswahl in den anderen Facetten liefern würde (beim Zählen die eigene Facette der Option ignorieren).
- Optionen mit der Anzahl 0 werden ${emptyOptions === 'disable' ? 'deaktiviert, zeigen aber weiterhin „0“' : 'ausgeblendet'}, sofern sie nicht gerade ausgewählt sind.
- Die Ergebnisse aktualisieren sich sofort, ohne Button „Anwenden“. Verbleibende Einträge bewegen sich mit einer FLIP-Animation, neue Einträge blenden ein und skalieren dabei, über ${duration} ms mit ${easing}. Wegfallende Einträge sind bereits aus dem DOM entfernt, wenn die Liste neu rendert; lege deshalb vor der Zustandsänderung von jedem eine Kopie an und blende sie dort aus, wo er war, in einem Overlay mit aria-hidden und pointer-events: none über der Liste, über ${Math.max(80, Math.round(duration * 0.6))} ms mit einer beschleunigenden Kurve (cubic-bezier(0.4, 0, 1, 1)); entferne jede Kopie, sobald ihre Animation endet. Bei prefers-reduced-motion: reduce nur opacity-Änderungen von 140 ms verwenden.
- Aktive Filter erscheinen als Chips mit einem Button zum Entfernen (zugänglicher Name „Filter entfernen: Aurelle“, der den sichtbaren Text enthält) und einem Button „Alle entfernen“. Zeige „N Ergebnisse“ in der Kopfzeile.

Barrierefreiheit: Sag die Zahl der Ergebnisse in einer Live-Region (polite) an („7 Produkte passen“), behalte sichtbare Fokusanzeigen bei, Zielflächen von mindestens 24 × 24 px, und verschiebe bei einer Aktualisierung nicht den Fokus.`
}

export { documentation, implementation, prompt }
