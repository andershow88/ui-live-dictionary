import type { DocsTranslation } from '@/registry/localize'
import type { VelocityTiltConfig } from './index'

/** Decimal comma for numbers in German running text (never inside code). */
const num = (value: number) => String(value).replace('.', ',')

const documentation: DocsTranslation<VelocityTiltConfig>['documentation'] = {
  overview: {
    whatItIs:
      'Bei der geschwindigkeitsabhängigen Neigung neigt sich ein Element in seine Bewegungsrichtung, proportional zu seinem Tempo, und richtet sich wieder auf, wenn es langsamer wird oder anhält. So vermittelt es beim Ziehen Schwung und Gewicht.',
    howItWorks:
      'Statt die Position des Zeigers oder des Elements auf einen Winkel abzubilden, misst die Interaktion die Geschwindigkeit: die pro Zeiteinheit zurückgelegte Strecke, geglättet über einige Frames. Die Geschwindigkeit wird mit einer Empfindlichkeit (Grad pro 1000 px/s) skaliert und auf einen Maximalwinkel begrenzt. Eine Feder animiert die tatsächliche Drehung zu diesem Ziel hin, sodass die Neigung weich einsetzt, bei einer federnden Einstellung leicht überschwingt und sich dann beruhigt. Nach dem Loslassen lässt optionale Trägheit das Element mit Reibung weitergleiten, während die Neigung abklingt.',
    trigger: 'Ziehen oder anderweitiges Bewegen eines Elements; der Effekt hängt davon ab, wie schnell es sich bewegt.',
    whyUseful:
      'Direkte Manipulation fühlt sich dadurch physisch an. Nutzer erhalten einen fortlaufenden Hinweis auf Tempo und Richtung, und losgelassene Elemente wirken, als hätten sie Schwung.',
    userExperience: 'Schnelle Schnipser lassen die Karte schwingen; langsame, vorsichtige Bewegungen neigen sie kaum; beim Anhalten richtet sie sich sofort auf.',
    commonlyUsed: ['Ziehbare Karten auf Boards', 'Sticker- und Foto-Oberflächen', 'Sortierbare Listen mit angehobenen Zeilen', 'Verspieltes Drag-and-drop in Kreativ-Tools'],
  },
  technical: {
    animationProperties: ['transform: translate3d() rotateZ() rotateX() scale()', 'box-shadow (wächst mit dem Tempo)', 'Federphysik für den Winkel'],
    implementationTechniques: [
      'Geschwindigkeit pro Frame aus der Positionsänderung geteilt durch die verstrichene Zeit schätzen und dann tiefpassfiltern (ein exponentieller gleitender Mittelwert mit einer Zeitkonstante von etwa 50 – 100 ms), um Ausreißer durch unregelmäßige Pointer-Events zu vermeiden',
      'Winkel = clamp(Geschwindigkeit × Empfindlichkeit, −max, +max)',
      'Eine Feder für den Winkel, damit die Neigung weich ein- und ausklingt; das Ziel wird während der Bewegung in jedem Frame aktualisiert',
      'Optionale Trägheit: nach dem Loslassen mit der letzten Geschwindigkeit weiterbewegen und exponentielle Reibung anwenden',
      'Pointer Capture, damit das Ziehen auch außerhalb des Elements weitergeht',
    ],
    suggestedTiming: 'Feder für die Neigung: Steifigkeit 150 – 250, Dämpfung 14 – 22. Glättung der Geschwindigkeit über 50 – 100 ms. Reibung beim Nachgleiten 3 – 6 pro Sekunde.',
    suggestedEasing: 'Federphysik; ein Easing mit fester Dauer gibt es nicht, weil sich das Ziel fortlaufend ändert.',
    performance: [
      'Nur transform und box-shadow ändern sich; die Frame-Schleife nur beim Ziehen, Nachgleiten oder Einpendeln laufen lassen.',
      'Die Zeit zwischen Frames messen, statt 60 fps anzunehmen, damit die Neigung auf Displays mit hoher Bildwiederholrate gleich bleibt.',
      'Layout-Abfragen in der Schleife vermeiden; die Größe des Containers zwischenspeichern.',
    ],
    accessibility: [
      'Die Neigung ist Dekoration; Ziehinteraktionen brauchen Alternativen für die Tastatur (zum Beispiel Karten mit den Pfeiltasten oder über ein Menü verschieben).',
      'prefers-reduced-motion respektieren, indem Neigung und Trägheit abgeschaltet werden.',
      'Die Winkel so klein halten, dass Text während der Bewegung lesbar bleibt.',
    ],
  },
  bestPractices: {
    whenToUse: ['Verspielte oder kreative Ziehinteraktionen', 'Boards, Canvas-Flächen und stickerartige Elemente', 'Fälle, in denen eine Rückmeldung zum Tempo das Gefühl von Kontrolle verbessert'],
    whenNotToUse: [
      'Präzises Drag-and-drop, bei dem die Ausrichtung zählt',
      'Dichte Listen, in denen sich viele Elemente gleichzeitig bewegen',
      'Oberflächen für bewegungsempfindliche Nutzer ohne Alternative mit reduzierter Bewegung',
    ],
    recommendedBehavior: [
      'Den Maximalwinkel begrenzen (etwa 15 – 25°)',
      'Die gemessene Geschwindigkeit glätten',
      'Sofort aufrichten, wenn die Bewegung endet',
      'Beim Ziehen ein leichtes Anheben ergänzen (Skalierung und Schatten)',
    ],
    commonMistakes: [
      'Rohe Zeigerdeltas verwenden, wodurch der Winkel flackert',
      'Ein Ziel, das von der Position abhängt, sodass das Element abgestellt geneigt bleibt (das ist positionsabhängige Neigung, ein anderer Effekt)',
      'Die Geschwindigkeit aus Event-Zeitstempeln berechnen, während die Animationsuhr verlangsamt oder pausiert ist',
      'Trägheit das Element aus seinem Container schieben lassen',
    ],
    mobile: ['Funktioniert ganz natürlich beim Ziehen per Touch; touch-action: none am ziehbaren Element ergänzen und die Winkel auf kleinen Bildschirmen moderat halten.'],
    reducedMotion: 'Neigung und Trägheit abschalten. Das Anheben (Schatten) beibehalten, damit der aufgenommene Zustand sichtbar bleibt.',
  },
  useCases: [
    { context: 'Kanban-Board', example: 'Eine Aufgabenkarte neigt sich, während sie zwischen Spalten verschoben wird.' },
    { context: 'Foto- oder Sticker-Canvas', example: 'Elemente schwingen leicht, wenn sie über das Board geschnippt werden.' },
    { context: 'Mobile Kartenstapel', example: 'Eine gewischte Karte dreht sich in Wischrichtung, proportional zum Tempo des Wischens.' },
  ],
  interpretationNote:
    '„Velocity tilt“ ist kein etablierter Begriff. Er wird als Neigung verstanden, die von der Bewegungsgeschwindigkeit gesteuert wird, und der positionsabhängigen Neigung (Winkel abgeleitet aus der Position eines Elements) gegenübergestellt, damit der Unterschied sichtbar wird: Die geschwindigkeitsabhängige Neigung richtet sich auf, sobald die Bewegung endet, die positionsabhängige nicht.',
}

