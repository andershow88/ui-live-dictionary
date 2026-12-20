import type { DocsTranslation } from '@/registry/localize'
import type { VirtualizedListConfig } from './index'

const documentation: DocsTranslation<VirtualizedListConfig>['documentation'] = {
  overview: {
    whatItIs:
      'Listenvirtualisierung (auch Windowing genannt) rendert nur die Zeilen, die im sichtbaren Teil eines Scroll-Containers liegen oder nahe daran. Ein Spacer gibt dem Container die Höhe der ganzen Liste, sodass sich die Scrollleiste verhält, als gäbe es jede Zeile.',
    howItWorks:
      'Aus dem Scroll-Offset, der Zeilenhöhe und der Höhe des Containers berechnet die Komponente den ersten und den letzten sichtbaren Index, erweitert diesen Bereich um einen Overscan und mountet nur diese Zeilen. Jede Zeile wird absolut bei Index × Zeilenhöhe positioniert, innerhalb eines Spacer-Elements mit der Höhe Anzahl × Zeilenhöhe. Die Keys sind die Indizes der Einträge, sodass Zeilen, die im Fenster bleiben, beim Scrollen ihre DOM-Knoten behalten.',
    trigger: 'Scrollen des Containers oder Bewegen der aktiven Zeile per Tastatur.',
    whyUseful:
      'Der Aufwand für Rendering, Layout und Speicher hängt von der Zahl der gemounteten Zeilen ab statt von der Größe der Datenmenge, sodass Listen mit Zehntausenden Einträgen flüssig scrollen.',
    userExperience:
      'Es sieht aus wie eine gewöhnliche lange Liste. Erst ein Seitenpanel (hier zur Veranschaulichung) verrät, dass jeweils nur etwa zwanzig Zeilen existieren.',
    commonlyUsed: ['Transaktions- und Audit-Logs', 'Große Tabellen und Datenraster', 'Chatverläufe und Aktivitätsströme', 'Dateiauswahl und lange Auswahlmenüs'],
  },
  technical: {
    animationProperties: ['transform: translateY() zum Positionieren der Zeilen', 'Die Technik selbst erfordert keine Animation'],
    implementationTechniques: [
      'Fensterberechnung: start = floor(scrollTop / rowHeight) − overscan, end = ceil((scrollTop + viewport) / rowHeight) + overscan',
      'Ein Spacer-Element mit der vollen Scrollhöhe und absolut positionierte Zeilen',
      'Stabile Keys (ID oder Index des Eintrags), damit Zeilen, die im Fenster bleiben, wiederverwendet werden',
      'ResizeObserver am Container, um die Höhe des sichtbaren Bereichs aktuell zu halten',
      'Overscan-Zeilen, um leere Flächen beim schnellen Scrollen zu vermeiden',
      'Die aktive (fokussierte) Zeile gemountet lassen, auch wenn sie das Fenster verlässt',
      'Variable Höhen: gerenderte Zeilen mit ResizeObserver messen, die Messwerte zwischenspeichern und eine Offset-Tabelle führen (oder ungemessene Zeilen schätzen)',
      'Scroll Anchoring: Ändern Zeilen oberhalb des sichtbaren Bereichs ihre Höhe, scrollTop um die Differenz anpassen, damit der Inhalt nicht springt',
    ],
    suggestedTiming:
      'Es gibt kein Timing. Einen Overscan von wenigen Zeilen verwenden (2 – 10); größere Werte kosten mehr Renderarbeit, kleinere riskieren leere Flächen beim schnellen Scrollen.',
    suggestedEasing: 'Nicht anwendbar. Scrollt die Tastaturnavigation weich, prefers-reduced-motion berücksichtigen.',
    performance: [
      'Die Arbeit pro Scroll-Ereignis ist proportional zur Fenstergröße, nicht zur Zahl der Einträge.',
      'Zeilenkomponenten nicht bei jedem Scrollen mit neuen Keys neu erzeugen; die Keys stabil halten.',
      'Browser begrenzen die maximale Höhe eines Elements; bei Millionen Zeilen die Scrollposition skalieren oder die Daten seitenweise laden.',
      'content-visibility: auto ist eine leichtere Alternative, bei der der Browser das Rendern von Zeilen außerhalb des Bildschirms überspringt, sie aber im DOM behält; die Suche im Browser funktioniert weiter, die Größe des DOM sinkt jedoch nicht.',
    ],
    accessibility: [
      'aria-setsize und aria-posinset an den Zeilen setzen (oder eine Tabelle mit aria-rowcount und aria-rowindex verwenden), weil das DOM nur einen kleinen Teil der Menge enthält.',
      'Das Listbox-Pattern mit aria-activedescendant oder Roving Focus verwenden; das aktive Element gemountet lassen, damit assistive Technologien darauf verweisen können.',
      'Die native Suche im Browser findet keinen Text in Zeilen, die nicht gerendert sind. Eine Suche in der App anbieten oder content-visibility in Betracht ziehen, wenn alle Zeilen durchsuchbar bleiben müssen.',
      'Tastaturnavigation anbieten (Pfeiltasten, Bild auf/ab, Pos1, Ende), die die aktive Zeile innerhalb des Containers in den sichtbaren Bereich scrollt.',
      'Sich nicht allein auf die Scrollleiste verlassen: Positionsangaben wie „Zeile 1.204 von 10.000“ bereitstellen.',
    ],
    compatibility: [
      'ResizeObserver ist in aktuellen Browsern verfügbar. content-visibility per CSS.supports("content-visibility", "auto") erkennen und als progressive Verbesserung behandeln.',
    ],
  },
  bestPractices: {
    whenToUse: ['Tausende gleichartige Zeilen', 'Logs, Kontobücher und Tabellen, die Nutzer scrollend überfliegen', 'Listen, in denen jede Zeile aufwendig zu rendern ist'],
    whenNotToUse: [
      'Kurze Listen, bei denen die zusätzliche Komplexität nichts bringt',
      'Inhalte, die Nutzer mit der Suche des Browsers durchsuchen',
      'Layouts, deren Zeilenhöhen sich nicht zuverlässig schätzen oder messen lassen',
    ],
    recommendedBehavior: [
      'Wenn möglich feste Zeilenhöhen verwenden; sie machen die Berechnung exakt',
      'Die fokussierte oder ausgewählte Zeile gemountet lassen',
      'Für nicht gemountete Inhalte eine Suche und Filter in der App anbieten',
      'Mit echten Daten, langen Texten und schnellem Scrollen testen',
      'Mit serverseitigem Paging kombinieren, wenn die Datenmenge zu groß für den Speicher ist',
    ],
    commonMistakes: [
      'Den Array-Index als Key verwenden, während die Daten sortiert oder gefiltert werden',
      'aria-setsize und aria-posinset vergessen',
      'Im Scroll-Handler das Layout jeder Zeile messen',
      'Zu wenig Overscan, sodass beim schnellen Scrollen leere Zeilen erscheinen',
      'Listen virtualisieren, die klein genug sind, um sie direkt zu rendern',
    ],
    mobile: [
      'Touch-Scrollen mit Schwung ist schnell; auf Touch-Geräten einen höheren Overscan verwenden und aufwendige Zeileninhalte vermeiden. Zeilen für Touch mindestens 44 px hoch halten.',
    ],
    reducedMotion:
      'Die Technik selbst enthält keine Animation, daher gibt es keine eigene Darstellung für reduzierte Bewegung. Scrollt die Tastaturnavigation weich, bei prefers-reduced-motion: reduce auf sofortiges Scrollen umstellen.',
  },
  useCases: [
    { context: 'Banken und Finanzen', example: 'Ein Kontoauszug mit Zehntausenden Transaktionen.' },
    { context: 'Entwicklerwerkzeuge', example: 'Ein Log-Viewer, der Tausende Zeilen streamt.' },
    { context: 'Datenverwaltung', example: 'Eine Benutzer- oder Produkttabelle mit großen Importen.' },
  ],
}

