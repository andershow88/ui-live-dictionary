import type { Dictionary } from '@/i18n'
import type { Keep } from '@/i18n/demo'

export default {
  // Views, groups and statuses of the sample app
  Overview: 'Übersicht',
  Projects: 'Projekte',
  Inbox: 'Posteingang',
  Settings: 'Einstellungen',
  Recent: 'Zuletzt verwendet',
  Actions: 'Aktionen',
  Navigation: 'Navigation',
  Status: 'Status',
  Draft: 'Entwurf',
  'In review': 'In Prüfung',
  Approved: 'Freigegeben',
  Shipped: 'Ausgeliefert',

  // Commands. The keywords are hidden search terms (synonyms) of a command.
  'New project': 'Neues Projekt',
  'Change status…': 'Status ändern …',
  'Change status': 'Status ändern',
  'Toggle theme': 'Design wechseln',
  'Copy project link': 'Projektlink kopieren',
  'Go to {view}': '{view} öffnen',
  'create add': 'erstellen hinzufügen',
  'set state': 'setzen zustand',
  'dark light appearance mode': 'dunkel hell erscheinungsbild modus',
  'share url': 'teilen url',

  // Status line
  'Meridian · 12 active projects': 'Meridian · 12 aktive Projekte',
  'Showing {view}': 'Ansicht: {view}',
  'Theme: dark': 'Design: Dunkel',
  'Theme: light': 'Design: Hell',
  'New project created': 'Neues Projekt erstellt',
  'Q4 Launch status set to {status}': 'Status von Q4 Launch auf {status} gesetzt',
  'Link to Q4 Launch copied': 'Link zu Q4 Launch kopiert',

  // App content
  'Untitled project {n}': 'Unbenanntes Projekt {n}',
  You: 'Du',
  'Active projects': 'Aktive Projekte',
  'Open tasks': 'Offene Aufgaben',
  'Due this week': 'Diese Woche fällig',
  'Owner Maya Chen · Due Dec 20': 'Verantwortlich: Maya Chen · Fällig am 20. Dez.',
  'Launch checklist is ready for review': 'Die Launch-Checkliste ist bereit zur Prüfung',
  'Brand assets exported to the shared folder': 'Marken-Assets in den geteilten Ordner exportiert',
  'Can we move the sync to Thursday?': 'Können wir die Abstimmung auf Donnerstag verschieben?',
  Yesterday: 'Gestern',
  'Workspace name': 'Workspace-Name',
  Plan: 'Tarif',
  Members: 'Mitglieder',
  'Default status': 'Standardstatus',

  // Header and menus
  Search: 'Suchen',
  'Search or run a command': 'Suchen oder Befehl ausführen',
  'Shortcut: {mod} K': 'Tastenkürzel: {mod} K',
  'Application menu': 'Anwendungsmenü',
  Go: 'Gehe zu',
  Project: 'Projekt',
  View: 'Ansicht',

  // Palette
  'Command palette': 'Befehlspalette',
  'Set status to': 'Status setzen auf',
  'Set status to…': 'Status setzen auf …',
  Command: 'Befehl',
  'Type a command or search…': 'Befehl eingeben oder suchen …',
  Statuses: 'Statuswerte',
  Commands: 'Befehle',
  'No matching commands': 'Keine passenden Befehle',
  'Try “theme”, “status” or “inbox”.': 'Versuche „Design“, „Status“ oder „Posteingang“.',
  Navigate: 'Navigieren',
  Run: 'Ausführen',
  Back: 'Zurück',
  Close: 'Schließen',
  '{count} result': '{count} Ergebnis',
  '{count} results': '{count} Ergebnisse',

  // Typed by the script: they must find the German commands
  inb: 'post',
  theme: 'design',
  th: 'de',
  them: 'desi',

  // Script
  Menus: 'Menüs',
  'Without a palette, each command lives somewhere in the menus': 'Ohne Palette steckt jeder Befehl irgendwo in den Menüs',
  Nested: 'Verschachtelt',
  'Changing the status takes three nested clicks': 'Den Status zu ändern kostet drei verschachtelte Klicks',
  'Three levels deep, and the user has to know where the command lives': 'Drei Ebenen tief, und man muss wissen, wo der Befehl steckt',
  Open: 'Öffnen',
  'Press the shortcut inside the app to open the palette': 'Drücke das Tastenkürzel in der App, um die Palette zu öffnen',
  'Fuzzy matching: a few letters are enough': 'Fuzzy-Suche: Ein paar Buchstaben genügen',
  'Matched characters are highlighted': 'Passende Zeichen werden hervorgehoben',
  'Matched characters are highlighted; results stay grouped': 'Passende Zeichen werden hervorgehoben; die Ergebnisse bleiben gruppiert',
  'Enter runs the command — here it changes the app’s own theme': 'Enter führt den Befehl aus – hier ändert er das Design der App selbst',
  'Nested page': 'Unterseite',
  'Some commands open a nested page; Backspace goes back': 'Manche Befehle öffnen eine Unterseite; die Rücktaste führt zurück',
  'Backspace on an empty field returns to the previous page': 'Die Rücktaste führt in einem leeren Feld zur vorherigen Seite zurück',
  Empty: 'Keine Treffer',
  'No match: an empty state, not a blank box': 'Kein Treffer: ein Leerzustand statt eines leeren Kastens',
} satisfies Dictionary

export const keep: Keep = [
  // Sample workspace, project and people's names, and the name of the plan.
  'Meridian',
  'Q4 Launch',
  'Brand Refresh',
  'Mobile App 2.0',
  'Maya Chen',
  'Leo Hartmann',
  'Priya Nair',
  'Team',
  // Key caps (MOD from lib/utils, the Alt key in the shortcut hints).
  'Ctrl',
  'Esc',
  'Alt',
]
