import type { Dictionary } from '@/i18n'
import type { Keep } from '@/i18n/demo'

export default {
  // Sample projects (the names stay)
  'Updated 2 hours ago · 4 members': 'Vor 2 Std. aktualisiert · 4 Mitglieder',
  'Updated yesterday · 6 members': 'Gestern aktualisiert · 6 Mitglieder',
  'Updated 3 days ago · 3 members': 'Vor 3 Tagen aktualisiert · 3 Mitglieder',
  'Created just now · 1 member': 'Gerade erstellt · 1 Mitglied',
  'Untitled project {number}': 'Unbenanntes Projekt {number}',
  // The search the demo and its script use: it has to find nothing among the sample projects.
  invoice: 'Rechnung',

  // The three kinds of empty state
  'First use': 'Erste Nutzung',
  'No results': 'Keine Ergebnisse',
  Cleared: 'Erledigt',
  'Empty state kind': 'Art des leeren Zustands',
  'Create your first project': 'Erstelle dein erstes Projekt',
  'Projects bring files, tasks and teammates together. Start from scratch or bring in an existing workspace.':
    'Projekte bündeln Dateien, Aufgaben und Teammitglieder. Fang neu an oder übernimm einen bestehenden Workspace.',
  'No projects match “{query}”': 'Keine Projekte passen zu „{query}“',
  'No projects match these filters': 'Keine Projekte passen zu diesen Filtern',
  'Nothing here is shared with you yet. Clear the filters to see all projects.': 'Hier ist noch nichts für dich freigegeben. Entferne die Filter, um alle Projekte zu sehen.',
  'Check the spelling, try a broader term, or clear the filters.': 'Prüfe die Schreibweise, versuche einen allgemeineren Begriff oder entferne die Filter.',
  'All caught up': 'Alles erledigt',
  'You have archived every project. New projects will show up here.': 'Du hast alle Projekte archiviert. Neue Projekte erscheinen hier.',
  '{count} project shown.': '{count} Projekt angezeigt.',
  '{count} projects shown.': '{count} Projekte angezeigt.',
  'No data': 'Keine Daten',

  // Actions and the list
  'Create project': 'Projekt erstellen',
  Import: 'Importieren',
  'Clear filters': 'Filter entfernen',
  'New project': 'Neues Projekt',
  New: 'Neu',
  'Restore all': 'Alle wiederherstellen',
  Projects: 'Projekte',
  'Archive {name}': '{name} archivieren',
  Archive: 'Archivieren',
  'Search projects': 'Projekte suchen',
  'Shared with me': 'Für mich freigegeben',

  // Step Through
  'Nothing exists yet, so the space explains what it is for and offers one primary action. A secondary action covers people who already have data elsewhere.':
    'Noch gibt es nichts, daher erklärt der Bereich, wofür er da ist, und bietet eine Hauptaktion an. Eine Nebenaktion ist für alle da, die ihre Daten bereits anderswo haben.',
  'The list is not empty, the search is. The message echoes the search term and the main action undoes the cause: Clear filters.':
    'Nicht die Liste ist leer, sondern die Suche. Die Meldung wiederholt den Suchbegriff, und die Hauptaktion behebt die Ursache: „Filter entfernen“.',
  'Everything has been dealt with. This is a positive state: say so, and offer the next step instead of leaving a blank area.':
    'Alles ist erledigt. Das ist ein positiver Zustand: Sag das und biete den nächsten Schritt an, statt eine leere Fläche zu hinterlassen.',

  // Script
  'An empty area that only says “No data”': 'Eine leere Fläche, auf der nur „Keine Daten“ steht',
  'First use: explain the space and offer one clear next step': 'Erste Nutzung: den Bereich erklären und einen klaren nächsten Schritt anbieten',
  'One clear primary action': 'Eine klare Hauptaktion',
  'One primary action, one secondary': 'Eine Hauptaktion, eine Nebenaktion',
  Content: 'Inhalt',
  'The first project turns the empty state into content': 'Das erste Projekt verwandelt den leeren Zustand in Inhalt',
  'A search finds nothing': 'Eine Suche findet nichts',
  'The message offers the way out': 'Die Meldung zeigt den Ausweg',
  'The message echoes the search term and offers the way out': 'Die Meldung wiederholt den Suchbegriff und zeigt den Ausweg',
  'Archiving the last project leaves the same blank area': 'Wird das letzte Projekt archiviert, bleibt dieselbe leere Fläche',
  'Finishing everything is a state worth celebrating': 'Alles erledigt zu haben, ist ein Grund zum Feiern',
  'A positive empty state: say so and offer the next step': 'Ein positiver leerer Zustand: das sagen und den nächsten Schritt anbieten',
} satisfies Dictionary

/** Sample project names: the same in both languages. */
export const keep: Keep = ['Website Redesign', 'Mobile App Launch', 'Q3 Marketing Plan']
