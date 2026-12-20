import { definePatternTranslation } from '@/registry/localize'

export default definePatternTranslation({
  name: 'Kontextmenü',
  aliases: ['Rechtsklickmenü', 'Rechtsklick-Menü', 'Menü bei langem Drücken'],
  shortDescription: 'Ein Aktionsmenü, das sich am Zeiger öffnet, für das Objekt, das per Rechtsklick, Fokus oder langem Drücken gewählt wurde.',
  description:
    'Ein Kontextmenü bietet die Aktionen für ein Objekt genau dort an, wo gerade gearbeitet wird. Es öffnet sich per Sekundärklick, mit Umschalt+F10 oder der Menütaste oder per langem Drücken auf Touch-Geräten, wird am Zeiger platziert und umgeklappt, um im verfügbaren Bereich zu bleiben, und folgt dem Tastaturmodell für Menüs, samt Untermenü.',
  tags: ['Kontextmenü', 'Rechtsklick', 'contextmenu', 'Untermenü', 'Tastenkürzel-Hinweise', 'langes Drücken', 'Tastatur', 'Menü'],
  searchKeywords: [
    'Rechtsklick-Menü',
    'Menü an der Zeigerposition',
    'Menü per Rechtsklick öffnen',
    'Menü bei langem Drücken auf Touch-Geräten',
    'Kontextmenü mit Umschalt F10',
    'Menü klappt am Bildschirmrand um',
    'Menü mit Dateiaktionen',
    'Untermenü öffnet sich beim Hovern',
  ],
  performanceNote: 'Ein absolut positioniertes Element, animiert mit transform und opacity. Das Menü wird beim Öffnen einmal gemessen.',
  interactionLabel: 'Zeiger-Interaktion',
  trigger: 'Sekundärklick, Umschalt+F10 oder die Menütaste oder langes Drücken auf Touch-Geräten',
  techniques: ['contextmenu-Ereignis', 'Platzierung am Zeiger', 'Umklappen an Rändern', 'Roving Focus', 'Untermenü mit Hover-Absicht', 'Timer für langes Drücken'],
  parameters: {
    longPressMs: { label: 'Dauer für langes Drücken', description: 'Wie lange eine Berührung andauern muss, bevor sich das Menü öffnet.' },
    flipToFit: { label: 'An Rändern umklappen', description: 'Öffnet das Menü links vom oder über dem Zeiger, wenn es sonst über einen Rand des Fensters hinausragen würde.' },
    submenuDelay: { label: 'Verzögerung des Untermenüs', description: 'Hover-Dauer auf „Verschieben nach“, bevor sich das Untermenü öffnet.' },
    duration: { label: 'Animationsdauer', description: 'Länge des Öffnungsübergangs von Menü und Untermenü.' },
  },
  presets: {
    standard: { name: 'Standard' },
    'no-flip': { name: 'Ohne Randbehandlung', description: 'Das Menü wird am Zeiger platziert, auch wo es nicht passt.' },
    patient: { name: 'Geduldig (Touch)', description: 'Längeres Drücken und ein langsameres Untermenü.' },
    instant: { name: 'Sofort' },
  },
  comparison: {
    baselineLabel: 'Nur Symbolleiste',
    enhancedLabel: 'Kontextmenü',
    description: 'Ohne Kontextmenü liegen die Aktionen in einer Symbolleiste, die erst funktioniert, nachdem die Datei ausgewählt wurde; das Kontextmenü bringt sie an den Zeiger.',
  },
  instruction: 'Klicke mit der rechten Maustaste auf eine Datei, oder fokussiere eine und drücke Umschalt+F10. Probiere „Verschieben nach“ und die Pfeiltasten aus.',
  related: {
    'dropdown-menu': 'Dasselbe Tastaturmodell für Menüs, aber von einem Button aus geöffnet statt am Zeiger.',
    'origin-aware-menu': 'Sein Auftritt wächst aus dem Punkt der Interaktion heraus, wie bei einem Kontextmenü.',
    'swipe-actions': 'Der Touch-first-Weg zu Zeilenaktionen, wo kein Kontextmenü verfügbar ist.',
    'command-palette': 'Ein weiterer Weg zu denselben Befehlen, gesteuert per Tastatur.',
  },
})
