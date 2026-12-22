import type { Dictionary } from '@/i18n'
import type { Keep } from '@/i18n/demo'

const catalog = {
  // The paragraph and its seven edits, piece by piece. The German pieces form their own German paragraph with
  // edits of the same kind: a tone change, a shorter phrase, a wordy verb, an agreement error ("die … macht"),
  // a restructured clause, a pure deletion and a pure insertion.
  'We are ': 'Wir ',
  'very happy': 'freuen uns riesig',
  pleased: 'freuen uns',
  ' to announce that the new dashboard is now available ': ', bekannt zu geben, dass das neue Dashboard jetzt ',
  'for all of our': 'für alle unsere',
  'to all': 'allen',
  ' customers. It ': ' Kunden bereitsteht. Es ',
  'has a lot of': 'hat ganz viele',
  'includes many': 'bringt viele',
  ' improvements that ': ' Verbesserungen, die es viel schneller ',
  makes: 'macht',
  make: 'machen',
  ' it much faster, and ': ', und ',
  'the setup process was simplified so that': 'der Einrichtungsprozess wurde so vereinfacht, dass',
  'setup is simpler, so': 'die Einrichtung ist einfacher, sodass',
  ' users can get started in ': ' Nutzer in ',
  'a few ': 'ein paar ',
  'minutes.': 'Minuten loslegen können.',
  ' Open the Reports tab to try it today.': ' Öffne den Tab „Berichte“, um es noch heute auszuprobieren.',
  // End of the shorter paragraph on the card (“… die es viel schneller macht.”).
  ' it much faster.': '.',

  'Replace “{removed}” with “{inserted}”': '„{removed}“ durch „{inserted}“ ersetzen',
  'Insert “{inserted}”': '„{inserted}“ einfügen',
  'Delete “{removed}”': '„{removed}“ löschen',
  '{count} suggested edits to review.': '{count} vorgeschlagene Änderungen zu prüfen.',
  'Review complete. {accepted} accepted, {rejected} rejected.': 'Prüfung abgeschlossen. {accepted} angenommen, {rejected} abgelehnt.',
  'Accepted. {left} left.': 'Angenommen. Noch {left}.',
  'Rejected. {left} left.': 'Abgelehnt. Noch {left}.',
  'Change {position} of {total}: {change}': 'Änderung {position} von {total}: {change}',
  'Edits undone. The original text was restored.': 'Änderungen rückgängig gemacht. Der ursprüngliche Text ist wiederhergestellt.',
  'deleted: ': 'gelöscht: ',
  'inserted: ': 'eingefügt: ',
  'Previous change': 'Vorherige Änderung',
  'Next change': 'Nächste Änderung',
  '{position} of {total}': '{position} von {total}',
  Reject: 'Ablehnen',
  Accept: 'Annehmen',
  'Reject all': 'Alle ablehnen',
  'Accept all': 'Alle annehmen',
  'No edits applied': 'Keine Änderungen angewendet',
  '{count} edit applied · {rejected} rejected': '{count} Änderung angewendet · {rejected} abgelehnt',
  '{count} edits applied · {rejected} rejected': '{count} Änderungen angewendet · {rejected} abgelehnt',
  '{count} edit applied': '{count} Änderung angewendet',
  '{count} edits applied': '{count} Änderungen angewendet',
  'Paragraph rewritten': 'Absatz umgeschrieben',
  Undo: 'Rückgängig',
  'Improve writing': 'Text verbessern',
  'Improving…': 'Wird verbessert…',
  'Release notes · Dashboard 3.0': 'Versionshinweise · Dashboard 3.0',
  Draft: 'Entwurf',
  'Suggested edits, {count} to review': 'Vorgeschlagene Änderungen, {count} zu prüfen',
  Paragraph: 'Absatz',
  '<k>↑</k> <k>↓</k> move': '<k>↑</k> <k>↓</k> wechseln',
  '<k>Enter</k> accept': '<k>Enter</k> annehmen',
  '<k>Del</k> reject': '<k>Del</k> ablehnen',
  'Arrow keys move, Enter accepts, Delete rejects.': 'Pfeiltasten wechseln, Enter nimmt an, Entf lehnt ab.',

  // Script
  Rewrite: 'Umschreiben',
  'The assistant rewrites the paragraph in place': 'Der Assistent schreibt den Absatz direkt um',
  'The text changed everywhere, and there is no way to see or undo what changed': 'Der Text hat sich überall geändert – was genau, lässt sich weder sehen noch rückgängig machen',
  Propose: 'Vorschlagen',
  '“Improve writing” proposes edits instead of replacing the text': '„Text verbessern“ schlägt Änderungen vor, statt den Text zu ersetzen',
  'Every change shows what is removed and what is inserted, not by colour alone': 'Jede Änderung zeigt, was entfernt und was eingefügt wird – nicht nur durch Farbe',
  Review: 'Prüfen',
  'Keyboard: move between changes, accept or reject each one': 'Tastatur: zwischen Änderungen wechseln, jede annehmen oder ablehnen',
  'Or decide for all remaining changes at once': 'Oder für alle übrigen Änderungen auf einmal entscheiden',
  Settled: 'Erledigt',
  'The text settles into clean prose': 'Der Text wird zu sauberem Fließtext',
  'Undo restores the original paragraph': '„Rückgängig“ stellt den ursprünglichen Absatz wieder her',
} satisfies Dictionary

export default catalog

/**
 * The paragraph is shown piece by piece, each piece (and the hidden “gelöscht: ” / “eingefügt: ”) in its own text
 * node with the spaces that join it to its neighbours. The check reads text nodes without those spaces, so it
 * finds these translations through their trimmed form.
 */
export const keep: Keep = Object.values(catalog)
  .filter((text) => text !== text.trim())
  .map((text) => text.trim())
