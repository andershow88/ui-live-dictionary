import { definePatternTranslation } from '@/registry/localize'

export default definePatternTranslation({
  aliases: ['Gestapelte Toasts', 'Gestapelte Benachrichtigungen', 'Toast-Benachrichtigungen', 'Benachrichtigungsstapel', 'Toast-Stapel'],
  shortDescription: 'Benachrichtigungen, die sich mit Tiefenwirkung stapeln, sich beim Hovern auffächern, schließen lassen und von selbst ablaufen.',
  description:
    'Neue Toasts erscheinen vorn, während ältere mit kleinem Versatz und etwas verkleinert nach hinten rücken. Hovern über dem Stapel fächert die Toasts auf und pausiert ihre Timer; jeder Toast lässt sich per Button oder durch Wischen schließen und läuft andernfalls automatisch ab.',
  tags: ['Toast', 'Benachrichtigung', 'Snackbar', 'Stapel', 'Tiefe', 'Schließen', 'Wischen', 'Automatischer Ablauf', 'Status', 'Meldung'],
  searchKeywords: [
    'Toast-Benachrichtigung',
    'Benachrichtigungen stapeln',
    'Snackbar',
    'Toast-Meldungen',
    'Sonner',
    'gestapelte Benachrichtigungen beim Hovern auffächern',
    'Benachrichtigung wegwischen',
    'Benachrichtigung schließt automatisch und pausiert beim Hovern',
    'Toast für Erfolg, Fehler, Warnung und Info',
  ],
  performanceNote:
    'Toasts bewegen sich nur über transform und opacity. Der Countdown-Balken ist ein skaliertes Element, das ohne erneutes Rendern aktualisiert wird, und die Frame-Schleife läuft nur, solange mindestens ein Toast sichtbar ist.',
  interactionLabel: 'Zustandswechsel',
  trigger: 'Eine Aktion wird abgeschlossen oder schlägt fehl (Speichern, Export, Update, Verbindungswechsel)',
  techniques: [
    'Stapeln mit Tiefe (Versatz und Skalierung)',
    'Auffächern beim Hovern',
    'Pause beim Hovern',
    'Schließen durch Wischen',
    'Automatischer Ablauf mit Fortschrittsanzeige',
    'Ansagen über Live-Regionen',
  ],
  parameters: {
    maxVisible: { label: 'Sichtbare Toasts', description: 'Wie viele Toasts der Stapel behält; die ältesten werden zuerst geschlossen.' },
    lifetime: { label: 'Lebensdauer', description: 'Wie lange ein Toast bleibt, bevor er abläuft (pausiert, solange der Zeiger auf dem Stapel ist).' },
    offset: { label: 'Stapelversatz', description: 'Wie viel von jedem älteren Toast hinter dem neueren hervorschaut.' },
    scaleStep: { label: 'Tiefenskalierung', description: 'Wie viel kleiner jeder ältere Toast wird.' },
    expandOnHover: { label: 'Beim Hovern auffächern', description: 'Fächert den Stapel auf und pausiert die Timer, solange der Zeiger darauf ist oder er den Fokus hat.' },
  },
  presets: {
    balanced: { name: 'Ausgewogen' },
    compact: { name: 'Kompakt', description: 'Enger Stapel, der wenig von älteren Toasts zeigt.' },
    deep: { name: 'Tief', description: 'Mehr Tiefe und mehr sichtbare Toasts.' },
    persistent: { name: 'Langlebig' },
  },
  comparison: {
    baselineLabel: 'An gleicher Stelle ersetzen',
    enhancedLabel: 'Toast-Stapel',
    description:
      'In der einfachen Variante ersetzt jede neue Benachrichtigung die vorherige, sodass frühere Meldungen verschwinden, bevor sie gelesen werden können. Der Stapel behält sie, nach Aktualität geordnet.',
  },
  instruction: 'Löse mit den Buttons Benachrichtigungen aus. Hovere über den Stapel, um ihn aufzufächern; schließe einen Toast oder wische ihn weg.',
  related: {
    'avatar-stack': 'Ein weiteres gestapeltes Layout, das sich beim Hovern auffächert und die einzelnen Elemente zeigt.',
    'swipe-actions': 'Nutzt dieselbe horizontale Wischgeste, um ein Element zu entfernen.',
    'list-item-removal': 'Geschlossene Elemente verschwinden, und die übrigen rücken nach.',
    'confirmation-pulse': 'Eine leichtere Art, eine Aktion ohne Meldung zu bestätigen.',
    'doherty-threshold': 'Rückmeldung sollte kurz nach einer Aktion kommen; Toasts liefern sie.',
    'notification-center': 'Ein dauerhafter Posteingang für Nachrichten, die länger bestehen sollen als ein flüchtiger Toast.',
  },
})
