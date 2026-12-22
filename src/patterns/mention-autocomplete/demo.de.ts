import type { Dictionary } from '@/i18n'
import type { Keep } from '@/i18n/demo'

export default {
  // The plain side of the comparison
  'The name is typed by hand, letter by letter': 'Der Name wird von Hand getippt, Buchstabe für Buchstabe',
  'To the application it is ordinary text': 'Für die Anwendung ist er gewöhnlicher Text',
  'Does this person exist? Will they be told? Nothing says so': 'Gibt es diese Person? Erfährt sie davon? Nichts sagt es',
  // Roles of the sample teammates (German tech teams often keep some titles in English)
  'Product Designer': 'Produktdesignerin',
  'Engineering Manager': 'Engineering Manager',
  'Staff Engineer': 'Staff Engineer',
  'Data Analyst': 'Datenanalyst',
  'Support Lead': 'Leiterin Support',
  'QA Engineer': 'QA Engineer',
  'Product Manager': 'Produktmanagerin',
  'Design Engineer': 'Design Engineer',

  // Sample thread
  'The rollout looks good. Can we confirm the fallback before Friday?': 'Der Rollout sieht gut aus. Können wir den Fallback vor Freitag bestätigen?',
  'Conversion held steady in the 5% test group.': 'Die Conversion blieb in der Testgruppe mit 5 % stabil.',
  'I will draft the release note once the fallback is confirmed.': 'Ich entwerfe die Release Notes, sobald der Fallback bestätigt ist.',
  'Checkout redesign': 'Checkout-Redesign',
  '{count} comment': '{count} Kommentar',
  '{count} comments': '{count} Kommentare',
  Comments: 'Kommentare',
  Now: 'Jetzt',

  // Composer
  'Thanks @': 'Danke @',
  'Add a comment': 'Kommentar hinzufügen',
  'Write a comment. Type @ to mention a teammate': 'Schreib einen Kommentar. Tippe @, um jemanden zu erwähnen',
  'Write a comment…': 'Schreib einen Kommentar …',
  'Mentions notify teammates': 'Erwähnte werden benachrichtigt',
  'Names are plain text': 'Namen sind nur Text',
  Comment: 'Senden',
  Teammates: 'Teammitglieder',
  'No teammates match “{query}”': 'Kein Teammitglied passt zu „{query}“',

  // Announcements
  'No teammates match': 'Kein Teammitglied passt',
  '{count} teammate found': '{count} Teammitglied gefunden',
  '{count} teammates found': '{count} Teammitglieder gefunden',
  '{name} mentioned': '{name} erwähnt',
  'Suggestions closed': 'Vorschläge geschlossen',
  '{name} mention removed': 'Erwähnung von {name} entfernt',
  'Comment posted': 'Kommentar gesendet',

  // Script: typed text
  'Thanks @Marcus Oyelaran': 'Danke @Marcus Oyelaran',
  'Thanks @Marcus Oyelaran, please confirm the fallback': 'Danke @Marcus Oyelaran, bitte bestätige den Fallback',
  'Thanks @pr': 'Danke @pr',
  'please confirm the fallback.': 'bitte bestätige den Fallback.',

  // Script
  Trigger: 'Auslöser',
  'Typing “@” and a few letters lists matching teammates': '„@“ und ein paar Buchstaben listen passende Teammitglieder auf',
  'The list opens under the line being typed; its length is announced politely': 'Die Liste öffnet sich unter der aktuellen Zeile; ihre Länge wird höflich angesagt',
  Insert: 'Einfügen',
  'Arrow keys move, Enter or Tab inserts an atomic mention': 'Pfeiltasten bewegen die Markierung, Enter oder Tab fügt eine atomare Erwähnung ein',
  'The name becomes one token: it behaves as a single character': 'Der Name wird zu einem Token: Er verhält sich wie ein einzelnes Zeichen',
  'Backspace next to a token removes all of it': 'Die Rücktaste neben einem Token entfernt es ganz',
  Close: 'Schließen',
  'A space with no match closes the list': 'Ein Leerzeichen ohne Treffer schließt die Liste',
  'The posted comment keeps the mention as a styled token': 'Der gesendete Kommentar behält die Erwähnung als gestaltetes Token',
} satisfies Dictionary

export const keep: Keep = [
  // Sample teammates' names (also as typed mentions such as “@Priya Raman”).
  'Maya Lindqvist',
  'Marcus Oyelaran',
  'Priya Raman',
  'Tomás Herrera',
  'Elena Voss',
  'Jonas Weber',
  'Amara Nwosu',
  'Hiro Tanabe',
  /^@(Maya Lindqvist|Marcus Oyelaran|Priya Raman|Tomás Herrera|Elena Voss|Jonas Weber|Amara Nwosu|Hiro Tanabe)$/,
  // Computed: the invisible caret mirror splits the translated „Danke @“ at the "@" anchor.
  'Danke',
]
