import type { DocsTranslation } from '@/registry/localize'
import type { PointerSpotlightConfig } from './index'

const documentation: DocsTranslation<PointerSpotlightConfig>['documentation'] = {
  overview: {
    whatItIs:
      'Ein Pointer Spotlight ist ein weicher, radialer Lichtschein, der dem Zeiger über eine Fläche folgt, meist über eine Karte oder ein Raster aus Karten. Flächen wirken dadurch, als würden sie von der Zeigerposition aus beleuchtet, und erhalten ein klares Hover-Feedback, ohne dass sich Inhalt bewegt.',
    howItWorks:
      'Bei jeder Zeigerbewegung wird die Zeigerposition relativ zu jeder Karte in zwei CSS Custom Properties geschrieben, --x und --y. Ein Pseudo-Element oder eine darüberliegende Ebene nutzt einen radial-gradient, der an diesen Koordinaten positioniert ist. Eine optionale zweite Ebene wird auf einen 1 px breiten Ring maskiert, sodass nur der Rand leuchtet. Weil jede Karte im Raster ihre eigenen relativen Koordinaten berechnet, läuft das Licht über die Kartenränder hinweg und wirkt durchgehend.',
    trigger: 'Zeigerbewegung über einer Karte oder einem Raster aus Karten.',
    whyUseful:
      'Er vermittelt Interaktivität und gibt Funktionsrastern und Dashboards Tiefe – mit einem rein visuellen Effekt: Layout, Text und Trefferflächen bleiben unberührt.',
    userExperience: 'Die Flächen scheinen auf eine Taschenlampe zu reagieren, die über sie wandert. Der Effekt ist ruhig, gerichtet und verdeckt nie Inhalte.',
    commonlyUsed: ['Funktionsraster auf Landingpages', 'Preis- und Tarifkarten', 'Dashboard-Kacheln', 'Befehlspaletten und Listenflächen'],
  },
  technical: {
    animationProperties: ['Position des radial-gradient über Custom Properties', 'opacity (Ein- und Ausblenden)'],
    implementationTechniques: [
      'CSS Custom Properties --x und --y, die in einem pointermove-Handler aktualisiert werden (kein erneutes Rendern in React nötig)',
      'radial-gradient(<radius> circle at var(--x) var(--y), Farbe, transparent)',
      'Leuchtender Rand: derselbe Verlauf auf einer Ebene mit padding: 1px und einer Maske mit mask-composite: exclude',
      'Der Abfall wird über die Kurve der Farbstopps gesteuert; mehr Stopps ergeben ein weicheres, natürlicheres Licht',
    ],
    suggestedTiming: 'Positionsänderungen erfolgen sofort (ohne Easing); das Licht über 200 – 300 ms ein- und ausblenden.',
    suggestedEasing: 'Linear für die Position; ease-out für das Überblenden der Deckkraft.',
    performance: [
      'Verläufe zeichnen die Kartenebene bei jeder Zeigerbewegung neu; die Zahl beleuchteter Karten überschaubar und die Ebenen klein halten.',
      'Custom Properties direkt an den Elementen aktualisieren (nicht über State) und bei einem großen Raster auf eine Aktualisierung pro Frame drosseln.',
      'Blur-Filter und mix-blend-mode auf großen Flächen vermeiden – sie sind weit aufwendiger als ein Verlauf.',
    ],
    accessibility: [
      'Der Effekt ist dekorativ; er darf nicht der einzige Hinweis auf Interaktivität oder Fokus sein.',
      'Den Textkontrast auch bei voller Lichtstärke ausreichend halten (WCAG 1.4.3).',
      'Einen sichtbaren :focus-visible-Stil vorsehen; Tastaturnutzer sehen das Spotlight nie.',
      'Bei prefers-reduced-motion abschalten oder ohne Bewegung überblenden, falls der Effekt über das Verfolgen des Zeigers hinaus animiert ist.',
    ],
    compatibility: [
      'Radiale Verläufe und CSS Custom Properties werden überall unterstützt. Die Eigenschaft mask-composite wird in aktuellen Evergreen-Browsern unterstützt; ältere WebKit-Versionen brauchen die Syntax -webkit-mask-composite: xor.',
    ],
  },
  bestPractices: {
    whenToUse: ['Funktions- oder Preisraster auf dunklen oder hellen Marketingseiten', 'Dashboard-Kacheln, denen ein Hover-Lichtschein Feinschliff gibt', 'Flächen, die groß genug für ein Licht von 150 – 300 px sind'],
    whenNotToUse: ['Dichte Tabellen oder Formulare, in denen ein wanderndes Licht ablenkt', 'Reine Touch-Oberflächen (keine Hover-Position)', 'Textlastige Karten, in denen der Verlauf den Kontrast verringern könnte'],
    recommendedBehavior: [
      'Die Intensität niedrig halten – das Licht soll spürbar sein, nicht als Scheinwerferkegel auffallen',
      'Einen weichen Abfall mit mehreren Stopps verwenden',
      'Ausblenden, wenn der Zeiger die Fläche verlässt',
      'Den Rand etwas stärker beleuchten als die Fläche',
    ],
    commonMistakes: [
      'Koordinaten relativ zum Raster statt zu jeder Karte berechnen, sodass der Verlauf zwischen den Karten springt',
      'Stark gesättigte Farben, die den Textkontrast verringern',
      'Eine Framework-Komponente bei jeder Zeigerbewegung neu rendern',
    ],
    mobile: ['Touch-Geräte haben keine Hover-Position. Die Ebene mit @media (hover: hover) and (pointer: fine) ausblenden oder die Karten statisch lassen.'],
    reducedMotion:
      'Das wandernde Licht wird durch eine statische Hervorhebung ersetzt: Die Karte unter dem Zeiger erhält einen Akzentrand und einen gedämpften Hintergrund, die sofort wechseln, ohne Verlauf, ohne Glättung und ohne Überblenden. Beim Verlassen des Rasters verschwindet die Hervorhebung.',
  },
  useCases: [
    { context: 'Landingpage', example: 'Ein Funktionsraster aus sechs Karten, in dem das Licht von Karte zu Karte fließt.' },
    { context: 'Preise', example: 'Eine Tarifkarte, deren Rand unter dem Zeiger leuchtet.' },
    { context: 'Dashboard', example: 'Kennzahl-Kacheln, die auf den Zeiger reagieren, bevor sie angeklickt werden.' },
  ],
  interpretationNote:
    '„Cursor spotlight“ ist eine informelle Bezeichnung. Sie wird hier als radialer Lichtschein verstanden, der dem Zeiger innerhalb einer Komponente folgt – die Technik, die durch Funktionsraster auf Websites von Entwicklerwerkzeugen bekannt wurde. Gemeint ist ein Lichteffekt, kein Fokus- oder Such-„Spotlight“.',
}

