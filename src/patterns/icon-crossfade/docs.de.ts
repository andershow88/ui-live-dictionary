import type { DocsTranslation } from '@/registry/localize'
import type { IconCrossfadeConfig } from './index'

const documentation: DocsTranslation<IconCrossfadeConfig>['documentation'] = {
  overview: {
    whatItIs:
      'Eine Icon-Überblendung ist ein Übergang zwischen zwei Icons an derselben Stelle, typischerweise auf einem Button, der seinen Zustand wechselt: Aus Abspielen wird Pausieren, aus Kopieren ein Häkchen, aus der Sonne der Mond, aus dem Menü Schließen. Die Icons tauschen ihre Sichtbarkeit über die Deckkraft, kombiniert mit Unschärfe, Skalierung und optional einer Drehung.',
    howItWorks:
      'Beide Icons werden immer gerendert und liegen in derselben Box übereinander. Das sichtbare Icon hat Deckkraft 1, keine Unschärfe, Skalierung 1 und Drehung 0. Das ausgeblendete Icon hat Deckkraft 0 und befindet sich in einer „versteckten Pose“: unscharf, verkleinert und gedreht. Eine einzige CSS-Transition auf opacity, filter und transform bewegt beide zwischen den Posen, sodass das alte Icon geht, während das neue kommt. Entgegengesetzte Drehrichtungen für die beiden versteckten Posen lassen den Tausch wie eine einzige durchgehende Drehung wirken.',
    trigger: 'Eine Zustandsänderung des Bedienelements (Klick, Tippen, Aktivierung per Tastatur oder eine programmatische Aktualisierung).',
    whyUseful:
      'Zwei völlig verschiedene Formen in einem einzigen Frame zu tauschen, wirkt wie ein Flackern. Eine kurze Überblendung mit Unschärfe macht den Wechsel weicher, lenkt die Aufmerksamkeit auf den neuen Zustand und lässt die Oberfläche ausgefeilt wirken, ohne eines der Icons lange zu verbergen.',
    userExperience: 'Das Icon scheint sich in das nächste aufzulösen, mit einem kleinen Zoom (und einer Drehung), der andeutet, was sich geändert hat.',
    commonlyUsed: ['Mediaplayer (Abspielen und Pausieren)', 'Buttons zum Kopieren in die Zwischenablage', 'Umschalter für das Erscheinungsbild', 'Hamburger-Menüs, die zu einem Schließen-Button werden'],
  },
  technical: {
    animationProperties: ['opacity', 'filter: blur()', 'transform: scale()', 'transform: rotate()'],
    implementationTechniques: [
      'Absolut übereinander positionierte Icons in einer Box fester Größe',
      'Eine einzige CSS-transition-Kurzschreibweise für opacity, filter und transform',
      'Symmetrische versteckte Posen (Drehrichtung für das zweite Icon umgekehrt)',
      'Aus dem Zustand abgeleitete Styles, sodass eine Umkehr des Zustands die Animation automatisch umkehrt',
    ],
    suggestedTiming: '150 – 300 ms für kleine Icons; mit Drehung bis etwa 400 ms.',
    suggestedEasing: 'Ease-out oder eine ausdrucksstarke Ausklingkurve wie cubic-bezier(0.22, 1, 0.36, 1); linear vermeiden, das wirkt mechanisch.',
    performance: [
      'Deckkraft und transform laufen gut auf dem Compositor; Unschärfe auf einem Icon von 16 – 24 px ist günstig.',
      'Unschärferadien klein halten (2 – 6 px) und den Effekt nicht auf Dutzende großer Elemente gleichzeitig anwenden.',
      'Icons nicht bei jedem Wechsel aus- und wieder einhängen; das Umschalten von Styles hält den Übergang auch mitten im Lauf umkehrbar.',
    ],
    accessibility: [
      'Der Zustand darf nicht allein vom Icon abhängen: den zugänglichen Namen aktualisieren („Abspielen“ / „Pausieren“) oder aria-pressed verwenden – nicht beides für dieselbe Bedeutung.',
      'Die übereinanderliegenden SVGs mit aria-hidden markieren, damit Screenreader nicht beide vorlesen.',
      'Bei prefers-reduced-motion: reduce eine schlichte Überblendung der Deckkraft verwenden oder sofort tauschen.',
    ],
    compatibility: ['CSS filter: blur() und Transitions auf filter werden in aktuellen Browsern breit unterstützt; ist Unschärfe nicht verfügbar, wird der Effekt zu einer schlichten Überblendung.'],
  },
  bestPractices: {
    whenToUse: ['Reine Icon-Buttons, die zwischen zwei Bedeutungen umschalten', 'Rückmeldung, dass eine Aktion gewirkt hat (Kopieren, Speichern)', 'Bedienelemente, die oft vorkommen und bei denen Zurückhaltung zählt'],
    whenNotToUse: [
      'Bedienelemente, die hunderte Male pro Sekunde ihren Zustand ändern',
      'Fälle, in denen die beiden Icons eine natürliche Formverwandlung haben (dann ein SVG-Morph verwenden)',
      'Stellen, an denen der neue Zustand ohnehin eine Erklärung in Textform braucht',
    ],
    recommendedBehavior: ['Die Boxgröße konstant halten, damit sich nichts verschiebt', 'Die Dauer kurz halten', 'Den zugänglichen Namen zusammen mit dem Icon aktualisieren'],
    commonMistakes: [
      'Dasselbe Drehvorzeichen bei beiden versteckten Posen, sodass der Tausch nicht wie eine durchgehende Drehung wirkt',
      'Starke Unschärfe, durch die das Bedienelement kaputt aussieht',
      'Breite oder Außenabstände statt transform animieren',
      'Die Alternative für reduzierte Bewegung vergessen',
    ],
    mobile: [
      'Touch-Ziele mindestens 44 × 44 px groß halten; das Icon selbst kann bei 20 – 24 px bleiben.',
      'Touch-Interaktionen sollten den Übergang am Ende des Drückens auslösen, nicht über einen Hover-Zustand.',
    ],
    reducedMotion: 'Unschärfe, Skalierung und Drehung weglassen und eine kurze Überblendung der Deckkraft oder einen sofortigen Tausch verwenden.',
  },
  useCases: [
    { context: 'Medien', example: 'Abspielen und Pausieren in der Aufzeichnung eines Meetings.' },
    { context: 'Entwicklerdokumentation', example: 'Einen Installationsbefehl kopieren und danach kurz ein Häkchen zeigen.' },
    { context: 'Einstellungen und Navigation', example: 'Umschalter für das Erscheinungsbild und Menü-Buttons.' },
  ],
  interpretationNote:
    '„Crossfade icons with blur“ ist ein beschreibender Name. Er wird hier als Übergang zwischen übereinanderliegenden Icons verstanden, der Deckkraft, Unschärfe, Skalierung und optionale Drehung kombiniert, gezeigt an vier verbreiteten Icon-Paaren.',
}

