import type { Dictionary } from '@/i18n'
import type { Keep } from '@/i18n/demo'

export default {
  // Levels (LEVELS and the labels of evaluate)
  'Too weak': 'Zu schwach',
  Weak: 'Schwach',
  Fair: 'Mittel',
  Good: 'Gut',
  Strong: 'Stark',
  'Too common': 'Zu gängig',
  'Too short': 'Zu kurz',

  // Hints
  'Use at least {minLength} characters. Longer is better.': 'Verwende mindestens {minLength} Zeichen. Länger ist besser.',
  'This is a well-known password. Try three or four unrelated words.': 'Das ist ein bekanntes Passwort. Versuche drei oder vier zusammenhanglose Wörter.',
  'Add {count} more character.': 'Füge noch {count} Zeichen hinzu.',
  'Add {count} more characters.': 'Füge noch {count} Zeichen hinzu.',
  'Too many repeated characters. Mix in different ones or more words.': 'Zu viele wiederholte Zeichen. Nimm andere Zeichen oder mehr Wörter dazu.',
  'Add another word or two.': 'Füge noch ein, zwei Wörter hinzu.',
  'Getting there. Add another word or two.': 'Auf gutem Weg. Füge noch ein, zwei Wörter hinzu.',
  'Good. A few more characters would make it excellent.': 'Gut. Ein paar Zeichen mehr würden es hervorragend machen.',
  'Strong. Long phrases are easy to remember and hard to guess.': 'Stark. Lange Wortfolgen sind leicht zu merken und schwer zu erraten.',
  'Password strength: {label}. {hint}': 'Passwortstärke: {label}. {hint}',

  // Form
  'Create a password': 'Erstelle ein Passwort',
  'You will use it to sign in to Fjord Analytics.': 'Damit meldest du dich bei Fjord Analytics an.',
  Password: 'Passwort',
  'Show password': 'Passwort anzeigen',
  'Your password must contain:': 'Dein Passwort muss Folgendes enthalten:',
  'At least {minLength} characters': 'Mindestens {minLength} Zeichen',
  'One uppercase letter': 'Ein Großbuchstabe',
  'One number': 'Eine Ziffer',
  'One symbol': 'Ein Sonderzeichen',

  // Script
  Rules: 'Regeln',
  'A static rule list gives no feedback while you type': 'Eine statische Regelliste gibt beim Tippen keine Rückmeldung',
  'Nothing reacts to what was typed: the rules stay the same': 'Nichts reagiert auf die Eingabe: Die Regeln bleiben gleich',
  'Longer password': 'Längeres Passwort',
  'There is no way to reveal the password to check it': 'Das Passwort lässt sich nicht einblenden, um es zu prüfen',
  'Without the list of known passwords, only the length counts': 'Ohne die Liste bekannter Passwörter zählt nur die Länge',
  'A predictable password is flagged straight away': 'Ein vorhersehbares Passwort wird sofort markiert',
  'The meter always has a text label, not only a colour': 'Die Anzeige hat immer eine Textbeschriftung, nicht nur eine Farbe',
  'The meter always has a text label, and the hint says what to do': 'Die Anzeige hat immer eine Textbeschriftung, und der Hinweis sagt, was zu tun ist',
  Reveal: 'Einblenden',
  Hide: 'Verbergen',
  'The toggle hides what you typed': 'Der Umschalter verbirgt, was du getippt hast',
  'The toggle reveals what you typed': 'Der Umschalter zeigt, was du getippt hast',
  Improve: 'Verbessern',
  'Length helps most: a few unrelated words beat a clever short one': 'Länge hilft am meisten: Ein paar zusammenhanglose Wörter schlagen ein cleveres kurzes Passwort',
  'Each added word moves the meter': 'Jedes weitere Wort bewegt die Anzeige',
  'Each added word moves the meter and the hint follows': 'Jedes weitere Wort bewegt die Anzeige, und der Hinweis passt sich an',
} satisfies Dictionary

export const keep: Keep = []
