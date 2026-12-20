import { definePatternTranslation } from '@/registry/localize'

export default definePatternTranslation({
  aliases: ['3D-Karussell', 'Perspektivisches Karussell','Karussell mit Tiefe', 'Albumcover-Karussell', 'Cover-Karussell'],
  shortDescription: 'Ein Karussell, in dem das mittlere Element dir zugewandt ist und die übrigen mit Drehung, Tiefe und Ausblendung zurücktreten.',
  description:
    'Die Elemente liegen entlang einer Linie in einem gemeinsamen 3D-Raum. Das mittlere Element ist dem Betrachter zugewandt; die Nachbarn werden in die Tiefe geschoben, zur Mitte hin gedreht, verkleinert und abgedunkelt. Ziehen verändert eine kontinuierliche Position, sodass die Transformation jedes Elements eine Funktion seines Abstands zur Mitte ist; beim Loslassen rastet das Karussell anhand der Ziehgeschwindigkeit am nächstgelegenen Element ein.',
  tags: ['Karussell', '3D', 'Perspektive', 'Tiefe', 'Drehung', 'Cover Flow', 'Coverflow', 'Einrasten', 'Ziehen', 'Album', 'Galerie'],
  searchKeywords: [
    'Karussell',
    'Cover Flow',
    '3D-Karussell',
    'Coverflow',
    'Karussell mit Albumcovern',
    'perspektivisches Karussell',
    'Karussell mit Tiefe',
    'drehende Galerie',
    'durch Cover wischen',
  ],
  performanceNote:
    'Jedes sichtbare Element erhält während der Bewegung pro Frame eine 3D-Transformation und eine Deckkraft. Transformationen bleiben auf dem Compositor, aber viele große Ebenen mit 3D-Kontext kosten GPU-Speicher; die Zahl der gerenderten Elemente begrenzen.',
  interactionLabel: 'Geste',
  trigger: 'Ziehen oder Wischen des Karussells, Klick auf ein seitliches Element oder Pfeiltasten',
  techniques: ['CSS perspective', 'preserve-3d', 'Transformationen nach Abstand', 'Einrasten nach Geschwindigkeit', 'Ausschwingen per Feder', 'Tastaturnavigation'],
  parameters: {
    rotation: { label: 'Seitliche Drehung', description: 'Y-Drehung der Elemente neben der Mitte.' },
    depth: { label: 'Tiefe', description: 'Wie weit die Elemente neben der Mitte entlang der z-Achse nach hinten geschoben werden.' },
    spacing: { label: 'Seitlicher Abstand', description: 'Abstand zwischen den gestapelten Elementen auf jeder Seite.' },
    perspective: { label: 'Perspektive', description: 'Abstand des Betrachters zur Szene; kleinere Werte übertreiben die Tiefe.' },
    stiffness: { label: 'Steifigkeit beim Einrasten', group: 'Feder beim Einrasten', description: 'Wie stark das Karussell zum ausgewählten Element gezogen wird.' },
    damping: { label: 'Dämpfung beim Einrasten', group: 'Feder beim Einrasten', description: 'Eine geringere Dämpfung lässt das Karussell leicht überschwingen, bevor es zur Ruhe kommt.' },
  },
  presets: {
    classic: { name: 'Klassisch', description: 'Starke Drehung und Tiefe.' },
    subtle: { name: 'Dezent', description: 'Sanfte Tiefe für Produktgalerien.' },
    dramatic: { name: 'Dramatisch' },
    snappy: { name: 'Zackig' },
  },
  comparison: {
    baselineLabel: 'Flaches Karussell',
    enhancedLabel: '3D-Karussell',
    description:
      'Die flache Variante verschiebt gleich große Elemente in einer Reihe; die 3D-Variante ergänzt Perspektive, Drehung, Tiefe, Skalierung und Deckkraft abhängig vom Abstand jedes Elements zur Mitte.',
  },
  instruction: 'Ziehe die Cover, klicke auf ein seitliches Cover oder nutze die Pfeiltasten.',
  related: {
    'tilt-card': 'Nutzt ebenfalls CSS perspective und Drehung für Tiefe.',
    'rubber-band-overscroll': 'Derselbe elastische Widerstand greift, wenn das Karussell über seine Enden hinausgezogen wird.',
    'drag-lift': 'Eine weitere Ziehinteraktion, die beim Loslassen die Geschwindigkeit berücksichtigt und per Feder zur Ruhe kommt.',
    'sliding-indicator': 'Teilt die Idee eines Elements, das per Feder zwischen festen Positionen wechselt.',
    'snap-carousel': 'Ein flaches Karussell auf Basis von nativem Scrollen und CSS Scroll Snap.',
  },
})
