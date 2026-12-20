import type { DocsTranslation } from '@/registry/localize'
import type { DragLiftConfig } from './index'

const documentation: DocsTranslation<DragLiftConfig>['documentation'] = {
  overview: {
    whatItIs:
      'Drag Lift ist das visuelle Feedback, durch das sich ein ziehbares Element wie ein physischer Gegenstand anfühlt: Wird es gegriffen, hebt es sich von seiner Fläche ab (größerer Schatten, leichte Vergrößerung, optional eine Neigung), folgt dem Zeiger und kommt mit einer kurzen Federbewegung an seiner Ablageposition zur Ruhe.',
    howItWorks:
      'Beim Pointer-Down wird der Zeiger am Element festgehalten, und ein Anhebewert animiert von 0 auf 1; Skalierung, Drehung und Schatten werden daraus abgeleitet. Während sich der Zeiger bewegt, wird das Element so verschoben, dass es relativ zu seinem aktuellen Platz unter dem Zeiger bleibt. Überquert der Zeiger den Mittelpunkt eines Nachbarn, ändert sich die Reihenfolge der Liste, und die Nachbarn animieren mit einem FLIP-Übergang an ihre neuen Positionen. Beim Loslassen federn Versatz und Anhebewert auf 0 zurück, sodass das Element an seinen Platz gleitet.',
    trigger: 'Drücken und Bewegen eines Zeigers auf einem ziehbaren Element (Maus, Stift oder Touch) oder Leertaste und Pfeiltasten auf einem fokussierten Element.',
    whyUseful:
      'Das Anheben bestätigt, dass das Greifen geklappt hat, und hebt das gehaltene Element sichtbar von seinen Nachbarn ab; die Animation des Platzmachens zeigt, wo es landen wird. Die Animation beim Einrasten bestätigt das Ablegen und hilft, den Überblick darüber zu behalten, was sich bewegt hat.',
    userExperience: 'Die Karte fühlt sich aufgenommen an: Sie hebt sich, neigt sich leicht, andere Karten gleiten zur Seite, und beim Loslassen fällt sie an ihren Platz.',
    commonlyUsed: ['Kanban-Boards', 'Umsortierbare Aufgaben- und Playlist-Listen', 'Dateimanager und Dashboards mit verschiebbaren Widgets', 'Einstellungsseiten mit sortierbaren Abschnitten'],
  },
  technical: {
    animationProperties: ['transform: translate3d() rotate() scale()', 'box-shadow (Unschärfe und Deckkraft)', 'FLIP-transform an den Nachbarn', 'Federphysik für das Ablegen'],
    implementationTechniques: [
      'Pointer Capture, damit das Ziehen auch außerhalb des Elements weiter Ereignisse erhält',
      'Trefferprüfung an den Mittelpunkten der Nachbarn (anhand ihrer Offsets), um den neuen Index zu bestimmen',
      'FLIP (First, Last, Invert, Play) mit der Web Animations API für die verdrängten Nachbarn',
      'Ein einziger Anhebewert (0 bis 1), der Skalierung, Drehung und Schatten steuert, damit sie synchron bleiben',
      'Tastaturalternative: Leertaste nimmt auf, Pfeiltasten verschieben, Leertaste legt ab, Esc bricht ab',
    ],
    suggestedTiming: 'Anheben: etwa 120 – 200 ms. Platzmachen (FLIP): 150 – 300 ms. Ablegen: Eine Feder mit Steifigkeit 300 – 500 und Dämpfung 20 – 35 kommt in etwa 300 – 450 ms zur Ruhe.',
    suggestedEasing:
      'Für FLIP und Ablegen eine Feder (oder eine Ease-out-Kurve wie cubic-bezier(0.22, 1, 0.36, 1)) verwenden. Dem Zeiger ohne Easing folgen, damit das Element nie hinter ihm zurückbleibt.',
    performance: [
      'transform und Schatten eines einzigen Elements animieren; top/left nicht animieren und nicht bei jeder Zeigerbewegung die ganze Liste neu rendern.',
      'React-State nur ändern, wenn sich die Reihenfolge ändert, nicht bei jedem pointermove.',
      'will-change: transform nur für das bewegte Element setzen und danach wieder entfernen.',
      'Das Layout (offsetTop) lesen statt getBoundingClientRect von Nachbarn, die sich mitten in einer Animation befinden, denn Letzteres enthält ihr aktuelles transform.',
    ],
    accessibility: [
      'Eine Tastaturalternative anbieten: Leertaste oder Enter zum Aufnehmen, Pfeiltasten zum Verschieben, Leertaste oder Enter zum Ablegen, Esc zum Abbrechen.',
      'Aufnehmen, Verschieben und Ablegen über eine aria-live-Region ansagen („… aufgenommen, Position 2 von 5“).',
      'Dem Element einen sichtbaren Fokusring und einen zugänglichen Namen geben, der seine Position enthält.',
      'WCAG 2.2, Erfolgskriterium 2.5.7 (Dragging Movements), verlangt eine Alternative zum Ziehen, die sich mit einem einzelnen Zeiger bedienen lässt; Buttons für die Pfeilrichtungen oder ein Menü „Nach oben / Nach unten“ erfüllen es auch für Zeigernutzer.',
      'touch-action: none am ziehbaren Element setzen, damit ein Ziehen per Touch nicht als Scrollen der Seite verstanden wird.',
    ],
  },
  bestPractices: {
    whenToUse: [
      'Listen und Boards, in denen die Reihenfolge eine Bedeutung hat',
      'Karten, die zwischen Containern wandern können',
      'Jede Oberfläche mit direkter Manipulation, in der Nutzer das Gefühl haben sollen, ein Objekt selbst zu steuern',
    ],
    whenNotToUse: ['Listen, die nie umsortiert werden', 'Wenn Ziehen der einzige Weg ist, eine wichtige Aufgabe zu erledigen, und es keine Alternative gibt'],
    recommendedBehavior: [
      'Das Anheben dezent halten: eine Skalierung von 1,02 – 1,05 und eine Neigung von höchstens wenigen Grad',
      'Das Ziel während des Ziehens deutlich zeigen (Nachbarn, die auseinanderrücken)',
      'Das Ablegen mit einer Animation beim Einrasten und einer Statusmeldung bestätigen',
      'Esc abbrechen lassen und die ursprüngliche Reihenfolge wiederherstellen',
    ],
    commonMistakes: [
      'Mit einer großen Drehung oder Skalierung anheben, sodass sich das Element schwer zielen lässt',
      'Das gezogene Element mit Easing animieren, sodass es dem Zeiger hinterherhinkt',
      'Die Reihenfolge bei jedem Pixel Bewegung ändern, sodass die Liste flackert (Mittelpunkte verwenden)',
      'Vergessen, dass das Verschieben eines fokussierten DOM-Knotens den Tastaturfokus verlieren kann',
    ],
    mobile: ['touch-action: none am Griff oder Element verwenden und einen eigenen Ziehgriff oder langes Drücken in Betracht ziehen, damit die Liste weiterhin scrollbar bleibt.'],
    reducedMotion:
      'Bei reduzierter Bewegung entfallen Neigung, Skalierung, FLIP und Feder; das Anheben wird durch eine stärkere Umrandung oder einen stärkeren Schatten gezeigt, und das Element wird direkt an seinem Platz abgelegt.',
  },
  useCases: [
    { context: 'Aufgabenverwaltung', example: 'Eine Prioritätenliste umsortieren oder eine Karte zwischen Spalten eines Boards verschieben.' },
    { context: 'Medien-Apps', example: 'Titel in einer Warteschlange oder Playlist neu anordnen.' },
    { context: 'Dashboards', example: 'Widgets in einem anpassbaren Layout umplatzieren.' },
  ],
  interpretationNote:
    '„Drag Lift“ ist ein beschreibender Name und kein etablierter Begriff. Er wird hier als Kombination aus Feedback beim Anheben (Skalierung, Schatten, Erhebung, Drehung) und Feedback beim Ablegen (Verdrängen der Nachbarn und Animation beim Einrasten) in einer umsortierbaren Liste verstanden.',
}

