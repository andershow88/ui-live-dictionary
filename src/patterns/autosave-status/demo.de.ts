import type { Dictionary } from '@/i18n'
import type { Keep } from '@/i18n/demo'

export default {
  // The plain side of the comparison
  'Nothing is saved until somebody presses Save': 'Nichts ist gespeichert, bis jemand auf „Speichern“ drückt',
  'Was it saved? Nothing says so': 'Wurde gespeichert? Nichts sagt es',
  'Without a connection, Save looks exactly the same': 'Ohne Verbindung sieht das Speichern genauso aus',
  'It has failed, and nobody is told': 'Es ist fehlgeschlagen, und niemand erfährt es',
  // Document
  'Goals for Q4\n\n- Launch the new onboarding flow\n- Review the support backlog with the team\n- Confirm the hiring plan for design':
    'Ziele für Q4\n\n- Neuen Onboarding-Ablauf einführen\n- Support-Rückstand mit dem Team durchgehen\n- Einstellungsplan für Design bestätigen',
  'Q4 Planning Notes': 'Q4-Planungsnotizen',
  'Document text': 'Dokumenttext',
  Save: 'Speichern',

  // Status (short: it shares the header with the title, also on the card)
  'Saved · just now': 'Gespeichert · soeben',
  'All changes saved': 'Alles gespeichert',
  'Unsaved changes': 'Nicht gespeichert',
  'Saving…': 'Wird gespeichert…',
  'Couldn’t save': 'Speichern fehlgeschlagen',
  'Offline — changes kept on this device': 'Offline – Änderungen bleiben lokal',
  Offline: 'Offline',
  Retry: 'Erneut versuchen',
  'in {remaining}s': 'in {remaining} s',

  // Screen reader announcements
  'You are offline. Changes are kept on this device.': 'Du bist offline. Deine Änderungen bleiben auf diesem Gerät.',
  'You are offline.': 'Du bist offline.',
  'Could not save changes. Retrying in {count} second.': 'Änderungen konnten nicht gespeichert werden. Neuer Versuch in {count} Sekunde.',
  'Could not save changes. Retrying in {count} seconds.': 'Änderungen konnten nicht gespeichert werden. Neuer Versuch in {count} Sekunden.',
  'Back online. All changes saved.': 'Wieder online. Alle Änderungen gespeichert.',
  'All changes saved.': 'Alle Änderungen gespeichert.',
  'Back online.': 'Wieder online.',

  // Simulated conditions
  'Simulate conditions (no real network is used)': 'Bedingungen simulieren (es wird kein echtes Netzwerk verwendet)',
  Simulate: 'Simulieren',
  'Server error': 'Serverfehler',

  // Typed by the script
  '\n- Draft the budget table': '\n- Budgettabelle entwerfen',
  '\n- Ask finance to review': '\n- Finanzabteilung um Prüfung bitten',
  '\n- Draft the budget': '\n- Budget entwerfen',
  '\n- Ask finance': '\n- Finanzteam fragen',
  '\n- Assign owners': '\n- Verantwortliche festlegen',

  // Script
  'Typing is saved after a short pause': 'Getippter Text wird nach einer kurzen Pause gespeichert',
  '“Saving…” appears only after typing pauses, then “Saved”': '„Wird gespeichert…“ erscheint erst, wenn das Tippen pausiert, danach „Gespeichert“',
  'Offline: changes are kept on the device and saved on reconnect': 'Offline: Änderungen bleiben auf dem Gerät und werden gespeichert, sobald die Verbindung zurück ist',
  'The status says exactly what is happening to the edits': 'Der Status sagt genau, was mit den Änderungen passiert',
  Failure: 'Fehlschlag',
  'A failed save offers Retry and also retries with back-off': 'Schlägt das Speichern fehl, gibt es „Erneut versuchen“, und es wird zusätzlich in wachsenden Abständen wiederholt',
} satisfies Dictionary

export const keep: Keep = [
  // The document text (translated above): the field shows it with its line breaks, which the check reads as spaces.
  /^Ziele für Q4 - Neuen Onboarding-Ablauf einführen - /,
]
