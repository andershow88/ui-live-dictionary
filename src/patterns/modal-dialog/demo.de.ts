import type { Dictionary } from '@/i18n'
import type { Keep } from '@/i18n/demo'

export default {
  // Roles
  Owner: 'Inhaber',
  Admin: 'Admin',
  Editor: 'Bearbeiter',
  Viewer: 'Betrachter',
  Invited: 'Eingeladen',

  // Page
  'Invitation sent to {address}': 'Einladung an {address} gesendet',
  'Team members': 'Teammitglieder',
  'Northwind workspace · {count} people': 'Arbeitsbereich Northwind · {count} Personen',
  // Short so the button stays next to the heading in the card preview.
  'Invite teammates': 'Team einladen',
  'Filter members': 'Mitglieder filtern',
  Members: 'Mitglieder',

  // Dialog
  'They get an email with a link to join Northwind.': 'Sie erhalten per E-Mail einen Beitrittslink für Northwind.',
  'Close dialog': 'Dialog schließen',
  'Email address': 'E-Mail-Adresse',
  'name@company.com': 'name@firma.de',
  'Send a welcome message': 'Willkommensnachricht senden',
  Cancel: 'Abbrechen',
  'Send invite': 'Einladen',

  // Script
  Open: 'Öffnen',
  'A dialog opened without focus management': 'Ein Dialog, geöffnet ohne Fokusverwaltung',
  'Focus stays on the button behind the dialog': 'Der Fokus bleibt auf dem Button hinter dem Dialog',
  Keyboard: 'Tastatur',
  'Tab walks into the page behind the dialog': 'Tab wandert in die Seite hinter dem Dialog',
  'The keyboard user is now editing the hidden page': 'Wer die Tastatur nutzt, bearbeitet jetzt die verdeckte Seite',
  'Escape does nothing — only the mouse can close it': 'Esc bewirkt nichts – nur die Maus kann ihn schließen',
  'Open the dialog from its trigger': 'Öffne den Dialog über seinen Auslöser',
  'Focus moves into the dialog and the page behind it becomes inert': 'Der Fokus wandert in den Dialog, und die Seite dahinter wird inert',
  'Focus trap': 'Fokusfalle',
  'Tab and Shift+Tab stay inside the dialog': 'Tab und Umschalt+Tab bleiben im Dialog',
  'After the last control, Tab wraps to the first': 'Nach dem letzten Bedienelement springt Tab zum ersten',
  Dismiss: 'Schließen',
  'Escape closes the dialog and returns focus to the trigger': 'Esc schließt den Dialog und gibt den Fokus an den Auslöser zurück',
  'Focus is back on “Invite teammates”': 'Der Fokus ist zurück auf „Team einladen“',
} satisfies Dictionary

export const keep: Keep = [
  // Sample people.
  'Maya Chen',
  'Jonas Weber',
  'Priya Nair',
  'Lena Okafor',
  // An invited address is shown as typed.
  /^[\w.+-]+@[\w.-]+$/,
]
