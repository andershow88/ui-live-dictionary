import { definePatternTranslation } from '@/registry/localize'

export default definePatternTranslation({
  aliases: ['Eigener Mauszeiger', 'Benutzerdefinierter Cursor', 'Zeiger-Verfolger', 'Magnetischer Zeiger', 'Animierter Mauszeiger', 'Kontextabhängiger Zeiger'],
  shortDescription: 'Ein eigener Zeiger, der dem Mauszeiger folgt und je nach Untergrund seine Form ändert, eine Beschriftung zeigt oder einrastet.',
  description:
    'Innerhalb eines festgelegten Bereichs wird der native Zeiger ausgeblendet und durch ein Element ersetzt, das ihm mit federnder Verzögerung folgt. Über Links wird es größer, über Medien zeigt es eine Beschriftung, an Icon-Buttons rastet es magnetisch ein, und beim Drücken schrumpft es. Der Effekt ist auf den Vorschaubereich beschränkt.',
  tags: ['Zeiger', 'Verfolger', 'Magnetisch', 'Hover', 'Mauszeiger', 'Feder', 'Formwandel', 'Beschriftung'],
  searchKeywords: [
    'Eigener Mauszeiger',
    'Zeiger-Verfolger',
    'Element folgt der Maus',
    'Zeiger ändert sich beim Hovern',
    'Zeiger zeigt Beschriftung zum Abspielen',
    'Zeiger haftet an Buttons',
    'Mauszeiger ersetzen',
    'Animierter Mauszeiger',
  ],
  performanceNote:
    'Der Verfolger ändert nur transform, Größe und Deckkraft; die Schleife läuft nur, solange er sich bewegt. Die Rechtecke der Ziele werden nur gelesen, wenn sich der Kontext ändert, was die Layoutkosten niedrig hält.',
  interactionLabel: 'Zeiger-Interaktion',
  trigger: 'Zeigerbewegung, Betreten interaktiver Elemente und Drücken',
  techniques: ['Verfolger mit Feder', 'Kontexterkennung über data-Attribute', 'Magnetisches Einrasten', 'Auf einen Bereich begrenztes cursor: none'],
  parameters: {
    cursorSize: { label: 'Zeigergröße', description: 'Durchmesser des Verfolgers in Ruhe.' },
    hoverScale: { label: 'Skalierung über Links', description: 'Wie stark der Zeiger über Links wächst.' },
    magneticStrength: { label: 'Magnetische Anziehung', description: 'Wie weit der Zeiger zur Mitte eines magnetischen Elements gezogen wird (0 = gar nicht, 1 = vollständig zentriert).' },
    stiffness: { label: 'Steifigkeit beim Folgen', group: 'Feder', description: 'Eine höhere Steifigkeit lässt den Verfolger dem Zeiger enger folgen.' },
    damping: { label: 'Dämpfung beim Folgen', group: 'Feder', description: 'Eine höhere Dämpfung verringert Überschwingen und Wackeln.' },
    showLabels: { label: 'Beschriftungen zeigen', description: 'Zeigt über Medien eine Textbeschriftung wie „Abspielen“ oder „Ansehen“.' },
  },
  presets: {
    tight: { name: 'Eng', description: 'Kaum Verzögerung.' },
    balanced: { name: 'Ausgewogen' },
    floaty: { name: 'Schwebend', description: 'Weiches, verzögertes Folgen.' },
    magnetic: { name: 'Magnetisch', description: 'Starkes Einrasten an Bedienelementen.' },
  },
  comparison: {
    baselineLabel: 'System-Zeiger',
    enhancedLabel: 'Eigener Zeiger',
    description: 'Der native Zeiger liefert keinen Kontext; der eigene Zeiger verändert sich je nachdem, worüber er sich befindet.',
  },
  instruction: 'Bewege den Zeiger über die Links, die Bilder und die runden Buttons und drücke die Maustaste.',
  related: {
    'magnetic-button': 'Das magnetische Einrasten hier ist das zeigerseitige Gegenstück zu einem Button, der sich zum Zeiger hin bewegt.',
    'hover-feedback': 'Die übliche Alternative: das Element verändern statt den Zeiger.',
    'pointer-spotlight': 'Ein weiterer visueller Effekt, der dem Zeiger folgt und die Fläche beleuchtet, statt den Zeiger zu ersetzen.',
    'tilt-card': 'Überträgt ebenfalls die Zeigerposition auf eine visuelle Reaktion.',
    'velocity-tilt': 'Reagiert auf die Geschwindigkeit des Zeigers statt auf seine Position.',
    'live-cursors': 'Die Zeiger anderer Personen auf einer gemeinsamen Fläche, beschriftet mit ihren Namen.',
  },
})
