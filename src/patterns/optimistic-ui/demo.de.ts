import type { Dictionary } from '@/i18n'
import type { Keep } from '@/i18n/demo'

export default {
  // Sample tasks
  'Draft launch announcement': 'Launch-Ankündigung entwerfen',
  'Book venue for kickoff': 'Ort für Kick-off buchen',
  'Order team swag': 'Team-Merch bestellen',

  // Task list
  'Launch checklist': 'Launch-Checkliste',
  '{done} of {total} done': '{done} von {total} erledigt',
  '{done} of {total} done · saving': '{done} von {total} erledigt · speichert',
  'New task': 'Neue Aufgabe',
  'Add a task': 'Aufgabe hinzufügen',
  'Adding…': 'Wird hinzugefügt…',
  Add: 'Hinzufügen',
  'Saving…': 'Wird gespeichert…',
  Retry: 'Erneut versuchen',
  'Discard {title}': '{title} verwerfen',

  // Errors
  'Couldn’t save this task.': 'Aufgabe konnte nicht gespeichert werden.',
  'Couldn’t add “{title}”. Try again.': '„{title}“ konnte nicht hinzugefügt werden. Versuche es noch einmal.',
  'Couldn’t update. The change was rolled back.': 'Aktualisierung fehlgeschlagen. Die Änderung wurde zurückgenommen.',
  'Couldn’t update “{title}”. Try again.': '„{title}“ konnte nicht aktualisiert werden. Versuche es noch einmal.',

  // Screen reader announcements
  'Saved: {title}': 'Gespeichert: {title}',
  'Couldn’t save {title}. Retry available.': '{title} konnte nicht gespeichert werden. Erneuter Versuch möglich.',
  'Couldn’t save {title}.': '{title} konnte nicht gespeichert werden.',
  'Completed: {title}': 'Erledigt: {title}',
  'Reopened: {title}': 'Wieder offen: {title}',
  'Couldn’t update {title}. The change was rolled back.': '{title} konnte nicht aktualisiert werden. Die Änderung wurde zurückgenommen.',

  // Request log
  'Request log': 'Anfrageprotokoll',
  'Simulated server · {latency} ms latency': 'Simulierter Server · {latency} ms Latenz',
  'No requests yet.': 'Noch keine Anfragen.',
  pending: 'ausstehend',
  confirmed: 'bestätigt',
  failed: 'fehlgeschlagen',
  'retry · ': 'Wiederholung · ',

  // Typed by the script
  'Review launch copy': 'Launch-Texte prüfen',
  'Send invitations': 'Einladungen verschicken',

  // Script
  'Pessimistic: nothing changes until the server answers': 'Pessimistisch: Nichts ändert sich, bis der Server antwortet',
  'The new task appears the moment you press Add': 'Die neue Aufgabe erscheint, sobald du auf „Hinzufügen“ drückst',
  'The button spins and the list stays unchanged while the request is in flight': 'Der Button dreht sich, und die Liste bleibt unverändert, solange die Anfrage unterwegs ist',
  'The row is dimmed with “Saving…”: it is applied locally, not yet confirmed': 'Die Zeile ist abgeblendet und zeigt „Wird gespeichert…“: lokal übernommen, noch nicht bestätigt',
  Complete: 'Erledigen',
  'Checking a task shows a spinner until the answer arrives': 'Das Abhaken einer Aufgabe zeigt einen Spinner, bis die Antwort eintrifft',
  'Completing a task is also applied immediately': 'Auch das Erledigen einer Aufgabe wird sofort übernommen',
  Failure: 'Fehlschlag',
  'A failure leaves the list as it was, with an error message': 'Ein Fehlschlag lässt die Liste, wie sie war, mit einer Fehlermeldung',
  'When the server rejects a change, the UI rolls back and offers Retry': 'Lehnt der Server eine Änderung ab, nimmt die Oberfläche sie zurück und bietet „Erneut versuchen“ an',
  'No request is rejected in this configuration': 'In dieser Konfiguration wird keine Anfrage abgelehnt',
  'The error appears only after the full wait': 'Der Fehler erscheint erst nach der vollen Wartezeit',
  'The failure is shown at the row it belongs to, with a way to recover': 'Der Fehlschlag erscheint an der Zeile, zu der er gehört, mit einem Weg, ihn zu beheben',
  'Retrying sends the request again': 'Ein erneuter Versuch sendet die Anfrage noch einmal',
} satisfies Dictionary

export const keep: Keep = [
  // Request lines of the simulated server (HTTP method, path and body, as code).
  /^POST \/tasks “.*”$/,
  /^PATCH \/tasks\/\S+ done=\S+$/,
]