function implementation(config: VelocityTiltConfig): ReturnType<DocsTranslation<VelocityTiltConfig>['implementation']> {
  return {
    typescript: {
      explanation: `Geschwindigkeitsschätzung pro Frame, geglättet und per Feder (Steifigkeit ${num(config.stiffness)}, Dämpfung ${num(config.damping)}) auf einen Winkel abgebildet${config.inertia ? `, dazu Trägheit mit exponentieller Reibung (Reibung ${num(config.friction)}/s) nach dem Loslassen` : ''}.`,
      notes: ['Für den positionsabhängigen Vergleich die Zielwinkel durch eine Funktion von pos ersetzen (zum Beispiel den Abstand von der Mitte des Boards).'],
    },
    css: {
      explanation: 'Nur das Grundstyling ist CSS; die Geschwindigkeitsmessung und die Feder brauchen JavaScript.',
    },
    'motion-react': {
      explanation: 'Motion stellt die Geschwindigkeit beim Ziehen als Motion Value bereit, die sich abbilden und per Feder in eine Drehung umsetzen lässt.',
    },
  }
}

function prompt(config: VelocityTiltConfig): string {
  return `Implementiere eine ziehbare Karte, die sich abhängig von ihrer Bewegungsgeschwindigkeit neigt, nicht abhängig von ihrer Position.

Schätze beim Ziehen der Karte in jedem Animationsframe ihre Geschwindigkeit aus der Positionsänderung geteilt durch die verstrichene Frame-Zeit und glätte sie mit einem exponentiellen gleitenden Mittelwert (Zeitkonstante etwa 70 ms). Bilde die horizontale Geschwindigkeit auf rotateZ ab und die vertikale auf ein kleineres rotateX: Winkel = clamp(Geschwindigkeit / 1000 × ${num(config.sensitivity)}°, −${config.maxTilt}°, ${config.maxTilt}°) (vertikal: 60 % davon). Die Karte neigt sich in Bewegungsrichtung. Animiere den tatsächlichen Winkel mit einer Feder (Steifigkeit ${num(config.stiffness)}, Dämpfung ${num(config.damping)}, Masse 1) zu diesem Ziel hin. Hält der Zeiger an, klingt die Geschwindigkeit auf null ab, und die Karte richtet sich auf, obwohl sie nicht an ihrer ursprünglichen Position ist.
${config.inertia ? `Bewege die Karte nach dem Loslassen mit der letzten Geschwindigkeit weiter und wende exponentielle Reibung an (${num(config.friction)} pro Sekunde), bis das Tempo unter etwa 14 px/s fällt; halte die Karte innerhalb ihres Containers.` : 'Keine Trägheit: Die Karte bleibt dort stehen, wo sie losgelassen wird.'}
Hebe die Karte beim Ziehen leicht an (Skalierung etwa 1,04 und ein größerer Schatten, der mit dem Tempo wächst).

Zum Vergleich: Eine positionsabhängige Neigung leitet den Winkel aus der Position der Karte ab (zum Beispiel aus ihrem Abstand von der Mitte des Boards) und bleibt deshalb geneigt, wenn die Karte abgestellt wird – diese Umsetzung darf das nicht tun.

Anforderungen:
- Pointer Events mit Pointer Capture und touch-action: none an der Karte verwenden.
- Nur transform und box-shadow animieren; die Frame-Schleife nur beim Ziehen, Nachgleiten oder Einpendeln laufen lassen.
- prefers-reduced-motion respektieren: Neigung und Trägheit abschalten, das Anheben beibehalten.
- Eine Tastaturalternative zum Verschieben der Karte anbieten.`
}

export { documentation, implementation, prompt }
