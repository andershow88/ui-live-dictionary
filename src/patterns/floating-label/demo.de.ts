import type { Dictionary } from '@/i18n'
import type { Keep } from '@/i18n/demo'

export default {
  'Full name': 'Vollständiger Name',
  Email: 'E-Mail',
  'Company (optional)': 'Firma (optional)',
  'Create your account': 'Erstelle dein Konto',
  'We use these details to set up your workspace.': 'Mit diesen Angaben richten wir deinen Workspace ein.',
  'Create account': 'Konto erstellen',
  'Details complete': 'Angaben vollständig',
  'Add your name and email': 'Gib Name und E-Mail an',

  // Script
  Rest: 'Ruhelage',
  'Each empty field shows its label inside, where the value will go': 'Jedes leere Feld zeigt seine Beschriftung innen, dort, wo später der Wert steht',
  'Each empty field shows its name as placeholder text': 'Jedes leere Feld zeigt seinen Namen als Platzhaltertext',
  Focus: 'Fokus',
  'On focus, the label moves up and shrinks instead of disappearing': 'Bei Fokus wandert die Beschriftung nach oben und wird kleiner, statt zu verschwinden',
  'On focus, the placeholder still shows the name': 'Bei Fokus zeigt der Platzhalter den Namen noch an',
  'The label moves onto the border and stays visible': 'Die Beschriftung wandert auf den Rahmen und bleibt sichtbar',
  'The label moves to the top of the field and stays visible': 'Die Beschriftung wandert an den oberen Rand des Felds und bleibt sichtbar',
  Type: 'Eingeben',
  'While typing, the label stays above the value': 'Während der Eingabe bleibt die Beschriftung über dem Wert',
  'The first character removes the placeholder': 'Das erste Zeichen lässt den Platzhalter verschwinden',
  'Nothing says what this field is for any more': 'Nichts sagt mehr, wofür dieses Feld da ist',
  'Next field': 'Nächstes Feld',
  'Tab to the next field: its label floats as well': 'Mit Tab ins nächste Feld: Auch seine Beschriftung wandert nach oben',
  'Tab to the next field': 'Mit Tab ins nächste Feld',
  Skip: 'Überspringen',
  'An optional field left empty: its label settles back inside': 'Ein optionales Feld bleibt leer: Seine Beschriftung kehrt ins Feld zurück',
  'An optional field left empty keeps its placeholder': 'Ein leer gelassenes optionales Feld behält seinen Platzhalter',
  'Left empty, the label returns to its resting place': 'Bleibt das Feld leer, kehrt die Beschriftung an ihren Ruheplatz zurück',
  Review: 'Prüfen',
  'Every filled field still says what it holds': 'Jedes ausgefüllte Feld sagt weiterhin, was es enthält',
  'Filled fields no longer say what they hold': 'Ausgefüllte Felder sagen nicht mehr, was sie enthalten',
  'The form can be checked before it is sent': 'Das Formular lässt sich vor dem Absenden prüfen',
  'Checking the form means guessing from the values': 'Wer das Formular prüft, muss anhand der Werte raten',
} satisfies Dictionary

/** Sample person and address: the same in both languages. */
export const keep: Keep = ['Ava Thompson', 'ava@example.com']
