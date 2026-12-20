import { definePatternTranslation } from '@/registry/localize'

export default definePatternTranslation({
  aliases: ['Menü mit Ursprung am Auslöser', 'Menü wächst aus dem Button', 'Popover-Animation mit Ursprung', 'Kontextmenü-Animation'],
  shortDescription: 'Ein Menü skaliert und blendet vom Punkt seines Auslösers aus ein, und der Ursprung folgt der Platzierung.',
  description:
    'Das Menü öffnet sich aus dem Element, das es ausgelöst hat: transform-origin wird auf die Seite des Menüs gesetzt, die dem Auslöser zugewandt ist, sodass die Fläche aus dem Button herauszuwachsen scheint. Ist nicht genug Platz, klappt das Menü auf die andere Seite oder wechselt die Ausrichtung, und der Ursprung wechselt mit.',
  tags: ['Menü', 'Popover', 'transform-origin', 'Skalierung', 'Platzierung', 'Umklappen', 'Anker', 'Dropdown'],
  searchKeywords: [
    'Ursprung des Menüs',
    'transform-origin',
    'Popover-Animation',
    'Kontextmenü-Animation',
    'Menü wächst aus dem Button',
    'Menü skaliert vom Auslöser aus',
    'Popover klappt um',
    'Ursprung der Dropdown-Animation',
  ],
  performanceNote:
    'Nur transform und opacity werden animiert, beide gut für den Compositor geeignet. Die Platzierung wird einmal beim Öffnen des Menüs aus den Rechtecken von Auslöser und Container berechnet.',
  interactionLabel: 'Zustandswechsel',
  trigger: 'Öffnen eines Menüs über einen Auslöser-Button',
  techniques: ['transform-origin aus der Geometrie des Auslösers', 'Platzierung mit Kollisionserkennung (Umklappen)', 'Einblenden mit Skalierung'],
  parameters: {
    duration: { label: 'Dauer', description: 'Länge der Öffnungsanimation.' },
    easing: { label: 'Easing', description: 'Zeitkurve von Skalierung und Einblendung.' },
    startScale: { label: 'Startskalierung', description: 'Skalierung, aus der das Menü wächst; kleinere Werte machen den Ursprung deutlicher sichtbar.' },
    originMode: {
      label: 'Ursprungsmodus',
      description: 'Auslöser: Der Ursprung ist der Punkt des Menüs, der der Mitte des Auslösers am nächsten liegt. Ecke: die Ecke des Menüs, die dem Auslöser zugewandt ist.',
      options: { trigger: 'Auslöser', corner: 'Ecke' },
    },
    showOrigin: { label: 'Ursprungsmarkierung anzeigen', description: 'Zeichnet eine kleine Markierung am transform-origin, solange das Menü offen ist.' },
  },
  presets: {
    balanced: { name: 'Ausgewogen' },
    subtle: { name: 'Dezent', description: 'Kleine Änderung der Skalierung, leicht zu übersehen.' },
    expressive: { name: 'Ausdrucksstark', description: 'Großes, deutliches Wachsen aus dem Auslöser.' },
    snappy: { name: 'Zackig' },
  },
  comparison: {
    baselineLabel: 'Skaliert aus der Mitte',
    enhancedLabel: 'Ursprung am Auslöser',
    description:
      'Beide Menüs skalieren, blenden ein und klappen um, um im Bereich zu bleiben; nur der Ursprung unterscheidet sich. Das Menü mit dem Ursprung in der Mitte scheint an Ort und Stelle aufzutauchen, statt sich aus seinem Button zu entfalten.',
  },
  instruction: 'Öffne die Menüs aus jeder Ecke des Fensters.',
  related: {
    'dropdown-menu': 'Das vollständige, barrierefreie Menüverhalten, das dieser Übergang ausschmückt.',
    'shared-element-transition': 'Verbindet ebenfalls eine Fläche optisch mit dem Element, aus dem sie kam.',
    'staged-focus': 'Lenkt ebenfalls die Aufmerksamkeit mit einer Bewegung in mehreren Stufen auf eine Fläche.',
    'toast-stack': 'Eine weitere vorübergehende Fläche, deren Einblendrichtung ihre Herkunft vermittelt.',
    popover: 'An den Auslöser verankerter Inhalt, der umklappt oder sich verschiebt, um im sichtbaren Bereich zu bleiben.',
  },
})
