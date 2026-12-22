import type { Dictionary } from '@/i18n'
import type { Keep } from '@/i18n/demo'

export default {
  // Toast types (the action buttons' hints)
  Success: 'Erfolg',
  Info: 'Info',
  Warning: 'Warnung',
  Error: 'Fehler',

  // Messages
  'Changes saved successfully': 'Änderungen gespeichert',
  'Design System.fig was synced to all devices.': 'Design System.fig wurde auf allen Geräten synchronisiert.',
  'Your export is ready': 'Dein Export ist fertig',
  'Monthly Report.pdf is ready to download.': 'Monthly Report.pdf steht zum Download bereit.',
  'Update available': 'Update verfügbar',
  'Version 2.4 includes performance improvements.': 'Version 2.4 enthält Leistungsverbesserungen.',
  'Connection lost': 'Verbindung unterbrochen',
  'Changes will sync when you are back online.': 'Sync erfolgt, sobald du wieder online bist.',
  'Connection restored': 'Verbindung wiederhergestellt',
  'All pending changes were synced.': 'Alle ausstehenden Änderungen wurden synchronisiert.',

  // Action buttons: full label on the stage, one word on the card
  'Save changes': 'Änderungen speichern',
  'Export report': 'Bericht exportieren',
  'Check for updates': 'Nach Updates suchen',
  'Go offline': 'Offline gehen',
  Save: 'Speichern',
  Export: 'Export',
  Check: 'Prüfen',
  Go: 'Offline',

  'Last edited 2 hours ago': 'Zuletzt bearbeitet vor 2 Stunden',
  Notifications: 'Benachrichtigungen',
  'Dismiss: {title}': 'Schließen: {title}',

  // Step Through
  'First toast': 'Erster Toast',
  'An action completes and a toast slides in from below. It carries a type icon, a short message and a countdown bar.':
    'Eine Aktion ist abgeschlossen, und ein Toast gleitet von unten herein. Er trägt ein Typ-Icon, eine kurze Meldung und einen Countdown-Balken.',
  Depth: 'Tiefe',
  'Newer toasts arrive in front. Older ones move up by a small offset and shrink a little, so the stack reads as ordered by time.':
    'Neuere Toasts kommen nach vorn. Ältere rücken um einen kleinen Versatz nach oben und werden etwas kleiner, sodass der Stapel zeitlich geordnet wirkt.',
  'Hover expansion': 'Auffächern beim Hovern',
  'While the pointer (or focus) is on the stack, the toasts spread out at full size and every countdown pauses, so nothing expires while it is being read.':
    'Solange der Zeiger (oder der Fokus) auf dem Stapel ist, fächern sich die Toasts in voller Größe auf, und jeder Countdown pausiert, sodass nichts abläuft, während es gelesen wird.',
  Dismissal: 'Schließen',
  'A toast can be closed with its button or swiped away. It leaves sideways and the toasts behind it move forward.':
    'Ein Toast lässt sich mit seinem Button schließen oder wegwischen. Er verschwindet seitlich, und die Toasts dahinter rücken nach vorn.',
  Expiry: 'Ablauf',
  'Unattended toasts expire when their countdown ends, oldest first, and the stack settles back to fewer items.':
    'Unbeachtete Toasts laufen ab, wenn ihr Countdown endet, die ältesten zuerst, und der Stapel schrumpft wieder auf weniger Einträge.',

  // Script
  Notify: 'Benachrichtigen',
  'Each new notification replaces the previous one': 'Jede neue Benachrichtigung ersetzt die vorherige',
  'Only the latest message survives: the save confirmation and the export message were replaced before they could be read':
    'Nur die letzte Meldung bleibt: Die Bestätigung des Speicherns und die Export-Meldung wurden ersetzt, bevor man sie lesen konnte',
  'Actions trigger notifications': 'Aktionen lösen Benachrichtigungen aus',
  Stack: 'Stapel',
  'New toasts arrive in front; older ones recede behind': 'Neue Toasts kommen nach vorn; ältere rücken nach hinten',
  'Older toasts peek out behind the newest, each a little higher': 'Ältere Toasts schauen hinter dem neuesten hervor, jeder ein Stück höher',
  'Older toasts peek out behind the newest, smaller and offset': 'Ältere Toasts schauen kleiner und versetzt hinter dem neuesten hervor',
  Expand: 'Auffächern',
  Hover: 'Hovern',
  'Without the expansion, hovering changes nothing: the countdowns run on': 'Ohne das Auffächern ändert Hovern nichts: Die Countdowns laufen weiter',
  'Hover expands the stack and pauses every timer': 'Hovern fächert den Stapel auf und pausiert jeden Timer',
  'The countdown bars stop while the stack is hovered, so nothing expires while it is being read':
    'Die Countdown-Balken stehen still, solange der Zeiger auf dem Stapel ist, sodass nichts abläuft, während es gelesen wird',
  Dismiss: 'Schließen',
  'A swipe or the close button dismisses a toast': 'Wischen oder der Schließen-Button schließt einen Toast',
  Expire: 'Ablaufen',
  'Left alone, toasts expire when their countdown ends': 'Unbeachtet laufen Toasts ab, sobald ihr Countdown endet',
} satisfies Dictionary

/** The file name of the sample document. */
export const keep: Keep = ['Design System.fig']
