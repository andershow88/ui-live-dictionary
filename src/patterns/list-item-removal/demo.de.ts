import type { Dictionary } from '@/i18n'
import type { Keep } from '@/i18n/demo'

export default {
  // File details (sizes, item counts and last edit; the file names stay)
  '12.4 MB · Edited today': '12,4 MB · Heute bearbeitet',
  '2.1 MB · Edited yesterday': '2,1 MB · Gestern bearbeitet',
  '18 KB · Edited Monday': '18 KB · Am Montag bearbeitet',
  '48 items · Edited last week': '48 Elemente · Letzte Woche bearbeitet',
  '640 KB · Edited last week': '640 KB · Letzte Woche bearbeitet',
  '24.8 MB · Edited Dec 2': '24,8 MB · Am 2. Dez. bearbeitet',

  Files: 'Dateien',
  // The English source always uses the plural (“1 items” included); German mirrors it.
  '{count} item': '{count} Element',
  '{count} items': '{count} Elemente',
  'Delete {name}': '{name} löschen',
  'No files left.': 'Keine Dateien mehr.',
  'Deleted “{name}”': 'Gelöscht: „{name}“',
  '{name} deleted. Undo available.': '{name} gelöscht. Kann rückgängig gemacht werden.',
  '{name} restored.': '{name} wiederhergestellt.',
  Undo: 'Rückgängig',
  'Delete a file: it exits, then the gap closes.': 'Lösche eine Datei: Sie wird ausgeblendet, dann schließt sich die Lücke.',
  'Delete a file: it disappears and the list jumps.': 'Lösche eine Datei: Sie verschwindet, und die Liste springt.',

  // Script
  Delete: 'Löschen',
  'Delete a file with its trash button': 'Lösche eine Datei mit ihrem Papierkorb-Button',
  'The row disappears at once and everything below jumps up': 'Die Zeile verschwindet sofort, und alles darunter springt nach oben',
  'The row fades out first, then its space collapses': 'Die Zeile wird zuerst ausgeblendet, dann klappt ihr Platz zusammen',
  Collapse: 'Lücke schließen',
  'No transition: the list jumps': 'Kein Übergang: Die Liste springt',
  'The remaining rows glide up to fill the gap': 'Die übrigen Zeilen gleiten nach oben und füllen die Lücke',
  'Undo restores the file with an enter animation': '„Rückgängig“ stellt die Datei mit einer Eintrittsanimation wieder her',
  'The row pops back in': 'Die Zeile springt wieder herein',
  'Rows make room and the file re-enters': 'Die Zeilen machen Platz, und die Datei kehrt zurück',
  'Undo puts the file back': 'Rückgängig holt die Datei zurück',
  'Several deletions in a row: one jump after another': 'Mehrere Löschungen hintereinander: ein Sprung nach dem anderen',
  'Several deletions in a row stay smooth': 'Auch mehrere Löschungen hintereinander bleiben flüssig',
} satisfies Dictionary

export const keep: Keep = [
  // File and folder names.
  'Design System.fig',
  'Monthly Report.pdf',
  'Product Roadmap.md',
  'Project Assets',
  'Q4 Metrics.xlsx',
  'Investor Deck.key',
]
