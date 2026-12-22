import type { Dictionary } from '@/i18n'
import type { Keep } from '@/i18n/demo'

export default {
  // The plain side of the comparison
  'One plain field: nothing shows how long the code is': 'Ein einfaches Feld: Nichts zeigt, wie lang der Code ist',
  'Every code has to be sent by hand': 'Jeder Code muss von Hand abgeschickt werden',
  'The wrong code stays in the field until somebody deletes it': 'Der falsche Code bleibt im Feld, bis ihn jemand löscht',
  'Verifying code': 'Code wird geprüft',
  'Code verified. Signing you in.': 'Code bestätigt. Du wirst angemeldet.',
  'That code is not valid. Check the message and try again.': 'Dieser Code ist ungültig. Prüfe die Nachricht und versuche es erneut.',
  'That code is incorrect. {count} attempt left.': 'Dieser Code ist falsch. Noch {count} Versuch.',
  'That code is incorrect. {count} attempts left.': 'Dieser Code ist falsch. Noch {count} Versuche.',
  'That code is incorrect. Request a new code.': 'Dieser Code ist falsch. Fordere einen neuen Code an.',
  'Error: {message}': 'Fehler: {message}',
  'Enter the {length}-digit code.': 'Gib den {length}-stelligen Code ein.',
  'Verify your identity': 'Bestätige deine Identität',
  'Enter the {length}-digit code we sent to •••• 4821': 'Gib den {length}-stelligen Code ein, den wir an •••• 4821 gesendet haben',
  'Verification code': 'Bestätigungscode',
  'Verifying…': 'Wird geprüft…',
  'Code verified': 'Code bestätigt',
  'Type the code from the text message.': 'Tippe den Code aus der SMS ab.',
  'Digits only': 'Nur Ziffern',
  'Digits only · paste a full code to fill every box': 'Nur Ziffern · füge einen ganzen Code ein, um alle Kästchen zu füllen',
  'Enter the code digits.': 'Gib die Ziffern des Codes ein.',
  Verify: 'Bestätigen',

  // Script
  Type: 'Eingeben',
  'Click the field and type a code — digits fill the boxes one by one': 'Klicke in das Feld und tippe einen Code – die Ziffern füllen die Kästchen nacheinander',
  'Submitting happens as soon as the last digit is in': 'Abgesendet wird, sobald die letzte Ziffer eingegeben ist',
  'The Verify button enables once every box is filled': 'Der Button „Bestätigen“ wird aktiv, sobald alle Kästchen gefüllt sind',
  Error: 'Fehler',
  'A wrong code shows the error, shakes once and clears the field': 'Ein falscher Code zeigt den Fehler, wackelt einmal und leert das Feld',
  'The message uses an icon and text, and focus stays in the field': 'Die Meldung besteht aus Icon und Text, und der Fokus bleibt im Feld',
  Paste: 'Einfügen',
  'Pasting a full code fills every box at once': 'Ein eingefügter vollständiger Code füllt alle Kästchen auf einmal',
} satisfies Dictionary

export const keep: Keep = []
