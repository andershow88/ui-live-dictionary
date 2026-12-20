import type { DocsTranslation } from '@/registry/localize'
import type { SwipeActionsConfig } from './index'

const documentation: DocsTranslation<SwipeActionsConfig>['documentation'] = {
  overview: {
    whatItIs:
      'Mit Swipe Actions lässt sich eine Listenzeile seitwärts ziehen, um passende Buttons wie Archivieren, Löschen, Anheften oder Als gelesen markieren aufzudecken. Aktionen am Zeilenanfang erscheinen beim Wischen nach rechts, Aktionen am Zeilenende beim Wischen nach links.',
    howItWorks:
      'Die Zeile hat zwei Ebenen: eine vordere Ebene mit dem Inhalt und eine beschnittene Aktionsebene dahinter. Ein horizontales Ziehen verschiebt die vordere Ebene. Bis zur Breite der Aktionen folgt sie dem Zeiger exakt; darüber hinaus wird die Bewegung gedämpft, sodass die Zeile Widerstand leistet, statt davonzufliegen. Beim Loslassen entscheidet die Zeile zwischen drei Ergebnissen: schließen, in der Breite der Aktionen geöffnet einrasten (anhand von Position und Geschwindigkeit) oder, wenn das Wischen die Schwelle für langes Wischen überschritten hat, die erste Aktion ausführen. Archivieren und Löschen enden damit, dass die Zeile zusammenklappt und Rückgängig angeboten wird.',
    trigger: 'Ein horizontales Ziehen mit Finger, Stift oder Maus auf einer Zeile; Pfeiltasten auf einer fokussierten Zeile.',
    whyUseful:
      'Häufige Aktionen liegen direkt an jedem Eintrag, ohne dauerhaft sichtbare Buttons. Das hält dichte Listen übersichtlich und macht das Sortieren auf Touch-Geräten schnell.',
    userExperience: 'Die Zeilen fühlen sich an, als hingen sie am Finger. Darunter kommen die Aktionen zum Vorschein, und langes Wischen wirkt wie eine Abkürzung für die häufigste davon.',
    commonlyUsed: ['E-Mail- und Nachrichtenlisten', 'To-do-Listen', 'Mitteilungszentralen', 'Warenkörbe und gespeicherte Artikel'],
  },
  technical: {
    animationProperties: ['transform: translate3d(x, 0, 0) an der vorderen Ebene', 'Breite der beschnittenen Aktionsebenen', 'height und opacity für das Zusammenklappen beim Entfernen', 'Feder für das Einrasten'],
    implementationTechniques: [
      'Pointer Events mit Pointer Capture und touch-action: pan-y, damit vertikales Scrollen weiter funktioniert',
      'Richtungssperre: Ein horizontales Wischen beginnt erst, wenn die horizontale Bewegung die vertikale um einige Pixel übersteigt',
      'Widerstand jenseits der Breite der Aktionen und eine Gummiband-Grenze nahe dem Zeilenrand',
      'Einrasten abhängig von der Geschwindigkeit: die Endposition aus der Geschwindigkeit beim Loslassen hochrechnen',
      'Schwelle für langes Wischen als Anteil der Zeilenbreite; ausgeführt wird die erste Aktion',
      'Zusammenklappen der Höhe (Web Animations API) nach Archivieren oder Löschen, mit einem Rückgängig, das die Zeile wiederherstellt',
    ],
    suggestedTiming: 'Einrasten und Schließen: eine Feder mit Steifigkeit 350 – 500 und Dämpfung 30 – 40 oder etwa 250 – 350 ms. Zusammenklappen nach dem Ausführen: etwa 300 ms.',
    suggestedEasing: 'cubic-bezier(0.22, 1, 0.36, 1) für das Zusammenklappen; eine Feder für das Einrasten, damit die Geschwindigkeit beim Loslassen erhalten bleibt.',
    performance: [
      'Nur die vordere Ebene per transform bewegen; die Aktionsebene beschneiden, statt ihren Inhalt zu animieren.',
      'Die Arbeit pro pointermove auf Rechnungen und wenige Stilzuweisungen beschränken; während des Ziehens keine React-State-Updates.',
      'visibility: hidden an den Aktionsebenen im Ruhezustand setzen, damit Trefferprüfung und Tastaturfokus sie überspringen.',
    ],
    accessibility: [
      'Wischen darf nie der einzige Weg zu einer Aktion sein (WCAG 2.2 SC 2.5.1 Pointer Gestures): Zusätzlich sichtbare Buttons, ein Zeilenmenü oder Tastenkürzel anbieten. Hier decken die Pfeiltasten die Aktionen einer fokussierten Zeile auf.',
      'Aufgedeckte Aktionen sind echte <button>-Elemente mit Textbeschriftung und werden aus der Tab-Reihenfolge genommen, solange sie verborgen sind.',
      'Für destruktive Aktionen Rückgängig anbieten, Ergebnisse in einer Live-Region ansagen und Löschen nicht per langem Wischen ausführen, wenn es kein Rückgängig gibt.',
      'Der Zeile einen zugänglichen Namen geben, der ihren Zustand enthält (gelesen, angeheftet).',
    ],
  },
  bestPractices: {
    whenToUse: ['Listen mit wenigen häufigen Aktionen pro Eintrag', 'Touch-first-Oberflächen, in denen genaues Tippen auf kleine Buttons schwerfällt', 'Abläufe zum Sichten und Sortieren wie E-Mail oder Benachrichtigungen'],
    whenNotToUse: [
      'Zeilen, die selbst horizontal scrollbar sind oder Schieberegler enthalten',
      'Aktionen, die selten oder ohne Bestätigung nicht umkehrbar sind',
      'Oberflächen, in denen die Geste nicht zu entdecken ist und es keine Alternative gibt',
    ],
    recommendedBehavior: [
      'Jede Seite auf eine oder zwei Aktionen mit klaren Icons und Beschriftungen beschränken',
      'Für langes Wischen die sicherste häufige Aktion wählen (Archivieren, Als gelesen markieren)',
      'Eine geöffnete Zeile schließen, wenn eine andere geöffnet oder die geöffnete angetippt wird',
      'Den scharf geschalteten Zustand zeigen, sobald die Schwelle zum Ausführen überschritten ist',
    ],
    commonMistakes: [
      'Vertikales Scrollen kapern, weil die Richtung nicht gesperrt wird',
      'Destruktive Aktionen per langem Wischen ohne Rückgängig ausführen',
      'Den einzigen Weg zu einer Aktion hinter einer nicht auffindbaren Geste verstecken',
      'Verborgene Aktions-Buttons fokussierbar lassen',
    ],
    mobile: [
      'touch-action: pan-y an der Zeile verwenden und Konflikte mit der Zurück-Wischgeste von Browser oder Betriebssystem am Bildschirmrand vermeiden; die Schwelle zum Ausführen groß genug halten, um Versehen zu verhindern.',
    ],
    reducedMotion:
      'Die Zeile folgt dem Zeiger weiterhin 1:1, denn Ziehen ist direkte Manipulation. Beim Loslassen rastet sie sofort geöffnet oder geschlossen ein (nur anhand der Position, ohne Hochrechnen der Geschwindigkeit, ohne Feder, Schwung oder Überschwingen), das Ziehen stoppt an seiner Grenze hart, statt sich zu dehnen, entfernte und wiederhergestellte Zeilen werden in 120 ms ein- und ausgeblendet, statt in der Höhe zusammenzuklappen, und die Rückgängig-Leiste erscheint, ohne hereinzugleiten. Die Aktionen bleiben ohne Geste erreichbar: Eine Zeile fokussieren und die Pfeiltaste nach links oder rechts drücken, um sie aufzudecken, dann die Buttons verwenden.',
  },
  useCases: [
    { context: 'E-Mail-Client', example: 'Nach rechts wischen für Als gelesen markieren oder Anheften; nach links wischen für Archivieren oder Löschen.' },
    { context: 'Aufgabenverwaltung', example: 'Wischen, um eine Aufgabe abzuschließen oder zu verschieben.' },
    { context: 'Mitteilungszentrale', example: 'Wischen, um eine Benachrichtigung zu verwerfen oder zurückzustellen.' },
  ],
}

