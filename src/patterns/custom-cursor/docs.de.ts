import type { DocsTranslation } from '@/registry/localize'
import type { CustomCursorConfig } from './index'

const documentation: DocsTranslation<CustomCursorConfig>['documentation'] = {
  overview: {
    whatItIs:
      'Ein eigener Zeiger ersetzt oder begleitet den Systemzeiger durch ein Element, das die Seite selbst zeichnet. Er folgt dem Zeiger, meist mit leichter Verzögerung, und ändert seine Form oder zeigt eine Beschriftung, je nachdem, was darunter liegt – Links, Medien oder Buttons, die ihn magnetisch anziehen.',
    howItWorks:
      'Der native Zeiger wird innerhalb eines festgelegten Bereichs mit cursor: none ausgeblendet. Ein Element mit pointer-events: none wird in diesem Bereich per transform positioniert. Ein pointermove-Handler speichert die Zeigerposition; eine Feder animiert den Verfolger dorthin. Elemente melden sich über data-Attribute an (zum Beispiel data-cursor="media" und eine Beschriftung); befindet sich der Zeiger über einem davon, ändern sich Zielgröße, Form und Position des Verfolgers. Bei magnetischen Zielen wird die Position des Verfolgers zur Mitte des Elements gezogen, und er übernimmt dessen Größe. Drücken lässt den Verfolger schrumpfen.',
    trigger: 'Zeigerbewegung, Betreten interaktiver Elemente mit dem Zeiger und Drücken.',
    whyUseful:
      'Er sorgt für ein markentypisches Gefühl und zeigt schon vor dem Klick, was ein Element tun wird („Abspielen“, „Ansehen“, „Ziehen“). Am besten passt er zu Portfolio-, Editorial- und Medienseiten.',
    userExperience: 'Der Zeiger fühlt sich gewichtig und reaktionsfreudig an; interaktive Bereiche geben sich zu erkennen, indem der Zeiger seine Form wandelt.',
    commonlyUsed: ['Portfolio- und Agentur-Websites', 'Mediengalerien und Videoplayer', 'Slider mit einem „Ziehen“-Zeiger', 'Editorial- und Kampagnenseiten'],
  },
  technical: {
    animationProperties: ['transform: translate3d()', 'width / height des Verfolgers (oder transform: scale())', 'opacity', 'border-radius'],
    implementationTechniques: [
      'cursor: none nur im Interaktionsbereich – nie auf der ganzen Seite',
      'Ein Verfolger mit pointer-events: none, per translate3d positioniert und von einer Feder oder einem Lerp in requestAnimationFrame angetrieben',
      'Kontexterkennung mit event.target.closest("[data-cursor]") und data-Attributen',
      'Magnetische Ziele: zwischen dem Zeiger und der Mitte des Ziels interpolieren und dessen Begrenzungsrechteck übernehmen',
      'Ein kleiner Punkt an der exakten Zeigerposition neben einem verzögerten Ring hält präzises Zielen möglich',
    ],
    suggestedTiming: 'Feder für die Position: Steifigkeit 200 – 400, Dämpfung 20 – 30. Formänderungen: 150 – 250 ms oder eine steifere Feder.',
    suggestedEasing: 'Federn für Position und Größe, damit sich jede Änderung mitten in der Bewegung auf ein neues Ziel umlenken lässt.',
    performance: [
      'Nur transform und opacity animieren; die Größe mit scale() ändern, wenn kein scharfer Rand nötig ist.',
      'Die Animationsschleife nur laufen lassen, solange sich der Verfolger bewegt.',
      'Nicht in jedem Frame das Layout lesen; das Rechteck des Ziels bei pointermove oder bei einem Kontextwechsel lesen.',
    ],
    accessibility: [
      'Den nativen Zeiger nie außerhalb eines begrenzten Bereichs ausblenden und sich nie auf den eigenen Zeiger verlassen, um Informationen zu vermitteln, die auch Tastaturnutzer brauchen.',
      'Der Verfolger ist dekorativ: aria-hidden und pointer-events: none.',
      'Einen sichtbaren :focus-visible-Stil für Tastaturnutzer beibehalten – ein eigener Zeiger hat kein Gegenstück für den Fokus.',
      'Den Zeiger nicht so stark verzögern, dass das Zielen auf kleine Ziele schwerfällt (Mindestgrößen siehe WCAG 2.5.8 Target Size).',
      'Den Effekt für Touch und grobe Zeiger abschalten und prefers-reduced-motion respektieren, indem die Verzögerung entfällt.',
    ],
  },
  bestPractices: {
    whenToUse: ['Ausdrucksstarke, markengetriebene Websites mit großen Medien', 'Bereiche, in denen eine Beschriftung wie „Abspielen“ oder „Ziehen“ die Aktion verdeutlicht', 'Desktop-first-Präsentationsseiten'],
    whenNotToUse: ['Produktivitätssoftware, Formulare und datenlastige Oberflächen', 'Touch-first-Produkte', 'Überall, wo es auf Präzision ankommt (Textbearbeitung, Tabellen, Karten)'],
    recommendedBehavior: [
      'Für Präzision einen kleinen exakten Punkt oder den nativen Zeiger sichtbar lassen',
      'Die Formzustände auf drei oder vier begrenzen',
      'Beschriftungen als kurze Verben formulieren',
      'Über Texteingaben immer den nativen Zeiger wiederherstellen',
    ],
    commonMistakes: [
      'Den Systemzeiger global ausblenden',
      'Eine starke Verzögerung, durch die sich der Zeiger losgelöst anfühlt',
      'Zeigerzustände, die allein von CSS :hover abhängen und schnelle Zeigerbewegungen verpassen',
      'Vergessen, den Verfolger auszublenden, wenn der Zeiger das Fenster oder den Bereich verlässt',
    ],
    mobile: ['Touch-Geräte haben keinen Zeiger; den Effekt mit @media (hover: hover) and (pointer: fine) überspringen.'],
    reducedMotion: 'Die federnde Verzögerung entfernen (dem Zeiger exakt folgen) und Formübergänge verkürzen oder weglassen.',
  },
  useCases: [
    { context: 'Portfolio', example: 'Ein Zeiger, der über Projektvorschaubildern zu einem Kreis mit „Ansehen“ wird.' },
    { context: 'Videogalerie', example: 'Eine Beschriftung „Abspielen“ über einem Showreel.' },
    { context: 'Karussell', example: 'Ein „Ziehen“-Zeiger über einem horizontal scrollenden Slider.' },
  ],
  interpretationNote:
    '„Custom cursor“ umfasst zweierlei: das Zeigerbild über die CSS-Eigenschaft cursor zu ersetzen und einen DOM-Verfolger zu bauen, der auf den Kontext reagiert. Dieses Pattern zeigt das Zweite, beschränkt auf den Vorschaubereich.',
}