function implementation(_config: DragLiftConfig): ReturnType<DocsTranslation<DragLiftConfig>['implementation']> {
  return {
    'react-ts': {
      explanation:
        'Eine eigenständige sortierbare Liste: Pointer Capture, Trefferprüfung an Mittelpunkten, FLIP für die Nachbarn und ein federähnliches Einrasten der abgelegten Karte mit der Web Animations API.',
      notes: ['Vor dem Ausliefern einen Tastaturweg (Leertaste zum Aufnehmen, Pfeiltasten zum Verschieben) und eine aria-live-Ansage ergänzen; siehe den Abschnitt zur Barrierefreiheit.'],
    },
    'motion-react': {
      explanation: 'Die Reorder-Komponente von Motion übernimmt Pointer Capture, Trefferprüfung und Layout-Animation; whileDrag sorgt für das Anheben.',
      notes: ['Reorder.Item unterstützt nur Zeiger; Tastatur-Handler (Leertaste, Pfeiltasten, Esc) selbst ergänzen.'],
    },
    css: {
      explanation: 'Die visuellen Zustände: data-lifted in den Pointer-Handlern umschalten. Die Werte entsprechen der aktuellen Konfiguration.',
    },
  }
}

/** Decimal comma for numbers in German running text. */
const num = (value: number) => String(value).replace('.', ',')

