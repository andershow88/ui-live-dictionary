import { definePatternTranslation } from '@/registry/localize'

export default definePatternTranslation({
  aliases: ['Verbindungsstatus-Banner', 'Offline-Banner', 'Offline-Anzeige', 'Netzwerkstatus-Banner', 'Banner beim Neuverbinden'],
  shortDescription: 'Ein Banner, das den Offline-Zustand erklärt, Änderungen in eine Warteschlange stellt und bestätigt, wenn alles synchronisiert ist.',
  description:
    'Geht die Verbindung verloren, erklärt ein Banner, was das bedeutet: Bearbeiten bleibt möglich, Änderungen kommen in eine Warteschlange, und Aktionen, die das Netzwerk brauchen, sind mit Begründung deaktiviert. Bei der Wiederherstellung versucht die App es mit wachsenden Abständen erneut und bestätigt, wie viele Änderungen synchronisiert wurden, bevor sich das Banner ausblendet. Die Verbindung ist in der Demo simuliert.',
  tags: ['Offline', 'Online', 'Verbindung', 'Banner', 'Erneut versuchen', 'Back-off', 'Synchronisierung', 'Warteschlange', 'Status'],
  searchKeywords: [
    'Meldung „Du bist offline“',
    'Banner bei fehlendem Internet',
    'Änderungen werden synchronisiert, sobald die Verbindung zurück ist',
    'erneuter Versuch mit Backoff',
    'Anzeige für den Offline-Modus',
    'Benachrichtigung „Wieder online“',
  ],
  performanceNote: 'Ein Container animiert seine Grid-Zeile und seine Deckkraft; der Zähler der Warteschlange ist schlichter Text, und erneute Versuche laufen über Timer mit wachsenden Abständen.',
  interactionLabel: 'Zustandswechsel',
  trigger: 'Eine Änderung der Verbindung oder eine Anfrage, die fehlschlägt, weil das Netzwerk nicht verfügbar ist',
  techniques: ['Status-Banner mit Live-Region', 'Lokale Warteschlange für Änderungen', 'Exponentielles Back-off', 'Deaktivierte Aktionen mit Erklärung', 'Bestätigung, die sich selbst ausblendet'],
  parameters: {
    retryBase: { label: 'Basisverzögerung für Versuche', description: 'Dauer des ersten Verbindungsversuchs; spätere Wartezeiten verdoppeln sich.' },
    failedAttempts: { label: 'Fehlgeschlagene Versuche', description: 'Wie viele Verbindungsversuche fehlschlagen, bevor einer gelingt.' },
    syncedDuration: { label: 'Dauer der Bestätigung', description: 'Wie lange „Wieder online“ sichtbar bleibt, bevor sich das Banner ausblendet.' },
  },
  presets: {
    balanced: { name: 'Ausgewogen' },
    flaky: { name: 'Wackliges Netzwerk' },
    quick: { name: 'Schnelle Erholung' },
  },
  comparison: {
    baselineLabel: 'Stille Fehlschläge',
    enhancedLabel: 'Status-Banner',
    description:
      'Ohne Status sieht die App unverändert aus, während Änderungen verloren gehen und Aktionen fehlschlagen; das Banner erklärt den Zustand, stellt Änderungen in eine Warteschlange und bestätigt die Wiederherstellung.',
  },
  instruction: 'Schalte „Offline simulieren“ ein, markiere ein oder zwei Notizen mit einem Stern und schalte es dann wieder aus.',
  related: {
    'optimistic-ui': 'Änderungen in der Warteschlange sind optimistische Aktualisierungen, die auf den Server warten.',
    'toast-stack': 'Toasts können einmalige Ereignisse melden; ein Banner hält einen dauerhaften Zustand.',
    'notification-center': 'Eine weitere dauerhafte Fläche für den Systemstatus.',
    'button-to-progress': 'Rückmeldung zu Fortschritt und erneutem Versuch für eine einzelne Aktion.',
    'delayed-spinner': 'Keine Status-Oberfläche aufblitzen lassen für kurze Aussetzer, die sich sofort erholen.',
  },
})
