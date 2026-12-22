import type { Dictionary } from '@/i18n'
import type { Keep } from '@/i18n/demo'

export default {
  'Edited just now · 2.4 MB': 'Gerade eben bearbeitet · 2,4 MB',
  // Button labels (shown under the buttons, also on the card) and chapter marks of the script.
  Save: 'Speichern',
  'Copy link': 'Link kopieren',
  Bookmark: 'Merken',
  '{action}: done': '{action}: erledigt',

  // Script
  'Saving the document': 'Das Dokument wird gespeichert',
  'Nothing happens on the screen': 'Auf dem Bildschirm passiert nichts',
  'Was it saved? The icon looks as it did before': 'Wurde gespeichert? Das Icon sieht aus wie vorher',
  'A ring expands from the button edge and fades out': 'Ein Ring breitet sich vom Rand des Buttons aus und verblasst',
  'The icon changes to a check — confirmation without any text': 'Das Icon wird zum Häkchen – eine Bestätigung ganz ohne Text',
  Copy: 'Kopieren',
  'Copying the link': 'Der Link wird kopiert',
  'Bookmarking the file': 'Die Datei wird gemerkt',
  'A slight scale bump adds weight to the acknowledgement': 'Ein leichtes, kurzes Vergrößern verleiht der Bestätigung Gewicht',
} satisfies Dictionary

export const keep: Keep = [
  // Sample file name.
  'Monthly Report.pdf',
]
