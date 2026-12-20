import { definePatternTranslation } from '@/registry/localize'

export default definePatternTranslation({
  aliases: ['Inline-Validierung', 'Formularvalidierung', 'Echtzeit-Validierung', 'Feldvalidierung', 'Fehlermeldungen am Feld', 'Live-Validierung'],
  shortDescription: 'Felder werden geprüft, wenn du sie verlässt, und der Fehler verschwindet, sobald der Wert korrigiert ist.',
  description:
    'Jedes Feld wird zu einem wählbaren ersten Zeitpunkt geprüft (meist beim Verlassen) und danach live, solange ein Fehler angezeigt wird. So erscheinen Meldungen neben dem Feld und verschwinden, sobald das Problem behoben ist. Asynchrone Prüfungen wie die Verfügbarkeit eines Benutzernamens werden per Debounce verzögert und zeigen einen Spinner. Fehler verbinden ein Icon mit Text und sind per ARIA mit dem Feld verknüpft.',
  tags: ['Validierung', 'Formular', 'Fehlermeldung', 'Blur', 'Debounce', 'asynchrone Validierung', 'Verfügbarkeit', 'aria-invalid', 'Registrierung'],
  searchKeywords: [
    'Validierung beim Verlassen des Feldes',
    'Fehlermeldungen neben dem Feld',
    'Formularvalidierung in Echtzeit',
    'Verfügbarkeit des Benutzernamens prüfen',
    'Fehler beim Tippen ausblenden',
    'Inline-Fehler oder Fehlerzusammenfassung',
  ],
  performanceNote: 'Die Validierung läuft über kurze Zeichenketten; der einzige aufwendige Schritt ist die Netzwerkabfrage, die per Debounce verzögert wird und abbrechbar ist.',
  interactionLabel: 'Rückmeldung',
  trigger: 'Ein Feld verliert den Fokus, danach jede Änderung an einem Feld, das einen Fehler zeigt',
  techniques: [
    'Erst beim Verlassen, dann bei jeder Eingabe validieren',
    'Asynchrone Validierung mit Debounce',
    'aria-invalid und aria-describedby',
    'Live-Region (polite)',
    'Reservierter Platz für Meldungen',
  ],
  parameters: {
    validateOn: {
      label: 'Erste Validierung',
      description: 'Wann ein Feld zum ersten Mal geprüft wird; danach wird es bei jeder Eingabe erneut geprüft.',
      options: { blur: 'Beim Verlassen', input: 'Bei Eingabe', submit: 'Beim Absenden' },
    },
    debounce: { label: 'Debounce', description: 'Pause nach dem Tippen, bevor die Verfügbarkeitsprüfung startet.' },
    showSuccess: { label: 'Erfolgszustand zeigen', description: 'Zeigt ein Häkchen, wenn ein Feld gültig ist.' },
  },
  presets: {
    balanced: { name: 'Ausgewogen' },
    eager: { name: 'Eifrig' },
    patient: { name: 'Geduldig' },
    minimal: { name: 'Minimal' },
  },
  comparison: {
    baselineLabel: 'Zusammenfassung beim Absenden',
    enhancedLabel: 'Inline-Validierung',
    description:
      'Die einfache Variante meldet nichts, bis das Formular abgesendet wird, und listet dann alle Probleme in einer Zusammenfassung oben auf; die Inline-Variante sagt es dir direkt am Feld.',
  },
  instruction: 'Tippe eine E-Mail-Adresse ohne Domain und verlasse das Feld mit Tab; probiere den Benutzernamen „maya“, der vergeben ist.',
  related: {
    'password-strength-meter': 'Live-Rückmeldung zu einem einzelnen Feld, meist im selben Registrierungsformular.',
    'otp-input': 'Ein weiteres Formularelement, das aus einer falschen Eingabe eine klare Meldung und einen Weg zur Korrektur macht.',
    'tag-input': 'Prüft Einträge ebenfalls, während sie entstehen (z. B. durch Ablehnen von Duplikaten).',
    'inline-editing': 'Bearbeitete Werte werden direkt an Ort und Stelle geprüft, bevor sie gespeichert werden.',
    'toast-stack': 'Ein weiterer Statuskanal, für Ergebnisse, die zu keinem Feld gehören.',
    'error-shake': 'Ein kurzes Wackeln, das ein abgelehntes Absenden markiert, immer zusammen mit einer Textmeldung.',
  },
})
