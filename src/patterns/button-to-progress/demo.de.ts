import type { Dictionary } from '@/i18n'
import type { Keep } from '@/i18n/demo'

export default {
  // File card and caption
  'Generated today · 2.4 MB': 'Heute erstellt · 2,4 MB',
  'Monthly Report.pdf · 2.4 MB': 'Monthly Report.pdf · 2,4 MB',
  'Starting export…': 'Export wird gestartet…',
  'Preparing export…': 'Export wird vorbereitet…',
  'Exporting… {percent}%': 'Wird exportiert… {percent} %',
  'Saved to Downloads': 'In Downloads gespeichert',
  'Export failed. Try again.': 'Export fehlgeschlagen. Versuche es erneut.',

  // Button (fixed widths per state: the labels stay short)
  'Export report': 'Exportieren',
  'Exporting, {percent} percent': 'Wird exportiert, {percent} Prozent',
  'Export complete': 'Export abgeschlossen',
  'Export failed': 'Export fehlgeschlagen',
  Done: 'Fertig',
  Failed: 'Fehler',
  'Reset button': 'Button zurücksetzen',

  // Step Through
  'Idle state': 'Ruhezustand',
  'The button shows its label and invites an action. Nothing is running.': 'Der Button zeigt seine Beschriftung und lädt zu einer Aktion ein. Es läuft nichts.',
  'Pointer enters': 'Zeiger erreicht den Button',
  'Hover feedback — a slightly darker surface and a lifted shadow — confirms that the button is interactive.':
    'Hover-Feedback – eine etwas dunklere Fläche und ein angehobener Schatten – bestätigt, dass der Button interaktiv ist.',
  'Button pressed': 'Button gedrückt',
  'Pressing scales the button down a few percent so the press feels physical.': 'Beim Drücken schrumpft der Button um wenige Prozent, damit sich der Druck körperlich anfühlt.',
  'Button contracts': 'Button zieht sich zusammen',
  'On activation the width animates from a pill to a circle and the label fades out. The button is now disabled so it cannot be triggered twice.':
    'Beim Aktivieren animiert die Breite von einem Pill-Button zu einem Kreis, und die Beschriftung blendet aus. Der Button ist jetzt deaktiviert, damit er nicht zweimal ausgelöst werden kann.',
  'width: pill → circle': 'width: Pill-Button → Kreis',
  'Loading indicator appears': 'Ladeindikator erscheint',
  'A spinner replaces the label while the request starts and its duration is still unknown.': 'Ein Spinner ersetzt die Beschriftung, während die Anfrage startet und ihre Dauer noch unbekannt ist.',
  'indeterminate progress': 'unbestimmter Fortschritt',
  'Progress advances': 'Fortschritt läuft',
  'As soon as progress can be measured, the spinner becomes a determinate ring that fills up. The caption reports the percentage.':
    'Sobald sich der Fortschritt messen lässt, wird aus dem Spinner ein Fortschrittsring, der sich füllt. Der Text darunter meldet den Prozentwert.',
  'Success state appears': 'Erfolgszustand erscheint',
  'The circle widens into a pill, turns green and shows a check mark with a short confirmation.': 'Der Kreis weitet sich zu einem Pill-Button, wird grün und zeigt ein Häkchen mit einer kurzen Bestätigung.',
  'Original state restored': 'Ausgangszustand wiederhergestellt',
  'After a moment the button returns to its idle appearance and can be used again.': 'Nach einem Moment kehrt der Button in seinen Ruhezustand zurück und kann wieder verwendet werden.',

  // Script
  Idle: 'Ruhezustand',
  'The button invites an action': 'Der Button lädt zu einer Aktion ein',
  Press: 'Drücken',
  'Pressing starts the export': 'Drücken startet den Export',
  Loading: 'Laden',
  'The button looks as if nothing had happened': 'Der Button sieht aus, als wäre nichts passiert',
  'The export is running, but nothing shows it': 'Der Export läuft, aber nichts zeigt es',
  'No progress, no end in sight': 'Kein Fortschritt, kein Ende in Sicht',
  'An invitation to click again': 'Eine Einladung, noch einmal zu klicken',
  'The result appears out of nowhere': 'Das Ergebnis erscheint aus dem Nichts',
  'Until the very end, nothing hinted at the outcome': 'Bis ganz zum Schluss deutete nichts auf den Ausgang hin',
  'The pill contracts into a circle and is disabled while work is running': 'Der Pill-Button zieht sich zu einem Kreis zusammen und ist deaktiviert, solange gearbeitet wird',
  'The button contracts; a ring replaces the label': 'Der Button zieht sich zusammen; ein Ring ersetzt die Beschriftung',
  'The button contracts; a spinner replaces the label': 'Der Button zieht sich zusammen; ein Spinner ersetzt die Beschriftung',
  Progress: 'Fortschritt',
  'Progress advances …': 'Der Fortschritt läuft …',
  'Progress advances as the file is prepared': 'Der Fortschritt läuft, während die Datei vorbereitet wird',
  'Progress is measurable from the start: a determinate ring': 'Der Fortschritt ist von Anfang an messbar: ein Fortschrittsring',
  'Once progress is measurable, the spinner becomes a determinate ring': 'Sobald der Fortschritt messbar ist, wird aus dem Spinner ein Fortschrittsring',
  Success: 'Erfolg',
  Error: 'Fehler',
  'Success: the button turns green and confirms': 'Erfolg: Der Button wird grün und bestätigt',
  'Error: the button turns red and shakes': 'Fehler: Der Button wird rot und wackelt',
  'The original state is restored': 'Der Ausgangszustand ist wiederhergestellt',
  'Error path': 'Fehlerpfad',
  'Success path': 'Erfolgspfad',
  'The error path with the same component': 'Der Fehlerpfad mit derselben Komponente',
  'The success path with the same component': 'Der Erfolgspfad mit derselben Komponente',
  'A failure ends in a clear error state, not a frozen spinner': 'Ein Fehlschlag endet in einem klaren Fehlerzustand, nicht in einem eingefrorenen Spinner',
  'Success is confirmed in the button itself': 'Der Erfolg wird im Button selbst bestätigt',
} satisfies Dictionary

/** File name of the sample export, the same in both languages. */
export const keep: Keep = ['Monthly Report.pdf']
