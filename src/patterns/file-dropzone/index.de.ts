import { definePatternTranslation } from '@/registry/localize'

export default definePatternTranslation({
  aliases: ['Ablagebereich für Dateien', 'Datei-Upload per Drag and Drop', 'Dateien hier ablegen', 'Upload-Bereich', 'Drag-and-Drop-Uploader'],
  shortDescription: 'Ein Upload-Bereich, der auf gezogene Dateien reagiert, sie prüft und Fortschritt, Fehler und „Erneut versuchen“ zeigt.',
  description:
    'Werden Dateien über den Bereich gezogen, wechselt er in einen Stil für Annehmen oder Ablehnen, samt Grund, noch bevor etwas abgelegt wird. Nach dem Ablegen bekommt jede Datei eine eigene Zeile mit Fortschritt und Abbrechen, danach ein Häkchen bei Erfolg oder einen Fehler mit „Erneut versuchen“. Ein Button „Dateien auswählen“, hinter dem ein echtes Dateifeld steht, hält den Ablauf per Tastatur bedienbar.',
  tags: ['Upload', 'Drag and Drop', 'Dateifeld', 'Validierung', 'Fortschritt', 'Ablagebereich', 'Erneut versuchen', 'Darüberziehen', 'Anhänge'],
  searchKeywords: [
    'Datei-Upload per Drag and Drop',
    'Dateien zum Hochladen hier ablegen',
    'Upload-Bereich mit Fortschritt',
    'Datei-Upload mit Validierung',
    'Dateien auf die Seite ziehen',
    'Upload-Bereich annehmen und ablehnen',
    'Button zum Auswählen von Dateien',
    'Dateien per Drag and Drop anhängen',
  ],
  performanceNote:
    'Drag-Events feuern häufig, aber der Bereich schaltet nur ein Zustandsattribut um. Name, Typ und Größe einer Datei zu lesen ist günstig, ihren Inhalt zu lesen nicht; große Dateien sollten daher gestreamt oder in Stücke geteilt werden.',
  interactionLabel: 'Geste',
  trigger: 'Eine Datei über den Bereich ziehen oder „Dateien auswählen“ aktivieren',
  techniques: ['HTML-Drag-and-Drop-Events', 'Zähler für dragenter/dragleave', 'Validierung im Client', 'Visuell verborgenes Dateifeld mit Label', 'Zustandsautomat für den Upload jeder Datei'],
  parameters: {
    maxSizeMb: { label: 'Größenlimit', description: 'Größte Datei in Megabyte, die der Bereich annimmt.' },
    speed: { label: 'Simulierte Geschwindigkeit', description: 'Wie schnell die lokale Upload-Simulation läuft, in Megabyte pro Sekunde.' },
    simulateError: { label: 'Fehler simulieren', description: 'Lässt „Brand Guidelines.pdf“ einmal fehlschlagen, damit der Zustand „Erneut versuchen“ erscheint.' },
  },
  presets: {
    balanced: { name: 'Ausgewogen', description: 'Limit von 25 MB, ein simulierter Fehler.' },
    strict: { name: 'Streng', description: 'Ein kleines Limit lehnt mehr Dateien ab.' },
    generous: { name: 'Großzügig', description: 'Ein hohes Limit und ein schneller Upload ohne Fehler.' },
  },
  comparison: {
    baselineLabel: 'Einfaches Dateifeld',
    enhancedLabel: 'Ablagebereich',
    description: 'Ein einfaches Feld „Datei auswählen“ gibt beim Ziehen keine Rückmeldung, prüft nichts und zeigt keinen Fortschritt; der Ablagebereich leistet alle drei Dinge.',
  },
  instruction: 'Ziehe eine Dateikarte auf den Bereich, lege eine echte Datei von deinem Desktop ab oder nutze „Dateien auswählen“.',
  related: {
    'drag-lift': 'Dieselbe Technik des Ziehens mit dem Zeiger samt Pointer Capture, angewendet auf das Umsortieren.',
    'button-to-progress': 'Zustände für Fortschritt und Abschluss einer länger laufenden Aktion.',
    'toast-stack': 'Wird oft genutzt, um Upload-Ergebnisse außerhalb der Liste zu melden.',
    'list-item-removal': 'Abgelehnte oder abgebrochene Zeilen werden auf dieselbe Weise aus der Liste entfernt.',
  },
})
