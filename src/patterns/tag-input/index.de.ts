import { definePatternTranslation } from '@/registry/localize'

export default definePatternTranslation({
  aliases: ['Tag-Eingabe', 'Schlagwort-Eingabe', 'Chip-Eingabe', 'Token-Feld', 'Eingabe für mehrere Werte', 'Label-Eingabe'],
  shortDescription: 'Ein Textfeld, das getippte Werte in entfernbare Chips verwandelt, mit Unterstützung für Tastatur und Einfügen.',
  description:
    'Ein getippter Wert wird mit Enter oder Komma zu einem Chip. Die Rücktaste in einem leeren Feld hebt zuerst den letzten Chip hervor, ein zweites Drücken entfernt ihn; Duplikate werden abgelehnt, indem der vorhandene Chip hervorgehoben wird, und eine eingefügte Liste erzeugt mehrere Chips auf einmal. Jeder Chip hat einen beschrifteten Button zum Entfernen, und Änderungen werden höflich (polite) angesagt.',
  tags: ['Tags', 'Chips', 'Token', 'Labels', 'Empfänger', 'mehrere Werte', 'Rücktaste', 'Einfügen', 'Duplikate'],
  searchKeywords: [
    'Eingabefeld mit Chips',
    'Enter erzeugt ein Tag',
    'kommagetrennte Tags',
    'Labels zu einem Ticket hinzufügen',
    'E-Mail-Empfänger als Chips',
    'Tag mit der Rücktaste entfernen',
  ],
  performanceNote: 'Pro Aktion ändern sich wenige kleine Elemente; Chips animieren transform und opacity einmal, wenn sie erscheinen.',
  interactionLabel: 'Tastatur-Interaktion',
  trigger: 'Enter oder Komma nach dem Tippen; Rücktaste in einem leeren Feld; Einfügen einer Liste',
  techniques: [
    'Chips neben einem einzigen echten Eingabefeld',
    'Entfernen mit der Rücktaste in zwei Schritten',
    'Erkennen von Duplikaten mit Hervorhebung',
    'Aufteilen eingefügter Listen',
    'Live-Region (polite)',
  ],
  parameters: {
    maxTags: { label: 'Maximale Labels', description: 'Wie viele Chips hinzugefügt werden können, bevor das Feld weitere ablehnt.' },
    addOnBlur: { label: 'Beim Verlassen hinzufügen', description: 'Macht aus ausstehendem Text einen Chip, wenn das Feld den Fokus verliert.' },
    confirmBackspace: { label: 'Rücktaste bestätigen', description: 'Die erste Rücktaste hebt den letzten Chip nur hervor; die zweite entfernt ihn.' },
  },
  presets: {
    standard: { name: 'Standard' },
    direct: { name: 'Direkt löschen' },
    tight: { name: 'Enges Limit' },
  },
  comparison: {
    baselineLabel: 'Kommagetrennter Text',
    enhancedLabel: 'Chips',
    description:
      'Die einfache Variante ist ein schlichtes Textfeld, in das Labels mit Kommas getippt werden. Nichts wird geprüft, Duplikate rutschen durch, und einzelne Labels lassen sich nicht über ein Bedienelement entfernen.',
  },
  instruction: 'Tippe ein Label und drücke Enter oder Komma; drücke im leeren Feld zweimal die Rücktaste, um den letzten Chip zu entfernen.',
  related: {
    'inline-validation': 'Das Ablehnen von Duplikaten ist eine kleine Form der Inline-Validierung mit einer klaren Meldung.',
    'list-item-removal': 'Das Entfernen eines Chips ist dieselbe Art, ein Element zu entfernen, nur im Maßstab eines Chips.',
    'expandable-search': 'Ein weiteres Texteingabe-Element, das sein Tastaturverhalten und seinen Fokus selbst steuert.',
    'inline-editing': 'Beide lassen Werte direkt an Ort und Stelle ändern, ohne den Bildschirm zu verlassen.',
  },
})
