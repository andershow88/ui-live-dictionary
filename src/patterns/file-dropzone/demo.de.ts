import type { Dictionary } from '@/i18n'
import type { Keep } from '@/i18n/demo'

export default {
  // Validation
  '{type} files aren’t supported': '{type}-Dateien nicht unterstützt',
  'This file type isn’t supported': 'Dateityp nicht unterstützt',
  '{size} is over the {limit} MB limit': '{size} liegt über dem Limit von {limit} MB',
  'Only PDF, PNG and JPG files are accepted': 'Nur PDF-, PNG- und JPG-Dateien werden angenommen',

  // Announcements
  '{name} failed at {percent} percent': '{name} bei {percent} Prozent fehlgeschlagen',
  '{name} uploaded': '{name} hochgeladen',
  '{count} file uploading': '{count} Datei wird hochgeladen',
  '{count} files uploading': '{count} Dateien werden hochgeladen',
  '{name} rejected: {reason}': '{name} abgelehnt: {reason}',
  'Retrying upload': 'Upload wird erneut versucht',
  'Upload canceled': 'Upload abgebrochen',

  Downloads: 'Downloads',
  Uploads: 'Uploads',
  'Uploading {name}': '{name} wird hochgeladen',
  'Uploaded · {size}': 'Hochgeladen · {size}',
  'Upload interrupted at {percent}': 'Upload bei {percent} unterbrochen',
  Canceled: 'Abgebrochen',
  Cancel: 'Abbrechen',
  Retry: 'Erneut versuchen',
  'Remove {name}': '{name} entfernen',
  'Release to upload': 'Zum Hochladen loslassen',
  'Can’t upload this file': 'Upload nicht möglich',
  'Drop files to upload': 'Dateien hier ablegen',
  'PDF, PNG, JPG · {max} MB max': 'PDF, PNG, JPG · max. {max} MB',
  'PDF, PNG or JPG · up to {max} MB': 'PDF, PNG oder JPG · bis {max} MB',
  'Browse files': 'Dateien auswählen',
  Attachment: 'Anhang',
  'Dropping a file here gives no feedback: no preview of what will happen, no validation, no progress.':
    'Beim Ablegen einer Datei gibt es hier keine Rückmeldung: keine Vorschau auf das, was passiert, keine Validierung, kein Fortschritt.',
  'Upload to Project Assets': 'In Projektdateien hochladen',
  Upload: 'Hochladen',
  'Simulated upload: only file names, types and sizes are read. Nothing leaves your browser.':
    'Simulierter Upload: Nur Dateinamen, -typen und -größen werden gelesen. Nichts verlässt deinen Browser.',

  // Script
  'No feedback': 'Keine Rückmeldung',
  'Dragging a file over a bare file input shows nothing': 'Wird eine Datei über ein einfaches Dateifeld gezogen, zeigt es nichts an',
  'No tint, no preview and no validation while the file is over it': 'Keine Färbung, keine Vorschau und keine Validierung, solange die Datei darüber ist',
  'No warning': 'Keine Warnung',
  'An unsupported file gets no warning before it is dropped': 'Eine nicht unterstützte Datei löst vor dem Ablegen keine Warnung aus',
  Accept: 'Annehmen',
  'Drag a file from the tray over the drop zone': 'Ziehe eine Datei aus den Downloads über den Ablagebereich',
  'The zone tints blue while a valid file is over it': 'Der Bereich färbt sich blau, solange eine gültige Datei darüber ist',
  'Each upload gets its own progress and a Cancel button': 'Jeder Upload hat einen eigenen Fortschritt und einen Button „Abbrechen“',
  Reject: 'Ablehnen',
  'An unsupported file is rejected while still dragging': 'Eine nicht unterstützte Datei wird schon beim Ziehen abgelehnt',
  'The zone turns red and explains why — before the drop': 'Der Bereich wird rot und nennt den Grund – noch vor dem Ablegen',
  'A failed upload offers Retry': 'Ein fehlgeschlagener Upload bietet „Erneut versuchen“ an',
  'The error names what happened and keeps the file in the list': 'Der Fehler benennt, was passiert ist, und die Datei bleibt in der Liste',
  Progress: 'Fortschritt',
  'Each accepted file uploads on its own': 'Jede angenommene Datei wird einzeln hochgeladen',
} satisfies Dictionary

export const keep: Keep = [
  // Sample file names, shown as they are in both languages.
  'Q4 Report.pdf',
  'Brand Guidelines.pdf',
  'setup-helper.exe',
  'Product Demo.pdf',
  // DataTransfer type identifier (dataTransfer.types.includes('Files')), never shown.
  'Files',
]
