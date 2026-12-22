import type { DocsTranslation } from '@/registry/localize'
import type { ResizablePanelsConfig } from './index'

const documentation: DocsTranslation<ResizablePanelsConfig>['documentation'] = {
  overview: {
    whatItIs:
      'Größenveränderbare Bereiche teilen eine Arbeitsfläche in Regionen, deren Größe die Nutzer bestimmen, indem sie die Trennleisten dazwischen verschieben. Das Pattern heißt auch Split Pane, seine Trennleiste Window Splitter. Es ist das Layout hinter Code-Editoren, Dateimanagern, E-Mail-Programmen und Design-Tools.',
    howItWorks:
      'Jede Trennleiste ist ein fokussierbares Element mit role="separator". Wird sie gezogen (mit Pointer Capture, damit das Ziehen auch außerhalb des schmalen Griffs weitergeht), wird die Zeigerbewegung in eine neue Größe für den Bereich umgerechnet, den sie steuert. Die Größe ist durch Minimal- und Maximalwerte begrenzt, und der benachbarte flexible Bereich behält eine Mindestbreite. Wird der Bereich unter eine Schwelle gezogen, klappt er vollständig ein; Enter klappt ihn per Tastatur ein und stellt ihn wieder her, und ein Doppelklick setzt ihn auf seine Standardgröße zurück.',
    trigger: 'Ziehen einer Trennleiste, Pfeiltasten auf einer fokussierten Trennleiste, Enter zum Einklappen oder Wiederherstellen, Doppelklick zum Zurücksetzen.',
    whyUseful:
      'Menschen arbeiten an unterschiedlichen Aufgaben mit unterschiedlichem Inhalt. Wenn sie selbst entscheiden, wie viel Platz Dateiliste, Editor oder Vorschau bekommen, muss niemand im Design die eine beste Aufteilung erraten.',
    userExperience: 'Die Trennleiste wird hervorgehoben, sobald sie gehalten wird, die Bereiche folgen dem Zeiger eins zu eins, und ein Bereich, der zu klein gezogen wird, schließt sich, statt unbrauchbar zu werden.',
    commonlyUsed: ['Code-Editoren und IDEs', 'E-Mail- und Messaging-Programme', 'Dateimanager und Design-Tools', 'Admin-Konsolen mit Liste, Detailansicht und Inspektor'],
  },
  technical: {
    animationProperties: [
      'width des gesteuerten Bereichs (nur beim Einklappen, Wiederherstellen und Zurücksetzen animiert, nie beim Ziehen)',
      'Dicke und Farbe der Trennleiste, solange sie aktiv ist',
    ],
    implementationTechniques: [
      'role="separator" mit aria-orientation="vertical", aria-controls mit Verweis auf den gesteuerten Bereich, aria-valuenow, aria-valuemin und aria-valuemax',
      'Pointer Events mit Pointer Capture, damit das Ziehen weitergeht, wenn der Zeiger die Trennleiste verlässt',
      'Bereichsgrößen als Zahlen gespeichert und auf Mindest- und Höchstgrößen begrenzt; der flexible Bereich nutzt flex: 1 und eine Mindestbreite',
      'Einklappen per Einrasten: Eine Rohgröße unterhalb einer Schwelle wird 0, eine Größe zwischen Schwelle und Minimum wird auf das Minimum begrenzt',
      'Tastaturbedienung nach APG: Pfeiltasten verschieben die Trennleiste, Enter schaltet zwischen Einklappen und Wiederherstellen um, Pos1 und Ende springen an die Grenzen',
      'Ein ResizeObserver am Container, um die Grenzen erneut anzuwenden, wenn sich die Größe des Containers selbst ändert',
    ],
    suggestedTiming: 'Ziehen: keine Animation, der Bereich muss dem Zeiger folgen. Einklappen, Wiederherstellen und Zurücksetzen: etwa 150 – 250 ms.',
    suggestedEasing: 'cubic-bezier(0.22, 1, 0.36, 1) für Einklappen und Wiederherstellen; keines beim Ziehen.',
    performance: [
      'Das Ändern der Größe löst ein Layout der Bereiche aus. Den Inhalt der Bereiche günstig halten, aufwendiges Neurendern beim Ziehen vermeiden und contain: layout für die Bereiche erwägen.',
      'Den Zustand im pointermove-Handler nur aktualisieren, wenn sich die Größe tatsächlich ändert, und die Komponenten der Bereiche memoisieren.',
      'Bei aufwendigem Inhalt (Karten, Canvas-Flächen) die Größe des Inhalts beim Loslassen anpassen oder über einen gedrosselten ResizeObserver.',
    ],
    accessibility: [
      'Dem APG-Muster „Window Splitter“ folgen: fokussierbare Trennleiste, role="separator", ein Wert und Grenzen, ein zugänglicher Name und Unterstützung der Pfeiltasten.',
      'Ziehen ist nicht der einzige Weg: WCAG 2.2 (2.5.7 Dragging Movements) verlangt eine Alternative, die mit einem einzelnen Zeiger auskommt, etwa Buttons, die den Bereich einklappen, wiederherstellen oder schrittweise ändern. Die Tastaturunterstützung deckt Tastaturnutzer ab; diese Demonstration bietet einen Klick auf eine eingeklappte Trennleiste (stellt wieder her) und einen Doppelklick (setzt zurück), aber keinen Button zum Einklappen mit dem Zeiger, den du ergänzen solltest.',
      'Die Trefferfläche ausreichend groß machen: eine dünne sichtbare Linie mit einer breiteren interaktiven Fläche, wo der Platz es zulässt mindestens 24 CSS-Pixel, und andere Ziele daraus fernhalten.',
      'Den Zustand auch als Text bereitstellen: aria-valuetext wie „Explorer 220 Pixel breit“ oder „Explorer eingeklappt“.',
      'Sich nicht allein auf die Pseudoklasse :hover oder den Mauszeiger verlassen, um zu zeigen, dass sich etwas in der Größe ändern lässt; auch das Aussehen der Trennleiste ändern, wenn sie den Fokus hat oder gehalten wird.',
    ],
    compatibility: ['Pointer Events und Pointer Capture werden breit unterstützt. Die Cursor-Stile col-resize und row-resize sind Standardwerte der CSS-Eigenschaft cursor.'],
  },
  bestPractices: {
    whenToUse: [
      'Nutzer arbeiten mit mehreren Regionen unterschiedlicher Wichtigkeit',
      'Inhalte brauchen für unterschiedliche Aufgaben unterschiedliche Breiten',
      'Anwendungen im Desktop-Stil mit viel Platz auf dem Bildschirm',
    ],
    whenNotToUse: ['Einfache Seiten, für die ein festes Layout genügt', 'Kleine Bildschirme, auf denen Bereiche stattdessen gestapelt oder zu getrennten Ansichten werden sollten (siehe Liste–Detail)'],
    recommendedBehavior: [
      'Mindestgrößen festlegen, bei denen der Inhalt noch nutzbar ist, und ein Maximum, damit der flexible Bereich nie weggedrückt wird',
      'Einen Bereich vollständig einklappen, statt einen nutzlosen schmalen Streifen übrig zu lassen',
      'Größen zwischen Sitzungen speichern und eine Möglichkeit bieten, sie zurückzusetzen',
      'Die Trennleiste bei eingeklapptem Bereich sichtbar lassen, damit er wiederhergestellt werden kann',
    ],
    commonMistakes: [
      'Eine Trennleiste, die nur wenige Pixel breit ist und schwer zu greifen oder zu sehen ist',
      'Fehlende Tastaturunterstützung, sodass sich das Layout ohne Zeigegerät nicht ändern lässt',
      'Das Ziehen geht verloren, wenn der Zeiger den Griff verlässt, weil kein Pointer Capture verwendet wird',
      'Die Breite animieren, während gezogen wird, sodass der Bereich dem Zeiger hinterherhinkt',
    ],
    mobile: ['Auf Touch-Geräten den Griff vergrößern und touch-action: none daran setzen; auf schmalen Bildschirmen gestapelte Ansichten statt nebeneinanderliegender Bereiche bevorzugen.'],
    reducedMotion:
      'Bei reduzierter Bewegung geschehen Einklappen, Wiederherstellen und Zurücksetzen sofort. Ziehen folgt dem Zeiger weiterhin eins zu eins, weil es direkte Manipulation ist.',
  },
  useCases: [
    { context: 'Code-Editoren', example: 'Datei-Explorer, Editor und Live-Vorschau mit ziehbaren Trennleisten.' },
    { context: 'E-Mail und Chat', example: 'Ordnerliste, Nachrichtenliste und Lesebereich, deren Breiten man anpasst.' },
    { context: 'Daten-Tools', example: 'Ein Abfrage-Editor über einer Ergebnistabelle mit einer horizontalen Trennleiste.' },
  ],
  interpretationNote:
    'Dasselbe Pattern heißt Split Pane, Resizable Panels, Splitter oder Window Splitter. Die ARIA-Spezifikation verwendet für das Trennleisten-Bedienelement den Begriff „window splitter“.',
}

