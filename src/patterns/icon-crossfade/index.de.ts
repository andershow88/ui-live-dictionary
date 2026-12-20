import { definePatternTranslation } from '@/registry/localize'

export default definePatternTranslation({
  aliases: ['Icon-Überblendung mit Unschärfe', 'Icon-Wechsel-Animation', 'Icon-Tausch', 'Icon-Übergang', 'Überblendung mit Unschärfe'],
  shortDescription: 'Zwei übereinanderliegende Icons tauschen per Deckkraft, Unschärfe, Skalierung und optionaler Drehung die Plätze.',
  description:
    'Wechselt ein Bedienelement seinen Zustand, wird sein Icon mit einer kurzen Überblendung durch ein anderes ersetzt: Das alte Icon blendet aus, wird unscharf, schrumpft und dreht sich optional weg, während das neue das Gegenteil tut. Die Unschärfe verbirgt, dass zwei völlig verschiedene Formen getauscht werden, sodass der Wechsel als eine durchgehende Bewegung wirkt. Gezeigt wird das an vier vertrauten Paaren: Abspielen und Pausieren, Kopieren und Häkchen, Sonne und Mond, Menü und Schließen.',
  tags: ['Icon', 'Überblendung', 'Unschärfe', 'Tausch', 'Morph', 'Umschalter', 'opacity', 'Skalierung', 'Drehung'],
  searchKeywords: [
    'Icon tauschen',
    'Icon-Übergang',
    'Überblendung',
    'Übergang mit Unschärfe',
    'Play-Pause-Animation',
    'Animation von Kopieren zu Häkchen',
    'Sonne-Mond-Umschalter',
    'Hamburger-Menü zu Schließen',
    'Icon-Wechsel animieren',
  ],
  performanceNote:
    'Deckkraft und transform laufen gut auf dem Compositor; der kleine Unschärfefilter auf einem 20-px-Icon ist günstig, große Unschärferadien auf vielen Elementen gleichzeitig aber vermeiden.',
  interactionLabel: 'Zustandsübergang',
  trigger: 'Ein Bedienelement wechselt seinen Zustand (Klick, Tippen, Aktivierung per Tastatur)',
  techniques: ['Absolut positionierte, übereinanderliegende Icons', 'CSS-Transitions auf opacity, filter und transform', 'Symmetrische Posen für Ein- und Ausblenden'],
  parameters: {
    blur: { label: 'Unschärfe', description: 'Unschärferadius des ausgeblendeten Icons.' },
    scale: { label: 'Skalierung (ausgeblendet)', description: 'Skalierung des Icons, solange es ausgeblendet ist; kleinere Werte ergeben einen stärkeren Zoom.' },
    rotation: { label: 'Drehung', description: 'Drehung des ausgeblendeten Icons. Bei 0 gibt es keine Drehung.' },
    duration: { label: 'Dauer', description: 'Länge des Übergangs.' },
    easing: { label: 'Easing', description: 'Easing-Kurve des Übergangs.' },
  },
  presets: {
    subtle: { name: 'Dezent', description: 'Schnelle Überblendung mit einem Hauch Unschärfe.' },
    balanced: { name: 'Ausgewogen' },
    expressive: { name: 'Ausdrucksstark', description: 'Starke Unschärfe, Zoom und eine Vierteldrehung.' },
    spin: { name: 'Drehung', description: 'Tausch mit einer halben Drehung.' },
  },
  comparison: {
    baselineLabel: 'Sofortiger Tausch',
    enhancedLabel: 'Überblendung mit Unschärfe',
    description: 'Die einfache Variante ersetzt das Icon in einem einzigen Frame; die animierte Variante geht fließend von einem zum anderen über.',
  },
  instruction: 'Klicke auf einen der vier Buttons.',
  related: {
    'confirmation-pulse': 'Nutzt denselben Wechsel von Kopieren zu Häkchen als Teil einer Bestätigung.',
    'toggle-squash': 'Ein weiteres Bedienelement, das zwischen zwei Zuständen animiert.',
    'checkmark-draw': 'Eine gezeichnete Alternative, um ein Aktions-Icon in ein Erfolgszeichen zu verwandeln.',
    'button-to-progress': 'Ändert ebenfalls den Inhalt eines Buttons, wenn sich sein Zustand ändert.',
  },
})
