import type { DocsTranslation } from '@/registry/localize'
import type { ChartTooltipConfig } from './index'

const documentation: DocsTranslation<ChartTooltipConfig>['documentation'] = {
  overview: {
    whatItIs:
      'Ein Diagramm-Tooltip mit Fadenkreuz zeigt die genauen Werte hinter einer Datenvisualisierung. Während sich der Zeiger über das Diagramm bewegt, rasten eine senkrechte Hilfslinie und ein aktiver Punkt am nächstgelegenen Datenpunkt ein, und ein kleines Panel nennt dessen Wert und wie er sich gegenüber dem vorherigen Zeitraum verändert hat.',
    howItWorks:
      'Die Zeigerposition wird in das Koordinatensystem des Diagramms (die SVG-viewBox) umgerechnet und dann in den Index des nächstgelegenen Datenpunkts. Dieser Index steuert das Fadenkreuz, den aktiven Punkt und den Inhalt des Tooltips. Der Tooltip folgt dem Zeiger, misst sich selbst und wechselt auf die andere Seite des Zeigers, wenn er das Diagramm verlassen würde. Für Tastaturnutzer wird derselbe Index mit den Pfeiltasten bewegt, und der Tooltip verankert sich am Datenpunkt. Ein Tabellenumschalter stellt dieselben Daten als echte HTML-Tabelle bereit.',
    trigger: 'Zeigerbewegung über dem Diagramm (oder Berührung darauf) oder die Pfeiltasten, wenn das Diagramm den Fokus hat.',
    whyUseful:
      'Achsen erlauben nur Schätzungen. Ein einrastender Tooltip liefert genaue Zahlen, ohne das Diagramm mit Beschriftungen zu überladen, und dank der Suche nach dem nächsten Punkt muss niemand einen winzigen Punkt treffen.',
    userExperience: 'Die Hilfslinie gleitet von Monat zu Monat, der Wert ist neben dem Zeiger immer lesbar, und der Tooltip bleibt innerhalb des Diagramms.',
    commonlyUsed: ['Umsatz- und Analytics-Dashboards', 'Aktien- und Kennzahlendiagramme', 'Monitoring- und Observability-Ansichten', 'Berichte mit Zeitreihen'],
  },
  technical: {
    animationProperties: ['transform: translate() an Fadenkreuz, Punkt und Tooltip', 'opacity zum Ein- und Ausblenden'],
    implementationTechniques: [
      'Client-Koordinaten mit getBoundingClientRect() und dem Verhältnis der viewBox in Diagrammkoordinaten umrechnen und dann auf den nächsten Index runden',
      'Fadenkreuz und Punkt am Datenpunkt einrasten lassen; den Tooltip der unveränderten Zeigerposition folgen lassen',
      'Den Tooltip nach dem Rendern messen und nahe den Rändern der Zeichenfläche horizontal oder vertikal auf die andere Seite wechseln lassen',
      'Auf Pointer-Ereignisse der ganzen Zeichenfläche hören, nicht auf die der Datenpunkte, damit das ganze Diagramm die Zielfläche ist',
      'Tastaturunterstützung am fokussierbaren Diagramm: Pfeil nach links und rechts, Pos1, Ende und Esc; den aktiven Punkt in einer Live-Region mit aria-live="polite" ansagen',
      'Eine semantische <table> als Alternative, die dieselben Daten zeigt',
    ],
    suggestedTiming:
      'Fadenkreuz und Punkt: 60 – 100 ms ease-out, damit sie zwischen den Punkten gleiten. Einblenden des Tooltips: etwa 120 ms. Der Tooltip selbst folgt dem Zeiger ohne Easing.',
    suggestedEasing: 'ease-out für das Einrasten, linear (keins) für den Tooltip, der dem Zeiger folgt.',
    performance: [
      'Die Umrechnung vom Zeiger in den Index mit einfacher Arithmetik erledigen; nicht bei jedem Ereignis große Arrays durchsuchen (bei Tausenden Punkten eine binäre Suche verwenden).',
      'Den React-Zustand nur aktualisieren, wenn sich der aktive Index oder die Zeigerposition ändert, und transform animieren statt Attributen, die Layout auslösen.',
      'Bei sehr dichten Datenreihen die Aktualisierungen auf eine pro Animation-Frame drosseln.',
    ],
    accessibility: [
      'Ein Tooltip nur für den Zeiger schließt Tastatur- und Screenreader-Nutzer aus: das Diagramm fokussierbar machen, Pfeiltasten unterstützen und den aktiven Punkt in einer Live-Region ansagen.',
      'Inhalte, die bei Hover oder Fokus erscheinen, sollten schließbar sein, hoverbar, wenn sie interaktive Inhalte enthalten, und bestehen bleiben, bis sie geschlossen werden (WCAG 1.4.13); ein nicht interaktiver Tooltip kann pointer-events: none verwenden.',
      'Die Daten in einer Tabelle bereitstellen; sie ist die robusteste Alternative für assistive Technologien und für Menschen, die genaue Werte brauchen.',
      'Die Richtung der Veränderung nicht allein über Farbe vermitteln: Der Tooltip zeigt ein Pfeil-Icon und einen Prozentwert mit Vorzeichen.',
      'Linie und Punkt mit einem Nicht-Text-Kontrast von mindestens 3:1 zum Hintergrund darstellen.',
    ],
    compatibility: [
      'Alles nutzt standardmäßige Pointer Events, SVG und CSS-Transforms. Auf Touch-Geräten gibt es kein Hover; Drücken oder Ziehen auf dem Diagramm kann denselben Zustand steuern.',
    ],
  },
  bestPractices: {
    whenToUse: [
      'Zeitreihen- oder Kategoriediagramme, bei denen genaue Werte wichtig sind',
      'Dichte Diagramme, in denen dauerhafte Beschriftungen zu unübersichtlich wären',
      'Dashboards, die sich ohne Klicken erkunden lassen sollen',
    ],
    whenNotToUse: ['Diagramme mit nur wenigen Punkten, bei denen direkte Beschriftungen passen', 'Informationen, die alle Lesenden brauchen (ins Diagramm oder in den umgebenden Text schreiben)'],
    recommendedBehavior: [
      'Am nächstgelegenen Datenpunkt einrasten, damit die ganze Zeichenfläche die Zielfläche ist',
      'Zuerst den Wert, dann den Vergleich zeigen, in fester Reihenfolge und mit Tabellenziffern',
      'Den Tooltip durch Seitenwechsel im Diagramm halten, ihn nie abschneiden',
      'Die Tabelle oder eine andere Textalternative anbieten',
    ],
    commonMistakes: [
      'Die winzigen Datenpunkte zu den einzigen Hover-Zielen machen',
      'Den Tooltip den Datenpunkt verdecken lassen, den er beschreibt',
      'Werte nur bei Hover zeigen, sodass Touch- und Tastaturnutzer sie nicht sehen können',
      'Den Tooltip mit Easing animieren, sodass er dem Zeiger hinterherhinkt',
    ],
    mobile: [
      'Drücken und Ziehen auf der Zeichenfläche nutzen, um durch die Punkte zu fahren, den Tooltip über dem Finger halten und vertikales Scrollen weiter ermöglichen (touch-action: pan-y).',
    ],
    reducedMotion:
      'Bei reduzierter Bewegung springen Fadenkreuz und Punkt zum neuen Punkt, statt zu gleiten, und der Tooltip erscheint ohne Überblendung. Das Folgen des Zeigers ist direkte Manipulation und bleibt unverändert.',
  },
  useCases: [
    { context: 'Business-Dashboards', example: 'Monatlicher Umsatz mit der Veränderung gegenüber dem Vormonat.' },
    { context: 'Betrieb', example: 'Zeitreihen zu Latenz oder Fehlerrate mit einrastender Werteanzeige.' },
    { context: 'Berichte', example: 'Ein Diagramm mit einem Umschalter „Als Tabelle anzeigen“ für genaue Zahlen.' },
  ],
  interpretationNote:
    '„Chart Tooltip“ (Diagramm-Tooltip) ist der übliche Name für die Werteanzeige; die senkrechte Hilfslinie wird oft Crosshair (Fadenkreuz) oder Tracker genannt. Die Daten in der Demo sind fiktiv.',
}

