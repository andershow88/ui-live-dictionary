import { definePatternTranslation } from '@/registry/localize'

export default definePatternTranslation({
  aliases: ['Autosave-Statusanzeige', 'Speicherstatus', 'Speicheranzeige', 'Automatisches Speichern', 'Anzeige für Offline-Änderungen'],
  shortDescription: 'Ein Status in der Kopfzeile, der für automatisch gespeicherte Änderungen Speichern, Gespeichert, Fehler und Offline anzeigt.',
  description:
    'Während jemand ein Dokument bearbeitet, werden Änderungen nach einer kurzen Pause automatisch gespeichert, und ein Status in der Kopfzeile sagt, was passiert: Wird gespeichert…, Gespeichert, Speichern fehlgeschlagen mit „Erneut versuchen“ und Back-off oder Offline mit Änderungen, die auf dem Gerät bleiben. Ergebnisse werden höflich angesagt, aber nicht bei jedem Tastendruck. Die Demo simuliert Verbindung und Serverfehler lokal; sie nutzt nie das Netzwerk.',
  tags: ['Autosave', 'Speicherstatus', 'Offline', 'Erneut versuchen', 'Back-off', 'Debounce', 'Dokumenteditor', 'Synchronisierung', 'Live-Region'],
  searchKeywords: [
    'Speicheranzeige im Dokument',
    'gerade eben gespeichert',
    'Statustext für automatisches Speichern',
    'Offline-Änderungen auf dem Gerät gespeichert',
    'fehlgeschlagenes Speichern wiederholen',
    'automatisches Speichern mit Debounce',
  ],
  performanceNote:
    'Speichervorgänge laufen über einen Debounce, sodass Tippen nie eine Anfrage pro Tastendruck auslöst; der Statustext ist ein einzelnes kleines Element, und der Spinner läuft nur während des Speicherns.',
  interactionLabel: 'Feedback',
  trigger: 'Bearbeiten von Inhalten; Änderungen der Verbindung oder des Serverzustands',
  techniques: ['Speichern mit Debounce', 'Zustandsautomat für den Status', 'Exponentielles Back-off mit manuellem erneutem Versuch', 'Offline-Warteschlange für Änderungen', 'Gezielte höfliche Ansagen'],
  parameters: {
    debounce: { label: 'Verzögerung vor dem Speichern', description: 'Pause nach dem letzten Tastendruck, bevor das Speichern beginnt.' },
    saveDuration: { label: 'Speicherdauer', description: 'Wie lange das simulierte Speichern dauert.' },
    retryDelay: { label: 'Erste Wiederholverzögerung', description: 'Verzögerung vor dem ersten automatischen erneuten Versuch; sie verdoppelt sich nach jedem Fehlschlag.' },
  },
  presets: {
    balanced: { name: 'Ausgewogen' },
    responsive: { name: 'Reaktionsschnell' },
    patient: { name: 'Geduldig' },
  },
  comparison: {
    baselineLabel: 'Manueller Speichern-Button',
    enhancedLabel: 'Autosave-Status',
    description:
      'Die einfache Variante hat einen Speichern-Button und keinen Status: Niemand kann erkennen, ob etwas gespeichert wurde oder warum es fehlschlug. Die verbesserte Variante speichert automatisch und nennt immer den aktuellen Speicherzustand.',
  },
  instruction: 'Bearbeite den Text, schalte dann „Offline“ oder „Serverfehler“ ein und tippe weiter.',
  related: {
    'inline-editing': 'Gespeicherte Werte aus Inline-Bearbeitungen werden häufig durch einen solchen Status bestätigt.',
    'toast-stack': 'Ein weiterer Rückmeldekanal für Ergebnisse, angesagt über eine höfliche Live-Region.',
    'button-to-progress': 'Eine Speicheraktion kann Fortschritt und Erfolg auch direkt am Button zeigen.',
    'confirmation-pulse': 'Ein kurzer Puls kann bestätigen, dass das Speichern abgeschlossen ist, ohne die Arbeit zu unterbrechen.',
    'doherty-threshold': 'Rückmeldung zum Speichern hängt mit Erwartungen an Antwortzeiten zusammen: schnell bestätigen.',
    'optimistic-ui': 'Eine Änderung sofort zeigen, bevor der Server sie bestätigt, und einen Fehlschlag beim Speichern auffangen.',
    'live-region': 'Wie ein sich ändernder Status Screenreader-Nutzer erreicht, ohne ihren Fokus zu verschieben.',
  },
})
