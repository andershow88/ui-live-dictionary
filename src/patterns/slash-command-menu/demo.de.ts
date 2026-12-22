import type { Dictionary } from '@/i18n'
import type { Keep } from '@/i18n/demo'

export default {
  // Commands (the menu filters by these labels, so the script types German filter text below)
  Text: 'Text',
  'Heading 1': 'Überschrift 1',
  'Heading 2': 'Überschrift 2',
  'To-do list': 'To-do-Liste',
  'Bulleted list': 'Aufzählung',
  Quote: 'Zitat',
  Code: 'Code',
  Divider: 'Trennlinie',
  'Plain paragraph': 'Einfacher Absatz',
  'Large section title': 'Großer Abschnittstitel',
  'Medium section title': 'Mittlerer Abschnittstitel',
  'Track tasks with a checkbox': 'Aufgaben mit Checkbox verfolgen',
  'A simple list of points': 'Eine einfache Liste von Punkten',
  'Capture a quotation': 'Ein Zitat festhalten',
  'Monospaced snippet': 'Snippet in Festbreitenschrift',
  'Visually separate sections': 'Abschnitte optisch trennen',

  // Accessible names of the blocks
  'Text block': 'Textblock',
  'To-do item': 'To-do-Eintrag',
  'Bulleted list item': 'Aufzählungspunkt',
  'Code block': 'Codeblock',

  // Sample content
  'Weekly review': 'Wochenrückblick',
  'Highlights from Monday’s planning:': 'Highlights der Montagsplanung:',
  'Highlights from Monday’s planning session.': 'Highlights aus der Planungsrunde vom Montag.',
  'Team notes': 'Team-Notizen',

  'Converted to {block}': 'Umgewandelt in {block}',
  'Menu closed': 'Menü geschlossen',
  'Mark as done': 'Als erledigt markieren',
  'Type “/” for commands': 'Tippe „/“ für Befehle',
  'Write something…': 'Schreib etwas …',
  Heading: 'Überschrift',
  Formatting: 'Formatierung',
  'Insert block': 'Block einfügen',
  'No results for “{query}”': 'Keine Ergebnisse für „{query}“',
  // English says “blocks” for every count; German uses the singular for one.
  '{count} block available': '{count} Block verfügbar',
  '{count} blocks available': '{count} Blöcke verfügbar',
  'No results': 'Keine Ergebnisse',

  // Script: typed text (the filter text has to match the German labels)
  'Send recap': 'Zusammenfassung senden',
  'Next steps': 'Nächste Schritte',
  'Send recap to the team': 'Zusammenfassung ans Team senden',
  hea: 'übe',
  '/di': '/tr',

  // Script
  'Without a slash menu, block types are picked from a toolbar with the mouse': 'Ohne Slash-Menü wählt man Blocktypen mit der Maus in einer Symbolleiste',
  Trigger: 'Auslöser',
  'Typing “/” at the start of a block opens the menu': '„/“ am Anfang eines Blocks öffnet das Menü',
  'The menu is anchored under the block being edited; focus stays in the text': 'Das Menü sitzt unter dem bearbeiteten Block; der Fokus bleibt im Text',
  Filter: 'Filtern',
  'Keep typing to filter; arrow keys move the highlight': 'Weitertippen filtert; Pfeiltasten verschieben die Markierung',
  'Enter converts the block — the “/hea” text is consumed': 'Enter wandelt den Block um – der Text „/übe“ verschwindet',
  'The block turns into Heading 2 at once': 'Der Block wird sofort zu „Überschrift 2“',
  'The block turns into Heading 2 with a short transition': 'Der Block wird mit einem kurzen Übergang zu „Überschrift 2“',
  Escape: 'Esc',
  'Escape closes the menu and keeps what you typed': 'Esc schließt das Menü und behält, was du getippt hast',
  'The menu is gone but “/di” stays as ordinary text': 'Das Menü ist weg, aber „/tr“ bleibt als normaler Text stehen',
} satisfies Dictionary

export const keep: Keep = []