function implementation(_config: CustomCursorConfig): ReturnType<DocsTranslation<CustomCursorConfig>['implementation']> {
  return {
    typescript: {
      explanation: 'Ein Verfolger ohne Framework mit einem Feder-Integrator, Kontexterkennung über data-Attribute und magnetischem Einrasten.',
    },
    css: {
      explanation: 'Gestaltung des Verfolgers und seiner Kontextzustände. Der native Zeiger wird nur innerhalb von .cursor-area ausgeblendet.',
    },
    html: {
      explanation: 'Elemente melden sich über data-Attribute für einen Zeigerzustand an.',
    },
  }
}

/** Decimal comma for numbers in German running text. */
const num = (value: number) => String(value).replace('.', ',')

function prompt(config: CustomCursorConfig): string {
  return `Implementiere einen kontextabhängigen eigenen Zeiger, der auf einen Container beschränkt ist.

Blende innerhalb des Containers den nativen Zeiger aus (cursor: none am Container und seinen Nachkommen) und zeige einen absolut positionierten Verfolger mit pointer-events: none und aria-hidden. Er ist ein Kreis mit ${config.cursorSize} px Durchmesser und einem 1,5 px breiten Rand, wird per transform: translate3d positioniert und mit einer Feder (Steifigkeit ${config.stiffness}, Dämpfung ${config.damping}) animiert, sodass er dem Zeiger leicht hinterherläuft. Ein 5 px großer Punkt bleibt an der exakten Zeigerposition.

Kontextzustände, erkannt mit event.target.closest('[data-cursor]'):
- link: Der Verfolger wächst auf ${num(config.hoverScale)}× (${Math.round(config.cursorSize * config.hoverScale)} px) und erhält eine Akzenttönung.
- media: Der Verfolger wird zu einem gefüllten Kreis mit 84 px Durchmesser${config.showLabels ? ', der das data-cursor-label des Elements zeigt (zum Beispiel „Abspielen“ oder „Ansehen“)' : ''}.
- magnetic: Bei Icon-Buttons übernimmt der Verfolger das Begrenzungsrechteck des Buttons (+10 px, abgerundetes Rechteck), und seine Mitte wird mit der Stärke ${num(config.magneticStrength)} zur Mitte des Buttons gezogen (0 = gar nicht, 1 = vollständig zentriert).
- gedrückt: Der Verfolger schrumpft auf etwa 80 %, solange der Zeiger gedrückt ist.
Der Verfolger blendet aus, wenn der Zeiger den Container verlässt.

Anforderungen:
- Nur transform und opacity animieren; die Animationsschleife nur laufen lassen, solange sich etwas bewegt.
- Nur für (hover: hover) und (pointer: fine) aktivieren; bei prefers-reduced-motion die Verzögerung entfernen.
- :focus-visible-Stile beibehalten; der Zeiger ist dekorativ und darf keine Informationen tragen, die Tastaturnutzer brauchen.
- Den nativen Zeiger nie außerhalb des Containers oder über Texteingaben ausblenden.`
}

export { documentation, implementation, prompt }
