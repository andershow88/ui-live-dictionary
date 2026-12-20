import type { Dictionary } from '@/i18n'
import type { Keep } from '@/i18n/demo'

export default {
  // Mails
  'Design review notes': 'Notizen zum Design-Review',
  'Attached are the comments from today’s session…': 'Anbei die Kommentare aus der heutigen Sitzung…',
  'Weekly digest: 12 issues closed': 'Wochenbericht: 12 Issues erledigt',
  'Your team shipped more than last week. Highlights…': 'Dein Team hat mehr ausgeliefert als letzte Woche. Highlights…',
  'Re: Q1 roadmap': 'Re: Q1-Roadmap',
  'Thanks, that works for me. Let’s lock the scope…': 'Danke, das passt für mich. Lass uns den Umfang festlegen…',
  'PR #482 was merged': 'PR #482 wurde gemergt',
  'ui-live-dictionary: Add drag lift feedback…': 'ui-live-dictionary: Drag-Lift-Feedback ergänzen…',
  'Lunch on Thursday?': 'Mittagessen am Donnerstag?',
  'There’s a new place near the office. Are you in?': 'Es gibt ein neues Lokal beim Büro. Bist du dabei?',
  Yesterday: 'Gestern',
  Mon: 'Mo.',

  Mail: 'Mail',
  Inbox: 'Posteingang',
  '{count} unread': '{count} ungelesen',
  'Inbox zero. Nothing left to do.': 'Posteingang leer. Nichts mehr zu tun.',
  'Swipe a row, or focus it and press ← or →.': 'Wische über eine Zeile, oder fokussiere sie und drücke ← oder →.',
  '{from}: {subject}. {state}. Press the left or right arrow key for actions.': '{from}: {subject}. {state}. Drücke die Pfeiltaste nach links oder rechts für Aktionen.',
  'Read, pinned': 'Gelesen, angeheftet',
  'Unread, pinned': 'Ungelesen, angeheftet',

  // Actions and the messages they show
  Read: 'Gelesen',
  Unread: 'Ungelesen',
  Pin: 'Anheften',
  Unpin: 'Lösen',
  Archive: 'Archivieren',
  Delete: 'Löschen',
  Undo: 'Rückgängig',
  'Marked as read': 'Als gelesen markiert',
  'Marked as unread': 'Als ungelesen markiert',
  Pinned: 'Angeheftet',
  Unpinned: 'Nicht mehr angeheftet',
  'Archived “{subject}”': 'Archiviert: „{subject}“',
  'Deleted “{subject}”': 'Gelöscht: „{subject}“',

  // Script
  Reveal: 'Aufdecken',
  'Swipe a row left to reveal its trailing actions': 'Wische eine Zeile nach links, um die Aktionen am Zeilenende aufzudecken',
  'The row follows the finger one-to-one and snaps open at the reveal width': 'Die Zeile folgt dem Finger 1:1 und rastet in der Breite der Aktionen geöffnet ein',
  'Tap an action, or swipe back to close': 'Tippe auf eine Aktion oder wische zurück, um sie zu schließen',
  'Swipe right for leading actions: Mark as Read and Pin': 'Wische nach rechts für die Aktionen am Zeilenanfang: Als gelesen markieren und Anheften',
  'Pin is a toggle: the row stays in place and shows a pin icon': '„Anheften“ ist ein Umschalter: Die Zeile bleibt an ihrem Platz und zeigt ein Pin-Symbol',
  'Full swipe': 'Langes Wischen',
  'A long swipe past the threshold commits the first action': 'Langes Wischen über die Schwelle hinaus führt die erste Aktion aus',
  'Past the threshold the first action expands; releasing commits it': 'Hinter der Schwelle wird die erste Aktion breiter; Loslassen führt sie aus',
  'Reveal the trailing actions and tap Archive': 'Decke die Aktionen am Zeilenende auf und tippe auf „Archivieren“',
  'Every destructive action can be undone': 'Jede destruktive Aktion lässt sich rückgängig machen',
} satisfies Dictionary

export const keep: Keep = [
  // Senders: people's names and product names.
  'Maya Chen',
  'Linear',
  'Jonas Weber',
  'GitHub',
  'Priya Nair',
]
