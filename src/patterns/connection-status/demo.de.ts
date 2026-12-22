import type { Dictionary } from '@/i18n'
import type { Keep } from '@/i18n/demo'

export default {
  // Notes
  'Q4 planning meeting': 'Q4-Planungsmeeting',
  'Edited 2 hours ago': 'Vor 2 Std. bearbeitet',
  'Customer interview summary': 'Zusammenfassung Kundeninterview',
  'Edited yesterday': 'Gestern bearbeitet',
  'Launch checklist draft': 'Entwurf der Launch-Checkliste',
  'Edited Monday': 'Am Montag bearbeitet',
  'Star {title}': '{title} mit Stern markieren',

  // App
  'Project Notes': 'Projektnotizen',
  'Simulated connectivity: no real network is used.': 'Simulierte Verbindung: Es wird kein echtes Netzwerk verwendet.',
  'Simulate offline': 'Offline simulieren',
  'Share link': 'Link teilen',
  'Export PDF': 'PDF exportieren',
  'Needs a connection.': 'Erfordert eine Verbindung.',

  // Banner
  'You’re offline. Changes will sync when you reconnect.': 'Du bist offline. Sync erfolgt, sobald du wieder online bist.',
  'Reconnecting… attempt {attempt}': 'Wird neu verbunden… Versuch {attempt}',
  'Still can’t reach the server. Retrying in {time} (attempt {next}).': 'Server weiterhin nicht erreichbar. Neuer Versuch in {time} (Versuch {next}).',
  'Back online · {count} change synced': 'Wieder online · {count} Änderung synchronisiert',
  'Back online · {count} changes synced': 'Wieder online · {count} Änderungen synchronisiert',
  '{count} queued': '{count} ausstehend',

  // Script
  Online: 'Online',
  'Everything works while the connection is up': 'Alles funktioniert, solange die Verbindung steht',
  Offline: 'Offline',
  'The connection drops, and nothing tells the user': 'Die Verbindung bricht ab, und nichts weist darauf hin',
  'The connection drops: a banner explains what that means': 'Die Verbindung bricht ab: Ein Banner erklärt, was das bedeutet',
  'No banner, no indicator: the app looks exactly the same': 'Kein Banner, keine Anzeige: Die App sieht genauso aus wie vorher',
  'The banner says what happens next, without blaming the user': 'Das Banner sagt, was als Nächstes passiert, ohne jemandem die Schuld zu geben',
  Queue: 'Warteschlange',
  'Edits look saved, but they only exist on this screen': 'Änderungen wirken gespeichert, existieren aber nur auf diesem Bildschirm',
  'Edits are kept locally and counted': 'Änderungen werden lokal behalten und gezählt',
  'Share link still looks available, but it can only fail': '„Link teilen“ wirkt noch verfügbar, kann aber nur fehlschlagen',
  'Network-dependent actions are disabled, with a reason': 'Aktionen, die das Netzwerk brauchen, sind deaktiviert, mit Begründung',
  Reconnect: 'Neu verbinden',
  'Back online: the offline edits are silently gone': 'Wieder online: Die Offline-Änderungen sind stillschweigend weg',
  'On reconnect the queued edits are sent at once': 'Beim Neuverbinden werden die gesammelten Änderungen sofort gesendet',
  'On reconnect the app retries with growing delays': 'Beim Neuverbinden versucht es die App in wachsenden Abständen erneut',
  Synced: 'Synchronisiert',
  'The stars have reverted without a word': 'Die Sterne sind kommentarlos zurückgesprungen',
  'The result is confirmed, then the banner steps aside': 'Das Ergebnis wird bestätigt, dann tritt das Banner zur Seite',
} satisfies Dictionary

export const keep: Keep = []
