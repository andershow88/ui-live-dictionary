import type { Dictionary } from '@/i18n'
import type { Keep } from '@/i18n/demo'

export default {
  // Month and weekday names. The short forms follow the German abbreviations (as Intl de-DE writes them).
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
  Sun: 'So.',
  Mon: 'Mo.',
  Tue: 'Di.',
  Wed: 'Mi.',
  Thu: 'Do.',
  Fri: 'Fr.',
  Sat: 'Sa.',

  // Date formats: “Monday, 21 December” → „Montag, 21. Dezember“, “Mon, 21 Dec” → „Mo., 21. Dez.“
  '{weekday}, {day} {month}': '{weekday}, {day}. {month}',
  '{weekday}, {day} {month} {year}': '{weekday}, {day}. {month} {year}',

  // Sample appointment
  'Product walkthrough': 'Produktvorstellung',
  'Video call': 'Videoanruf',
  '{count} min': '{count} Min.',
  'Central European Time (UTC+1)': 'Mitteleuropäische Zeit (UTC+1)',
  CET: 'MEZ',
  'A guided tour of dashboards, alerts and team permissions, with time for your questions.': 'Eine geführte Tour durch Dashboards, Warnungen und Teamrechte, mit Zeit für deine Fragen.',

  // Days and slots
  'Select a day': 'Tag wählen',
  Today: 'Heute',
  'Today, {date}': 'Heute, {date}',
  '{count} free': '{count} frei',
  // Short on purpose: the label stands in a narrow day pill (five side by side on a phone).
  Full: 'Voll',
  '{day}, {count} free': '{day}, {count} frei',
  '{day}, fully booked': '{day}, ausgebucht',
  Morning: 'Vormittag',
  Afternoon: 'Nachmittag',
  Evening: 'Abend',
  'Times on {date}': 'Uhrzeiten am {date}',
  '{time}, unavailable': '{time}, nicht verfügbar',
  '{weekday} is fully booked': '{weekday} ist ausgebucht',
  'Every time on this day is taken.': 'An diesem Tag sind alle Zeiten vergeben.',
  'Next free day: {date}': 'Nächster freier Tag: {date}',
  'Choose a time': 'Wähle eine Uhrzeit',
  'Choose another day': 'Wähle einen anderen Tag',
  Confirm: 'Bestätigen',
  'Booking…': 'Wird gebucht …',

  // Announcements
  '{date}: {count} free time.': '{date}: {count} freier Termin.',
  '{date}: {count} free times.': '{date}: {count} freie Termine.',
  '{date} is fully booked.': '{date} ist ausgebucht.',
  '{time} is still selected.': '{time} bleibt ausgewählt.',
  '{time} is not free on this day, so it was cleared.': '{time} ist an diesem Tag nicht frei, die Auswahl wurde aufgehoben.',
  'Booking confirmed: {date}, {time}, {zone}.': 'Buchung bestätigt: {date}, {time}, {zone}.',

  // Confirmation
  'Booking confirmed': 'Buchung bestätigt',
  '{event} with {host}': '{event} mit {host}',
  Date: 'Datum',
  Time: 'Uhrzeit',
  'Time zone': 'Zeitzone',
  'An invitation with the video link is on its way.': 'Eine Einladung mit dem Videolink ist unterwegs.',
  'Choose another time': 'Andere Zeit wählen',

  // Baseline
  'Book a time': 'Termin buchen',
  Book: 'Buchen',
  'Enter a date and a time.': 'Gib ein Datum und eine Uhrzeit ein.',
  '{time} on {date} is outside the opening hours. Try another time.': '{time} am {date} liegt außerhalb der Öffnungszeiten. Versuche eine andere Uhrzeit.',
  'Sorry, {time} on {date} is already taken. Try another time.': 'Leider ist {time} am {date} schon vergeben. Versuche eine andere Uhrzeit.',
  'Booked: {date}, {time}.': 'Gebucht: {date}, {time}.',

  // Script
  Guess: 'Raten',
  'Any time can be typed; whether it is free shows only after Book': 'Jede Uhrzeit lässt sich eingeben; ob sie frei ist, zeigt sich erst nach „Buchen“',
  'The next guess is taken as well': 'Der nächste Versuch ist ebenfalls vergeben',
  'The third guess finally fits': 'Erst der dritte Versuch passt',
  Day: 'Tag',
  'Each day shows how many times are still free': 'Jeder Tag zeigt, wie viele Zeiten noch frei sind',
  'Choosing a free time fills in the summary': 'Eine freie Uhrzeit füllt die Zusammenfassung',
  'The summary names the day, the start and end time and the time zone': 'Die Zusammenfassung nennt den Tag, Beginn und Ende und die Zeitzone',
  'Change day': 'Tag wechseln',
  'Another day keeps the time when it is free there': 'Ein anderer Tag behält die Uhrzeit, wenn sie dort frei ist',
  'The same time is free on Wednesday, so the choice stays': 'Am Mittwoch ist dieselbe Uhrzeit frei, also bleibt die Auswahl',
  'A full day says so and offers the next free one': 'Ein ausgebuchter Tag sagt das und bietet den nächsten freien an',
  Keyboard: 'Tastatur',
  'Arrow keys move within the days, then within the times': 'Die Pfeiltasten bewegen sich durch die Tage, dann durch die Uhrzeiten',
  'Confirm books the time': '„Bestätigen“ bucht die Uhrzeit',
  'A calm confirmation repeats what was booked': 'Eine ruhige Bestätigung wiederholt, was gebucht wurde',
} satisfies Dictionary

/** The sample host's name is the same in both languages. */
export const keep: Keep = ['Maya Chen']