function implementation(_config: VirtualizedListConfig): ReturnType<DocsTranslation<VirtualizedListConfig>['implementation']> {
  return {
    react: {
      explanation:
        'Eine minimale virtualisierte Listbox mit fester Zeilenhöhe: Spacer, absolut positionierte Zeilen, Overscan und eine Tastaturnavigation, die die aktive Zeile gemountet lässt.',
    },
    'content-visibility': {
      explanation:
        'Eine leichtere Alternative für mäßig lange Listen: Die Zeilen bleiben im DOM (die Suche im Browser funktioniert weiter), aber der Browser überspringt die Renderarbeit für Zeilen außerhalb des Bildschirms.',
      notes: ['Die Zahl der DOM-Knoten sinkt dadurch nicht, sehr große Listen brauchen also weiterhin echte Virtualisierung.'],
    },
  }
}

function prompt(config: VirtualizedListConfig): string {
  const { itemCount, rowHeight, overscan } = config
  const count = itemCount.toLocaleString('de-DE')
  return `Baue eine virtualisierte Liste („Virtualized List“, List Windowing) als Komponente in React und TypeScript.

Inhalt: eine Transaktionsliste mit ${count} Zeilen (ID, Händler, Kategorie/Uhrzeit, Betrag mit Tabellenziffern), gerendert in einem eigenen Scroll-Container (overflow-y: auto).

Technik
- Feste Zeilenhöhe von ${rowHeight} px. Ein Spacer-Element hat die Höhe Anzahl × Zeilenhöhe; die Zeilen werden absolut mit transform: translateY(index × rowHeight) positioniert.
- Den sichtbaren Bereich aus scrollTop und der Höhe des Containers (ResizeObserver) berechnen, ihn um einen Overscan von ${overscan} Zeilen oberhalb und unterhalb erweitern und nur diesen Bereich rendern. Stabile Keys verwenden (Index oder ID des Eintrags).
- Die aktive Zeile gemountet lassen, auch wenn sie das Fenster verlässt.
- In einem Seitenpanel zeigen, welcher Bereich gemountet ist („Gerenderte Zeilen: 18 von ${count}“), dazu den Overscan und die Scrollhöhe.

Barrierefreiheit
- role="listbox" mit aria-activedescendant, Zeilen mit role="option", aria-posinset und aria-setsize (das DOM enthält nur wenige Zeilen).
- ArrowUp/ArrowDown bewegen die aktive Zeile, PageUp/PageDown um eine Seite, Home/End springen an die Enden; die aktive Zeile wird innerhalb des Containers per scrollTop in den sichtbaren Bereich gebracht (nie scrollIntoView auf der Seite).
- Sichtbare Fokusanzeige für die aktive Zeile; darauf hinweisen, dass die Suche im Browser nicht gemountete Zeilen nicht sieht, und eine Suche in der App anbieten.

Dokumentiere, wie sich die Komponente für variable Zeilenhöhen erweitern lässt (mit ResizeObserver messen, Größen zwischenspeichern, scrollTop anpassen, um das Scroll Anchoring zu erhalten), und nenne content-visibility: auto als leichtere Alternative.`
}

export { documentation, implementation, prompt }
