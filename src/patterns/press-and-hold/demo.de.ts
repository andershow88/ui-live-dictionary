import type { Dictionary } from '@/i18n'
import type { Keep } from '@/i18n/demo'

export default {
  'Moved to trash': 'Im Papierkorb',
  '42 files · Edited 2 days ago': '42 Dateien · vor 2 Tagen geändert',
  'Project deleted': 'Projekt gelöscht',
  'Click once to delete — no protection against accidents': 'Ein Klick löscht – kein Schutz vor Versehen',
  'Keep holding…': 'Weiter halten…',
  'Released early — nothing was deleted': 'Zu früh losgelassen – nichts gelöscht',
  'Hold for {seconds} s to delete': 'Zum Löschen {seconds} s halten',
  'Hold to delete project': 'Halten, um Projekt zu löschen',
  'Delete project': 'Projekt löschen',

  // Script
  'Cancelled hold': 'Abgebrochenes Halten',
  'First press': 'Erster Druck',
  'Long press': 'Langer Druck',
  'A press on the button…': 'Ein Druck auf den Button…',
  'Nothing shows that this press is about to be final': 'Nichts zeigt, dass dieser Druck gleich endgültig ist',
  '…and letting go deletes the project': '…und beim Loslassen ist das Projekt gelöscht',
  'An accidental click would have done the same': 'Ein versehentlicher Klick hätte dasselbe bewirkt',
  'However long the press lasts, it makes no difference': 'Wie lange der Druck dauert, macht keinen Unterschied',
  'The first click is always the last word': 'Der erste Klick hat immer das letzte Wort',
  'Press and hold the button…': 'Halte den Button gedrückt…',
  'Progress fills for as long as the press continues': 'Der Fortschritt füllt sich, solange das Drücken andauert',
  '…releasing early cancels and rewinds': '…frühes Loslassen bricht ab und spult zurück',
  'Early release rewinds the progress — nothing is deleted': 'Frühes Loslassen spult den Fortschritt zurück – nichts wird gelöscht',
  'Completed hold': 'Vollständiges Halten',
  'Holding for the full duration confirms the action': 'Halten über die volle Dauer bestätigt die Aktion',
  'Completion switches to a clear success state': 'Am Ende wechselt der Button in einen klaren Erfolgszustand',
  Reset: 'Zurücksetzen',
  'The control resets for the next use': 'Das Bedienelement setzt sich für die nächste Verwendung zurück',
} satisfies Dictionary

export const keep: Keep = [
  // Sample project name.
  'Marketing Website',
]
