import { definePatternTranslation } from '@/registry/localize'

export default definePatternTranslation({
  aliases: ['Ziehbares Panel', 'Panel am unteren Rand', 'Raststufen', 'Einrastpunkte'],
  shortDescription: 'Eine Fläche am unteren Rand, die zwischen den Raststufen eingeklappt, halb offen und ganz offen gezogen wird.',
  description:
    'Ein Bottom Sheet hält ergänzende Inhalte am unteren Bildschirmrand bereit. Es folgt dem Finger eins zu eins, rastet beim Loslassen in der nächstgelegenen Raststufe ein (eingeklappt, halb oder ganz offen), wobei die Geschwindigkeit beim Loslassen mitentscheidet, dehnt sich über seine Grenzen hinaus nur gegen Widerstand und dunkelt den Inhalt dahinter ab, je höher es steigt. Der innere Inhalt scrollt nur, wenn das Sheet ganz geöffnet ist, und ein beschrifteter Griff-Button bietet Nutzern von Tastatur und assistiven Technologien dieselben Raststufen.',
  tags: ['Bottom Sheet', 'Raststufen', 'Snap Points', 'Ziehen', 'Feder', 'Gummiband', 'Abdunkelung', 'Mobil'],
  searchKeywords: [
    'Sheet, das auf halber und voller Höhe einrastet',
    'ziehbares Panel unten auf einer Karte',
    'Ziehgriff mit Einrastpunkten',
    'nach oben wischen, um ein Sheet zu vergrößern',
    'Sheet mit Schwung ganz öffnen',
    'Sheet, das sich dehnt, wenn man über das obere Ende hinauszieht',
  ],
  performanceNote:
    'Das Sheet wird mit einem einzigen transform bewegt und die Abdunkelung über opacity; beides wird während des Ziehens und der Federbewegung direkt ins DOM geschrieben. Der React-State ändert sich nur, wenn die Raststufe wechselt.',
  interactionLabel: 'Geste',
  trigger: 'Ziehen oder schnelles Wischen an Griff und Kopfzeile oder Drücken des Griff-Buttons und der Pfeiltasten',
  techniques: ['Raststufen (Snap Points)', 'Projektion der Geschwindigkeit', 'Gummiband-Effekt', 'Einschwingen mit Feder', 'Pointer Capture', 'Übergabe des Scrollens'],
  parameters: {
    peek: { label: 'Höhe eingeklappt', group: 'Raststufen', description: 'Höhe der untersten Raststufe als Anteil des Rahmens.' },
    half: { label: 'Höhe halb offen', group: 'Raststufen', description: 'Höhe der mittleren Raststufe.' },
    full: { label: 'Höhe ganz offen', group: 'Raststufen', description: 'Höhe der obersten Raststufe; sie lässt einen Streifen der Karte sichtbar.' },
    flick: {
      label: 'Schwung-Projektion',
      group: 'Geste',
      description: 'Wie weit die Geschwindigkeit beim Loslassen vorausberechnet wird, um die Raststufe zu wählen; bei 0 entscheidet nur die nächstgelegene Raststufe.',
    },
    stiffness: { label: 'Federsteifigkeit', group: 'Feder', description: 'Höhere Werte kommen schneller zur Ruhe und wirken straffer.' },
    damping: { label: 'Federdämpfung', group: 'Feder', description: 'Niedrigere Werte schießen vor dem Einschwingen über die Raststufe hinaus.' },
    scrim: { label: 'Stärke der Abdunkelung', description: 'Maximale Abdunkelung der Karte, wenn das Sheet ganz geöffnet ist.' },
  },
  presets: {
    standard: { name: 'Standard' },
    snappy: { name: 'Straff', description: 'Straffe Feder, kein sichtbares Überschwingen.' },
    bouncy: { name: 'Federnd', description: 'Weiche Feder, die leicht überschwingt.' },
    'no-projection': { name: 'Nur nächste Stufe', description: 'Ignoriert die Geschwindigkeit beim Loslassen: Nur die Position entscheidet.' },
    compact: { name: 'Kompakt', description: 'Niedrigere Raststufen, die mehr von der Karte sichtbar lassen.' },
  },
  comparison: {
    baselineLabel: 'Offen oder geschlossen',
    enhancedLabel: 'Raststufen + Ziehen',
    description: 'Die einfache Variante ist ein modales Sheet mit einer festen Höhe, das entweder offen oder geschlossen ist: Es lässt sich weder andeuten noch ziehen noch in der Größe ändern.',
  },
  instruction: 'Ziehe den Griff nach oben und lass los, wische schnell, oder fokussiere den Griff und drücke die Pfeiltasten.',
  related: {
    'rubber-band-overscroll': 'Dieselbe Widerstandskurve greift, wenn das Sheet über seine oberste oder unterste Raststufe hinausgezogen wird.',
    'swipe-actions': 'Ein weiteres Ziehen per Touch, eins zu eins, das beim Loslassen in Ruhepositionen einrastet.',
    'modal-dialog': 'Die einfache Variante hier ist ein modales Sheet; dieses Pattern teilt auf der obersten Raststufe dessen Regeln für Fokus und inert.',
    'side-drawer': 'Dasselbe Overlay, nur am seitlichen statt am unteren Rand verankert.',
    'drag-lift': 'Rückmeldung bei direkter Manipulation, während ein Element dem Zeiger folgt.',
  },
})
