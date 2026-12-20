import { definePatternTranslation } from '@/registry/localize'

export default definePatternTranslation({
  aliases: ['Slash-Menü', 'Schrägstrich-Menü', 'Slash-Befehle', 'Menü zum Einfügen von Blöcken', 'Befehlsmenü im Editor'],
  shortDescription: 'Tippe „/“ in einem Block-Editor, um ein Inline-Menü zu öffnen, das filtert und den aktuellen Block umwandelt.',
  description:
    'Ein „/“ am Anfang eines Blocks öffnet unter diesem Block ein Menü mit Blocktypen. Weitertippen grenzt die Liste ein, ArrowUp und ArrowDown verschieben die Markierung, Enter wandelt den Block mit einem kurzen Übergang um, und Esc schließt das Menü, ohne den getippten Text zu entfernen. Der Fokus bleibt im Text; der markierte Befehl wird über aria-activedescendant bereitgestellt.',
  tags: ['Slash-Befehl', 'Block-Editor', 'Inline-Menü', 'Listbox', 'Filter', 'aria-activedescendant', 'Tastatur', 'Editor', 'Notion-artig'],
  searchKeywords: [
    'Slash-Menü',
    'Schrägstrich tippen, um einen Block einzufügen',
    'Befehlsmenü im Block-Editor',
    'Inline-Menü zum Einfügen',
    'Slash-Befehle im Editor',
    'Blocktyp per Tastatur umwandeln',
    'Menü wie in Notion',
    'Einfügemenü im Editor',
  ],
  performanceNote:
    'Ein paar Befehle pro Tastendruck zu filtern ist trivial. Menü und umgewandelter Block animieren nur opacity und transform, und das Menü wird einmal pro Änderung positioniert.',
  interactionLabel: 'Tastatur-Interaktion',
  trigger: '„/“ am Anfang eines Blocks tippen, dann filtern, Pfeiltasten und Enter',
  techniques: ['Erkennen des Auslösers per Muster', 'Listbox mit Active Descendant', 'Verankertes Inline-Popup mit Umklappen', 'Umwandeln des Blocks mit WAAPI', 'Schließen, ohne den getippten Text zu verlieren'],
  parameters: {
    transition: { label: 'Übergang beim Umwandeln', description: 'Dauer der Überblendung und des Einschwingens eines umgewandelten Blocks.' },
    showDescriptions: { label: 'Beschreibungen', description: 'Zeigt unter jedem Befehl eine einzeilige Beschreibung.' },
    showHints: { label: 'Kürzel-Hinweise', description: 'Zeigt am Ende jeder Zeile das Kürzel im Markdown-Stil.' },
  },
  presets: {
    balanced: { name: 'Ausgewogen' },
    minimal: { name: 'Minimal', description: 'Nur Beschriftungen, kürzerer Übergang.' },
    expressive: { name: 'Ausdrucksstark', description: 'Langsameres Einschwingen beim Umwandeln.' },
  },
  comparison: {
    baselineLabel: 'Nur Symbolleiste',
    enhancedLabel: 'Slash-Menü',
    description: 'Eine Formatierungsleiste braucht die Maus und einen Abstecher weg vom Text; das Slash-Menü bleibt an der Schreibmarke und funktioniert per Tastatur.',
  },
  instruction: 'Klicke in den letzten Block, tippe „/“, filtere dann, nutze die Pfeiltasten und drücke Enter.',
  related: {
    'mention-autocomplete': 'Dieselbe Technik aus getipptem Auslöser und Listbox, ausgelöst durch „@“.',
    combobox: 'Das zugrunde liegende Tastatur- und ARIA-Modell: Fokus im Eingabefeld mit einem Active Descendant.',
    'dropdown-menu': 'Ein Menü mit Tastaturbedienung nach APG, geöffnet über einen Button statt durch Tippen.',
    'origin-aware-menu': 'Verankerte Popups, die ihre Platzierung nach dem verfügbaren Platz wählen.',
    'command-palette': 'Die globale, per Tastenkürzel geöffnete Befehlsliste; das Slash-Menü bietet Befehle direkt an der Schreibmarke an.',
  },
})
