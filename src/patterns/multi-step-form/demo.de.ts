import type { Dictionary } from '@/i18n'
import type { Keep } from '@/i18n/demo'

export default {
  // Steps and their introductions
  Account: 'Konto',
  Workspace: 'Workspace',
  Invite: 'Einladen',
  Review: 'Prüfen',
  'Step {current} of {total}: {name}': 'Schritt {current} von {total}: {name}',
  'Tell us who you are so teammates recognise you.': 'Sag uns, wer du bist, damit dein Team dich erkennt.',
  'Name the space where your team will work.': 'Gib dem Bereich einen Namen, in dem dein Team arbeiten wird.',
  'Optional: invite teammates now, or do it later.': 'Optional: Lade jetzt Teammitglieder ein oder mach das später.',
  'Check everything before we create your workspace.': 'Prüfe alles, bevor wir deinen Workspace erstellen.',
  Progress: 'Fortschritt',
  '(completed)': '(abgeschlossen)',
  '(current step)': '(aktueller Schritt)',
  '(not started)': '(noch nicht begonnen)',

  // Fields
  'Full name': 'Vollständiger Name',
  'Work email': 'Geschäftliche E-Mail',
  'Workspace name': 'Workspace-Name',
  'Team size': 'Teamgröße',
  'Just me': 'Nur ich',
  'Teammate emails <muted>(optional)</muted>': 'E-Mails der Teammitglieder <muted>(optional)</muted>',
  'Separate addresses with commas. You can always invite people later.': 'Trenne die Adressen durch Kommas. Du kannst Personen auch später jederzeit einladen.',

  // Validation (messages of utils.ts)
  'Enter your full name.': 'Gib deinen vollständigen Namen ein.',
  'Enter your work email.': 'Gib deine geschäftliche E-Mail-Adresse ein.',
  'Enter a valid email address, like name@company.com.': 'Gib eine gültige E-Mail-Adresse ein, z. B. name@company.com.',
  'Choose a workspace name with at least 3 characters.': 'Wähle einen Workspace-Namen mit mindestens 3 Zeichen.',
  'Select the size of your team.': 'Wähle die Größe deines Teams.',
  '“{address}” is not a valid email address.': '„{address}“ ist keine gültige E-Mail-Adresse.',
  '{count} field needs attention.': '{count} Feld muss überprüft werden.',
  '{count} fields need attention.': '{count} Felder müssen überprüft werden.',

  // Review
  Name: 'Name',
  Email: 'E-Mail',
  Invitations: 'Einladungen',
  '{count} person': '{count} Person',
  '{count} people': '{count} Personen',
  'None yet': 'Noch keine',
  'Edit<sr> {section}</sr>': 'Bearbeiten<sr>: {section}</sr>',
  account: 'Konto',
  workspace: 'Workspace',
  invitations: 'Einladungen',

  // Buttons and confirmation
  Back: 'Zurück',
  Next: 'Weiter',
  'Create workspace': 'Workspace erstellen',
  'Workspace created': 'Workspace erstellt',
  'Workspace {name} created.': 'Workspace {name} erstellt.',
  '{name} is ready.': '{name} ist bereit.',
  '{count} invitation sent.': '{count} Einladung gesendet.',
  '{count} invitations sent.': '{count} Einladungen gesendet.',
  'Invite teammates any time.': 'Teammitglieder kannst du jederzeit einladen.',

  // Baseline
  'Set up your workspace': 'Richte deinen Workspace ein',
  'Setup form': 'Einrichtungsformular',

  // Script
  'One long form': 'Ein langes Formular',
  'Everything is asked at once on one long page': 'Alles wird auf einmal auf einer langen Seite abgefragt',
  'The user cannot see how much is left, and mistakes surface only at the end': 'Man sieht nicht, wie viel noch fehlt, und Fehler zeigen sich erst am Ende',
  'Errors appear far from where the user is looking': 'Fehler erscheinen weit weg von der Stelle, auf die man gerade schaut',
  Validate: 'Validieren',
  'Each step is validated before moving on': 'Jeder Schritt wird geprüft, bevor es weitergeht',
  'Errors are attached to their fields and focus moves to the first one': 'Fehler stehen direkt bei ihren Feldern, und der Fokus springt zum ersten',
  Forward: 'Vorwärts',
  'Moving forward shows the next step': 'Beim Vorwärtsgehen erscheint der nächste Schritt',
  'Moving forward slides the next step in from the right': 'Beim Vorwärtsgehen gleitet der nächste Schritt von rechts herein',
  'Focus moves to the new heading, which says “Step 2 of 4”': 'Der Fokus springt zur neuen Überschrift, die „Schritt 2 von 4“ lautet',
  'Completed steps are clickable, and nothing entered is lost': 'Abgeschlossene Schritte sind anklickbar, und keine Eingabe geht verloren',
  'Going back: the data is still there': 'Zurück: Die Daten sind noch da',
  'Going back slides the other way — the data is still there': 'Beim Zurückgehen gleitet der Schritt in die andere Richtung – die Daten sind noch da',
} satisfies Dictionary

/** Sample person, company and addresses: the same in both languages. */
export const keep: Keep = ['Maya Chen', 'Northwind Studio', /^[\w.]+@northwind(\.example)?(, [\w.]+@northwind\.example)*$/]
