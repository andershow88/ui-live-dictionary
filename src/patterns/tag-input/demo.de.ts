import type { Dictionary } from '@/i18n'
import type { Keep } from '@/i18n/demo'

export default {
  // The plain side of the comparison
  'The labels are one text, separated by commas': 'Die Labels sind ein einziger Text, durch Kommas getrennt',
  '“design” is there twice now, and nothing objects': '„design“ steht jetzt zweimal da, und nichts widerspricht',
  'A pasted list joins the text as it is': 'Eine eingefügte Liste kommt unverändert zum Text dazu',
  'A label can only be removed by editing the text': 'Ein Label lässt sich nur entfernen, indem du den Text bearbeitest',
  // Notes and announcements
  '“{label}” is already added.': '„{label}“ ist bereits vorhanden.',
  'You can add up to {max} labels.': 'Du kannst bis zu {max} Labels hinzufügen.',
  // The English count stays as it is ("1 labels"); the German form avoids the plural.
  '{label} added. {count} label.': '{label} hinzugefügt. Jetzt {count} Label.',
  '{label} added. {count} labels.': '{label} hinzugefügt. Jetzt {count} Labels.',
  '{added} labels added. {count} labels.': '{added} Labels hinzugefügt. Jetzt {count} Labels.',
  '{label} is already added.': '{label} ist bereits vorhanden.',
  'Limit of {max} labels reached.': 'Limit von {max} Labels erreicht.',
  '{label} removed. {count} label.': '{label} entfernt. Noch {count} Label.',
  '{label} removed. {count} labels.': '{label} entfernt. Noch {count} Labels.',
  '{label} selected. Press Backspace again to remove it.': '{label} ausgewählt. Drücke erneut die Rücktaste, um es zu entfernen.',

  // Form
  'Edit issue labels': 'Ticket-Labels bearbeiten',
  'Checkout form loses focus after a validation error': 'Checkout-Formular verliert nach einem Validierungsfehler den Fokus',
  Labels: 'Labels',
  'Current labels': 'Aktuelle Labels',
  'Remove {label}': '{label} entfernen',
  'Add a label': 'Label hinzufügen',
  'Separate labels with commas.': 'Trenne Labels mit Kommas.',
  'Enter or comma adds a label': 'Enter oder Komma fügt ein Label hinzu',
  'Press Enter or comma to add. Backspace removes the last label.': 'Enter oder Komma fügt hinzu. Die Rücktaste entfernt das letzte Label.',
  '{count} of {max}': '{count} von {max}',

  // Script
  Add: 'Hinzufügen',
  'Type a label and press comma or Enter to turn it into a chip': 'Tippe ein Label und drücke Komma oder Enter, um daraus einen Chip zu machen',
  Duplicate: 'Duplikat',
  'A duplicate is rejected and the existing chip is highlighted': 'Ein Duplikat wird abgelehnt und der vorhandene Chip hervorgehoben',
  'The existing chip flashes instead of a second copy being added': 'Der vorhandene Chip blinkt auf, statt dass eine zweite Kopie hinzukommt',
  Remove: 'Entfernen',
  'Backspace on an empty field removes the last chip': 'Rücktaste in einem leeren Feld entfernt den letzten Chip',
  'Backspace on an empty field selects the last chip; again removes it': 'Die Rücktaste im leeren Feld wählt den letzten Chip aus; ein zweites Mal entfernt ihn',
  'The last chip is highlighted first, so nothing is deleted by accident': 'Der letzte Chip wird zuerst hervorgehoben, damit nichts versehentlich gelöscht wird',
  Paste: 'Einfügen',
  'Pasting a comma-separated list creates several chips': 'Eine eingefügte, kommagetrennte Liste erzeugt mehrere Chips',
} satisfies Dictionary

/** Sample issue labels: label names of an issue tracker, typed and compared by the script, the same in both languages. */
export const keep: Keep = ['design', 'frontend', 'accessibility', 'api', 'a11y', 'docs', 'onboarding', 'qa', 'QA']
