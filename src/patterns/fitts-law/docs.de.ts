import type { DocsTranslation } from '@/registry/localize'
import type { FittsConfig } from './index'

const documentation: DocsTranslation<FittsConfig>['documentation'] = {
  overview: {
    whatItIs:
      'Fitts’ Gesetz ist ein Modell aus der Mensch-Computer-Interaktion, das vorhersagt, wie lange es dauert, einen Zeiger (oder Finger) zu einem Ziel zu bewegen. Die Bewegungszeit wächst mit dem Abstand zum Ziel und sinkt, je größer das Ziel ist. Es erklärt, warum große, nahe Bedienelemente schnell zu treffen sind und kleine, weit entfernte langsam und fehleranfällig.',
    howItWorks:
      'Die weit verbreitete Shannon-Formulierung (in der HCI durch MacKenzie, 1992, bekannt gemacht) lautet MT = a + b × log₂(1 + D/W). MT ist die Bewegungszeit, D der Abstand vom Startpunkt zur Mitte des Ziels und W die Zielbreite, gemessen in Bewegungsrichtung. Der Logarithmus ist der Schwierigkeitsindex (ID), in Bit: Eine Verdopplung des Abstands oder eine Halbierung der Breite fügt ungefähr ein Bit hinzu. Die Konstanten a und b sind nicht universell; sie werden per linearer Regression aus gemessenen Versuchen geschätzt und hängen von Gerät, Person und Aufgabe ab. In diesem Experiment werden abwechselnd zwei Balken angetippt (eine reziproke Tapping-Aufgabe). Jeder Durchlauf erfasst die mittlere Bewegungszeit, die Fehlerrate und den Durchsatz (ID geteilt durch die mittlere Zeit, in Bit pro Sekunde), und mehrere Durchläufe werden in ein Diagramm eingetragen, sodass sich eine Gerade anpassen lässt.',
    trigger: 'Abwechselnde Klicks mit einem Zeiger auf Ziele mit einstellbarer Breite und einstellbarem Abstand.',
    whyUseful:
      'Es macht aus „mach den Button größer“ statt einer Geschmacksfrage eine begründete Abwägung: Es zeigt, welche Hebel (Größe, Abstand, Bildschirmränder, Innenabstand der Trefferfläche) den Aufwand senken, ein Bedienelement zu erreichen, und lässt den Unterschied spüren, statt nur darüber zu lesen.',
    userExperience:
      'Große, nahe Ziele trifft man fast ohne nachzudenken. Kleine, weit entfernte Ziele erzwingen am Ende der Bewegung ein bewusstes Abbremsen, und Fehlklicks werden häufig. Diesen spürbaren Unterschied quantifiziert das Gesetz.',
    commonlyUsed: [
      'Größe von Buttons, Tabs und Menüeinträgen festlegen',
      'Primäre Aktionen dort platzieren, wo der Zeiger bereits ist',
      'Bedienelemente an Bildschirmrändern und in Ecken (Menüleisten, Docks)',
      'Die Trefferfläche kleiner Icons mit Innenabstand vergrößern',
      'Größe von Touch-Zielen',
    ],
  },
  technical: {
    animationProperties: ['Keine – das Experiment misst die Zeigerbewegung; eine Animation ist nicht nötig.'],
    implementationTechniques: [
      'Reziproke (serielle) Tapping-Aufgabe: zwei Balken der Breite W im Mittenabstand D, das Ziel wechselt bei jedem Klick',
      'Zeitmessung mit Differenzen von performance.now() zwischen aufeinanderfolgenden Klicks (hochauflösend, monoton)',
      'Treffertest mit getBoundingClientRect() des aktiven Balkens; jeder Klick wird als Treffer oder Fehlklick erfasst',
      'Schwierigkeitsindex ID = log₂(1 + D/W); Durchsatz TP = ID / mittlere MT',
      'Regression der mittleren MT auf den ID nach der Methode der kleinsten Quadrate, um a und b aus mehreren Durchläufen zu schätzen',
    ],
    suggestedTiming:
      'Nicht anwendbar: a und b müssen je Gerät und Population geschätzt werden. Nicht fest im Code hinterlegen; in dieser App verwendet der simulierte Zeiger illustrative Konstanten nur für die geskriptete Demo.',
    suggestedEasing: 'Nicht anwendbar.',
    performance: [
      'Nur eine Handvoll Pointer-Events pro Versuch; pointerdown statt click verarbeiten, damit die Verzögerung bis zum Loslassen nicht in die Messung eingeht.',
      'Das Diagramm ist ein kleines Inline-SVG, das pro abgeschlossenem Durchlauf einmal neu gerendert wird.',
    ],
    accessibility: [
      'WCAG 2.2 SC 2.5.8 Target Size (Minimum, AA) verlangt Zeigerziele von mindestens 24 × 24 CSS-Pixeln (mit Ausnahmen wie ausreichendem Abstand); SC 2.5.5 Target Size (Enhanced, AAA) verlangt 44 × 44 CSS-Pixel.',
      'Ein Ziel größer zu machen heißt nicht, dass es größer aussehen muss: die Trefferfläche mit Innenabstand erweitern und die Darstellung klein halten.',
      'Das Experiment selbst erfordert ein Zeigegerät und ist nicht per Tastatur bedienbar; es ist eine Demo, kein Bedienelement für den Produktiveinsatz.',
    ],
    compatibility: [
      'Pointer Events und performance.now() werden in allen aktuellen großen Browsern unterstützt. Browser können die Timer-Auflösung aus Datenschutzgründen verringern, was sehr kurze Zeiten verrauscht.',
    ],
  },
  bestPractices: {
    whenToUse: [
      'Größe und Abstände häufig genutzter Bedienelemente festlegen',
      'Entscheiden, wo eine Aktion relativ zur wahrscheinlichen Position des Zeigers erscheint',
      'Größen von Touch- und Zeigerzielen überprüfen',
    ],
    whenNotToUse: [
      'Als Modell der Entscheidungszeit – Fitts’ Gesetz beschreibt gezielte Bewegungen, nicht die Wahl zwischen Optionen (siehe das Hick-Hyman-Gesetz)',
      'Für sehr langsame, vorsichtige oder nicht gezielte Bewegungen oder für reine Tastaturbedienung',
      'Als Begründung, jedes Bedienelement riesig zu machen: Platz, Hierarchie und Fehlerkosten zählen weiterhin',
    ],
    recommendedBehavior: [
      'Häufige und wichtige Ziele größer machen und nahe der Stelle halten, an der der Zeiger bereits ist',
      'Bildschirmränder und Ecken, an denen der Zeiger stoppt, als effektiv sehr große Ziele nutzen',
      'Die Trefferfläche mit Innenabstand oder einem Pseudo-Element erweitern, statt die Darstellung zu vergrößern',
      'Destruktive Aktionen klein genug und weit genug entfernt halten, um versehentliche Treffer zu vermeiden',
    ],
    commonMistakes: [
      'Die klickbare Fläche genau so klein machen wie das Icon',
      'Ein winziges Bedienelement ans entfernte Ende eines langen Arbeitsablaufs setzen',
      'a und b als Konstanten behandeln, die für jedes Gerät gelten',
      'Wenige Versuche einer einzelnen Person als Beleg überbewerten',
    ],
    mobile: [
      'Touch-Ziele müssen groß genug für eine Fingerkuppe und gut voneinander getrennt sein; die Mindestgrößen aus den Plattformrichtlinien und der WCAG einhalten. Auf großen Smartphones macht die Reichweite des Daumens die Position so wichtig wie die Größe.',
    ],
    reducedMotion:
      'Die einzige Animation der Aufgabe ist das kurze Überblenden und Leuchten, mit dem die aktive Hervorhebung von einem Balken zum anderen wechselt. Bei reduzierter Bewegung wechselt die Hervorhebung sofort, sodass das nächste Ziel an seiner blauen Füllung und seinem Ring statt an einem Übergang zu erkennen ist. Versuchslogik, Zeitmessung, Ergebnisse und Diagramm bleiben unverändert.',
  },
  useCases: [
    { context: 'Symbolleisten', example: 'Icon-Buttons mit 44 px großen Trefferflächen um 20 px große Symbole.' },
    { context: 'Kontextmenüs', example: 'Das Menü am Zeiger öffnen, sodass der erste Eintrag bereits nah ist.' },
    { context: 'Desktop-Oberflächen', example: 'Eine Menüleiste oder ein Dock am Bildschirmrand, an dem ein Überschießen unmöglich ist.' },
  ],
  interpretationNote:
    '„Fitts law“ (der vorgegebene Name) ist der etablierte Kurzname für das Modell von Paul M. Fitts. Fitts’ ursprünglicher Schwierigkeitsindex von 1954 lautete log₂(2D/W); die hier verwendete Form log₂(1 + D/W) ist die Shannon-Formulierung, die heute in der HCI Standard ist. Das Experiment ist eine persönliche Demo im Browser: Die Zeiten hängen von Gerät, Zeigereinstellungen und Übung ab, und eine Handvoll Versuche ist nur illustrativ, keine validierte Messung. Die Zeiten des simulierten Zeigers sind aus einem illustrativen Modell geskriptet und keine Daten.',
}

