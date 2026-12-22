import type { Dictionary } from '@/i18n'
import type { Keep } from '@/i18n/demo'

export default {
  // Tasks
  'Review pull request #482': 'Pull Request #482 prüfen',
  'Update onboarding copy': 'Onboarding-Texte anpassen',
  'Fix checkout validation': 'Checkout-Prüfung korrigieren',
  'Prepare release notes': 'Versionshinweise vorbereiten',
  'Design system audit': 'Design-System-Audit',
  Engineering: 'Entwicklung',
  Content: 'Inhalt',
  Bug: 'Bug',
  Docs: 'Doku',
  Design: 'Design',
  Today: 'Heute',
  Tomorrow: 'Morgen',
  Friday: 'Freitag',
  'Next week': 'Nächste Woche',
  '{tag} · Due {due}': '{tag} · Fällig: {due}',

  'This week': 'Diese Woche',
  Priorities: 'Prioritäten',
  '{count} task': '{count} Aufgabe',
  '{count} tasks': '{count} Aufgaben',
  'Press Space to pick up, arrow keys to move, Space to drop, Escape to cancel.':
    'Drücke die Leertaste zum Aufnehmen, die Pfeiltasten zum Verschieben, die Leertaste zum Ablegen und Esc zum Abbrechen.',
  'Priorities, reorderable': 'Prioritäten, sortierbar',
  'sortable item': 'sortierbares Element',
  ', position {position} of {total}': ', Position {position} von {total}',
  'Moved to #{position}': 'Auf #{position} verschoben',
  'Holding “{title}”': 'Gehalten: „{title}“',
  'Press and drag a task, or focus one and press Space.': 'Drücke auf eine Aufgabe und ziehe sie, oder fokussiere eine und drücke die Leertaste.',

  // Screen reader announcements
  'Drag a task to change its priority.': 'Ziehe eine Aufgabe, um ihre Priorität zu ändern.',
  'Picked up {title}. Position {position} of {total}.': '{title} aufgenommen. Position {position} von {total}.',
  'Cancelled. {title} returned to position {position}.': 'Abgebrochen. {title} ist zurück auf Position {position}.',
  'Dropped {title} at position {position} of {total}.': '{title} auf Position {position} von {total} abgelegt.',
  'Moved to position {position} of {total}.': 'Auf Position {position} von {total} verschoben.',

  // Script
  Grab: 'Greifen',
  'Press on a card to pick it up': 'Drücke auf eine Karte, um sie aufzunehmen',
  'The picked-up card now sits above the list': 'Die aufgenommene Karte liegt jetzt über der Liste',
  'The card scales up, tilts and casts a larger shadow — it now sits above the list': 'Die Karte wird größer, neigt sich und wirft einen größeren Schatten – sie liegt jetzt über der Liste',
  Drag: 'Ziehen',
  'Other cards make room at once': 'Die anderen Karten machen sofort Platz',
  'Other cards slide apart to make room': 'Die anderen Karten gleiten auseinander und machen Platz',
  'Neighbours jump to their new places while the held card stays under the pointer': 'Die Nachbarn springen an ihre neuen Plätze, während die gehaltene Karte unter dem Zeiger bleibt',
  'Neighbours animate with FLIP while the held card stays under the pointer': 'Die Nachbarn bewegen sich per FLIP, während die gehaltene Karte unter dem Zeiger bleibt',
  Drop: 'Ablegen',
  'The card looks as it did before: nothing says that it is held': 'Die Karte sieht aus wie vorher: Nichts sagt, dass sie gehalten wird',
  'The list jumps when the order changes': 'Die Liste springt, wenn sich die Reihenfolge ändert',
  'From one frame to the next, the cards are somewhere else': 'Von einem Bild zum nächsten sind die Karten woanders',
  'Release — the card snaps into place': 'Loslassen – die Karte schnappt an ihren Platz',
  'Nothing says that it has been put down': 'Nichts sagt, dass sie abgelegt wurde',
  'Release — the card springs into its slot': 'Loslassen – die Karte federt an ihren Platz',
  'The card comes to rest in its new place': 'Die Karte kommt an ihrem neuen Platz zur Ruhe',
  'Scale, tilt and shadow ease back to rest as the card settles': 'Größe, Neigung und Schatten kehren sanft in die Ruhelage zurück, während die Karte einrastet',
} satisfies Dictionary

export const keep: Keep = []
