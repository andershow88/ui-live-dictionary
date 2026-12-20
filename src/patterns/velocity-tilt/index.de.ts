import { definePatternTranslation } from '@/registry/localize'

export default definePatternTranslation({
  aliases: ['Geschwindigkeitsabhängige Neigung', 'Neigung beim Ziehen', 'Schwung-Neigung', 'Kippen beim Ziehen'],
  shortDescription: 'Ein ziehbares Element, das sich proportional zu seinem Tempo neigt und sich wieder aufrichtet, sobald es anhält.',
  description:
    'Statt die Position auf einen Winkel abzubilden, wird die geglättete Geschwindigkeit des Elements in eine Drehung umgerechnet und mit einer Feder animiert. Schnelle Bewegungen neigen es stark, langsame kaum, und beim Anhalten richtet es sich auf – anders als bei der positionsabhängigen Neigung, die gedreht bleibt. Optionale Trägheit lässt es nach dem Loslassen weitergleiten.',
  tags: ['Geschwindigkeit', 'Neigung', 'Ziehen', 'Schwung', 'Schräglage', 'Feder', 'Trägheit', 'Drehung', 'Physik'],
  searchKeywords: [
    'Geschwindigkeit',
    'neigen beim Ziehen',
    'Neigung durch Schwung',
    'Karte dreht sich beim Ziehen',
    'Neigung abhängig vom Tempo',
    'Ziehen mit Drehung',
    'schwingt beim Bewegen',
    'Ziehen mit Trägheit',
  ],
  performanceNote:
    'Nur transform und box-shadow ändern sich. Die Frame-Schleife läuft nur beim Ziehen, Nachgleiten oder Einpendeln; die Geschwindigkeit wird aus der Frame-Zeit berechnet, nicht aus den Zeitstempeln der Events.',
  interactionLabel: 'Geste',
  trigger: 'Ziehen eines Elements; die Neigung hängt von seinem Tempo ab',
  techniques: ['Geschwindigkeitsschätzung mit Glättung', 'Drehung per Feder', 'Trägheit mit Reibung', 'Pointer Capture'],
  parameters: {
    sensitivity: { label: 'Empfindlichkeit', description: 'Grad Neigung pro 1000 px/s Geschwindigkeit.' },
    maxTilt: { label: 'Maximale Neigung', description: 'Der größte Winkel, den die Karte erreichen kann.' },
    stiffness: { label: 'Federsteifigkeit', group: 'Feder', description: 'Eine höhere Steifigkeit lässt die Neigung schneller auf Tempowechsel reagieren.' },
    damping: { label: 'Federdämpfung', group: 'Feder', description: 'Eine geringere Dämpfung lässt die Karte beim Aufrichten über die Senkrechte hinausschwingen.' },
    inertia: { label: 'Trägheit', group: 'Loslassen', description: 'Nach dem Loslassen gleitet die Karte mit ihrer letzten Geschwindigkeit weiter.' },
    friction: { label: 'Gleitreibung', group: 'Loslassen', description: 'Wie schnell das Gleiten langsamer wird (pro Sekunde).' },
  },
  presets: {
    subtle: { name: 'Dezent', description: 'Eine leichte Neigung für zurückhaltende Oberflächen.' },
    balanced: { name: 'Ausgewogen' },
    playful: { name: 'Verspielt', description: 'Starke Neigung, die federnd zurückschwingt.' },
    'no-inertia': { name: 'Ohne Trägheit' },
  },
  comparison: {
    baselineLabel: 'Neigung nach Position',
    enhancedLabel: 'Neigung nach Tempo',
    description:
      'Die positionsabhängige Neigung bleibt gedreht, wo immer die Karte abgestellt wird; die tempoabhängige Neigung reagiert auf die Geschwindigkeit und richtet sich auf, sobald die Bewegung endet.',
  },
  instruction: 'Ziehe die Karte schnell, dann langsam, und lass sie in der Bewegung los.',
  related: {
    'tilt-card': 'Das positionsabhängige Gegenstück: Die Drehung folgt der Position des Zeigers auf der Karte.',
    'magnetic-button': 'Eine weitere federgetriebene Reaktion auf Zeigerbewegung.',
    'custom-cursor': 'Auch ein Zeiger-Verfolger kann sich mit der Zeigergeschwindigkeit dehnen oder neigen.',
    'hover-feedback': 'Die einfacheren Hover- und Druck-Effekte für dieselben Karten.',
    'pointer-spotlight': 'Reagiert auf die Zeigerposition mit Licht statt mit Bewegung.',
  },
})
