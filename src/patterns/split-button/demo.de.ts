import type { Dictionary } from '@/i18n'
import type { Keep } from '@/i18n/demo'

export default {
  // Merge strategies: label, hint and the result
  'Merge pull request': 'Pull Request mergen',
  'Keeps all commits and adds a merge commit': 'Behält alle Commits und fügt einen Merge-Commit hinzu',
  'Merged with a merge commit': 'Mit einem Merge-Commit gemergt',
  'Squash and merge': 'Squashen und mergen',
  'Combines 3 commits into one': 'Fasst 3 Commits zu einem zusammen',
  'Squashed 3 commits and merged': '3 Commits gesquasht und gemergt',
  'Rebase and merge': 'Rebasen und mergen',
  'Replays the commits onto main': 'Spielt die Commits erneut auf main ab',
  'Rebased 3 commits onto main': '3 Commits per Rebase auf main übertragen',

  // Screen reader announcements
  '{done}.': '{done}.',
  '{done}. {action} is now the default.': '{done}. „{action}“ ist jetzt die Standardaktion.',
  'Pull request reopened': 'Pull Request wieder geöffnet',

  // Merge box
  'Add keyboard shortcuts to the command palette': 'Tastenkürzel zur Befehlspalette hinzufügen',
  '#482 · mara-ellis wants to merge 3 commits into main': '#482 · mara-ellis möchte 3 Commits in main mergen',
  Checks: 'Prüfungen',
  Build: 'Build',
  'Unit tests': 'Unit-Tests',
  Lint: 'Lint',
  '{check} passed': '{check} bestanden',
  Ready: 'Bereit',
  'No conflicts': 'Keine Konflikte',
  Reopen: 'Wieder öffnen',
  Merge: 'Mergen',
  'More merge options': 'Weitere Merge-Optionen',
  'Merge options': 'Merge-Optionen',
  Default: 'Standard',

  // Script
  'Two clicks': 'Zwei Klicks',
  'Menu-only button: even the common action needs two clicks': 'Reiner Menü-Button: Selbst die häufige Aktion braucht zwei Klicks',
  'The first click only opens a menu': 'Der erste Klick öffnet nur ein Menü',
  'Every merge repeats the same two clicks': 'Jeder Merge wiederholt dieselben zwei Klicks',
  'Primary action': 'Hauptaktion',
  'The main part runs the default action in one click': 'Der Hauptteil führt die Standardaktion mit einem Klick aus',
  'One click, no menu: the common action stays fast': 'Ein Klick, kein Menü: Die häufige Aktion bleibt schnell',
  Alternatives: 'Alternativen',
  'The arrow opens the alternatives': 'Der Pfeil öffnet die Alternativen',
  'A separate button with aria-expanded and the name “More merge options”': 'Ein eigener Button mit aria-expanded und dem Namen „Weitere Merge-Optionen“',
  'New default': 'Neuer Standard',
  'One-off': 'Einmalig',
  'The chosen action runs once; the default stays as it was': 'Die gewählte Aktion wird einmal ausgeführt; der Standard bleibt, wie er war',
  'The chosen action runs and becomes the remembered default': 'Die gewählte Aktion wird ausgeführt und als Standard gemerkt',
  'The main button still carries its default': 'Der Haupt-Button trägt weiterhin seinen Standard',
  'The main button now carries the remembered label': 'Der Haupt-Button trägt jetzt die gemerkte Beschriftung',
  Keyboard: 'Tastatur',
  'Keyboard: ArrowDown on the arrow opens the menu': 'Tastatur: Pfeil nach unten auf dem Pfeil öffnet das Menü',
} satisfies Dictionary

export const keep: Keep = []
