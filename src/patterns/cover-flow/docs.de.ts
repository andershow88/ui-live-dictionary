import type { DocsTranslation } from '@/registry/localize'
import type { CoverFlowConfig } from './index'

const documentation: DocsTranslation<CoverFlowConfig>['documentation'] = {
  overview: {
    whatItIs:
      'Ein 3D-Karussell ordnet Elemente entlang einer Linie in einer gemeinsamen perspektivischen Szene an. Das ausgewählte Element ist dem Betrachter zugewandt; Elemente an den Seiten werden nach hinten geschoben, zur Mitte hin gedreht, verkleinert und abgedunkelt. Das Layout wird nach dem Album-Browser in Apple-Software oft „Cover Flow“ genannt; hier wird die allgemeine Technik als 3D-Karussell beschrieben, und „Cover Flow“ wird nur als gängiger Referenzname erwähnt.',
    howItWorks:
      'Eine einzige kontinuierliche Position p beschreibt, wo das Karussell steht. Für jedes Element wird der vorzeichenbehaftete Abstand d = Index − p berechnet, und jede visuelle Eigenschaft ist eine Funktion von d: horizontaler Versatz, Tiefe (translateZ), rotateY, Skalierung und Deckkraft. Weil die Funktionen stetig sind, ändert Ziehen einfach p. Beim Loslassen wird das nächstgelegene Element aus der hochgerechneten Position (Position plus Geschwindigkeit mal eine kurze Zeit) gewählt, und eine Feder animiert p dorthin. Ein Klick auf ein seitliches Element und die Pfeiltasten setzen das Ziel direkt.',
    trigger: 'Ziehen oder Wischen des Karussells, Klick auf ein benachbartes Element oder Drücken der Pfeiltasten.',
    whyUseful:
      'Die Tiefe macht die aktuelle Auswahl unverwechselbar und zeigt zugleich eine Vorschau der benachbarten Elemente – passend zum Durchstöbern visueller Inhalte wie Alben, Poster oder Produkte.',
    userExperience: 'Die Cover blättern vorbei wie Schallplatten in einer Kiste; das mittlere liegt flach und ist voll ausgeleuchtet.',
    commonlyUsed: ['Musik- und Medien-Browser', 'Produkt- und Portfolio-Galerien', 'Assistenten und Onboarding-Präsentationen', 'Datums- oder Optionsauswahl mit Tiefeneffekt'],
  },
  technical: {
    animationProperties: ['transform: translate3d() rotateY() scale()', 'opacity', 'perspective am Container', 'transform-style: preserve-3d'],
    implementationTechniques: [
      'perspective am Viewport und transform-style: preserve-3d an der Szene, damit die Elemente in der Tiefe richtig sortiert werden',
      'Transformation pro Element aus dem vorzeichenbehafteten Abstand zur Mitte, begrenzt für den ersten Nachbarn und linear darüber hinaus',
      'Abdunkeln mit einer Überlagerung, deren Deckkraft vom Abstand abhängt (günstiger als Filter)',
      'Ziehen per Zeiger auf die Position abgebildet, mit Widerstand jenseits des ersten und letzten Elements',
      'Einrasten nach Geschwindigkeit: hochgerechnet = Position + Geschwindigkeit × 0,18 s, auf das nächstgelegene Element gerundet, dann eine Feder',
      'Tastatur: ArrowLeft/ArrowRight, Home und End; ein Klick auf ein seitliches Element wählt es aus',
    ],
    suggestedTiming: 'Eine Feder mit Steifigkeit 150 – 250 und Dämpfung 20 – 28 kommt in etwa 500 – 700 ms zur Ruhe. Übergänge per Tastatur und Klick im selben Bereich halten.',
    suggestedEasing: 'Eine Feder übernimmt die Geschwindigkeit beim Loslassen; für reine CSS-Übergänge cubic-bezier(0.22, 1, 0.36, 1) verwenden.',
    performance: [
      'Nur die Elemente nahe der Mitte rendern; sehr große Karussells sollten virtualisieren.',
      'Nur transform und opacity animieren; filter: blur nicht auf jedes Element anwenden.',
      'Große 3D-Ebenen kosten GPU-Speicher: passend dimensionierte Bilder verwenden und will-change bei Elementen außerhalb des sichtbaren Bereichs vermeiden.',
      'Die Frame-Schleife nur laufen lassen, solange die Feder oder ein Ziehvorgang aktiv ist.',
    ],
    accessibility: [
      'Das Karussell als Gruppe mit aria-roledescription="carousel" und einem zugänglichen Namen bereitstellen; jedes Element ist ein Button mit aussagekräftiger Beschriftung.',
      'Buttons für Zurück und Weiter sowie Unterstützung der Pfeiltasten anbieten; sich nicht auf Ziehen verlassen (WCAG 2.2 SC 2.5.7 Dragging Movements).',
      'Das ausgewählte Element in einer höflichen Live-Region ansagen und mit aria-current kennzeichnen.',
      'prefers-reduced-motion respektieren, indem Drehung und Tiefe reduziert und Übergänge verkürzt werden; jede automatische Rotation muss pausierbar sein (WCAG 2.2.2).',
    ],
    compatibility: [
      'CSS-3D-Transformationen, perspective und preserve-3d werden in aktuellen Evergreen-Browsern unterstützt. Überlappende, gedrehte Elemente auf Unterschiede bei der z-Sortierung testen und das flache Layout als Fallback bereitstellen.',
    ],
  },
  bestPractices: {
    whenToUse: ['Durchstöbern einer überschaubaren Zahl visueller Elemente, bei denen das aktuelle hervorgehoben werden soll', 'Ausdrucksstarke Medien- oder Portfolio-Oberflächen'],
    whenNotToUse: [
      'Textlastige Inhalte, bei denen gedrehte Elemente schwer lesbar sind',
      'Lange Listen oder Vergleichsaufgaben, bei denen alle Elemente sichtbar und ausgerichtet sein müssen',
      'Oberflächen, die auch bei geringer Breite ohne 3D voll bedienbar bleiben müssen',
    ],
    recommendedBehavior: [
      'Das mittlere Element ungedreht und voll deckend lassen',
      'Seitliche Elemente anklickbar machen und ihre Beschriftungen im zugänglichen Namen behalten',
      'Mit einer Feder einrasten und die Geschwindigkeit beim Loslassen berücksichtigen',
      'Die sichtbaren Elemente auf etwa fünf bis sieben begrenzen',
    ],
    commonMistakes: [
      'Fehlendes preserve-3d, sodass überlappende Elemente falsch sortiert werden',
      'Eine so starke Drehung, dass seitliche Elemente nicht mehr erkennbar sind',
      'Nur Ziehen unterstützen, ohne Alternative per Tastatur oder Button',
      'Klick-Handler, die nach einem Ziehvorgang auslösen und das falsche Element auswählen',
    ],
    mobile: ['touch-action: pan-y verwenden, damit vertikales Scrollen weiter funktioniert, Tiefe und Drehung auf kleinen Bildschirmen reduzieren und die Schwellen fürs Wischen großzügig wählen.'],
    reducedMotion:
      'Die 3D-Szene wird durch eine flache Reihe von Covern ersetzt, ohne Drehung, Perspektive, Tiefe oder Feder. Ziehen bewegt die Reihe weiterhin eins zu eins und stoppt an beiden Enden hart. Beim Loslassen, bei einem Klick, über die Pfeil-Buttons oder per Tastatur springt die Reihe sofort zum gewählten Cover (ohne Hochrechnung des Schwungs oder Überschwingen), und die Auswahl wird durch eine Überblendung der Deckkraft über 150 ms gezeigt: Das ausgewählte Cover ist voll deckend und hat einen Akzentring, seine Nachbarn sind abgedunkelt, darunter stehen Titel und Zähler.',
  },
  useCases: [
    { context: 'Musik-App', example: 'Albumcover durchstöbern, indem man durch die Sammlung schnippt.' },
    { context: 'E-Commerce', example: 'Eine Produktansicht, die Farbvarianten in der Tiefe zeigt.' },
    { context: 'Portfolio', example: 'Ausgewählte Projekte in einer drehenden Galerie.' },
  ],
  interpretationNote:
    '„Carousel depth“ wird als 3D-Karussell (mit Perspektive) verstanden. „Cover Flow“ ist Apples Produktname für den Album-Browser, der das Layout bekannt gemacht hat; er steht als Alias in der Liste, weil Menschen danach suchen, die Technik selbst ist aber allgemein.',
}

