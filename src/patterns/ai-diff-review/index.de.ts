import { definePatternTranslation } from '@/registry/localize'

export default definePatternTranslation({
  aliases: ['KI-Änderungen prüfen', 'Vorgeschlagene Änderungen', 'Änderungen annehmen oder ablehnen', 'Änderungen nachverfolgen', 'Inline-Diff'],
  shortDescription: 'KI-Änderungen erscheinen als Inline-Diff; jede Änderung wird angenommen oder abgelehnt, danach steht wieder sauberer Fließtext da.',
  description:
    'Statt einen Absatz stillschweigend zu ersetzen, schlägt der Assistent Änderungen vor, die im Text als entfernter und eingefügter Text erscheinen. Man geht die Änderungen mit Buttons oder der Tastatur durch, nimmt jede einzeln oder alle auf einmal an oder lehnt sie ab und kann das Ergebnis rückgängig machen. Die Markierungen verlassen sich nie allein auf Farbe.',
  tags: ['Diff', 'KI', 'Prüfung', 'Annehmen', 'Ablehnen', 'Vorschläge', 'Rückgängig', 'ins', 'del', 'Schreibassistent'],
  searchKeywords: [
    'KI-Vorschläge annehmen oder ablehnen',
    'Text verbessern mit Diff',
    'zeigen, was die KI geändert hat',
    'durchgestrichener und eingefügter Text',
    'Änderungen einzeln prüfen',
    'Änderungen im Text markieren',
    'KI-Umformulierung rückgängig machen',
  ],
  performanceNote: 'Pro Entscheidung ändern sich nur die Spans eines Absatzes. Lange Dokumente absatzweise oder in einem Worker diffen.',
  interactionLabel: 'Zustandsübergang',
  trigger: 'Ein Assistent schlägt Änderungen an bestehendem Text vor',
  techniques: [
    'Segmentmodell mit einer Entscheidung pro Änderung',
    'Diff auf Wortebene',
    'del/ins-Markup mit sr-only-Beschriftungen',
    'Wandernde aktive Änderung',
    'Umkehrbares Anwenden mit Rückgängig',
  ],
  parameters: {
    thinkTime: { label: 'Latenz des Assistenten', description: 'Wie lange der Zustand „Wird verbessert…“ angezeigt wird, bevor die Änderungen ankommen.' },
  },
  presets: {
    balanced: { name: 'Ausgewogen' },
    snappy: { name: 'Flott', description: 'Ein schneller Assistent.' },
    slow: { name: 'Langsam', description: 'Ein langsamer Assistent mit längerer Wartezeit.' },
  },
  comparison: {
    baselineLabel: 'Stilles Ersetzen',
    enhancedLabel: 'Prüfung im Text',
    description:
      'In der einfachen Variante wird der Absatz als Ganzes ersetzt: Nichts zeigt, was sich geändert hat, und nichts lässt sich rückgängig machen. Die Prüfung im Text zeigt jede Änderung und überlässt die Entscheidung der Person, die schreibt.',
  },
  instruction: 'Drücke „Text verbessern“ und gehe die Änderungen dann mit den Buttons oder mit Pfeiltasten, Enter und Entf durch.',
  related: {
    'ghost-text': 'Ein Vorschlag an der Schreibmarke; die Prüfung von KI-Änderungen ist der nächste Schritt für Änderungen an bestehendem Text.',
    'streaming-response': 'Ein anderer Weg, auf dem generierter Text ankommt: als Stream statt als prüfbare Menge von Änderungen.',
    'list-item-removal': 'Entfernter Inhalt verschwindet sanft, und das umgebende Layout findet zur Ruhe.',
    'toast-stack': 'Rückgängig wird oft über einen Toast angeboten; hier bleibt es direkt neben dem Ergebnis.',
  },
})
