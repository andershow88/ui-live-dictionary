import type { Dictionary } from '@/i18n'
import type { Keep } from '@/i18n/demo'

export default {
  Bold: 'Fett',
  Italic: 'Kursiv',
  Underline: 'Unterstrichen',
  'Insert link': 'Link einfügen',
  'Bulleted list': 'Aufzählung',
  Code: 'Code',
  'Release notes · Draft': 'Versionshinweise · Entwurf',
  'Text formatting': 'Textformatierung',
  '<notes>Release notes</notes> for version 2.4 are <status>ready for review</status>.': 'Die <notes>Versionshinweise</notes> für Version 2.4 sind <status>bereit zur Prüfung</status>.',

  // Script
  Hover: 'Hover',
  'A title attribute: a long wait, then a plain box': 'Ein title-Attribut: lange warten, dann ein schlichter Kasten',
  'It appears only after about a second (the delay is browser-defined)': 'Er erscheint erst nach etwa einer Sekunde (die Verzögerung legt der Browser fest)',
  Neighbour: 'Nachbar',
  'Moving to the next button starts the wait all over again': 'Beim nächsten Button beginnt das Warten von vorn',
  Keyboard: 'Tastatur',
  'Keyboard focus shows nothing at all': 'Tastaturfokus zeigt gar nichts an',
  'Focused, but no tooltip: keyboard users never see the hint': 'Fokussiert, aber kein Tooltip: Tastaturnutzer sehen den Hinweis nie',
  Delay: 'Verzögerung',
  'Without an open delay, the tooltip appears at once': 'Ohne Öffnungsverzögerung erscheint der Tooltip sofort',
  'The first tooltip waits for the open delay': 'Der erste Tooltip wartet die Öffnungsverzögerung ab',
  'The tooltip names the tool and its shortcut': 'Der Tooltip nennt das Werkzeug und sein Tastenkürzel',
  'After the delay the label and shortcut appear': 'Nach der Verzögerung erscheinen Beschriftung und Tastenkürzel',
  'Skip delay': 'Ohne Verzögerung',
  'Without a skip-delay window, every neighbour waits for the delay again': 'Ohne Zeitfenster zum Überspringen wartet jeder Nachbar die Verzögerung erneut ab',
  'Moving to a neighbour shows its tooltip immediately': 'Beim Nachbarn erscheint der Tooltip sofort',
  Hoverable: 'Hoverbar',
  'The pointer can move onto the tooltip without it closing': 'Der Zeiger kann auf den Tooltip wechseln, ohne dass dieser sich schließt',
  'The tooltip stays open while the pointer is on it': 'Der Tooltip bleibt offen, solange der Zeiger darauf ist',
  'Keyboard focus shows the tooltip too; Escape dismisses it': 'Auch Tastaturfokus zeigt den Tooltip; Esc schließt ihn',
  'Escape hides the tooltip without moving focus': 'Esc blendet den Tooltip aus, ohne den Fokus zu verschieben',
} satisfies Dictionary

export const keep: Keep = [
  // Key cap of the modifier key (MOD from lib/utils), the same in both languages.
  'Ctrl',
]
