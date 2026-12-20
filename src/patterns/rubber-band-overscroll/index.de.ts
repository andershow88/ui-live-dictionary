import { definePatternTranslation } from '@/registry/localize'

export default definePatternTranslation({
  aliases: ['Gummiband-Effekt', 'Elastisches Scrollen', 'Elastischer Overscroll', 'Abprallen beim Scrollen', 'Zieh-Widerstand'],
  shortDescription: 'Ziehen über das Ende des Inhalts hinaus trifft auf wachsenden Widerstand; beim Loslassen federt der Inhalt zurück.',
  description:
    'Wird eine gescrollte Liste über ihr erstes oder letztes Element hinaus gezogen, bewegt sich der Inhalt weiter, aber mit zunehmendem Widerstand, sodass sich die zurückgelegte Strecke einem Grenzwert nähert. Beim Loslassen bringt eine Feder ihn an die Grenze zurück. Schwung, der auf einen Rand trifft, wird zu einem kleinen, gedämpften Abprallen statt zu einem harten Stopp.',
  tags: ['Gummiband', 'Overscroll', 'Elastisch', 'Abprallen', 'Widerstand', 'Feder', 'Schwung', 'Scrollen', 'Grenze', 'Ziehen'],
  searchKeywords: [
    'Gummiband',
    'Overscroll',
    'elastisches Scrollen',
    'Scrollen mit Abprallen',
    'Abprallen am Ende einer Liste',
    'elastischer Widerstand beim Ziehen',
    'über den Rand hinaus ziehen',
    'iOS-Scroll-Bounce',
    'Overscroll-Effekt',
  ],
  performanceNote:
    'Ein einziges Inhaltselement wird bei Zeiger- und Frame-Updates per transform verschoben; die Frame-Schleife läuft nur, solange Schwung oder die Feder aktiv ist.',
  interactionLabel: 'Scroll-Interaktion',
  trigger: 'Ziehen oder Scrollen mit dem Mausrad über das erste oder letzte Element hinaus',
  techniques: ['Widerstandsfunktion', 'Zurückfedern', 'Scrollen mit Schwung', 'Pointer Capture', 'Mausrad-Verarbeitung', 'Geschwindigkeitsmessung'],
  parameters: {
    resistance: { label: 'Widerstandskoeffizient', description: 'Die Konstante c in der Widerstandsformel; höhere Werte lassen den Inhalt dem Finger weiter folgen.' },
    maxOverscroll: { label: 'Maximaler Overscroll', description: 'Die Strecke d, die der Inhalt nie überschreitet, egal wie weit sich der Finger bewegt.' },
    stiffness: { label: 'Federsteifigkeit', group: 'Zurückfedern', description: 'Wie stark der Inhalt an die Grenze zurückgezogen wird.' },
    damping: { label: 'Federdämpfung', group: 'Zurückfedern', description: 'Geringere Dämpfung lässt den Inhalt abprallen, bevor er zur Ruhe kommt.' },
    friction: {
      label: 'Reibung des Schwungs',
      group: 'Zurückfedern',
      description: 'Wie schnell ein schnelles Wischen abbremst; niedrigere Werte gleiten weiter und treffen härter auf den Rand.',
    },
  },
  presets: {
    'ios-like': { name: 'Ausgewogen', description: 'Mäßiger Widerstand mit einem kurzen, gedämpften Abprallen.' },
    tight: { name: 'Straff', description: 'Starker Widerstand und eine schnelle Rückkehr.' },
    loose: { name: 'Locker', description: 'Der Inhalt folgt dem Finger weiter.' },
    bouncy: { name: 'Federnd' },
  },
  comparison: {
    baselineLabel: 'Harter Stopp',
    enhancedLabel: 'Gummiband',
    description: 'Ein harter Stopp beendet jede Bewegung an der Grenze; die elastische Variante leistet zunehmend Widerstand und federt zurück.',
  },
  instruction: 'Ziehe die Liste über ihren oberen oder unteren Rand hinaus oder scrolle mit dem Mausrad.',
  related: {
    'smooth-scrolling': 'Eine weitere Möglichkeit, Scrollen physisch und kontinuierlich wirken zu lassen.',
    'swipe-actions': 'Nutzt dieselbe Idee des Widerstands, wenn eine Zeile weiter gezogen wird, als ihre Aktionen breit sind.',
    'drag-lift': 'Teilt Pointer Capture und das federbasierte Verhalten beim Loslassen.',
    'cover-flow': 'Ein per Ziehen gesteuertes Karussell, das ebenfalls abhängig von der Geschwindigkeit einrastet.',
    'pull-to-refresh': 'Overscroll mit einer Aufgabe: Ziehen über den oberen Rand hinaus löst eine Aktualisierung aus.',
    'bottom-sheet': 'Ein Sheet, das sich mit Widerstand dehnt, wenn es über seine höchste Raststufe hinaus gezogen wird.',
  },
})