function implementation(_config: FittsConfig): ReturnType<DocsTranslation<FittsConfig>['implementation']> {
  return {
    typescript: {
      explanation: 'Schwierigkeitsindex, Vorhersage, Regression und eine minimale reziproke Tapping-Aufgabe, eingestellt wie die Live-Demo.',
      notes: [
        'pointerdown statt click verwenden, damit die Verzögerung beim Loslassen der Taste nicht Teil der Bewegungszeit ist.',
        'Bei zweidimensionalen Zielen für W die Ausdehnung des Ziels in Annäherungsrichtung verwenden (oder als vorsichtige Wahl die kleinere Abmessung).',
      ],
    },
    css: {
      explanation: 'Den Schwierigkeitsindex senken, ohne das Aussehen des Bedienelements zu ändern: die Darstellung klein halten, aber die Trefferfläche für den Zeiger erweitern.',
      notes: ['WCAG 2.2 SC 2.5.8 verlangt mindestens 24 × 24 CSS-Pixel (oder ausreichend Abstand); SC 2.5.5 (AAA) verlangt 44 × 44.'],
    },
  }
}

function prompt(config: FittsConfig): string {
  const matrix = config.protocol === 'matrix'
  return `Baue ein interaktives Experiment zu Fitts’ Gesetz (eine reziproke Tapping-Aufgabe) in React und TypeScript.

Aufgabe: zwei vertikale Balken über die volle Höhe einer Testfläche. ${matrix ? 'Durchlaufe vier Bedingungen nacheinander – große (64 px) und kleine (14 px) Ziele bei nahem (110 px) und weitem (320 px) Abstand –' : `Balkenbreite W = ${config.targetWidth} px, Abstand von Mitte zu Mitte D = ${config.distance} px,`} mit ${config.trials} aufgezeichneten Klicks pro Durchlauf. Der erste Klick auf den hervorgehobenen Balken startet die Zeitmessung; danach wechselt das Ziel bei jedem Klick. Begrenze D so, dass die Balken immer in die Testfläche passen, und zeige den angepassten Wert an.

Miss mit Differenzen von performance.now() zwischen aufeinanderfolgenden pointerdown-Events. Erfasse jeden Klick anhand von getBoundingClientRect() des aktiven Balkens als Treffer oder Fehlklick. Berechne pro Durchlauf: Schwierigkeitsindex ID = log2(1 + D/W) in Bit, mittlere Bewegungszeit, Fehlerrate und Durchsatz = ID / mittlere Zeit (Bit/s). ${config.showMarks ? 'Zeichne an jeder Klickposition einen Punkt (Farben für Treffer und Fehlklick).' : ''}

UI: Zeige Beschriftungen für D und W, den aktuellen ID mit seiner Berechnung, das Modell MT = a + b × log2(1 + D/W) mit einer Erklärung jeder Variablen, eine Ergebnistabelle (W×D, ID, MT, Fehlerrate, Durchsatz) und ein SVG-Streudiagramm der mittleren MT über dem ID mit einer Ausgleichsgeraden nach der Methode der kleinsten Quadrate, sobald zwei verschiedene Schwierigkeiten vorliegen (zeige a und b an).

Anforderungen an die Ehrlichkeit: Gib an, dass ein persönliches Experiment im Browser illustrativ ist und keine validierte Messung; erfinde keine Statistiken; zitiere Fitts (1954), Journal of Experimental Psychology 47(6), und erwähne, dass die Shannon-Formulierung MacKenzie (1992) zugeschrieben wird.

Stelle außerdem eine automatische Demo mit einem simulierten Zeiger bereit, die deutlich als „Simulierte Versuche – probier es im manuellen Modus selbst aus“ gekennzeichnet ist und simulierte Ergebnisse nie mit den eigenen Messungen der Nutzer vermischt.

Barrierefreiheit: Berücksichtige prefers-reduced-motion, halte Bedienelemente nach Möglichkeit per Tastatur erreichbar und verwende Design-Tokens für Farben.`
}

export { documentation, implementation, prompt }
