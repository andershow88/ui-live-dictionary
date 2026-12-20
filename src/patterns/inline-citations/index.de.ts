import { definePatternTranslation } from '@/registry/localize'

export default definePatternTranslation({
  aliases: ['Quellenangaben im Text', 'Quellenverweise', 'Nummerierte Quellenangaben', 'Quellen-Chips', 'Fußnotenverweise'],
  shortDescription: 'Nummerierte Chips verknüpfen jede Aussage einer Antwort mit einer Quelle, mit Vorschau und Sprung in die Quellenliste.',
  description:
    'Jede Aussage einer generierten Antwort trägt einen nummerierten Chip. Hovern oder Fokussieren hebt den belegten Satz hervor und zeigt eine Vorschau der Quelle; Aktivieren scrollt die Quellenliste zum passenden Eintrag und fokussiert ihn. Die Chips haben zugängliche Namen, die die Quelle enthalten.',
  tags: ['Quellenangaben', 'Quellen', 'Verweise', 'KI', 'Fußnoten', 'Vorschau', 'Chips', 'Vertrauen'],
  searchKeywords: [
    'nummerierte Quellenlinks in KI-Antwort',
    'welche Quelle belegt diese Aussage',
    'Vorschau beim Hovern über Quellen-Chip',
    'Quellen wie Fußnoten im Chat',
    'von der Antwort zur Quelle springen',
    'Quellenangaben wie bei Perplexity',
  ],
  performanceNote: 'Eine Handvoll Buttons und ein Overlay; die Position der Vorschau wird nur beim Öffnen gemessen.',
  interactionLabel: 'Zeiger-Interaktion',
  trigger: 'Hovern, Fokussieren oder Aktivieren eines Quellen-Chips',
  techniques: [
    'Segmentmodell mit Quellen-IDs',
    'Hoverbare Vorschau mit Schließverzögerung',
    'Eine Liste zu einem Eintrag scrollen',
    'Programmatischer Fokus ohne Scrollen',
    'Zugängliche Namen für Buttons in Icon-Größe',
  ],
  parameters: {
    hideDelay: {
      label: 'Schließverzögerung der Vorschau',
      description: 'Wie lange die Vorschau offen bleibt, nachdem der Zeiger sie verlassen hat, damit sie erreichbar ist.',
    },
    highlightSentence: { label: 'Satz hervorheben', description: 'Hebt den Satz hervor, den die aktive Quelle belegt.' },
  },
  presets: {
    balanced: { name: 'Ausgewogen' },
    forgiving: { name: 'Nachsichtig', description: 'Die Vorschau bleibt länger offen, nachdem der Zeiger sie verlassen hat.' },
    minimal: { name: 'Minimal', description: 'Keine Hervorhebung des Satzes, schnelles Schließen.' },
  },
  comparison: {
    baselineLabel: 'Links am Ende',
    enhancedLabel: 'Quellen im Text',
    description:
      'In der einfachen Variante stehen die Quellen als Liste am Ende, sodass sich keine Aussage zu einer Quelle zurückverfolgen lässt. Inline Citations ordnen jede Aussage ihrer Quelle zu.',
  },
  instruction: 'Hovere über einen nummerierten Chip oder fokussiere ihn, um seine Quelle zu sehen; klicke ihn an, um zum Eintrag in der Quellenliste zu springen.',
  related: {
    'streaming-response': 'Quellenangaben begleiten meist eine gestreamte Antwort und erscheinen, sobald Aussagen vollständig sind.',
    'dropdown-menu': 'Eine weitere schwebende Fläche, die an einem Auslöser verankert ist; die Vorschau der Quelle ist nicht interaktiv und hoverbar.',
    'hover-feedback': 'Hervorhebungen beim Hovern haben ein Gegenstück bei Fokus, damit die Information nicht nur per Zeiger erreichbar ist.',
    'ai-diff-review': 'Beide helfen, generierte Inhalte zu prüfen, statt ihnen blind zu vertrauen.',
  },
})
