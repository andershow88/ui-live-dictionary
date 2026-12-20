import type { Dictionary } from '@/i18n'
import type { Keep } from '@/i18n/demo'

export default {
  // Toolbar buttons
  Bold: 'Fett',
  Italic: 'Kursiv',
  Underline: 'Unterstrichen',
  'Align left': 'Linksbündig',
  'Align center': 'Zentriert',
  'Align right': 'Rechtsbündig',
  'Bulleted list': 'Aufzählung',
  'Insert link': 'Link einfügen',

  // Editor
  'Note title': 'Titel der Notiz',
  'Release notes · December': 'Versionshinweise · Dezember',
  'Text formatting': 'Textformatierung',
  'Live <code>tabindex</code> value of each button': 'Aktueller <code>tabindex</code>-Wert jedes Buttons',
  'Faster exports for large reports.': 'Schnellere Exporte großer Berichte.',
  'New keyboard shortcuts.': 'Neue Tastenkürzel.',
  'Faster exports for reports above ten thousand rows.': 'Schnellere Exporte für Berichte mit mehr als zehntausend Zeilen.',
  'New keyboard shortcuts for switching workspaces.': 'Neue Tastenkürzel zum Wechseln zwischen Workspaces.',
  'Tab stops in toolbar': 'Tab-Stopps in der Leiste',
  'Tab presses': 'Tab-Anschläge',
  Share: 'Teilen',

  // Step Through
  'One Tab stop': 'Ein Tab-Stopp',
  'Only the active button has tabindex="0". Every other button has tabindex="-1" and is skipped by Tab.':
    'Nur der aktive Button hat tabindex="0". Jeder andere Button hat tabindex="-1" und wird von Tab übersprungen.',
  'tabindex="0" on one item': 'tabindex="0" an einem Element',
  'Arrow keys move focus': 'Pfeiltasten bewegen den Fokus',
  'Right and Left Arrow move focus to the neighbouring button. The tabindex values move with it: the old stop becomes -1, the new one 0.':
    'Pfeil rechts und Pfeil links bewegen den Fokus zum benachbarten Button. Die tabindex-Werte wandern mit: Der alte Stopp wird -1, der neue 0.',
  'Home and End': 'Pos1 und Ende',
  'Home jumps to the first button and End to the last, as in other composite widgets.': 'Pos1 springt zum ersten Button und Ende zum letzten, wie in anderen zusammengesetzten Widgets.',
  'Home / End': 'Pos1 / Ende',
  'Tab leaves the toolbar': 'Tab verlässt die Symbolleiste',
  'A single Tab moves to the next control on the page. Coming back returns to the button that was active last.':
    'Ein einziger Tab-Anschlag führt zum nächsten Bedienelement der Seite. Bei der Rückkehr landet der Fokus auf dem zuletzt aktiven Button.',
  'Tab → next control': 'Tab → nächstes Bedienelement',

  // Script
  'Every button is a Tab stop': 'Jeder Button ist ein Tab-Stopp',
  'Without roving tabindex, each button is its own Tab stop': 'Ohne Roving Tabindex ist jeder Button ein eigener Tab-Stopp',
  'The whole toolbar is a single Tab stop': 'Die ganze Symbolleiste ist ein einziger Tab-Stopp',
  'Only one button has tabindex="0"': 'Nur ein Button hat tabindex="0"',
  'Arrow keys': 'Pfeiltasten',
  'Arrow keys move focus inside the toolbar': 'Pfeiltasten bewegen den Fokus innerhalb der Symbolleiste',
  'The tabindex values travel with focus': 'Die tabindex-Werte wandern mit dem Fokus',
  Leave: 'Verlassen',
  'Tab leaves the toolbar after a single press': 'Ein einziger Tab-Anschlag verlässt die Symbolleiste',
  'Shift+Tab returns to the last active button': 'Umschalt+Tab kehrt zum zuletzt aktiven Button zurück',
} satisfies Dictionary

export const keep: Keep = []