function prompt(config: DragLiftConfig): string {
  return `Implementiere Drag-Lift-Feedback für eine umsortierbare Liste (eine „Drag Lift Feedback“-Interaktion).

Drückt der Nutzer auf ein Element, halte den Zeiger mit Pointer Capture fest und hebe das Element an: Skaliere es auf ${num(config.liftScale)}×, drehe es um ${num(config.rotation)}° und hebe es mit z-index und einem größeren Schatten (Unschärfe ${config.elevation} px, Versatz etwa ${Math.round(config.elevation * 0.45)} px, Schwarz mit geringer Deckkraft) über seine Nachbarn. Steuere Skalierung, Drehung und Schatten über einen einzigen Anhebewert von 0 – 1, der mit einer Feder animiert (Steifigkeit ${config.stiffness}, Dämpfung ${config.damping}, Masse 1).

Verschiebe das Element während des Ziehens per transform, sodass es relativ zu seinem aktuellen Platz unter dem Zeiger bleibt, ohne Easing beim Folgen. Vergleiche die Mitte des Elements mit den Mittelpunkten seiner Nachbarn (offsetTop verwenden, keine transformierten Rechtecke); überquert es einen davon, ordne die Liste neu und animiere die verdrängten Nachbarn mit einem FLIP-Übergang von ${config.reorderDuration} ms mit cubic-bezier(0.22, 1, 0.36, 1).

Lass das Element beim Loslassen (oder bei pointercancel) mit der Feder von seinem aktuellen Versatz an seinen neuen Platz zurückkehren, während Skalierung, Drehung und Schatten in die Ruhelage zurückgehen, und zeige dann eine kurze Bestätigung (zum Beispiel „Auf #2 verschoben“).

Anforderungen:
- Pointer Events mit Pointer Capture verwenden; touch-action: none an den Elementen setzen.
- Tastaturalternative: Leertaste oder Enter nimmt auf, ArrowUp/ArrowDown verschieben, Leertaste oder Enter legt ab, Esc bricht ab und stellt die ursprüngliche Reihenfolge wieder her. Der Fokus bleibt nach jedem Verschieben auf dem Element.
- Aufnehmen, Verschieben, Ablegen und Abbrechen über eine aria-live-Region ansagen und jedem Element einen zugänglichen Namen geben, der seine Position enthält.
- prefers-reduced-motion respektieren: keine Neigung, keine Skalierung, kein FLIP und keine Feder; stattdessen eine stärkere Umrandung.
- Nur transform und box-shadow animieren; die Liste nicht bei jedem pointermove neu rendern, sondern nur, wenn sich die Reihenfolge ändert.

Das Ergebnis soll sich physisch und ruhig anfühlen und zum Designsystem der Anwendung passen.`
}

export { documentation, implementation, prompt }
