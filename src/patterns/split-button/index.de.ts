import { definePatternTranslation } from '@/registry/localize'

export default definePatternTranslation({
  aliases: ['Geteilter Button', 'Button mit Dropdown-Pfeil', 'Hauptaktion mit Menü', 'Merge-Button mit Dropdown'],
  shortDescription: 'Ein Haupt-Button, verbunden mit einem Menüpfeil: ein Klick für die Standardaktion, Alternativen bei Bedarf.',
  description:
    'Ein Split Button kombiniert eine Hauptaktion mit einem separaten Pfeil-Button, der ein Menü verwandter Alternativen öffnet. Der Hauptteil führt die Standardaktion mit einem Klick aus; eine gewählte Alternative wird ausgeführt und kann zum gemerkten Standard werden. Der Pfeil folgt dem Menu-Button-Pattern und hat einen eigenen zugänglichen Namen.',
  tags: ['Split Button', 'Menü-Button', 'Standardaktion', 'Dropdown', 'Button-Gruppe', 'aria-haspopup', 'Merge'],
  searchKeywords: [
    'Button mit Dropdown-Pfeil',
    'Hauptaktion und Menü',
    'Button zum Mergen eines Pull Requests',
    'zuletzt gewählte Aktion merken',
    'Button für Senden und Planen',
    'Button mit Optionsmenü',
  ],
  performanceNote: 'Ein kleines Popup mit Übergängen für opacity und transform; die einzige Messung erfolgt einmal beim Öffnen des Menüs.',
  interactionLabel: 'Komponente',
  trigger: 'Klick auf den Hauptteil für die Standardaktion; Klick oder Tastatur auf dem Pfeil für Alternativen',
  techniques: ['Verbundene Button-Gruppe', 'Menu-Button-Pattern', 'Gemerkter Standard', 'Roving Focus', 'Ansagen über eine Live-Region'],
  parameters: {
    defaultAction: {
      label: 'Anfänglicher Standard',
      description: 'Welche Aktion der Hauptteil ausführt, bevor etwas ausgewählt wurde.',
      options: { merge: 'Pull Request mergen', squash: 'Squashen und mergen', rebase: 'Rebasen und mergen' },
    },
    rememberChoice: { label: 'Auswahl merken', description: 'Eine gewählte Alternative wird auch zur Beschriftung des Hauptteils.' },
    duration: { label: 'Menü-Übergang', description: 'Dauer der Überblendung des Menüs und der Drehung des Chevrons.' },
  },
  presets: {
    standard: { name: 'Standard' },
    fixed: { name: 'Fester Standard', description: 'Der Hauptteil ändert sich nie.' },
    'squash-first': { name: 'Squash zuerst' },
    snappy: { name: 'Zackig' },
  },
  comparison: {
    baselineLabel: 'Reiner Menü-Button',
    enhancedLabel: 'Split Button',
    description: 'Die einfache Variante ist ein einzelner Button, der nur ein Menü öffnet, sodass selbst die häufige Aktion zwei Klicks braucht. Der Split Button führt die Standardaktion mit einem aus.',
  },
  instruction: 'Klicke auf den Haupt-Button, um zu mergen, oder öffne den Pfeil, um eine andere Strategie zu wählen.',
  related: {
    'dropdown-menu': 'Der Pfeil öffnet dasselbe Menu-Button-Pattern, mit demselben Tastaturmodell.',
    'origin-aware-menu': 'Ein weiteres Popup-Menü, dessen Bewegung an seinem Auslöser beginnt.',
    'button-to-progress': 'Die Hauptaktion eines Split Buttons geht oft in einen Fortschrittszustand über.',
    'confirmation-pulse': 'Feedback, das bestätigt, welche Aktion gerade ausgeführt wurde.',
  },
})