function implementation(config: ResizablePanelsConfig): ReturnType<DocsTranslation<ResizablePanelsConfig>['implementation']> {
  const { collapseBelow, keyStep } = config
  return {
    'react-ts': {
      explanation: `Ein vertikaler Window Splitter für den linken Bereich: Pointer Capture, Grenzen, Einklappen per Einrasten unter ${collapseBelow} px, Pfeiltasten in Schritten von ${keyStep} px, Enter zum Einklappen und Wiederherstellen, Doppelklick zum Zurücksetzen.`,
      notes: ['Einen ResizeObserver am Container verwenden, um die Grenzen erneut anzuwenden, wenn sich seine Größe ändert, und für einen rechten Bereich auf dieselbe Weise eine zweite Trennleiste ergänzen.'],
    },
    'css-grid': {
      label: 'CSS (Grid mit Custom Property)',
      explanation: 'Ein leichterer Weg, das Layout zu steuern: Das Skript aktualisiert nur die Custom Property --sidebar, CSS erledigt den Rest.',
      notes: ['Übergänge von grid-template-columns werden in aktuellen Browsern unterstützt; während des Ziehens data-animate auf false setzen, damit der Bereich dem Zeiger folgt.'],
    },
  }
}

function prompt(config: ResizablePanelsConfig): string {
  return `Baue in React und TypeScript ein IDE-ähnliches Layout mit größenveränderbaren Bereichen (ein „Window Splitter“ oder „Split Pane“): links ein Datei-Explorer, in der Mitte ein Editor und rechts eine Vorschau.

Trennleisten: zwei vertikale Trennleisten zwischen den Bereichen, jede ein fokussierbares Element mit role="separator", aria-orientation="vertical", einem zugänglichen Namen, aria-controls mit Verweis auf den Bereich, dessen Größe sie ändert, sowie aria-valuenow, aria-valuemin, aria-valuemax und aria-valuetext (zum Beispiel „Explorer 220 Pixel breit“ oder „Explorer eingeklappt“). Die sichtbare Linie ist dünn, die interaktive Fläche aber 10 px breit.

Zeiger: Ziehen mit Pointer Events und Pointer Capture. Der Bereich folgt dem Zeiger eins zu eins ohne Easing. Grenzen: Explorer 140 – 320 px, Vorschau 180 – 420 px, der Editor behält mindestens 200 px. Wird ein Bereich unter ${config.collapseBelow} px gezogen, schnappt er zu (0 px); zwischen ${config.collapseBelow} px und seinem Minimum bleibt er beim Minimum. Solange eine Trennleiste gehalten wird, bekommt sie eine Akzentfarbe und eine dickere Linie${config.showSizes ? ', und ein kleines Badge zeigt die aktuelle Größe' : ''}. Verlass dich dafür nicht auf :hover; führe den Zustand in der Komponente. Ein eingeklappter Bereich behält seine sichtbare Trennleiste mit einem kleinen Chevron; ein Klick darauf stellt den Bereich wieder her.

Tastatur: Pfeiltasten verschieben die fokussierte Trennleiste in Schritten von ${config.keyStep} px, Pos1 und Ende springen an die Grenzen, Enter klappt den Bereich ein oder stellt ihn wieder her (die vorherige Größe merken), und ein Doppelklick setzt auf den Standard zurück. Tastaturschritte klappen den Bereich nie versehentlich ein.

Bewegung: Einklappen, Wiederherstellen und Zurücksetzen animieren die Breite in ${config.duration} ms mit cubic-bezier(0.22, 1, 0.36, 1); Ziehen wird nie animiert. Bei prefers-reduced-motion geschehen diese Änderungen sofort.

Gestalte ruhige Bereiche im Stil von macOS, mit Haarlinien als Rahmen und Design-Tokens.`
}

export { documentation, implementation, prompt }
