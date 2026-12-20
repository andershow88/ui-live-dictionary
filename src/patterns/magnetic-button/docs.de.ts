import type { DocsTranslation } from '@/registry/localize'
import type { MagneticButtonConfig } from './index'

/** Decimal comma for numbers in German running text (never inside code). */
const num = (value: number) => String(value).replace('.', ',')

const documentation: DocsTranslation<MagneticButtonConfig>['documentation'] = {
  overview: {
    whatItIs:
      'Ein magnetischer Button ist eine Mikrointeraktion, die auf den Zeiger reagiert: Kommt der Zeiger in die Nähe, driftet der Button wie angezogen zu ihm hin, und er federt zurück, wenn der Zeiger sich entfernt.',
    howItWorks:
      'Bei jeder Zeigerbewegung wird der Versatz zwischen Zeiger und Mittelpunkt des Buttons gemessen. Innerhalb eines Aktivierungsradius wird die innere visuelle Ebene des Buttons um diesen Versatz multipliziert mit einer Anziehungsstärke verschoben und auf eine maximale Verschiebung begrenzt. Eine Feder animiert jede Änderung, sodass die Bewegung auch dann flüssig bleibt, wenn Zeigerereignisse ungleichmäßig eintreffen.',
    trigger: 'Zeigerbewegung innerhalb eines Aktivierungsradius um den Button (Maus oder Trackpad).',
    whyUseful:
      'Er verleiht einem prominenten Call to Action etwas Greifbares und ein Gefühl von Reaktionsfreude und signalisiert Interaktivität, bevor der Zeiger das Ziel tatsächlich erreicht.',
    userExperience:
      'Der Button scheint sich dem Zeiger zuzuneigen. Das Hovern fühlt sich lebendig an; das Verlassen wirkt, als ließe man eine weiche Feder los.',
    commonlyUsed: ['Portfolio- und Agentur-Websites', 'Primäre Calls to Action auf Landingpages', 'Bedienelemente von Mediaplayern', 'Navigations-Icons in kreativen Oberflächen'],
  },
  technical: {
    animationProperties: ['transform: translate3d()', 'Federphysik (Steifigkeit, Dämpfung, Masse)'],
    implementationTechniques: [
      'Abstandsbasierte Anziehung mit linearem Abklingen nahe dem Rand des Radius',
      'Ein inneres Element bewegen, sodass die äußere Trefferfläche an ihrem Platz bleibt',
      'Federinterpolation, angetrieben von requestAnimationFrame (oder Motions useSpring)',
    ],
    suggestedTiming: 'Federbasiert; eine Steifigkeit von 250 – 400 mit einer Dämpfung von 20 – 30 kommt in etwa 300 – 500 ms zur Ruhe.',
    suggestedEasing: 'Eine Feder statt einer Easing-Kurve mit fester Dauer verwenden, damit sich die Bewegung fortlaufend auf neue Ziele ausrichten lässt.',
    performance: [
      'Nur transform animieren, niemals top/left oder Margins.',
      'getBoundingClientRect() der festen Trefferfläche lesen, nicht der bewegten Ebene, um Rückkopplungsschleifen zu vermeiden.',
      'Die Animationsschleife beenden, sobald die Feder zur Ruhe gekommen ist.',
    ],
    accessibility: [
      'Tastaturfokus und Aktivierung müssen genau wie bei einem normalen Button funktionieren – der Effekt ist reine Dekoration.',
      'Die ursprüngliche Trefferfläche unverändert lassen, damit der Button dem Zeiger nie entwischt.',
      'Die Bewegung abschalten, wenn prefers-reduced-motion: reduce gesetzt ist; den normalen Hover-Zustand beibehalten.',
    ],
  },
  bestPractices: {
    whenToUse: ['Ein einzelner, prominenter Call to Action', 'Ausdrucksstarke oder markengetriebene Oberflächen', 'Große Icon-Buttons in Medien- oder Kreativ-Tools'],
    whenNotToUse: [
      'Dichte Symbolleisten, Tabellen oder Formulare, in denen viele Bedienelemente eng beieinanderliegen',
      'Reine Touch-Oberflächen – auf Touchscreens gibt es keine Hover-Nähe',
      'Destruktive Aktionen, die sich bewusst statt verspielt anfühlen sollen',
    ],
    recommendedBehavior: ['Die maximale Verschiebung klein halten (6 – 16 px)', 'Die Anziehung zum Rand des Radius hin ausblenden', 'Mit einer Feder statt mit einem abrupten Zurücksetzen zurückkehren'],
    commonMistakes: [
      'Die Trefferfläche selbst bewegen, sodass der Button vor dem Zeiger „davonläuft“',
      'Große Verschiebungen, die die Beschriftung schwer lesbar machen',
      'Den Effekt auf jeden Button der Seite anwenden',
    ],
    mobile: [
      'Touch-Geräte haben keinen Hover-Zustand; dort stattdessen den normalen gedrückten Zustand zeigen. Mit einer Media Query (hover: hover) and (pointer: fine) den Effekt nur für präzise Zeiger aktivieren.',
    ],
    reducedMotion: 'Bei reduzierter Bewegung bleibt der Button unbewegt, und als Hover-Feedback dient eine Änderung von Farbe oder Erhebung.',
  },
  useCases: [
    { context: 'Desktop-Anwendungen', example: 'Die primäre Aktion „Veröffentlichen“ oder „Deployen“ in der Symbolleiste eines Editors.' },
    { context: 'Mediaplayer', example: 'Ein großer Play/Pause-Button, der sich dem Zeiger zuneigt.' },
    { context: 'Dashboard-Navigation', example: 'Ein Floating Action Button zum Anlegen eines neuen Eintrags.' },
  ],
  interpretationNote:
    '„Magnetic Button“ ist ein in der Branche weit verbreiteter Name, kein standardisierter Begriff. Das gezeigte Verhalten – Anziehung bei Nähe mit federnder Rückkehr – ist die gängigste Auslegung.',
}

