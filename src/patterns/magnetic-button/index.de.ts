import { definePatternTranslation } from '@/registry/localize'

export default definePatternTranslation({
  aliases: ['Magnetischer Button', 'Button folgt der Maus', 'Magnetischer Hover-Effekt', 'Magnetische Zeiger-Anziehung', 'Magnetischer Cursor-Effekt'],
  shortDescription: 'Ein Button, der sich leicht zum Zeiger hin bewegt, wenn dieser in die Nähe kommt, und danach zurückfedert.',
  description:
    'Innerhalb eines Aktivierungsradius um den Button wird seine visuelle Ebene um einen Bruchteil des Abstands zum Zeiger hin verschoben, begrenzt auf einen maximalen Versatz. Verlässt der Zeiger den Bereich, bringt eine Federanimation den Button in die Ruhelage zurück. Die klickbare Fläche selbst bewegt sich nicht.',
  tags: ['magnetisch', 'Hover', 'Zeiger', 'Feder', 'Nähe', 'Anziehung', 'Mauszeiger', 'Button'],
  searchKeywords: [
    'Button folgt der Maus',
    'Button folgt dem Mauszeiger',
    'Button bewegt sich zum Zeiger',
    'Button wird vom Mauszeiger angezogen',
    'klebender Hover-Effekt',
    'Button wird zur Maus gezogen',
  ],
  performanceNote:
    'Nur transform ändert sich, und zwar an der inneren Ebene des Buttons; der Compositor kann das ohne Layout oder Paint animieren. Die Verarbeitung des Zeigers besteht aus wenigen Rechenoperationen pro Ereignis.',
  interactionLabel: 'Zeiger-Interaktion',
  trigger: 'Zeigerbewegung innerhalb eines Aktivierungsradius um den Button',
  techniques: ['Abstandsbasierte Anziehung', 'Federanimation', 'CSS transform', 'Pointer Events'],
  parameters: {
    strength: { label: 'Anziehungsstärke', description: 'Anteil des Zeigerversatzes, dem der Button folgt.' },
    radius: { label: 'Aktivierungsradius', description: 'Abstand vom Mittelpunkt des Buttons, ab dem die Anziehung einsetzt.' },
    distance: { label: 'Maximale Verschiebung', description: 'Obergrenze dafür, wie weit sich der Button bewegen kann.' },
    stiffness: { label: 'Federsteifigkeit', group: 'Feder', description: 'Eine höhere Steifigkeit zieht den Button stärker zu seinem Ziel.' },
    damping: { label: 'Federdämpfung', group: 'Feder', description: 'Eine höhere Dämpfung entzieht schneller Energie und verringert das Nachschwingen.' },
    labelParallax: { label: 'Parallaxe der Beschriftung', description: 'Bewegt die Beschriftung etwas weiter als den Button und erzeugt so einen Eindruck von Tiefe.' },
  },
  presets: {
    subtle: { name: 'Dezent', description: 'Kaum wahrnehmbar, für dichte Oberflächen.' },
    balanced: { name: 'Ausgewogen' },
    expressive: { name: 'Ausdrucksstark', description: 'Großer Weg mit weicher, federnder Rückkehr.' },
    snappy: { name: 'Zackig' },
  },
  comparison: {
    baselineLabel: 'Normaler Hover',
    enhancedLabel: 'Magnetisch',
    description: 'Ein herkömmlicher Hover-Zustand ändert nur die Farbe; die magnetische Variante reagiert zusätzlich auf Nähe und Position des Zeigers.',
  },
  instruction: 'Bewege den Zeiger rund um den Button.',
  related: {
    'pointer-spotlight': 'Bildet die Zeigerposition ebenfalls auf eine visuelle Reaktion ab, aber mit Licht statt mit Bewegung.',
    'tilt-card': 'Reagiert ebenfalls auf die Zeigerposition, aber mit Rotation statt Verschiebung.',
    'velocity-tilt': 'Reagiert auf die Geschwindigkeit der Zeigerbewegung statt auf die Position.',
    'hover-feedback': 'Die herkömmliche Hover-Gestaltung, auf der ein magnetischer Button aufbaut.',
    'custom-cursor': 'Oft kombiniert: ein eigener Zeiger, der an magnetischen Zielen einrastet.',
  },
})