function implementation(_config: SwipeActionsConfig): ReturnType<DocsTranslation<SwipeActionsConfig>['implementation']> {
  return {
    typescript: {
      explanation:
        'Eine wischbare Zeile ohne Framework. Markup: li.row > .actions-leading, .actions-trailing und .row-front. Ein kleiner Feder-Integrator für das Einrasten ist enthalten.',
      notes: ['Eine ausgeführte Zeile mit row.animate([{ height: row.offsetHeight + "px" }, { height: "0px" }], { duration: 300 }) zusammenklappen und Rückgängig anbieten.'],
    },
    css: {
      explanation: 'Struktur und Beschnitt der beiden Ebenen; das JavaScript setzt transform und die Breiten der Aktionen.',
    },
    'motion-react': {
      explanation: 'drag="x" von Motion übernimmt Pointer Capture, Schwung und Begrenzungen; der onDragEnd-Handler entscheidet zwischen Ausführen, geöffnet Einrasten und Schließen.',
      notes: ['Die Aktionsebenen hinter diesem Element rendern und mit overflow: hidden der Zeile beschneiden.'],
    },
  }
}

/** Decimal comma for numbers in German running text. */
const num = (value: number) => String(value).replace('.', ',')

function prompt(config: SwipeActionsConfig): string {
  return `Implementiere Swipe Actions für Listenzeilen (ein Posteingang im Stil einer Mail-App).

Jede Zeile hat eine vordere Ebene mit ihrem Inhalt und zwei beschnittene Aktionsebenen dahinter. Ein horizontales Ziehen auf der vorderen Ebene (Pointer Events, Pointer Capture, touch-action: pan-y) verschiebt sie per transform. Sperre zuerst die Richtung: Beginne ein horizontales Wischen erst, wenn die horizontale Bewegung 6 px und die vertikale Bewegung übersteigt; andernfalls überlasse die Geste dem vertikalen Scrollen.

Wischen nach rechts deckt die Aktionen am Zeilenanfang auf (Als gelesen markieren, Anheften); Wischen nach links deckt die Aktionen am Zeilenende auf (Archivieren, Löschen). Jede Aktion ist ein ${config.actionWidth} px breites, echtes <button> mit Icon und Textbeschriftung. Die erste Aktion jeder Seite sitzt am Bildschirmrand und ist die Aktion für langes Wischen.

Folge dem Zeiger 1:1 bis zur Breite der aufgedeckten Aktionen (${config.actionWidth * 2} px), danach mit dem Faktor ${num(config.resistance)} der zusätzlichen Strecke, mit einer Gummiband-Grenze nahe dem Zeilenrand. Überschreitet das Wischen ${config.commitThreshold} % der Zeilenbreite, zeige den scharf geschalteten Zustand (die erste Aktion wird breiter, die anderen blenden aus) und führe sie beim Loslassen aus. Andernfalls rechne die Position beim Loslassen mit der Geschwindigkeit hoch: Lass die Zeile in der Breite der Aktionen geöffnet einrasten oder schließe sie, mit einer Feder (Steifigkeit ${config.stiffness}, Dämpfung ${config.damping}, Masse 1), die die Geschwindigkeit beim Loslassen beibehält.

Archivieren und Löschen enden damit, dass die Zeile hinausgleitet, ihre Höhe über etwa 300 ms mit opacity auf 0 zusammenklappt und eine Meldung mit einem Rückgängig-Button erscheint, der die Zeile mit einer Aufklapp-Animation wiederherstellt. Anheften und Als gelesen markieren schalten den Zustand um und schließen die Zeile.

Anforderungen:
- Wischen nie zum einzigen Weg machen: Pfeiltasten auf einer fokussierten Zeile decken die Aktionen auf (rechts = Zeilenanfang, links = Zeilenende, Esc schließt), und die Aktionen sind nur per Tab erreichbar, solange sie aufgedeckt sind.
- Eine geöffnete Zeile schließen, wenn eine andere Zeile geöffnet oder die geöffnete angetippt wird.
- Ergebnisse in einer Live-Region ansagen; Zeilen zugängliche Namen geben, die den Gelesen- und Angeheftet-Zustand enthalten.
- Nur transform, die Breite der beschnittenen Ebenen und die Höhe beim Entfernen animieren; kein Layout-Thrashing während des Ziehens.
- prefers-reduced-motion respektieren: sofort einrasten statt federn und das Zusammenklappen durch ein kurzes Ausblenden ersetzen.`
}

export { documentation, implementation, prompt }
