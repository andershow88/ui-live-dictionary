import type { DocsTranslation } from '@/registry/localize'
import type { TreeViewConfig } from './index'

const documentation: DocsTranslation<TreeViewConfig>['documentation'] = {
  overview: {
    whatItIs:
      'Eine Baumansicht zeigt hierarchische Daten als verschachtelte Knoten, die sich auf- und zuklappen lassen, etwa die Ordner und Dateien eines Projekts. Sie ist ein zusammengesetztes Widget mit einem festgelegten Tastaturmodell, nicht bloß eine gestaltete verschachtelte Liste.',
    howItWorks:
      'Der Container hat role="tree", die Knoten haben role="treeitem" und die Listen der Kinder role="group". Elternknoten stellen aria-expanded bereit; jeder Knoten stellt aria-level, aria-setsize und aria-posinset bereit, damit assistive Technologien seine Position ansagen können, ohne das ganze DOM zu brauchen. Nur ein Knoten ist in der Tab-Reihenfolge (Roving Tabindex); die Pfeiltasten bewegen sich zwischen den sichtbaren Knoten. Beim Aufklappen wird die Höhe der Gruppe mit einem Übergang von grid-template-rows animiert, während sich der Chevron dreht.',
    trigger: 'Klicken auf einen Knoten oder Tastaturnavigation innerhalb des Baums.',
    whyUseful:
      'Hierarchien beliebiger Tiefe passen auf wenig Raum, Menschen können sich auf den Zweig konzentrieren, den sie brauchen, und Tastaturnutzer arbeiten so effizient wie Zeigernutzer.',
    userExperience:
      'Ordner öffnen und schließen sich mit einer kurzen Höhenanimation, Einrückung und Hilfslinien zeigen die Tiefe, und die Pfeiltasten verhalten sich wie in Dateimanagern auf dem Desktop.',
    commonlyUsed: ['Datei-Explorer in Code-Editoren', 'Seitenleisten für Dokumentation und Navigation', 'Organigramme und Berechtigungsbäume', 'Kategorieauswahl'],
  },
  technical: {
    animationProperties: [
      'grid-template-rows: 0fr → 1fr (Höhe der Gruppe)',
      'transform: rotate() (Chevron)',
      'visibility (entfernt zugeklappte Inhalte nach dem Übergang aus dem Accessibility-Baum)',
    ],
    implementationTechniques: [
      'role="tree", "treeitem" und "group" mit aria-expanded, aria-level, aria-setsize, aria-posinset und aria-selected',
      'Roving Tabindex: tabIndex 0 am fokussierten Knoten, −1 an allen anderen, verschoben, wenn sich der Fokus bewegt',
      'Eine flache Liste der sichtbaren Knoten, abgeleitet aus der Menge der aufgeklappten Knoten, um Pfeil nach oben, Pfeil nach unten, Pos1, Ende und Type-ahead umzusetzen',
      'Pfeil nach rechts: einen geschlossenen Elternknoten aufklappen oder, wenn er offen ist, zu seinem ersten Kind springen. Pfeil nach links: einen offenen Elternknoten zuklappen oder zum Elternknoten springen',
      'Type-ahead mit einem kurzen Puffer, der nach einer Pause zurückgesetzt wird',
      'Die Höhe mit einem einzeiligen Grid animieren, dessen Spur von 0fr auf 1fr wechselt, sodass die natürliche Höhe nicht gemessen werden muss',
      'Einrückungslinien als eine absolut positionierte Linie pro Gruppe',
    ],
    suggestedTiming: '180 – 260 ms für das Auf- und Zuklappen; die Drehung des Chevrons ist kürzer (etwa 150 – 200 ms).',
    suggestedEasing: 'Ease-out wie cubic-bezier(0.22, 1, 0.36, 1).',
    performance: [
      'Das Animieren von grid-template-rows löst Layout aus; Gruppen daher klein halten oder die Animation bei Hunderten von Kindern weglassen.',
      'Bei sehr großen Bäumen nur die sichtbaren Knoten rendern (die flache Liste virtualisieren) und aria-setsize/aria-posinset korrekt halten.',
      'Zugeklappte Gruppen werden nach dem Übergang mit visibility verborgen, sodass sie weder fokussierbar sind noch vorgelesen werden.',
    ],
    accessibility: [
      'Dem Tastaturmodell der WAI-ARIA APG für Baumansichten folgen: Pfeil nach oben/unten, Pfeil nach rechts/links, Pos1/Ende, Type-ahead und Enter.',
      'Ebene, Größe der Menge und Position an jedem Knoten angeben, da verschachteltes DOM allein dies nicht zuverlässig vermittelt.',
      'Die Fokusanzeige für die Tastatur aus dem Zustand zeichnen, wenn der Fokus programmatisch verschoben wird; sich nicht allein auf den Browser verlassen.',
      'Auswahl (aria-selected) und Fokus sind verschieden: Der Fokus bewegt sich mit den Pfeiltasten, ausgewählt wird mit Enter, Leertaste oder Klick.',
      'Nicht jeden Knoten zu einem eigenen Tab-Stopp machen: Ein Tab-Stopp für den ganzen Baum ist das erwartete Verhalten.',
    ],
  },
  bestPractices: {
    whenToUse: ['Tiefe, strukturierte Hierarchien', 'Navigation mit vielen Abschnitten und Unterabschnitten', 'Auswahl eines Eintrags aus einer Hierarchie'],
    whenNotToUse: ['Flache Listen', 'Navigation mit zwei Ebenen, die ein einfaches Aufklappelement oder ein Akkordeon besser abdeckt', 'Inhalte, die Nutzer nebeneinander vergleichen müssen'],
    recommendedBehavior: [
      'Die ganze Zeile zum Klickziel für Aufklappen und Auswählen machen',
      'Den aufgeklappten Zustand zwischen Besuchen merken, wenn der Baum eine dauerhafte Struktur darstellt',
      'Die Einrückung bei 16 – 20 px pro Ebene halten, damit tiefe Bäume lesbar bleiben',
      'Für Elternknoten einen sichtbaren Chevron zeigen und für Blätter keinen',
      'Type-ahead in jedem Baum unterstützen, der über eine Bildschirmhöhe hinauswachsen kann',
    ],
    commonMistakes: [
      'Verschachtelte Listen mit Klick-Handlern, aber ohne Tastaturmodell verwenden',
      'Jeden Knoten per Tab erreichbar machen',
      'Zugeklappte Inhalte nur optisch verbergen, sodass sie in der Tab-Reihenfolge bleiben',
      'aria-level und aria-setsize bei Bäumen weglassen, die verzögert rendern',
      'Die Höhe mit einem Pixelwert animieren, der einmal gemessen wird und dann veraltet',
    ],
    mobile: [
      'Touch-Ziele brauchen eine Zeilenhöhe von mindestens 44 px. Eine größere Einrückung nur für die ersten Ebenen und horizontales Scrollen für sehr tiefe Bäume in Betracht ziehen.',
    ],
    reducedMotion:
      'Bei reduzierter Bewegung klappen Ordner sofort auf und zu, und der Chevron wechselt seine Richtung ohne Übergang; der Zustand bleibt an der Richtung des Chevrons und den sichtbaren Kindern klar erkennbar.',
  },
  useCases: [
    { context: 'Code-Editoren', example: 'Ein Projekt-Explorer mit Ordnern und Dateien.' },
    { context: 'Dokumentation', example: 'Eine Seitenleiste mit Kapiteln und Abschnitten.' },
    { context: 'Verwaltung', example: 'Eine Berechtigungs- oder Organisationshierarchie.' },
  ],
}

