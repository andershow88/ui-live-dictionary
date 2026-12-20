import { definePatternTranslation } from '@/registry/localize'

export default definePatternTranslation({
  aliases: ['Optimistische Oberfläche', 'Optimistisches Update', 'Optimistische Aktualisierung', 'Optimistisches Rendern'],
  shortDescription: 'Das erwartete Ergebnis sofort übernehmen und dann bestätigen oder zurücknehmen, sobald der Server antwortet.',
  description:
    'Die Oberfläche übernimmt das Ergebnis einer Aktion sofort und zeigt es als vorläufig, solange die Anfrage unterwegs ist. Bestätigt der Server, verschwindet die Kennzeichnung als ausstehend; lehnt er ab, wird die Änderung zurückgenommen, mit einer klaren Fehlermeldung direkt an Ort und Stelle und einer Möglichkeit zum erneuten Versuch.',
  tags: ['Optimistisch', 'Rollback', 'Ausstehend', 'Latenz', 'Erneut versuchen', 'Abgleich', 'Wahrgenommene Performance', 'useOptimistic'],
  searchKeywords: [
    'Oberfläche aktualisieren, bevor der Server antwortet',
    'sofortige Rückmeldung vor dem Speichern',
    'fehlgeschlagene Änderung zurücknehmen',
    'Änderung sofort anzeigen',
    'pessimistisch vs. optimistisch',
    'fehlgeschlagene Anfrage wiederholen',
  ],
  performanceNote: 'Vor der Antwort ändert sich nur der lokale Zustand; ein einzelnes Element wird neu gerendert, und nur seine Deckkraft wechselt mit einem Übergang.',
  interactionLabel: 'Datenänderung',
  trigger: 'Eine Aktion, deren Ergebnis übernommen wird, bevor der Server antwortet',
  techniques: ['Lokaler Zustand mit Rollback', 'Markierung ausstehender Änderungen', 'Idempotente Wiederholungen', 'Abgleich mit Serverdaten', 'Reihenfolge der Anfragen pro Element'],
  parameters: {
    latency: { label: 'Serverlatenz', description: 'Wie lange der simulierte Server braucht, um jede Anfrage zu beantworten.' },
    failOn: { label: 'Fehlschlagende Anfrage', description: 'Die Nummer der Anfrage, die der simulierte Server ablehnt (0 bedeutet keine).' },
    showLog: { label: 'Anfrageprotokoll', description: 'Zeigt, wie jede Anfrage von ausstehend zu bestätigt oder fehlgeschlagen wechselt.' },
  },
  presets: {
    balanced: { name: 'Ausgewogen' },
    fast: { name: 'Schnelles Netzwerk' },
    slow: { name: 'Langsames Netzwerk' },
    'all-good': { name: 'Keine Fehlschläge' },
  },
  comparison: {
    baselineLabel: 'Pessimistische UI',
    enhancedLabel: 'Optimistische UI',
    description:
      'Die pessimistische Variante zeigt einen Spinner und ändert nichts, bis der Server antwortet; die optimistische Variante übernimmt die Änderung sofort und nimmt sie zurück, wenn die Anfrage fehlschlägt.',
  },
  instruction: 'Füge eine Aufgabe hinzu oder hake eine Checkbox ab. Die dritte Anfrage schlägt fehl: Nutze „Erneut versuchen“.',
  related: {
    'doherty-threshold': 'Warum sofortige Rückmeldung zählt: Antworten innerhalb von etwa 400 ms halten im Arbeitsfluss.',
    'list-item-removal': 'Das Entfernen eines Elements wird oft optimistisch übernommen, mit einer Möglichkeit zum Rückgängigmachen.',
    'toast-stack': 'Fehlschläge lassen sich auch per Toast melden; hier bleiben sie an der betroffenen Zeile.',
    'confirmation-pulse': 'Eine dezente Bestätigung, wenn die ausstehende Änderung bestätigt ist.',
    'connection-status': 'Optimistische Änderungen in der Warteschlange sind der Grund, warum Offline-Banner eine spätere Synchronisierung versprechen.',
    'autosave-status': 'Mitteilen, ob die Änderungen gespeichert sind, noch gespeichert werden oder offline behalten werden.',
  },
})
