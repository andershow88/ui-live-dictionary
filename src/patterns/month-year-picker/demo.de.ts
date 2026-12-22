import type { Dictionary } from '@/i18n'
import type { Keep } from '@/i18n/demo'

export default {
  // Month and weekday names. The weekday headers of the day grid are the first two letters of the translated name.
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
  Sunday: 'Sonntag',
  Monday: 'Montag',
  Tuesday: 'Dienstag',
  Wednesday: 'Mittwoch',
  Thursday: 'Donnerstag',
  Friday: 'Freitag',
  Saturday: 'Samstag',

  // Date formats: “14 March 1988” → „14. März 1988“, “Monday, 14 March 1988” → „Montag, 14. März 1988“
  '{month} {year}': '{month} {year}',
  '{day} {month} {year}': '{day}. {month} {year}',
  '{weekday}, {day} {month} {year}': '{weekday}, {day}. {month} {year}',
  '{first} – {last} {month} {year}': '{first}. – {last}. {month} {year}',

  // Grid names and announcements
  'Months of {year}': 'Monate im Jahr {year}',
  'Years {start} to {end}': 'Jahre {start} bis {end}',
  'Selected {date}': '{date} ausgewählt',

  // Header
  'Previous month': 'Vorheriger Monat',
  'Next month': 'Nächster Monat',
  'Previous year': 'Vorheriges Jahr',
  'Next year': 'Nächstes Jahr',
  'Previous {count} years': 'Vorherige {count} Jahre',
  'Next {count} years': 'Nächste {count} Jahre',
  '{period}, choose a month': '{period}, Monat wählen',
  '{year}, choose a year': '{year}, Jahr wählen',
  'One month per click': 'Ein Monat pro Klick',

  // The field and the click counter
  'Personal details': 'Persönliche Daten',
  'Monthly report': 'Monatsbericht',
  'Date of birth': 'Geburtsdatum',
  'Report month': 'Berichtsmonat',
  'No date selected': 'Kein Datum gewählt',
  'No month selected': 'Kein Monat gewählt',
  '{count} year old': '{count} Jahr alt',
  '{count} years old': '{count} Jahre alt',
  'Pick {date}': 'Wähle den {date}',
  'Pick {month}': 'Wähle {month}',
  '<n>{count}</n> click': '<n>{count}</n> Klick',
  '<n>{count}</n> clicks': '<n>{count}</n> Klicks',
  'Target reached in {count} click': 'Ziel in {count} Klick erreicht',
  'Target reached in {count} clicks': 'Ziel in {count} Klicks erreicht',
  'At least {count} more click': 'Noch mindestens {count} Klick',
  'At least {count} more clicks': 'Noch mindestens {count} Klicks',

  // Script
  'Month by month': 'Monat für Monat',
  'The arrows step one month at a time': 'Die Pfeile gehen jeweils einen Monat weiter',
  'Dozens of clicks remain to reach 2019': 'Bis 2019 bleiben noch Dutzende Klicks',
  'Hundreds of clicks remain to reach 1988': 'Bis 1988 bleiben noch Hunderte Klicks',
  'Zoom out': 'Herauszoomen',
  'The month heading opens the twelve months': 'Die Monatsüberschrift öffnet die zwölf Monate',
  'The year heading opens a page of years': 'Die Jahresüberschrift öffnet eine Seite mit Jahren',
  'Each level shows a wider span of time in the same space': 'Jede Ebene zeigt auf derselben Fläche einen größeren Zeitraum',
  Page: 'Blättern',
  'Page back through blocks of years': 'Blättere in Jahresblöcken zurück',
  'Zoom in': 'Hineinzoomen',
  'Choosing a year opens its months, choosing a month its days': 'Die Wahl eines Jahres öffnet seine Monate, die eines Monats seine Tage',
  'Choosing a year opens its twelve months': 'Ein Jahr öffnet seine zwölf Monate',
  'Choosing a month completes the selection': 'Die Wahl eines Monats schließt die Auswahl ab',
  'The counter measures every click it took': 'Der Zähler misst jeden Klick, der nötig war',
  Keyboard: 'Tastatur',
  'Escape zooms out, Page Up and Page Down turn pages, Enter zooms in': 'Esc zoomt heraus, Bild auf und Bild ab blättern, Enter zoomt hinein',
  'Focus keeps its place when the level changes': 'Der Fokus behält seinen Platz, wenn die Ebene wechselt',
} satisfies Dictionary

/** Year numbers and year ranges (“2016 – 2027”) are the same in both languages and contain no words. */
export const keep: Keep = []