function implementation(_config: TreeViewConfig): ReturnType<DocsTranslation<TreeViewConfig>['implementation']> {
  return {
    react: {
      explanation: 'Ein Baum mit Roving Tabindex, dem Pfeiltastenmodell der APG, Type-ahead und einem Höhenübergang über Grid-Zeilen.',
    },
  }
}

function prompt(config: TreeViewConfig): string {
  const { duration, indent, guides, typeAheadDelay } = config
  return `Baue einen barrierefreien Datei-Explorer für ein Projekt als Baumansicht („Tree View“) in React und TypeScript.

Inhalt: Ordner (src, components, hooks, lib, public) und Dateien (Button.tsx, README.md, package.json, favicon.svg …), dazu ein Detailpanel, das das fokussierte Element und die geöffnete Datei zeigt.

Struktur und ARIA (Baumansicht nach WAI-ARIA APG)
- role="tree" > role="treeitem" > role="group" für die Kinder. Elternknoten haben aria-expanded; jedes Element hat aria-level, aria-setsize, aria-posinset und aria-selected. Roving Tabindex: Nur das fokussierte Element hat tabIndex 0.
- ${indent} px Einrückung pro Ebene${guides ? ' und für jede Gruppe eine 1 px breite Einrückungslinie zeichnen' : ''}. Ordner zeigen einen Chevron, der sich beim Öffnen um 90 Grad dreht.

Tastatur
- Pfeil nach oben/unten bewegt sich durch die sichtbaren Elemente; Pfeil nach rechts klappt einen geschlossenen Ordner auf oder springt zu seinem ersten Kind; Pfeil nach links klappt einen offenen Ordner zu oder springt zum Elternknoten; Pos1/Ende springen zum ersten/letzten sichtbaren Element; getippte Buchstaben springen zum nächsten sichtbaren Element, das mit ihnen beginnt (der Puffer wird nach ${typeAheadDelay} ms zurückgesetzt); Enter aktiviert (wählt aus, klappt Ordner um); die Leertaste wählt aus.
- Die Fokusanzeige für die Tastatur aus dem Zustand zeichnen (Tastatur-Modalität oder :focus-visible), weil der Fokus programmatisch verschoben werden kann.

Animation
- Auf- und Zuklappen über einen Übergang von grid-template-rows zwischen 0fr und 1fr, über ${duration} ms mit cubic-bezier(0.22, 1, 0.36, 1); nach dem Zuklappen visibility auf hidden setzen, damit verborgene Elemente die Tab-Reihenfolge und den Accessibility-Baum verlassen. Bei prefers-reduced-motion: reduce sofort auf- und zuklappen und den Chevron nicht drehen.`
}

export { documentation, implementation, prompt }
