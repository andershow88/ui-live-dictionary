import type { Dictionary } from '@/i18n'
import type { Keep } from '@/i18n/demo'

export default {
  // The plain side of the comparison
  'One click puts the whole card into edit mode': 'Ein Klick versetzt die ganze Karte in den Bearbeitungsmodus',
  'Every value has become a field, and everything has moved': 'Jeder Wert ist ein Feld geworden, und alles hat sich verschoben',
  'All changes wait for the same Save button': 'Alle Änderungen warten auf denselben Speichern-Button',
  Title: 'Titel',
  Owner: 'Leitung',
  'Team size': 'Teamgröße',
  '{n} person': '{n} Person',
  '{count} people': '{count} Personen',
  'Title can’t be empty.': 'Der Titel darf nicht leer sein.',
  'Use 40 characters or fewer.': 'Verwende höchstens 40 Zeichen.',
  'Enter a name.': 'Gib einen Namen ein.',
  'Enter a number from 1 to 50.': 'Gib eine Zahl von 1 bis 50 ein.',
  ', edit title': ', Titel bearbeiten',
  ', edit owner': ', Leitung bearbeiten',
  ', edit team size': ', Teamgröße bearbeiten',
  '{field} unchanged. {problem}': '{field} unverändert. {problem}',
  '{field} saved.': '{field} gespeichert.',
  '{field} change cancelled.': '{field}: Änderung abgebrochen.',
  'Fix the highlighted fields before saving.': 'Korrigiere die markierten Felder vor dem Speichern.',
  'Project details saved.': 'Projektdetails gespeichert.',
  'Project details': 'Projektdetails',
  Edit: 'Bearbeiten',
  Saved: 'Gespeichert',
  Cancel: 'Abbrechen',
  Save: 'Speichern',
  'Select a value to edit it. Enter or clicking away saves; Escape cancels.': 'Wähle einen Wert aus, um ihn zu bearbeiten. Enter oder Wegklicken speichert; Esc bricht ab.',

  // Script
  'A pencil marks each value; clicking turns the value into a field in place': 'Ein Stift kennzeichnet jeden Wert; ein Klick macht den Wert an Ort und Stelle zum Feld',
  'Hover shows a pencil; clicking turns the value into a field in place': 'Beim Hovern erscheint ein Stift; ein Klick macht den Wert an Ort und Stelle zum Feld',
  'The input takes the exact size of the value, so nothing around it moves': 'Das Eingabefeld hat genau die Größe des Werts, daher verschiebt sich nichts drumherum',
  Validate: 'Prüfen',
  'An invalid value stays open and explains the problem': 'Bei einem ungültigen Wert bleibt das Feld offen und erklärt das Problem',
  'Enter saves; focus returns to the value': 'Enter speichert; der Fokus kehrt zum Wert zurück',
  'A brief confirmation, and focus is back on the value button': 'Eine kurze Bestätigung, und der Fokus liegt wieder auf dem Wert-Button',
  'Escape restores the previous value': 'Esc stellt den vorherigen Wert wieder her',
} satisfies Dictionary

export const keep: Keep = [
  // Sample project name (also as typed by the script) and sample people's names.
  'Q1 Roadmap Review',
  'Roadmap Review Q1',
  'Priya Nair',
  'Marcus Webb',
]
