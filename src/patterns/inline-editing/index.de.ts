import { definePatternTranslation } from '@/registry/localize'

export default definePatternTranslation({
  aliases: ['Inline-Bearbeitung', 'Direktbearbeitung', 'Klicken zum Bearbeiten', 'Bearbeiten an Ort und Stelle', 'Bearbeitbares Textfeld'],
  shortDescription: 'Ein Wert wird an Ort und Stelle zum Eingabefeld; Enter speichert, Esc bricht ab, und der Fokus kehrt zum Wert zurück.',
  description:
    'Ein angezeigter Wert ist ein Button, der sich in ein gleich großes Eingabefeld verwandelt, mit einem Stift als Hinweis bei Hover und Fokus. Enter oder das Verlassen des Felds speichert mit einer kurzen Bestätigung, Esc stellt den vorherigen Wert wieder her, ungültige Eingaben werden direkt am Feld erklärt, und danach kehrt der Fokus zum Wert-Button zurück.',
  tags: ['Bearbeiten an Ort und Stelle', 'Klicken zum Bearbeiten', 'Inline-Bearbeitung', 'Eingabefeld', 'Speichern', 'Abbrechen', 'Validierung', 'Fokus zurückgeben', 'Detailkarte'],
  searchKeywords: [
    'Text anklicken zum Bearbeiten',
    'Feld direkt an Ort und Stelle bearbeiten',
    'inline umbenennen',
    'Stift-Icon beim Hovern zum Bearbeiten',
    'Enter zum Speichern, Esc zum Abbrechen',
    'bearbeitbare Detailkarte',
  ],
  performanceNote: 'Immer nur ein Wert wechselt zwischen einem Button und einem Eingabefeld mit identischen Abmessungen, daher wird für die Nachbarn kein Layout neu berechnet.',
  interactionLabel: 'Zustandswechsel',
  trigger: 'Aktivieren eines Werts; Enter, Esc oder Verlassen des Felds während der Bearbeitung',
  techniques: ['Wechsel von Button zu Eingabefeld bei identischer Größe', 'Fokusverwaltung beim Öffnen und Schließen', 'Verhalten von Enter, Esc und Blur', 'Inline-Validierung', 'Zustandsgesteuerter Hover-Hinweis'],
  parameters: {
    saveOnBlur: { label: 'Beim Verlassen speichern', description: 'Wegklicken speichert einen gültigen Wert; ausgeschaltet bricht Wegklicken die Bearbeitung ab.' },
    pencilAlways: { label: 'Stift immer sichtbar', description: 'Zeigt den Bearbeiten-Hinweis auch in Ruhe statt nur bei Hover und Fokus.' },
    savedDuration: { label: 'Speicherbestätigung', description: 'Wie lange die Bestätigung „Gespeichert“ sichtbar bleibt.' },
  },
  presets: {
    standard: { name: 'Standard' },
    discoverable: { name: 'Auffindbar' },
    explicit: { name: 'Explizit speichern' },
  },
  comparison: {
    baselineLabel: 'Bearbeitungsmodus',
    enhancedLabel: 'Inline-Bearbeitung',
    description: 'Die einfache Variante schaltet die ganze Karte in einen Bearbeitungsmodus mit Speichern und Abbrechen, sodass sich alle Felder auf einmal ändern und das Layout verschiebt. Bei der Inline-Bearbeitung ändert sich nur der Wert, den du auswählst.',
  },
  instruction: 'Klicke auf den Titel, leere ihn und drücke Enter, um den Fehler zu sehen; tippe dann einen neuen Titel ein und drücke Enter.',
  related: {
    'inline-validation': 'Änderungen werden an Ort und Stelle geprüft und Fehler direkt neben dem Wert erklärt.',
    'autosave-status': 'Gespeicherte Werte speisen oft eine Autosave-Statusanzeige, die Erfolg oder Fehlschlag meldet.',
    'tag-input': 'Eine weitere Möglichkeit, Werte an Ort und Stelle zu bearbeiten, mit Tastatur-zuerst-Verhalten.',
    'icon-crossfade': 'Der Stift als Hinweis blendet je nach Zustand ein und aus, wie ein überblendetes Icon.',
    'confirmation-pulse': 'Eine kurze Bestätigung nach dem Speichern wirkt wie ein kurzer Feedback-Impuls.',
  },
})
