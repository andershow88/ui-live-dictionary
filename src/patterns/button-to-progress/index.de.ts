import { definePatternTranslation } from '@/registry/localize'

export default definePatternTranslation({
  aliases: ['Lade-Button', 'Button mit Fortschrittsanzeige', 'Absende-Button mit Fortschritt', 'Fortschritts-Button', 'Button mit Spinner'],
  shortDescription: 'Ein Button zieht sich zu einer Lade- und Fortschrittsanzeige zusammen und endet dann in Erfolg oder Fehler.',
  description:
    'Beim Aktivieren verwandelt sich ein Button in eine kompakte Ladeanzeige, zeigt einen messbaren Fortschritt, sobald er sich bestimmen lässt, und endet dann in einem Erfolgs- oder Fehlerzustand, bevor er in den Ruhezustand zurückkehrt. Die Rückmeldung erscheint in dem Bedienelement, das gerade gedrückt wurde, sodass die Aufmerksamkeit nicht woandershin wandern muss.',
  tags: ['Button', 'Laden', 'Fortschritt', 'Spinner', 'Absenden', 'Erfolg', 'Fehler', 'Morphing', 'Zustandsautomat'],
  searchKeywords: [
    'Lade-Button',
    'Absende-Button mit Fortschritt',
    'Button mit Spinner',
    'Button wird zum Spinner',
    'Erfolgszustand eines Buttons',
    'Button zeigt Fortschritt',
    'Rückmeldung für asynchrone Buttons',
  ],
  performanceNote: 'Nur die Breite eines Elements (sowie opacity und stroke seiner Kinder) wird animiert. Stehen viele solcher Buttons auf einer Seite, besser transform auf einer inneren Ebene statt der Breite animieren.',
  interactionLabel: 'Zustandsübergang',
  trigger: 'Aktivieren eines Buttons, der eine asynchrone Aktion startet',
  techniques: ['Zustandsautomat', 'Breiten-Morphing', 'Unbestimmte und bestimmte Fortschrittsanzeige', 'Fortschritt per SVG-Stroke', 'Deaktiviert, solange er arbeitet'],
  parameters: {
    outcome: { label: 'Ergebnis', description: 'Ob die simulierte Anfrage gelingt oder fehlschlägt.', options: { success: 'Erfolg', error: 'Fehler' } },
    morphDuration: { label: 'Morph-Dauer', description: 'Wie lange der Button braucht, um seine Breite zu ändern.' },
    loadingDuration: { label: 'Spinner-Phase', description: 'Wie lange der unbestimmte Spinner zu sehen ist, bevor sich der Fortschritt messen lässt.' },
    progressDuration: { label: 'Fortschrittsdauer', description: 'Wie lange der messbare Fortschritt braucht, um 100 % zu erreichen.' },
    resetDelay: { label: 'Ergebnisanzeige', description: 'Wie lange der Erfolgs- oder Fehlerzustand bleibt, bevor der Button zurückgesetzt wird.' },
    easing: { label: 'Morph-Easing', description: 'Easing der Breitenänderung.' },
  },
  presets: {
    balanced: { name: 'Ausgewogen' },
    snappy: { name: 'Flott', description: 'Kurze Übergänge und eine kurze Spinner-Phase.' },
    deliberate: { name: 'Bedächtig', description: 'Ein langsamer Upload mit einer langen Bestätigung.' },
    failure: { name: 'Fehlerpfad', description: 'Die Anfrage schlägt bei etwa zwei Dritteln fehl.' },
  },
  comparison: {
    baselineLabel: 'Ohne Rückmeldung',
    enhancedLabel: 'Button zu Fortschritt',
    description: 'Der einfache Button gibt kein Zeichen, dass etwas passiert, bis plötzlich das Ergebnis erscheint – das verleitet zu Doppelklicks.',
  },
  instruction: 'Klicke auf den Button, um den Export zu starten. Probiere mit „Ergebnis“ den Fehlerpfad aus.',
  related: {
    'checkmark-draw': 'Das Häkchen im Erfolgszustand lässt sich als Strich-Animation zeichnen.',
    'skeleton-to-content': 'Ein weiteres Pattern für Ladezustände, für Inhaltsbereiche statt Bedienelemente.',
    'press-and-hold': 'Macht ebenfalls aus einem Druck einen Fortschritt, der hier aber durch Gedrückthalten gesteuert wird.',
    'doherty-threshold': 'Sofortige Rückmeldung nach einem Klick stützt den Eindruck eines reaktionsschnellen Systems.',
    'toast-stack': 'Ergebnisse lassen sich auch mit einem Toast bestätigen, wenn der Button nicht mehr sichtbar ist.',
    'optimistic-ui': 'Die sichtbare Wartezeit überspringen: das Ergebnis sofort zeigen und später mit dem Server abgleichen.',
  },
})
