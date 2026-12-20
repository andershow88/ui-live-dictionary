import { definePatternTranslation } from '@/registry/localize'

export default definePatternTranslation({
  aliases: ['Zeiger-Spotlight', 'Lichtschein am Zeiger', 'Mauslicht', 'Leuchten beim Hovern', 'Radialer Verlauf folgt der Maus'],
  shortDescription: 'Ein weicher, radialer Lichtschein, der dem Zeiger über eine Karte oder ein Raster aus Karten folgt.',
  description:
    'Ein radialer Verlauf wird innerhalb einer Fläche auf die Zeigerposition zentriert, die bei jeder Zeigerbewegung in CSS Custom Properties geschrieben wird. Radius, Intensität, Helligkeit und Abfall steuern das Licht; eine optionale maskierte Ebene lässt den Kartenrand leuchten.',
  tags: ['Spotlight', 'Leuchten', 'Radialer Verlauf', 'Zeiger', 'Hover', 'Karte', 'Licht', 'Custom Properties'],
  searchKeywords: [
    'Licht am Mauszeiger',
    'Spotlight am Zeiger',
    'Leuchten der Maus',
    'Radialer Verlauf folgt der Maus',
    'Licht folgt dem Zeiger',
    'Karte leuchtet beim Hovern',
    'Karten-Hover im Stil von Linear',
    'Taschenlampen-Effekt',
  ],
  performanceNote:
    'Bei jeder Zeigerbewegung wird für jede beleuchtete Karte ein radialer Verlauf neu gezeichnet. Für eine Handvoll Karten ist das günstig, sollte aber höchstens einmal pro Frame aktualisiert und nie mit Blur-Filtern kombiniert werden.',
  interactionLabel: 'Zeiger-Interaktion',
  trigger: 'Zeigerbewegung über einer Karte oder einem Raster aus Karten',
  techniques: ['Radialer Verlauf', 'CSS Custom Properties', 'Maskiertes Leuchten am Rand', 'Zeigerrelative Koordinaten'],
  parameters: {
    radius: { label: 'Radius', description: 'Größe des Lichtkreises um den Zeiger.' },
    intensity: { label: 'Intensität', description: 'Höchste Deckkraft des Lichts an der Zeigerposition.' },
    brightness: { label: 'Helligkeit', description: 'Wie viel Weiß in die Lichtfarbe gemischt wird; höhere Werte wirken heller und weniger gesättigt.' },
    falloff: { label: 'Abfall', description: 'Wie schnell das Licht zu seinem Rand hin abnimmt.', options: { soft: 'Weich', linear: 'Linear', sharp: 'Scharf' } },
    color: { label: 'Lichtfarbe', description: 'Die Grundfarbe des Lichts.' },
    borderGlow: { label: 'Leuchtender Rand', description: 'Lässt den 1 px breiten Kartenrand über eine maskierte Ebene leuchten.' },
  },
  presets: {
    subtle: { name: 'Dezent', description: 'Ein ruhiges Leuchten, das man eher spürt als sieht.' },
    balanced: { name: 'Ausgewogen' },
    spotlight: { name: 'Spotlight', description: 'Ein größeres, helleres Licht.' },
    torch: { name: 'Taschenlampe', description: 'Ein klarer Rand wie bei einer Taschenlampe.' },
  },
  comparison: {
    baselineLabel: 'Statische Karten',
    enhancedLabel: 'Zeiger-Spotlight',
    description: 'Ohne Spotlight reagiert das Raster nicht auf den Zeiger; mit ihm folgt das Licht dem Zeiger über die Kartenränder hinweg.',
  },
  instruction: 'Bewege den Zeiger über die Karten.',
  related: {
    'hover-feedback': 'Die üblichen Hover-Darstellungen, die dieser Effekt verfeinert.',
    'tilt-card': 'Ein weiterer Effekt auf Karten, der von der Zeigerposition abhängt; oft mit einer Lichtreflexion kombiniert.',
    'magnetic-button': 'Überträgt die Zeigerposition auf Bewegung statt auf Licht.',
    'custom-cursor': 'Ersetzt den Zeiger selbst, statt die Fläche zu beleuchten.',
  },
})