function implementation(_config: IconCrossfadeConfig): ReturnType<DocsTranslation<IconCrossfadeConfig>['implementation']> {
  return {
    css: {
      explanation: 'Beide Icons bleiben im DOM; aria-pressed (oder ein data-Attribut) wählt die sichtbare Pose.',
    },
    react: {
      explanation: 'Eine wiederverwendbare IconSwap-Komponente, gesteuert über einen booleschen Wert. Beliebige zwei Icon-Komponenten übergeben.',
    },
    'motion-react': {
      explanation: 'AnimatePresence hängt die Icons ein und aus; nützlich, wenn nicht beide im DOM liegen sollen.',
      notes: ['Das Easing ist hier ein cubic-bezier-Array; die eigene konfigurierte Kurve entsprechend übertragen.'],
    },
  }
}

function prompt(config: IconCrossfadeConfig): string {
  return `Implementiere eine Icon-Überblendung für reine Icon-Umschalt-Buttons (Abspielen ↔ Pausieren, Kopieren ↔ Häkchen, Sonne ↔ Mond, Menü ↔ Schließen).

Rendere beide Icons übereinander in derselben Box von 20 × 20 px (absolut, inset 0) und lass beide im DOM. Das sichtbare Icon hat Deckkraft 1, Unschärfe 0, Skalierung 1 und Drehung 0. Das ausgeblendete Icon hat Deckkraft 0, blur(${config.blur}px), scale(${config.scale}) und ${config.rotation === 0 ? 'keine Drehung' : `eine Drehung um ±${Math.abs(config.rotation)}° (entgegengesetzte Vorzeichen für die beiden Icons, damit sich der Tausch in eine Richtung dreht)`}. Animiere zwischen den Posen mit einer einzigen CSS-Transition auf opacity, filter und transform über ${config.duration} ms mit dem Easing ${config.easing}. Leite die Posen aus dem Zustand des Buttons ab, damit eine Umkehr des Zustands den Übergang rückwärts abspielt und schnelles Umschalten fließend das neue Ziel ansteuert, statt neu zu starten.

Anforderungen:
- Echte <button type="button">-Elemente mit einem zugänglichen Namen, der sich mit dem Zustand ändert („Abspielen“ / „Pausieren“), oder aria-pressed – nicht beides für dieselbe Bedeutung.
- Markiere beide SVGs mit aria-hidden. Halte die Boxgröße konstant, damit sich nichts verschiebt.
- Der Kopieren-Button wechselt nach etwa 1,6 s vom Häkchen zurück zum Kopieren-Icon.
- Animiere nur opacity, filter und transform.
- Respektiere prefers-reduced-motion: Verwende eine kurze Überblendung der Deckkraft (≤ 150 ms) ohne Unschärfe, Skalierung oder Drehung.

Der Übergang soll schnell, weich und stimmig wirken statt effekthascherisch.`
}

export { documentation, implementation, prompt }
