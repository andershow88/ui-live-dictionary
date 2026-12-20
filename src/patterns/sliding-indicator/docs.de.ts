import type { DocsTranslation } from '@/registry/localize'
import type { SlidingIndicatorConfig } from './index'

const documentation: DocsTranslation<SlidingIndicatorConfig>['documentation'] = {
  overview: {
    whatItIs:
      'Ein gleitender Auswahlindikator ist ein einzelnes Hervorhebungselement – eine gefüllte Pill, eine Unterstreichung oder der erhabene Schieber eines Segmented Controls –, das sich bewegt und seine Größe ändert, um hinter oder unter dem jeweils ausgewählten Tab zu sitzen.',
    howItWorks:
      'Die Tab-Liste enthält echte Tabs und zusätzlich einen absolut positionierten Indikator. Ändert sich die Auswahl, wird der ausgewählte Tab gemessen (offsetLeft und offsetWidth relativ zur Tab-Liste), und x-Position und Breite des Indikators werden zu diesen Werten hin animiert, hier mit einer Feder. Weil das Ziel gemessen statt angenommen wird, funktionieren Tabs mit unterschiedlich langen Beschriftungen ohne Sonderfälle.',
    trigger: 'Auswahl eines Tabs per Klick, Tippen oder Pfeiltasten (automatische Aktivierung).',
    whyUseful:
      'Eine wandernde Hervorhebung wird als ein Objekt wahrgenommen, das seinen Zustand ändert, nicht als ein Objekt, das verschwindet, während ein anderes erscheint. Dadurch lässt sich die neue Position leichter verfolgen, und ein schlichtes Bedienelement bekommt ein Gefühl physischer Reaktion.',
    userExperience:
      'Der Indikator beschleunigt zum gewählten Tab hin und kommt dort zur Ruhe, wobei er sich streckt oder schrumpft, bis er zur Beschriftung passt. Tastatur- und Zeigereingaben erzeugen dieselbe Bewegung.',
    commonlyUsed: [
      'Tabs für die Hauptbereiche',
      'Segmented Controls für Ansichtsmodi (Liste / Raster)',
      'Filterleisten und Umschalter für Zeiträume (Tag / Woche / Monat)',
      'Unternavigation in Einstellungen',
    ],
  },
  technical: {
    animationProperties: ['transform: translate3d() für die Position', 'width für die Größenänderung (ein einzelnes, isoliertes Element)', 'Farbübergang an den Tab-Beschriftungen'],
    implementationTechniques: [
      'Ein Indikator-Element, positioniert nach den gemessenen Werten offsetLeft / offsetWidth des ausgewählten Tabs',
      'Federinterpolation für x und Breite, damit beide gemeinsam zur Ruhe kommen',
      'Erneutes Messen mit einem ResizeObserver, wenn sich die Größe der Tab-Liste ändert oder Schriften geladen werden',
      'WAI-ARIA-Tabs-Pattern: role="tablist", role="tab", aria-selected und ein Roving Tabindex mit Navigation per Pfeiltasten',
      'Der Indikator ist aria-hidden und hat pointer-events: none; der Auswahlzustand wird zusätzlich über aria-selected und einen Farbwechsel vermittelt',
    ],
    suggestedTiming: 'Eine Feder mit Steifigkeit 300 – 500 und Dämpfung 25 – 35 kommt in etwa 250 – 400 ms zur Ruhe. Für einen CSS-Übergang sind 200 – 300 ms ein sinnvoller Bereich.',
    suggestedEasing: 'Eine Feder oder eine Ease-out-Kurve wie cubic-bezier(0.22, 1, 0.36, 1). Lineare Bewegung vermeiden.',
    performance: [
      'Für die Position transform animieren. Die Breite ist die einzige Eigenschaft, die das Layout beeinflusst; sie wird auf ein einzelnes, absolut positioniertes Element angewandt, sodass bei den Geschwisterelementen kein Reflow entsteht.',
      'Layoutwerte (offsetLeft, offsetWidth) einmal pro Auswahlwechsel lesen, nicht in jedem Frame.',
      'Die Animationsschleife anhalten, sobald die Feder zur Ruhe gekommen ist.',
    ],
    accessibility: [
      'Das Tabs-Pattern verwenden: role="tablist" mit Kindelementen role="tab", aria-selected, aria-controls und ein role="tabpanel", das durch den Tab beschriftet wird.',
      'Roving Tabindex: Nur der ausgewählte Tab hat tabindex="0"; Pfeil links/rechts (sowie Pos1/Ende) bewegen Fokus und Auswahl.',
      'Die Auswahl nie allein über den Indikator vermitteln; auch die Farbe der Beschriftung und aria-selected müssen sich ändern.',
      'Am Tab einen sichtbaren Fokusindikator vorsehen, der sich vom Auswahlindikator unterscheidet.',
    ],
    compatibility: ['offsetLeft, offsetWidth und ResizeObserver sind in allen aktuellen Evergreen-Browsern verfügbar.'],
  },
  bestPractices: {
    whenToUse: [
      'Eine kleine Menge (2 – 7) sich gegenseitig ausschließender Ansichten oder Filter',
      'Bedienelemente, die Inhalte an Ort und Stelle wechseln',
      'Umschalter, bei denen es darauf ankommt, die Auswahl im Blick zu behalten',
    ],
    whenNotToUse: [
      'Navigation zu eigenen Seiten mit langen Ladezeiten, wo eine Linkliste mit aria-current ehrlicher ist',
      'Große oder scrollende Tab-Gruppen ohne Strategie für den Überlauf',
      'Kontexte, in denen die Einstellung für reduzierte Bewegung nicht berücksichtigt werden kann',
    ],
    recommendedBehavior: [
      'Die Bewegung kurz halten (etwa 250 – 400 ms)',
      'Die Größe an der Beschriftung ausrichten, nicht an einer festen Breite',
      'Ausreichenden Kontrast der Beschriftung im ausgewählten wie im nicht ausgewählten Zustand sicherstellen',
      'Den Indikator bei Tastatureingaben sofort bewegen; nicht auf Inhalte warten',
    ],
    commonMistakes: [
      'Tab-Breiten fest codieren, sodass der Indikator nach einer Änderung der Schrift oder der Übersetzung falsch sitzt',
      'Bei Größenänderungen nicht neu messen',
      'left/width jedes einzelnen Tabs animieren statt eines einzigen Indikators',
      'Den Fokusring entfernen, weil der Indikator die Auswahl „bereits zeigt“',
    ],
    mobile: [
      'Tabs bequem antippbar machen (Apples Richtlinien empfehlen eine Touch-Fläche von mindestens 44 × 44 pt). Laufen die Tabs über, die Liste horizontal scrollen lassen und den ausgewählten Tab in den sichtbaren Bereich scrollen.',
    ],
    reducedMotion:
      'Bei reduzierter Bewegung den Indikator ohne Gleiten auf den ausgewählten Tab setzen (oder kurz überblenden); die Auswahl muss weiterhin an Farbe und aria-selected erkennbar sein.',
  },
  useCases: [
    { context: 'Dashboards', example: 'Bereichs-Tabs Übersicht / Aktivität / Analyse / Einstellungen.' },
    { context: 'Medien- und Datei-Apps', example: 'Ein Segmented Control mit Liste / Raster / Galerie.' },
    { context: 'Datenansichten', example: 'Ein Umschalter für den Zeitraum Tag / Woche / Monat / Jahr über einem Diagramm.' },
  ],
  interpretationNote:
    '„Tap pill glide“ ist eine informelle Beschreibung. Sie wird hier als pillenförmiger Auswahlindikator verstanden, der zwischen Tabs oder den Optionen eines Segmented Controls gleitet. Einen Standardnamen gibt es nicht; verwandte Begriffe sind „animated tab indicator“, „sliding pill“ und „magic line“ (für die Form als Unterstreichung). Die Formen Pill, Unterstreichung und Segmentiert beruhen auf derselben Technik und werden als Stile angeboten.',
}

