import type { Dictionary } from '@/i18n'
import type { Keep } from '@/i18n/demo'

export default {
  Network: 'Netzwerk',
  'Data & sync': 'Daten & Synchronisierung',
  // The labels are shown on the card as well: short forms so they do not get cut off.
  'Sync over cellular': 'Sync über Mobilfunk',
  'Use mobile data when Wi-Fi is unavailable': 'Mobile Daten nutzen, wenn kein WLAN verfügbar ist',
  'Background refresh': 'Hintergrund-Update',
  'Update content while the app is closed': 'Inhalte aktualisieren, während die App geschlossen ist',
  'Low data mode': 'Datensparmodus',
  'Pause automatic downloads and previews': 'Automatische Downloads und Vorschauen pausieren',

  // Script
  'Switch on': 'Einschalten',
  'Turning a switch on': 'Ein Schalter wird eingeschaltet',
  'The thumb stretches along its direction of travel while it moves fast': 'Der Knopf streckt sich in Bewegungsrichtung, solange er sich schnell bewegt',
  'The track colour follows the thumb': 'Die Farbe der Bahn folgt dem Knopf',
  'The track colour follows, and a quick squash marks the landing': 'Die Farbe der Bahn folgt, und ein kurzes Stauchen markiert die Landung',
  'Switch off': 'Ausschalten',
  'Turning a switch off reverses the motion': 'Beim Ausschalten läuft die Bewegung umgekehrt ab',
  Keyboard: 'Tastatur',
  'Keyboard: focus the switch and press Space': 'Tastatur: Fokussiere den Schalter und drücke die Leertaste',
  'The thumb slides at constant speed and keeps its shape': 'Der Knopf gleitet mit gleichbleibender Geschwindigkeit und behält seine Form',
  'The same plain slide for keyboard activation': 'Dasselbe schlichte Gleiten auch per Tastatur',
  'Toggling again mid-flight simply turns the slide around': 'Erneutes Umschalten mitten in der Bewegung kehrt das Gleiten einfach um',
  'The same spring runs for keyboard activation': 'Bei Aktivierung per Tastatur läuft dieselbe Feder',
  'Rapid toggling': 'Schnelles Umschalten',
  'Toggling again mid-flight retargets the spring': 'Erneutes Umschalten mitten in der Bewegung gibt der Feder ein neues Ziel',
} satisfies Dictionary

export const keep: Keep = []
