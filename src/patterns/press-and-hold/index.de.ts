import { definePatternTranslation } from '@/registry/localize'

export default definePatternTranslation({
  aliases: ['Gedrückt halten zum Bestätigen', 'Halten zum Löschen', 'Bestätigung durch langes Drücken', 'Halte-Button', 'Gedrückt-halten-Button'],
  shortDescription: 'Ein Button, der erst auslöst, nachdem er gedrückt gehalten wurde, mit sichtbarem Fortschritt und Zurückspulen bei frühem Loslassen.',
  description:
    'Ein Bedienelement für bewusste Aktionen: Die Aktion läuft erst, wenn eine festgelegte Zeit lang gedrückt wird. Eine Fortschrittsanzeige füllt sich, solange das Drücken andauert; frühes Loslassen bricht ab und spult sie zurück, und nach Abschluss wechselt das Bedienelement in einen Erfolgszustand, bevor es sich zurücksetzt. So schützt es destruktive Aktionen ohne zusätzlichen Bestätigungsdialog.',
  tags: ['Halten', 'langes Drücken', 'Bestätigung', 'destruktiv', 'Fortschritt', 'Abbrechen', 'Button', 'Absicherung'],
  searchKeywords: [
    'zum Bestätigen gedrückt halten',
    'langes Drücken',
    'gedrückt halten',
    'zum Löschen gedrückt halten',
    'Button gedrückt halten zum Bestätigen',
    'versehentliches Löschen verhindern',
    'bestätigen ohne Dialog',
    'Fortschritt beim Gedrückthalten',
  ],
  performanceNote: 'Pro Frame wird ein einziger clip-path-Wert (oder Stroke-Offset) geschrieben, solange der Button gehalten wird oder zurückspult; in Ruhe läuft nichts.',
  interactionLabel: 'Geste',
  trigger: 'Den Button die volle Dauer gedrückt halten (Zeiger, Touch, Leertaste oder Enter)',
  techniques: ['Fortschritt aus der Drückdauer', 'Zurückspulen beim Abbruch', 'Füllung per clip-path', 'Halten mit Zeiger und Tastatur'],
  parameters: {
    holdDuration: { label: 'Haltedauer', description: 'Wie lange der Button gehalten werden muss, bevor die Aktion bestätigt ist.' },
    rewindDuration: { label: 'Dauer des Zurückspulens', description: 'Wie lange ein voller Fortschrittsbalken nach frühem Loslassen braucht, um sich zu leeren (0 setzt sofort zurück).' },
    indicator: {
      label: 'Fortschrittsanzeige',
      description: 'Die Füllung läuft über den Button; der Ring zeichnet einen kreisförmigen Fortschritt um das Icon.',
      options: { fill: 'Füllung', ring: 'Ring' },
    },
    pressScale: { label: 'Verkleinern beim Drücken', description: 'Verkleinert den Button leicht, solange er gehalten wird.' },
  },
  presets: {
    quick: { name: 'Schnell', description: 'Für Aktionen mit geringem Risiko.' },
    balanced: { name: 'Ausgewogen' },
    deliberate: { name: 'Bedacht', description: 'Für unumkehrbare Aktionen.' },
    ring: { name: 'Ring' },
  },
  comparison: {
    baselineLabel: 'Einfacher Klick',
    enhancedLabel: 'Gedrückt halten',
    description:
      'Die einfache Variante löscht beim ersten Klick, sodass schon ein versehentliches Drücken etwas zerstört; der andere Button verlangt ein anhaltendes Drücken, das sich abbrechen lässt.',
  },
  instruction: 'Halte den Button gedrückt, bis er sich gefüllt hat. Lass früher los, um abzubrechen.',
  related: {
    'button-to-progress': 'Verwandelt ebenfalls einen Button in eine Fortschrittsanzeige, die aber von einem Vorgang statt vom Drücken angetrieben wird.',
    'confirmation-pulse': 'Eine dezente Möglichkeit, die abgeschlossene Aktion danach zu bestätigen.',
    'checkmark-draw': 'Ein naheliegender Erfolgszustand für den Moment, in dem das Halten abgeschlossen ist.',
    'magnetic-button': 'Eine weitere Mikrointeraktion, die einen Button physisch auf den Zeiger reagieren lässt.',
    'context-menu': 'Auf Touchscreens öffnet langes Drücken mit dem Finger auch ein Kontextmenü.',
  },
})
