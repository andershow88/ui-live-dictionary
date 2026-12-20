import type { Dictionary } from '@/i18n'
import type { Keep } from '@/i18n/demo'

export default {
  // The scripted "model": the text before the caret and its continuation. Each German prefix is the end of the
  // German text (initial body, typed text), so the suggestions appear in German as they do in English.
  'Thanks for the revised proposal. ': 'Danke für den überarbeiteten Vorschlag. ',
  'I reviewed it with the team and we have two small questions about the timeline.': 'Ich habe ihn mit dem Team durchgesehen, und wir haben zwei kleine Fragen zum Zeitplan.',
  'Could ': 'Könntest ',
  'you send the updated schedule by Friday so we can plan the review?': 'du bis Freitag den aktualisierten Zeitplan schicken, damit wir die Prüfung planen können?',
  'Could you ': 'Könntest du ',
  'send the updated schedule by Friday so we can plan the review?': 'bis Freitag den aktualisierten Zeitplan schicken, damit wir die Prüfung planen können?',
  'Could you share ': 'Könntest du bitte ',
  'the updated schedule by Friday so we can plan the review?': 'den aktualisierten Zeitplan bis Freitag schicken, damit wir die Prüfung planen können?',
  'Hi Maya,\n\nThanks for the revised proposal. ': 'Hallo Maya,\n\nDanke für den überarbeiteten Vorschlag. ',

  'Suggestion available. Press Tab to accept.': 'Vorschlag verfügbar. Drücke Tab zum Übernehmen.',
  'New message': 'Neue Nachricht',
  'Draft saved': 'Entwurf gespeichert',
  To: 'An',
  Subject: 'Betreff',
  'Revised proposal timeline': 'Zeitplan zum neuen Vorschlag',
  'Message body': 'Nachrichtentext',
  'Suggested continuation': 'Vorgeschlagene Fortsetzung',
  Insert: 'Einfügen',
  '<k>Tab</k> to accept': '<k>Tab</k> übernehmen',
  '<k>⌘→</k> next word': '<k>⌘→</k> nächstes Wort',
  '<k>Esc</k> dismiss': '<k>Esc</k> verwerfen',
  Attach: 'Anhängen',
  Send: 'Senden',

  // Typed by the script: "Könntest " + "du " ends with the first prefix; "bitte " starts like the suggestion
  // ("bis …"), then differs and discards it, and "Könntest du bitte " ends with the second prefix.
  '\n\nCould you ': '\n\nKönntest du ',
  '\n\nCould ': '\n\nKönntest ',
  'you ': 'du ',
  'share ': 'bitte ',

  // Script
  Suggestion: 'Vorschlag',
  'The suggestion sits in a separate panel': 'Der Vorschlag steht in einem separaten Panel',
  'The reader must look away from the text and click to use it': 'Man muss vom Text wegschauen und klicken, um ihn zu nutzen',
  Suggest: 'Vorschlagen',
  'A muted suggestion follows the caret': 'Ein blasser Vorschlag folgt der Schreibmarke',
  'The suggestion is not part of the text yet': 'Der Vorschlag ist noch nicht Teil des Textes',
  Accept: 'Übernehmen',
  'Tab accepts the whole suggestion': 'Tab übernimmt den ganzen Vorschlag',
  'After a short pause in typing, a new suggestion appears': 'Nach einer kurzen Tipppause erscheint ein neuer Vorschlag',
  Consume: 'Weitertippen',
  'Typing matching characters consumes the suggestion': 'Passende getippte Zeichen verbrauchen den Vorschlag',
  'A character that does not match discards it': 'Ein nicht passendes Zeichen verwirft ihn',
  'Word by word': 'Wort für Wort',
  'Ctrl or ⌘ + → accepts the next word': 'Strg oder ⌘ + → übernimmt das nächste Wort',
  'Accepting is all-or-nothing in this configuration': 'In dieser Konfiguration wird der Vorschlag nur ganz oder gar nicht übernommen',
  'Escape dismisses it': 'Esc verwirft ihn',
  'With no suggestion visible, Tab keeps moving focus': 'Ist kein Vorschlag sichtbar, verschiebt Tab weiterhin den Fokus',
} satisfies Dictionary

export const keep: Keep = [
  // The recipient (a sample person's name).
  'Maya Okafor',
  // The message body: the German initial text (on the card without the greeting) plus whatever was accepted or
  // typed, shown in the field and its mirror layer.
  /^(Hallo Maya, )?Danke für den überarbeiteten Vorschlag\./,
]