function implementation(_config: MagneticButtonConfig): ReturnType<DocsTranslation<MagneticButtonConfig>['implementation']> {
  return {
    typescript: {
      explanation: 'Version ohne Framework mit einem kleinen Feder-Integrator. Der äußere Button behält seine Trefferfläche; nur das innere span bewegt sich.',
    },
    'motion-react': {
      explanation: 'Motions useSpring übernimmt die Physik; die Komponente bietet dieselben Parameter wie die Live-Demo.',
    },
    css: {
      explanation: 'Die Gestaltung: eine feste Trefferfläche, eine bewegte innere Ebene und die Alternative für reduzierte Bewegung.',
    },
  }
}

function prompt(config: MagneticButtonConfig): string {
  return `Implementiere die Interaktion eines magnetischen Buttons.

Wenn der Zeiger einen Aktivierungsradius von ${config.radius} px um den Mittelpunkt des Buttons betritt, verschiebe die innere visuelle Ebene des Buttons zum Zeiger hin, und zwar um den Zeigerversatz multipliziert mit einer Anziehungsstärke von ${num(config.strength)}. Lass die Anziehung über die äußeren 40 % des Radius linear auslaufen, damit das Betreten des Radius keinen Sprung verursacht, und begrenze die Verschiebung auf höchstens ${config.distance} px.

Animiere jede Änderung mit einer Feder (Steifigkeit ${config.stiffness}, Dämpfung ${config.damping}, Masse 1), damit sich die Bewegung fortlaufend auf neue Ziele ausrichten lässt. Wenn der Zeiger den Aktivierungsbereich verlässt, bringe den Button mit derselben Feder in seine ursprüngliche Position zurück.${config.labelParallax ? ' Bewege die Beschriftung zusätzlich um 40 % des Button-Versatzes, für einen dezenten Parallaxe-Effekt mit Tiefe.' : ''}

Anforderungen:
- Bewege nur ein inneres Element mit transform: translate3d(); der äußere Button und seine Trefferfläche bleiben fest.
- Miss den Zeigerversatz an der festen Trefferfläche (getBoundingClientRect des äußeren Buttons).
- Verwende Pointer Events; aktiviere den Effekt nur für präzise Zeiger ((hover: hover) and (pointer: fine)).
- Tastaturfokus, focus-visible-Gestaltung und Aktivierung müssen sich genau wie bei einem normalen Button verhalten.
- Berücksichtige prefers-reduced-motion: Schalte die Bewegung ab und behalte einen normalen Hover-Zustand bei.
- Beende die Animationsschleife, wenn die Feder zur Ruhe gekommen ist; animiere keine Layout-Eigenschaften.

Die Interaktion soll sich dezent, reaktionsschnell und hochwertig anfühlen und zum bestehenden Design der Anwendung passen.`
}

export { documentation, implementation, prompt }
