import { definePatternTranslation } from '@/registry/localize'

export default definePatternTranslation({
  name: 'Dropdown-Menü',
  aliases: ['Aufklappmenü', 'Menü-Button', 'Aktionsmenü', 'Auswahlmenü', 'Popup-Menü', 'Überlaufmenü'],
  shortDescription: 'Ein Button, der eine Liste von Aktionen öffnet, mit vollständigem Verhalten für Tastatur, Fokus und Schließen.',
  description:
    'Ein Menü-Button öffnet ein Popup-Menü mit Aktionen oder Auswahlmöglichkeiten. Eine vollständige Umsetzung folgt dem WAI-ARIA-Pattern Menu Button: Rollen und Zustände, Navigation per Pfeiltasten mit Roving Focus, Typeahead, Pos1/Ende, Schließen mit Esc und per Klick außerhalb, Rückgabe des Fokus an den Auslöser und eine Platzierung, die im verfügbaren Raum bleibt.',
  tags: ['Menü', 'Menü-Button', 'Dropdown', 'ARIA', 'Roving Focus', 'Typeahead', 'Tastatur', 'Fokusverwaltung', 'Popup'],
  searchKeywords: [
    'Dropdown',
    'Menü',
    'Auswahlmenü',
    'Menü-Button',
    'Dropdown mit Tastatur bedienen',
    'Menü mit Esc schließen',
    'Klick außerhalb schließt',
    'barrierefreies Dropdown',
    'Fokusverwaltung im Menü',
    'Sortiermenü',
  ],
  performanceNote: 'Ein einziges Popup-Element mit einem Übergang für transform und opacity. Die Platzierung wird einmal beim Öffnen gemessen; die Tastaturbedienung ist ereignisgesteuert.',
  interactionLabel: 'Komponente',
  trigger: 'Klick, Enter, Leertaste oder Pfeil nach unten/oben auf dem Menü-Button',
  techniques: ['WAI-ARIA-Pattern Menu Button', 'Roving Focus', 'Typeahead', 'Schließen per Klick außerhalb', 'Platzierung mit Kollisionserkennung', 'Wiederherstellen des Fokus'],
  parameters: {
    triggerAt: {
      label: 'Position des Auslösers',
      description: 'Wo der Menü-Button sitzt; das Menü passt seine Platzierung an, um im Fenster zu bleiben.',
      options: { 'top-left': 'Oben links', 'top-right': 'Oben rechts', 'bottom-right': 'Unten rechts' },
    },
    closeOnSelect: { label: 'Nach Auswahl schließen', description: 'Schließt das Menü, nachdem ein Eintrag oder eine Option gewählt wurde.' },
    loopFocus: { label: 'Fokus im Kreis', description: 'Pfeil nach unten auf dem letzten Eintrag springt zum ersten und umgekehrt.' },
    typeahead: { label: 'Typeahead', description: 'Getippte Zeichen setzen den Fokus auf den nächsten Eintrag, dessen Beschriftung mit ihnen beginnt.' },
    duration: { label: 'Animationsdauer', description: 'Länge des Übergangs beim Öffnen und Schließen.' },
  },
  presets: {
    standard: { name: 'Standard' },
    bottom: { name: 'Untere Symbolleiste', description: 'Das Menü muss nach oben umklappen.' },
    persistent: { name: 'Bleibt offen', description: 'Das Menü bleibt nach einer Auswahl offen.' },
    instant: { name: 'Sofort' },
  },
  comparison: {
    baselineLabel: 'Menü nur per Klick',
    enhancedLabel: 'Barrierefreies Menü',
    description:
      'Die einfache Variante öffnet und wählt nur mit der Maus: keine Tastaturbedienung, kein Esc, kein Schließen per Klick außerhalb, keine Fokusverwaltung und keine Neupositionierung.',
  },
  instruction: 'Öffne das Menü mit dem Zeiger oder der Tastatur und wähle dann eine Sortierung.',
  related: {
    'origin-aware-menu': 'Ergänzt Menüs wie dieses um eine Einblendanimation, die die Platzierung berücksichtigt.',
    'sliding-indicator': 'Ein weiteres per Tastatur bedienbares Bedienelement mit Roving Focus.',
    'expandable-search': 'Verwaltet ebenfalls Fokus und Schließen für ein vorübergehendes Bedienelement in einer Symbolleiste.',
    'sticky-navigation': 'Symbolleisten mit Menü-Buttons sind oft Teil einer Sticky-Navigation.',
    'context-menu': 'Dieselbe Menüsemantik, geöffnet am Zeiger per Rechtsklick oder langem Drücken statt über einen Button.',
    combobox: 'Ist die Liste lang, ersetzt ein Textfeld, das die Optionen filtert, das Scrollen durch ein Menü.',
  },
})
