import type { Dictionary } from '@/i18n'
import type { Keep } from '@/i18n/demo'

export default {
  // Questions: full title, short title for the card, answer, short answer for the card
  'Can I change my plan later?': 'Kann ich meinen Tarif später ändern?',
  'Change my plan later?': 'Tarif später ändern?',
  'Yes. Upgrades apply immediately.': 'Ja. Upgrades gelten sofort.',
  'Yes. Upgrades take effect immediately and you are only charged the difference for the rest of the billing period. Downgrades apply at the start of the next period.':
    'Ja. Upgrades gelten sofort, und du zahlst für den Rest des Abrechnungszeitraums nur die Differenz. Downgrades gelten ab Beginn des nächsten Zeitraums.',
  'How does billing work for teams?': 'Wie funktioniert die Abrechnung für Teams?',
  'Billing for teams?': 'Abrechnung für Teams?',
  'Each active member is billed monthly.': 'Monatlich pro aktivem Mitglied.',
  'Each active member is billed monthly. Add or remove seats at any time in Workspace settings; the invoice reflects the change on the next cycle.':
    'Jedes aktive Mitglied wird monatlich abgerechnet. Plätze kannst du jederzeit in den Workspace-Einstellungen hinzufügen oder entfernen; die Rechnung berücksichtigt die Änderung im nächsten Zyklus.',
  'What happens to my data if I cancel?': 'Was passiert mit meinen Daten, wenn ich kündige?',
  'Data after cancelling?': 'Daten nach Kündigung?',
  'Read-only for 30 days, then deleted.': '30 Tage schreibgeschützt, dann gelöscht.',
  'Your workspace stays read-only for 30 days so you can export everything. After that it is permanently deleted.':
    'Dein Workspace bleibt 30 Tage schreibgeschützt, damit du alles exportieren kannst. Danach wird er endgültig gelöscht.',
  'Do you offer refunds?': 'Gibt es Rückerstattungen?',
  'Annual plans within 14 days.': 'Jahrestarife binnen 14 Tagen.',
  'Annual plans can be refunded within 14 days of purchase. Monthly plans are not refunded, but you can cancel before the next renewal.':
    'Jahrestarife können innerhalb von 14 Tagen nach dem Kauf erstattet werden. Monatstarife werden nicht erstattet, aber du kannst vor der nächsten Verlängerung kündigen.',

  Billing: 'Abrechnung',
  'Frequently asked questions': 'Häufig gestellte Fragen',
  'One section open at a time.': 'Immer nur ein Abschnitt geöffnet.',
  'Any number of sections can stay open.': 'Beliebig viele Abschnitte können geöffnet bleiben.',
  'Arrow keys move between headers.': 'Pfeiltasten wechseln zwischen den Überschriften.',

  // Script
  Open: 'Öffnen',
  'Select a question to reveal its answer': 'Wähle eine Frage aus, um ihre Antwort anzuzeigen',
  'The panel has its natural height at once': 'Das Panel hat sofort seine natürliche Höhe',
  'The panel grows to its natural height': 'Das Panel wächst auf seine natürliche Höhe',
  'The panel pops open, and everything below it jumps': 'Das Panel springt auf, und alles darunter springt mit',
  'The panel grows to its natural height while the chevron rotates': 'Das Panel wächst auf seine natürliche Höhe, während sich der Chevron dreht',
  Switch: 'Wechseln',
  Several: 'Mehrere',
  'Several sections can stay open at the same time': 'Mehrere Abschnitte können gleichzeitig offen bleiben',
  'In single mode, opening another section closes the first': 'Im Einzelmodus schließt das Öffnen eines weiteren Abschnitts den ersten',
  Keyboard: 'Tastatur',
  'Arrow keys move between headers, Enter or Space toggles': 'Pfeiltasten wechseln zwischen den Überschriften, Enter oder Leertaste klappt auf und zu',
  'Each header is a button with aria-expanded and aria-controls': 'Jede Überschrift ist ein Button mit aria-expanded und aria-controls',
} satisfies Dictionary

export const keep: Keep = []
