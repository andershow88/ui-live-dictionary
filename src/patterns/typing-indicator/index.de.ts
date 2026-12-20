import { definePatternTranslation } from '@/registry/localize'

export default definePatternTranslation({
  aliases: ['Schreibanzeige', 'Tippanzeige', '„schreibt …“-Anzeige', 'Tipp-Punkte'],
  shortDescription: 'Zeigt mit animierten Punkten, wer gerade schreibt, und übergibt dann an die Nachricht, ohne den Verlauf zu verschieben.',
  description:
    'Während jemand eine Antwort schreibt, erscheint unter dem Verlauf eine kurze Zeile wie „Maya schreibt …“ mit drei hüpfenden Punkten. Mehrere Personen teilen sich eine Zeile, die Anzeige verschwindet nach einer Zeit ohne Aktivität, und die eintreffende Nachricht ersetzt sie ohne Layoutsprung. Die Punkte sind nur animiert, solange die Anzeige aktiv ist.',
  tags: ['Schreiben', 'Chat', 'Präsenz', 'Punkte', 'Anzeige', 'Live-Region', 'Messaging', 'Status'],
  searchKeywords: [
    'jemand schreibt gerade',
    'Schreib-Punkte im Chat',
    'drei hüpfende Punkte',
    'Nutzer schreibt eine Nachricht',
    'Schreibstatus im Chat',
    'Schreiben für Screenreader ansagen',
  ],
  performanceNote:
    'Drei Punkte animieren transform und opacity, und die Animation existiert nur, solange jemand schreibt. Die Zeile der Anzeige hat eine feste Höhe, daher verursacht ihr Erscheinen nie Layoutverschiebungen.',
  interactionLabel: 'Zustandswechsel',
  trigger: 'Schreib-Ereignisse anderer Personen, das Eintreffen ihrer Nachricht oder eine Zeit ohne Aktivität',
  techniques: ['Inaktivitäts-Timer pro Person', 'Reservierter Platz gegen Layoutverschiebung', 'Animation nur bei Aktivität', 'FLIP für eintreffende Nachrichten', 'Status-Region (polite), einmal pro Schreibphase angesagt'],
  parameters: {
    timeout: { label: 'Inaktivitäts-Timeout', description: 'Wie lange die Anzeige nach dem letzten Schreib-Ereignis bleibt, bevor sie verschwindet.' },
    dotCycle: { label: 'Punkt-Zyklus', description: 'Dauer eines Hüpf-Zyklus der Punkte.' },
    collapseAt: { label: 'Zusammenfassen ab', description: 'Wie viele Personen schreiben müssen, bevor die Zeile „Mehrere Personen schreiben“ lautet.' },
  },
  presets: {
    snappy: { name: 'Zackig', description: 'Kurzer Timeout, schnelle Punkte.' },
    balanced: { name: 'Ausgewogen' },
    relaxed: { name: 'Entspannt', description: 'Bleibt länger, mit langsamen Punkten.' },
    terse: { name: 'Knappe Beschriftung', description: 'Fasst schon zwei schreibende Personen in einer Zusammenfassung zusammen.' },
  },
  comparison: {
    baselineLabel: 'Keine Anzeige',
    enhancedLabel: 'Schreibanzeige',
    description: 'Ohne Anzeige erscheint die Antwort plötzlich; mit ihr wissen alle, dass eine Nachricht unterwegs ist.',
  },
  instruction: 'Drücke „Maya antwortet“, „Jonas antwortet“ oder „Aiko zögert“, um schreibende Personen zu simulieren, oder schreibe selbst eine Nachricht.',
  related: {
    'live-cursors': 'Ein weiterer leichtgewichtiger Präsenzhinweis für kollaborative Produkte.',
    'toast-stack': 'Beide nutzen Live-Regionen (polite) für asynchronen Status; Toasts sagen Ergebnisse an, während die Anzeige zwischen den Änderungen still bleibt.',
    'skeleton-to-content': 'Ein weiterer Platzhalter, der ohne Layoutsprung an echten Inhalt übergibt.',
    'confirmation-pulse': 'Ebenfalls eine kleine Statusanimation, die nur läuft, solange sie relevant ist.',
  },
})