function implementation(config: ChartTooltipConfig): ReturnType<DocsTranslation<ChartTooltipConfig>['implementation']> {
  const { tooltipOffset, snapDuration, showTableToggle } = config
  return {
    'react-ts': {
      explanation: `Einrasten am nächsten Punkt in einem SVG-Diagramm. Das Fadenkreuz gleitet ${snapDuration} ms lang; der Tooltip folgt dem Zeiger im Abstand von ${tooltipOffset} px und wechselt nahe den Rändern die Seite.`,
      notes: ['Den Platzhalter-Kommentar durch die eigenen Pfade für Achsen, Fläche und Linie ersetzen.'],
    },
    table: {
      label: 'HTML-Tabelle als Alternative',
      explanation: showTableToggle
        ? 'Der Umschalter „Als Tabelle anzeigen“ ersetzt das Diagramm durch eine semantische Tabelle mit denselben Werten.'
        : 'Dieselben Werte als Tabelle bereitstellen, auch wenn sie nur assistiven Technologien zugänglich ist.',
    },
  }
}

function prompt(config: ChartTooltipConfig): string {
  return `Baue ein interaktives SVG-Flächen-/Liniendiagramm mit einem einrastenden Fadenkreuz-Tooltip („Chart Tooltip“) in React und TypeScript.

Diagramm: zwölf monatliche Umsatzwerte, gezeichnet als glatte monotone Linie mit einer weichen Verlaufsfläche, gestrichelten horizontalen Gitterlinien und Achsenbeschriftungen, skaliert über eine viewBox, damit es sich mit seinem Container in der Größe ändert.

Zeigerverhalten: Bei Zeigerbewegung über der ganzen Zeichenfläche den Zeiger in viewBox-Koordinaten umrechnen und den nächstgelegenen Datenpunkt finden. An diesem Punkt ein gestricheltes senkrechtes Fadenkreuz und einen aktiven Punkt zeigen; sie gleiten in ${config.snapDuration} ms mit ease-out zwischen den Punkten. Eine Tooltip-Karte folgt dem Zeiger im Abstand von ${config.tooltipOffset} px und zeigt den Monat, den Wert in Fettschrift und die Veränderung gegenüber dem Vormonat mit einem Pfeil-Icon und einem Prozentwert mit Vorzeichen. Den Tooltip messen und auf die andere Seite des Zeigers wechseln lassen, wenn er das Diagramm horizontal oder vertikal verlassen würde. Alles ausblenden, wenn der Zeiger das Diagramm verlässt.

Tastatur und Barrierefreiheit: Der Container des Diagramms ist fokussierbar (role="group" mit einer beschreibenden Beschriftung); Pfeil nach links und rechts wechseln zwischen den Punkten, Pos1 und Ende springen zum ersten und letzten, Esc hebt die Auswahl auf. Den aktiven Punkt in einer Live-Region mit aria-live="polite" ansagen. ${config.showTableToggle ? 'Einen Umschalt-Button „Als Tabelle anzeigen“ (aria-pressed) ergänzen, der das Diagramm durch eine echte Tabelle mit Beschriftung (caption), Spalten- und Zeilenüberschriften ersetzt.' : 'Die Daten zusätzlich als sichtbare Tabelle bereitstellen.'} Zunahme oder Abnahme nicht allein über Farbe zeigen.

Bewegung: Übergänge nur für transform und opacity; bei prefers-reduced-motion springen Fadenkreuz und Punkt, ohne zu gleiten.`
}

export { documentation, implementation, prompt }