const FALLOFF: Record<string, { adjective: string; name: string }> = {
  soft: { adjective: 'weichem', name: 'weich' },
  linear: { adjective: 'linearem', name: 'linear' },
  sharp: { adjective: 'scharfem', name: 'scharf' },
}

/** Decimal comma for numbers in German running text. */
const num = (value: number) => String(value).replace('.', ',')

function implementation(config: PointerSpotlightConfig): ReturnType<DocsTranslation<PointerSpotlightConfig>['implementation']> {
  const falloff = FALLOFF[config.falloff]?.adjective ?? config.falloff
  return {
    typescript: {
      explanation: `Schreibt --x und --y von einem einzigen Listener am Raster aus in jede Karte, sodass das ${config.radius} px große Licht über die Kartengrenzen hinweg weiterläuft. Zusammen mit dem CSS-Tab verwenden.`,
      notes: ['Das CSS blendet das Licht bei :hover des Rasters ein, daher ist in JavaScript kein State nötig.'],
    },
    css: {
      explanation: `Radialer Verlauf mit ${falloff} Abfall, Intensität ${num(config.intensity)}, Helligkeit ${config.brightness} %, Farbe ${config.color}${config.borderGlow ? ', dazu ein maskiertes Leuchten am Rand' : ''}.`,
    },
    react: {
      explanation: 'Eine Raster-Komponente, die Custom Properties direkt im DOM aktualisiert statt über State.',
    },
  }
}

function prompt(config: PointerSpotlightConfig): string {
  const falloff = FALLOFF[config.falloff]?.name ?? config.falloff
  return `Implementiere einen Pointer-Spotlight-Effekt für ein Raster aus Funktionskarten.

Verhalten: Solange der Zeiger über dem Raster ist, wird in jeder Karte ein weicher, radialer Lichtschein auf die Zeigerposition zentriert. Schreibe die Zeigerposition relativ zu jeder Karte aus einem einzigen pointermove-Listener am Raster (höchstens einmal pro Animation Frame) in die CSS Custom Properties --x und --y, sodass das Licht über die Kartenränder hinweg weiterläuft.

Licht: Radius ${config.radius} px, Farbe ${config.color} mit ${config.brightness} % beigemischtem Weiß, Intensität der Fläche ${num(config.intensity)} (höchster Alphawert), Abfall „${falloff}“, umgesetzt mit einem radial-gradient mit mehreren Stopps${config.falloff === 'soft' ? ' (etwa sechs Stopps für einen weichen Abfall)' : ''}. ${config.borderGlow ? 'Ergänze einen leuchtenden Rand: derselbe Verlauf auf einer ::after-Ebene mit padding: 1px und einer Maske mit mask-composite: exclude, mit höherem Alphawert, sodass nur der 1 px breite Rand beleuchtet wird.' : 'Kein leuchtender Rand.'}
Blende das Licht über 300 ms ein und aus, wenn der Zeiger das Raster betritt oder verlässt.

Anforderungen:
- Der Effekt ist dekorativ: keine Layoutverschiebungen, Inhalte bleiben über den Lichtebenen, Trefferflächen unverändert.
- Custom Properties direkt an den Elementen aktualisieren; Komponenten bei Zeigerbewegungen nicht neu rendern.
- Nur für Geräte mit Hover und feinem Zeiger aktivieren ((hover: hover) and (pointer: fine)).
- Den Textkontrast bei höchster Intensität über WCAG AA halten und :focus-visible-Stile für Tastaturnutzer beibehalten.`
}

export { documentation, implementation, prompt }
