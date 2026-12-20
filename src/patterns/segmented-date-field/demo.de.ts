import type { Dictionary } from '@/i18n'
import type { Keep } from '@/i18n/demo'

export default {
  // Month and weekday names. The short month names follow the German abbreviations (as Intl de-DE writes them).
  January: 'Januar',
  February: 'Februar',
  March: 'März',
  April: 'April',
  May: 'Mai',
  June: 'Juni',
  July: 'Juli',
  August: 'August',
  September: 'September',
  October: 'Oktober',
  November: 'November',
  December: 'Dezember',
  Jan: 'Jan.',
  Feb: 'Feb.',
  Mar: 'März',
  Apr: 'Apr.',
  Jun: 'Juni',
  Jul: 'Juli',
  Aug: 'Aug.',
  Sep: 'Sept.',
  Oct: 'Okt.',
  Nov: 'Nov.',
  Dec: 'Dez.',
  Sunday: 'Sonntag',
  Monday: 'Montag',
  Tuesday: 'Dienstag',
  Wednesday: 'Mittwoch',
  Thursday: 'Donnerstag',
  Friday: 'Freitag',
  Saturday: 'Samstag',

  // Date formats: “Wednesday, 31 March 2027” and “Wednesday, March 31, 2027” → „Mittwoch, 31. März 2027“
  '{weekday}, {month} {day}, {year}': '{weekday}, {day}. {month} {year}',
  '{weekday}, {day} {month} {year}': '{weekday}, {day}. {month} {year}',
  '{month} {year}': '{month} {year}',
  'Day changed to {day}: {period} has {count} days.': 'Tag auf {day} geändert: {period} hat {count} Tage.',

  // Segment placeholders (as native German date fields show them: TT.MM.JJJJ) and names
  dd: 'TT',
  mm: 'MM',
  yyyy: 'JJJJ',
  Day: 'Tag',
  Month: 'Monat',
  Year: 'Jahr',
  Empty: 'Leer',

  'Passport details': 'Passdaten',
  'Required for international bookings': 'Für internationale Buchungen erforderlich',
  'Expiry date': 'Ablaufdatum',
  'As printed on the photo page': 'Wie auf der Datenseite angegeben',
  'Expiry date saved': 'Ablaufdatum gespeichert',
  'Enter the full expiry date.': 'Gib das vollständige Ablaufdatum ein.',
  Continue: 'Weiter',
  'Enter the expiry date.': 'Gib das Ablaufdatum ein.',
  'Enter a real date in the format {format}.': 'Gib ein gültiges Datum im Format {format} ein.',

  // Script
  Type: 'Eingeben',
  'The text field accepts whatever is typed, even 31 April': 'Das Textfeld nimmt alles an, was getippt wird, sogar den 31. April',
  Submit: 'Absenden',
  'Only after submitting does it say that something is wrong': 'Erst nach dem Absenden meldet es, dass etwas nicht stimmt',
  'The message does not say what is wrong: April has only 30 days': 'Die Meldung sagt nicht, was falsch ist: Der April hat nur 30 Tage',
  '“3” can only mean March, so the field moves on at once': '„3“ kann nur März sein, also springt das Feld sofort weiter',
  'Auto-advance is off: the separator key moves on to the next segment': 'Automatisches Weiterspringen ist aus: Das Trennzeichen springt zum nächsten Segment',
  'Type the date: each segment moves on once its value is complete': 'Tippe das Datum: Jedes Segment springt weiter, sobald sein Wert vollständig ist',
  'Type the date, finishing each segment with the separator key': 'Tippe das Datum und schließe jedes Segment mit dem Trennzeichen ab',
  'With every segment filled, the date is spelled out in words': 'Sind alle Segmente gefüllt, steht das Datum ausgeschrieben darunter',
  Adjust: 'Anpassen',
  'Arrow keys step the focused segment': 'Pfeiltasten ändern das fokussierte Segment in Schritten',
  'There is no 31 April: the day is clamped to 30, shown and announced': 'Einen 31. April gibt es nicht: Der Tag wird auf 30 begrenzt, angezeigt und angesagt',
} satisfies Dictionary

export const keep: Keep = []
