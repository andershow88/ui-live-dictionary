import type { Dictionary } from '@/i18n'
import type { Keep } from '@/i18n/demo'

export default {
  // Groups and the cities that have their own German name (the others are kept, see below)
  Americas: 'Amerika',
  Europe: 'Europa',
  Africa: 'Afrika',
  'Asia & Pacific': 'Asien & Pazifik',
  Lisbon: 'Lissabon',
  Cairo: 'Kairo',
  Singapore: 'Singapur',
  Tokyo: 'Tokio',

  // Announcements
  '{zone}, {offset}, selected': '{zone}, {offset}, ausgewählt',
  'No matches': 'Keine Treffer',
  '{count} time zone available': '{count} Zeitzone verfügbar',
  '{count} time zones available': '{count} Zeitzonen verfügbar',
  'Selection cleared': 'Auswahl gelöscht',

  // Form
  'New meeting': 'Neues Meeting',
  'Weekly Sync': 'Wöchentliche Abstimmung',
  'Time zone': 'Zeitzone',
  'Search time zones': 'Zeitzone suchen',
  'Show all time zones': 'Alle Zeitzonen anzeigen',
  'Time zones': 'Zeitzonen',
  '(current selection)': '(aktuelle Auswahl)',
  'Nothing is named “{query}”. Check the spelling or try a city.': 'Nichts heißt „{query}“. Prüfe die Schreibweise oder versuche es mit einer Stadt.',
  Repeats: 'Wiederholung',
  'Every Monday': 'Jeden Montag',
  Reminder: 'Erinnerung',
  '10 minutes before': '10 Minuten vorher',
  Attendees: 'Teilnehmende',
  '6 people': '6 Personen',
  'Mondays at 10:00': 'Montags um 10:00',
  'No time zone selected': 'Keine Zeitzone ausgewählt',

  // Step Through
  'Collapsed field': 'Eingeklapptes Feld',
  'A text input with role="combobox". aria-expanded is false and the list is not shown.': 'Ein Textfeld mit role="combobox". aria-expanded ist false, und die Liste wird nicht angezeigt.',
  'Open the list': 'Liste öffnen',
  'Clicking the field or pressing ArrowDown opens the popup. The input keeps focus the whole time.':
    'Ein Klick in das Feld oder die Pfeiltaste nach unten öffnet das Popup. Das Feld behält die ganze Zeit den Fokus.',
  'Type to filter': 'Tippen zum Filtern',
  'Each character narrows the list and highlights the matching characters. Groups without matches disappear.':
    'Jedes Zeichen grenzt die Liste ein und hebt die passenden Zeichen hervor. Gruppen ohne Treffer verschwinden.',
  'Move the active option': 'Aktive Option bewegen',
  'ArrowDown moves a visual highlight; DOM focus stays in the input and aria-activedescendant points to the option.':
    'Die Pfeiltaste nach unten verschiebt eine visuelle Hervorhebung; der DOM-Fokus bleibt im Feld, und aria-activedescendant verweist auf die Option.',
  Select: 'Auswählen',
  'Enter commits the active option. The popup closes and the field shows the chosen value.': 'Enter übernimmt die aktive Option. Das Popup schließt sich, und das Feld zeigt den gewählten Wert.',

  // Script
  Scroll: 'Scrollen',
  'A native list shows every zone — you scroll and scan': 'Eine native Liste zeigt jede Zone – du scrollst und suchst',
  Open: 'Öffnen',
  'Focus the field — the list opens below it': 'Fokussiere das Feld – die Liste öffnet sich darunter',
  'aria-expanded flips to true; the input keeps focus while the list is open': 'aria-expanded wechselt auf true; das Feld behält den Fokus, solange die Liste offen ist',
  Filter: 'Filtern',
  'Typing filters the list and highlights the matching characters': 'Tippen filtert die Liste und hebt die passenden Zeichen hervor',
  'Typing filters the list': 'Tippen filtert die Liste',
  'Groups with no matches disappear': 'Gruppen ohne Treffer verschwinden',
  'Groups with no matches disappear; the match is highlighted': 'Gruppen ohne Treffer verschwinden; der Treffer wird hervorgehoben',
  Keyboard: 'Tastatur',
  'ArrowDown moves the active option, Enter selects it': 'Die Pfeiltaste nach unten bewegt die aktive Option, Enter wählt sie aus',
  'Focus stays in the input — aria-activedescendant points at the highlighted option': 'Der Fokus bleibt im Feld – aria-activedescendant verweist auf die hervorgehobene Option',
  'Edge cases': 'Sonderfälle',
  'No match shows an explicit empty state; Escape closes, a second Escape clears': 'Ohne Treffer erscheint ein eigener Leerzustand; Esc schließt, ein zweites Esc leert das Feld',
  'The chosen zone is shown in the field with its offset': 'Die gewählte Zone steht mit ihrem UTC-Versatz im Feld',
} satisfies Dictionary

/** City names that are the same in German, and the UTC offsets. */
export const keep: Keep = [
  'Los Angeles',
  'Denver',
  'Chicago',
  'New York',
  'Toronto',
  'São Paulo',
  'London',
  'Berlin',
  'Paris',
  'Helsinki',
  'Istanbul',
  'Lagos',
  'Nairobi',
  'Dubai',
  'Mumbai',
  'Sydney',
  'Auckland',
  /^UTC[−+]\d+(:\d+)?$/,
  /^\(UTC[−+]\d+(:\d+)?\)$/,
]
