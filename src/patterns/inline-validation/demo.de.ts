import type { Dictionary } from '@/i18n'
import type { Keep } from '@/i18n/demo'

export default {
  // The plain side of the comparison
  'The address is incomplete, and the form says nothing about it': 'Die Adresse ist unvollständig, und das Formular sagt nichts dazu',
  'Everything comes at once, after sending': 'Alles kommt auf einmal, nach dem Absenden',
  'A list at the top: which field it means has to be looked up': 'Eine Liste ganz oben: Welches Feld gemeint ist, musst du selbst suchen',
  'Whether it is right now shows only when it is sent again': 'Ob es jetzt stimmt, zeigt sich erst beim nächsten Absenden',
  // Field labels and rules
  'Work email': 'Geschäftliche E-Mail',
  Username: 'Benutzername',
  'Enter your work email.': 'Gib deine geschäftliche E-Mail-Adresse ein.',
  'Include an @ in the address, like name@company.com.': 'Füge der Adresse ein @ hinzu, z. B. name@company.com.',
  'Add the domain after the @, like name@company.com.': 'Ergänze die Domain nach dem @, z. B. name@company.com.',
  'Choose a username.': 'Wähle einen Benutzernamen.',
  'Use at least 3 characters.': 'Verwende mindestens 3 Zeichen.',
  'Use 20 characters or fewer.': 'Verwende höchstens 20 Zeichen.',
  'Use lowercase letters, numbers, dots or underscores.': 'Verwende Kleinbuchstaben, Ziffern, Punkte oder Unterstriche.',
  '{name} is taken. Try {name}.k or {name}2027.': '{name} ist vergeben. Versuche {name}.k oder {name}2027.',
  '{name} is available.': '{name} ist verfügbar.',
  '{count} field needs attention. {message}': '{count} Feld muss überprüft werden. {message}',
  '{count} fields need attention. {message}': '{count} Felder müssen überprüft werden. {message}',
  'We will send a confirmation link here.': 'Hierhin senden wir einen Bestätigungslink.',
  '3–20 characters: letters, numbers, dots or underscores.': '3 – 20 Zeichen: Buchstaben, Ziffern, Punkte oder Unterstriche.',
  'e.g. maya.k': 'z. B. maya.k',
  'Checking availability…': 'Verfügbarkeit wird geprüft…',
  'Waiting for the availability check, then your account is created.': 'Die Verfügbarkeitsprüfung läuft noch, danach wird dein Konto erstellt.',
  'Waiting for the check…': 'Prüfung läuft noch…',

  // Form
  'Create your account': 'Erstelle dein Konto',
  'Start your 14-day trial of Fjord Analytics.': 'Starte deine 14-tägige Testphase von Fjord Analytics.',
  'Form errors': 'Formularfehler',
  '{count} error to fix': '{count} Fehler zu beheben',
  '{count} errors to fix': '{count} Fehler zu beheben',
  'Create account': 'Konto erstellen',
  'Creating account…': 'Konto wird erstellt…',
  'Account created.': 'Konto erstellt.',
  'Account created': 'Konto erstellt',
  'Check {email} to confirm your address.': 'Prüfe dein Postfach ({email}), um deine Adresse zu bestätigen.',
  'Check your inbox to confirm your address.': 'Prüfe dein Postfach, um deine Adresse zu bestätigen.',

  // Script
  'On blur': 'Beim Verlassen',
  'Type an incomplete address, then leave the field': 'Tippe eine unvollständige Adresse und verlasse dann das Feld',
  'With “on submit”, nothing is flagged until the form is sent': 'Mit „Beim Absenden“ wird nichts markiert, bis das Formular gesendet ist',
  'The message appears next to the field, with an icon and a suggestion': 'Die Meldung erscheint neben dem Feld, mit einem Icon und einem Vorschlag',
  Fix: 'Korrigieren',
  'Fixing the value clears the error as you type': 'Beim Korrigieren verschwindet der Fehler schon während des Tippens',
  Async: 'Asynchron',
  'The username is checked after a short pause': 'Der Benutzername wird nach einer kurzen Pause geprüft',
  'A taken name explains the problem and suggests alternatives': 'Bei einem vergebenen Namen erklärt die Meldung das Problem und schlägt Alternativen vor',
  Submit: 'Absenden',
} satisfies Dictionary

/** The example address is the same in both languages, like the sample product name in the form. */
export const keep: Keep = ['name@company.com']