function implementation(_config: CoverFlowConfig): ReturnType<DocsTranslation<CoverFlowConfig>['implementation']> {
  return {
    typescript: {
      explanation: 'Framework-freies 3D-Karussell mit Ziehen, Einrasten nach Geschwindigkeit sowie Navigation per Klick und Tastatur. Markup: .viewport > .scene > .cover × N.',
    },
    css: {
      explanation: 'Die statische Struktur. Die Transformationen der einzelnen Elemente werden per JavaScript gesetzt, weil sie von einer kontinuierlichen Position abhängen.',
    },
    'motion-react': {
      explanation: 'Ein Motion Value für die Position; jedes Element leitet seine Transformation mit useTransform ab. animate() von Motion liefert die Feder.',
      notes: [
        'Die Feder ist linear, daher verhält sich das Animieren der Position in Elementen wie die pixelbasierte Feder der Live-Demo (nur die Ruheschwellen unterscheiden sich, daher restDelta). Ziehen per Zeiger und Einrasten nach Geschwindigkeit wie im TypeScript-Tab ergänzen.',
      ],
    },
  }
}

function prompt(config: CoverFlowConfig): string {
  return `Implementiere ein 3D-Karussell (oft „Cover Flow“ genannt) für Albumcover.

Szene: ein Viewport mit perspective: ${config.perspective}px und darin eine Szene mit transform-style: preserve-3d. Jedes Cover ist absolut zentriert. Führe eine einzige kontinuierliche Position p (in Elementen). Berechne für jedes Cover d = Index - p und wende an: translateX = sign(d) · (min(|d|,1) · Mittelabstand + max(|d|-1,0) · ${config.spacing}px); translateZ = -min(|d|,1) · ${config.depth}px (plus ein kleines zusätzliches Zurücktreten jenseits des ersten Nachbarn); rotateY = -sign(d) · min(|d|,1) · ${config.rotation}deg; scale = 1 - 0,08 · min(|d|,1); Ausblenden der Elemente, die mehr als etwa 1,2 Positionen entfernt sind; ein z-index, der mit |d| abnimmt. Dunkle die seitlichen Cover mit einer Überlagerung ab, deren Deckkraft mit dem Abstand wächst. Das mittlere Cover ist flach, voll deckend und frei sichtbar.

Interaktion: Horizontales Ziehen bildet die Zeigerbewegung auf p ab (mit Pointer Capture), mit Widerstand jenseits des ersten und letzten Elements. Rechne beim Loslassen die Position mit der Geschwindigkeit beim Loslassen hoch (p + v · 0,18 s), runde auf das nächstgelegene Element und animiere dorthin mit einer Feder (Steifigkeit ${config.stiffness}, Dämpfung ${config.damping}, Masse 1), die mit der Geschwindigkeit beim Loslassen startet. Ein Klick auf ein seitliches Cover wählt es aus (entscheide bei pointerup, wenn sich der Zeiger nicht mehr als 5 px bewegt hat). ArrowLeft/ArrowRight bewegen um ein Cover, Home/End springen an die Enden. Biete Buttons für Zurück und Weiter an und zeige Titel, Künstler und Position des ausgewählten Covers (zum Beispiel „4 / 9“).

Anforderungen:
- Cover aus Verläufen und Typografie aufbauen; externe Bilder sind nicht nötig.
- Barrierefreiheit: Gruppe mit aria-roledescription="carousel", jedes Cover ein beschrifteter Button, aria-current am ausgewählten, eine höfliche Live-Region für den Titel; sich nicht allein auf Ziehen verlassen.
- prefers-reduced-motion respektieren und auf ein flaches Karussell ohne Drehung und Tiefe zurückfallen.
- Nur transform und opacity animieren; bei einer großen Sammlung nur die nahen Cover rendern.

Das Ergebnis soll sich greifbar und präzise anfühlen und zum Designsystem der Anwendung passen.`
}

export { documentation, implementation, prompt }
