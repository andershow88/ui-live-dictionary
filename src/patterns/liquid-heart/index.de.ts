import { definePatternTranslation } from '@/registry/localize'

export default definePatternTranslation({
  aliases: ['Flüssiges Herz', 'Herz-Füllanimation', 'Like-Animation', 'Favoriten-Animation', 'Flüssiger Like-Button'],
  shortDescription: 'Ein Like-Button, dessen Herz sich mit einer welligen Flüssigkeit füllt, beim Drücken staucht und Partikel versprüht.',
  description:
    'Ein Like- oder Favoriten-Bedienelement, bei dem sich das Herz von unten mit einer Flüssigkeit füllt, deren Oberfläche eine wandernde Welle bildet und die auf die Herzform beschnitten ist. Der Button wird beim Drücken gestaucht und federt zurück, ein kleiner Partikelstoß strahlt nach außen, und der Zähler zählt hoch. Wird das Like entfernt, leert sich das Herz. Eine verspielte, belohnende Bestätigung für eine häufige Aktion.',
  tags: ['Like', 'Herz', 'Favorit', 'Flüssigkeit', 'Welle', 'SVG', 'clip-path', 'Partikel', 'Partikelstoß', 'Social'],
  searchKeywords: [
    'Like-Animation',
    'Herz',
    'Favoriten-Animation',
    'Herz füllt sich Animation',
    'Füllung mit Flüssigkeit',
    'Like-Button',
    'Twitter-Herz',
    'SVG-Füllung mit Welle',
  ],
  performanceNote:
    'Weniger als eine Sekunde lang wird pro Frame ein einziges kleines SVG aktualisiert, dazu kommen einige einmalige WAAPI-Animationen für die Partikel. Im Ruhezustand des Herzens läuft nichts.',
  interactionLabel: 'Zustandswechsel',
  trigger: 'Klick, Tippen oder Leertaste / Enter auf den Like-Button',
  techniques: ['SVG-clipPath', 'Animierter Wellenpfad', 'Stauchen und Strecken mit Feder', 'Partikelstoß', 'Rollender Zähler'],
  parameters: {
    fillDuration: { label: 'Fülldauer', description: 'Wie lange die Flüssigkeit braucht, um vom unteren zum oberen Rand des Herzens zu steigen.' },
    waveHeight: { label: 'Wellenhöhe', description: 'Amplitude der Flüssigkeitsoberfläche (in SVG-Einheiten; das Herz ist 24 Einheiten breit).' },
    particles: { label: 'Partikel', description: 'Anzahl der kleinen Punkte im Partikelstoß; 0 schaltet ihn ab.' },
    squash: { label: 'Stauchung beim Drücken', description: 'Wie stark der Button beim Drücken flacher wird und sich beim Loslassen streckt.' },
    color: { label: 'Farbe der Flüssigkeit', description: 'Die Farbe von Flüssigkeit, Kontur und Partikeln.' },
  },
  presets: {
    subtle: { name: 'Dezent', description: 'Schnelle, ruhige Füllung mit kleinem Partikelstoß.' },
    balanced: { name: 'Ausgewogen' },
    expressive: { name: 'Ausdrucksstark', description: 'Langsame, schwappende Füllung mit großem Partikelstoß.' },
    ocean: { name: 'Ozean', description: 'Derselbe Effekt in Blau.' },
  },
  comparison: {
    baselineLabel: 'Sofortiges Umschalten',
    enhancedLabel: 'Flüssige Füllung',
    description: 'Die einfache Variante tauscht ein Umrissherz sofort gegen ein gefülltes; die verbesserte Variante füllt, staucht und versprüht Partikel.',
  },
  instruction: 'Klicke auf das Herz, um den Beitrag zu liken, und klicke erneut, um das Like zu entfernen.',
  related: {
    'confirmation-pulse': 'Eine ruhigere Art, eine Favoriten- oder Speicheraktion zu bestätigen.',
    'toggle-squash': 'Nutzt dasselbe federgesteuerte Stauchen und Strecken an einem Umschalter.',
    'checkmark-draw': 'Eine weitere SVG-basierte Erfolgsbestätigung.',
    'icon-crossfade': 'Die einfachste Art, ein Icon zwischen zwei Zuständen zu wechseln.',
  },
})