function implementation(_config: SlidingIndicatorConfig): ReturnType<DocsTranslation<SlidingIndicatorConfig>['implementation']> {
  return {
    react: {
      explanation:
        'Tabs plus ein Indikator. Der Indikator wird am ausgewählten Tab gemessen und von einem kleinen Feder-Integrator angetrieben, sodass Position und Breite gemeinsam zur Ruhe kommen und mitten in der Bewegung ein neues Ziel bekommen können.',
      notes: [
        'Für jedes Panel role="tabpanel" mit aria-labelledby ergänzen.',
        'Mit Motion for React lässt sich der Indikator mit einer gemeinsamen layoutId im ausgewählten Tab rendern, statt ihn von Hand zu messen.',
      ],
    },
    css: {
      explanation: 'Styles für das Markup oben. Der Indikator liegt hinter den Beschriftungen; per Skript werden nur transform und width geschrieben.',
    },
  }
}

function prompt(config: SlidingIndicatorConfig): string {
  const form = {
    pill: 'ein gefüllter, pillenförmiger Indikator hinter der ausgewählten Beschriftung',
    underline: 'ein 2 px hoher Unterstreichungsbalken unter der Tab-Liste',
    segmented: 'ein erhabener, abgerundeter Schieber in einer gedämpften Segmented-Control-Spur',
  }[config.style]
  return `Implementiere eine barrierefreie Tab-Liste mit einem gleitenden Auswahlindikator.

Optik: ${form}. Ein einziges Indikator-Element wird von allen Tabs geteilt; es ist innerhalb der Tab-Liste absolut positioniert, hat pointer-events: none und ist aria-hidden. Die Tabs ${config.equalWidths ? 'sind gleich breit' : 'richten sich nach ihren Beschriftungen, sodass ihre Breiten unterschiedlich sind'}.

Verhalten: Wird ein Tab ausgewählt (Klick, Tippen oder Pfeiltasten), den ausgewählten Tab messen (offsetLeft und offsetWidth relativ zur Tab-Liste) und x-Position und Breite des Indikators mit einer Feder zu diesen Werten hin animieren (Steifigkeit ${config.stiffness}, Dämpfung ${config.damping}, Masse 1). Die Position nutzt transform: translate3d(); die Breite wird nur am Indikator gesetzt. Ändert sich die Auswahl mitten in der Animation, weich auf das neue Ziel umlenken. Den Indikator beim ersten Rendern ohne Animation platzieren und mit einem ResizeObserver neu messen, wenn sich die Größe der Liste ändert oder Schriften geladen werden. Die Farbe der ausgewählten Beschriftung in etwa 200 ms animieren.

Barrierefreiheit: role="tablist", role="tab" mit aria-selected und aria-controls sowie ein role="tabpanel" verwenden, das durch seinen Tab beschriftet wird. Einen Roving Tabindex nutzen (ausgewählter Tab tabindex="0", alle anderen -1); Pfeil links/rechts bewegen Fokus und Auswahl mit Umlauf, Pos1/Ende springen zum ersten/letzten Tab. Die Auswahl darf nicht allein am Indikator hängen: Auch die Farbe der Beschriftung ändert sich. Einen sichtbaren Fokusring an den Tabs beibehalten. Bei prefers-reduced-motion den Indikator ohne Gleiten platzieren.

Performance: ein animiertes Element; Layoutwerte einmal pro Auswahlwechsel lesen; die Animationsschleife anhalten, sobald die Feder zur Ruhe gekommen ist.

Ergebnis: Der Indikator wirkt wie ein einziges physisches Objekt, das zum gewählten Tab gleitet und seine Größe anpasst, passend zu den bestehenden Design-Tokens der Anwendung.`
}

export { documentation, implementation, prompt }
