import { definePatternTranslation } from '@/registry/localize'

export default definePatternTranslation({
  aliases: ['Verankertes Popover', 'Popup-Panel', 'Schwebendes Panel', 'Aufklapp-Panel'],
  shortDescription: 'Ein nicht modales Panel am Auslöser, das umklappt und sich verschiebt, um sichtbar zu bleiben, und sich per Light Dismiss schließen lässt.',
  description:
    'Ein Popover ist eine kleine, nicht modale Fläche, die sich neben dem Bedienelement öffnet, das es ausgelöst hat. Es wird relativ zum Auslöser mit einem Pfeil positioniert, klappt auf die gegenüberliegende Seite um oder verschiebt sich entlang des Rands, wenn es sonst abgeschnitten würde, schließt mit Esc oder einem Klick daneben (Light Dismiss), setzt beim Öffnen den Fokus hinein und gibt ihn beim Schließen an den Auslöser zurück.',
  tags: ['Popover', 'Anker', 'Pfeil', 'Umklappen', 'Verschieben', 'Light Dismiss', 'nicht modal', 'aria-expanded'],
  searchKeywords: [
    'Panel, das sich neben einem Button öffnet',
    'Popup mit Pfeil, am Auslöser verankert',
    'Popover klappt um, wenn kein Platz ist',
    'Popup beim Klick daneben schließen',
    'Popover bleibt im Fenster',
    'Teilen-Menü, das sich unter einem Button öffnet',
  ],
  performanceNote: 'Die Platzierung wird beim Öffnen einmal aus den Rechtecken von Auslöser und Container gemessen; der Auftritt animiert nur opacity und transform.',
  interactionLabel: 'Zustandswechsel',
  trigger: 'Aktivieren eines Buttons mit aria-expanded, etwa „Teilen“ oder „Kommentar“',
  techniques: ['Verankerte Positionierung', 'Kollisionsbehandlung durch Umklappen und Verschieben', 'Light Dismiss', 'Fokusrückgabe', 'aria-expanded / aria-controls'],
  parameters: {
    placement: {
      label: 'Bevorzugte Seite',
      description: 'Die Seite des Auslösers, die das Popover zuerst versucht.',
      options: { bottom: 'Unten', top: 'Oben', right: 'Rechts', left: 'Links' },
    },
    gap: { label: 'Abstand zum Auslöser', description: 'Abstand zwischen Auslöser und Popover (in diesem Abstand sitzt der Pfeil).' },
    margin: { label: 'Randabstand', description: 'Mindestabstand, den das Popover zum Fensterrand hält.' },
    arrow: { label: 'Pfeil', description: 'Zeigt einen Pfeil, der auch nach dem Verschieben des Popovers auf den Auslöser zeigt.' },
    flip: { label: 'Umklappen', description: 'Öffnet auf der gegenüberliegenden Seite, wenn die bevorzugte Seite zu wenig Platz hat.' },
    shift: { label: 'Verschieben', description: 'Schiebt das Popover entlang des Rands, sodass es innerhalb des Fensters bleibt.' },
  },
  presets: {
    standard: { name: 'Standard' },
    top: { name: 'Bevorzugt oben', description: 'Versucht es zuerst oberhalb des Auslösers.' },
    side: { name: 'Seitliches Popover', description: 'Öffnet neben dem Auslöser und klappt horizontal um.' },
    tight: { name: 'Eng', description: 'Kleinerer Abstand zum Auslöser und zum Rand.' },
    'no-collision': { name: 'Ohne Kollisionsbehandlung', description: 'Umklappen und Verschieben aus: Das Popover kann abgeschnitten werden.' },
  },
  comparison: {
    baselineLabel: 'Ignoriert den Rand',
    enhancedLabel: 'Umklappen + Verschieben',
    description:
      'Die einfache Variante öffnet sich immer unterhalb des Auslösers, bündig mit seiner linken Kante, und wird daher nahe dem Fensterrand abgeschnitten. Außerdem hat sie keinen Pfeil und schließt weder mit Esc noch per Klick daneben.',
  },
  instruction: 'Öffne „Teilen“ und „Kommentar“ und schließe sie dann mit Esc oder per Klick daneben.',
  related: {
    'dropdown-menu': 'Ein Menü ist ein Popover mit Menü-Semantik und Roving Focus.',
    'origin-aware-menu': 'Nutzt dieselbe Platzierung relativ zum Auslöser, mit einem transform-origin, der dem Auslöser folgt.',
    tooltip: 'Die Variante für Hover und Fokus: nicht interaktiv, verankert und mit Esc schließbar.',
    'hover-card': 'Eine reichhaltigere Vorschau, die sich bei Hover oder Fokus statt per Klick öffnet.',
    'modal-dialog': 'Die modale Alternative, wenn die Seite dahinter nicht bedienbar sein darf.',
  },
})
