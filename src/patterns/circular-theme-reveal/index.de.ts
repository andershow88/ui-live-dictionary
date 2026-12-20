import { definePatternTranslation } from '@/registry/localize'

export default definePatternTranslation({
  aliases: ['Kreisförmiger Theme-Wechsel', 'Kreisförmige Einblendung des Erscheinungsbilds', 'Dark-Mode-Übergang', 'Animierter Wechsel des Erscheinungsbilds'],
  shortDescription: 'Ein Wechsel des Erscheinungsbilds, der sich als wachsender Kreis vom Umschalter aus ausbreitet.',
  description:
    'Das neue Erscheinungsbild wird durch einen kreisförmigen Clipping-Bereich sichtbar, der von der Stelle aus wächst, an der der Wechsel ausgelöst wurde, bis er die ganze Oberfläche bedeckt. Weil der Übergang einen sichtbaren Ursprung hat, wirkt der Wechsel wie eine Folge der eigenen Aktion statt wie ein plötzliches Aufblitzen von Farbe.',
  tags: ['Erscheinungsbild', 'Dark Mode', 'clip-path', 'Kreis', 'Einblendung', 'View Transitions', 'Umschalter', 'Wischeffekt'],
  searchKeywords: [
    'Dark Mode Kreis',
    'Dark Mode Wischeffekt',
    'Animation beim Umschalten des Erscheinungsbilds',
    'kreisförmige Einblendung',
    'Erscheinungsbild breitet sich vom Button aus',
    'animierter Dark-Mode-Schalter',
    'Theme-Wechsel wie eine Welle',
  ],
  performanceNote:
    'Die clip-path-Animation selbst ist günstig, aber der Browser muss während des Übergangs zwei vollständige Versionen der Seite zeichnen. Große, komplexe Seiten können Frames verlieren; die Dauer kurz halten und auf schwächeren Geräten testen.',
  interactionLabel: 'Zustandsübergang',
  trigger: 'Klick auf einen Umschalter für das Erscheinungsbild',
  techniques: ['View Transitions API', 'CSS clip-path', 'Animierte Kreismaske', 'Zwei gestapelte Ebenen mit je einem Erscheinungsbild'],
  parameters: {
    origin: {
      label: 'Ursprung',
      description: 'Wo der Kreis beginnt: am Umschalter, an der genauen Klickposition, in der Mitte oder in einer Ecke.',
      options: { button: 'Button', pointer: 'Zeiger', center: 'Mitte', corner: 'Ecke' },
    },
    direction: {
      label: 'Richtung',
      description: '„Wachsen“ lässt das neue Erscheinungsbild nach außen wachsen; „Schrumpfen“ zieht das alte zum Ursprung hin zusammen.',
      options: { expand: 'Wachsen', contract: 'Schrumpfen' },
    },
    duration: { label: 'Dauer', description: 'Wie lange der Kreis braucht, um die Oberfläche zu bedecken.' },
    easing: { label: 'Easing', description: 'Beschleunigungskurve des Kreisradius.' },
  },
  presets: {
    balanced: { name: 'Ausgewogen' },
    quick: { name: 'Schnell', description: 'Kurz und reaktionsschnell, für häufiges Umschalten.' },
    bloom: { name: 'Aus der Mitte', description: 'Ein langsamer Kreis aus der Bildschirmmitte.' },
    collapse: { name: 'Rückzug in die Ecke', description: 'Das alte Erscheinungsbild schrumpft in eine Ecke.' },
  },
  comparison: {
    baselineLabel: 'Sofortiger Wechsel',
    enhancedLabel: 'Kreisförmige Einblendung',
    description: 'Ohne Übergang ändert sich jede Farbe in einem einzigen Frame; die Einblendung macht den Wechsel räumlich und auf seine Ursache zurückführbar.',
  },
  instruction: 'Klicke auf den Umschalter für das Erscheinungsbild oben rechts in der Mini-App.',
  related: {
    'mask-reveal': 'Dieselbe Clipping-Technik, angewendet auf Inhalte statt auf ein Erscheinungsbild.',
    'shared-element-transition': 'Baut ebenfalls auf der View Transitions API für Übergänge innerhalb desselben Dokuments auf.',
    'icon-crossfade': 'Das Sonnen- und Mond-Icon im Umschalter wird meist überblendet, während das Erscheinungsbild wechselt.',
    'staged-focus': 'Eine weitere Art, Aufmerksamkeit durch gestaffelte, vom Ursprung ausgehende Bewegung zu lenken.',
  },
})
