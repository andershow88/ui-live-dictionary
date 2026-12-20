import { definePatternTranslation } from '@/registry/localize'

export default definePatternTranslation({
  aliases: ['Benachrichtigungszentrale', 'Benachrichtigungscenter', 'Benachrichtigungs-Posteingang', 'Benachrichtigungspanel', 'Glocke mit Badge', 'Ungelesen-Badge'],
  shortDescription: 'Eine Glocke mit Ungelesen-Badge öffnet einen dauerhaften, gruppierten Posteingang, damit verpasste Meldungen nie verloren gehen.',
  description:
    'Ein Glocken-Button zeigt eine begrenzte Zahl ungelesener Einträge; sein Panel hält die Benachrichtigungen nach Zeit gruppiert, markiert sie bei Interaktion als gelesen, filtert nach Typ und fügt neue Eingänge oben mit einer Hervorhebung und einer höflichen Ansage ein. Es löst flüchtige Toasts als den Ort ab, an dem Meldungen bleiben.',
  tags: ['Benachrichtigungen', 'Badge', 'Ungelesen', 'Glocke', 'Posteingang', 'Erwähnungen', 'Als gelesen markieren', 'Live-Region'],
  searchKeywords: [
    'Glocken-Icon mit Zahl ungelesener Einträge',
    'Benachrichtigungs-Dropdown',
    'alle als gelesen markieren',
    'Ungelesen-Badge 9+',
    'Benachrichtigungspanel',
    'Posteingang für verpasste Meldungen',
  ],
  performanceNote: 'Nur die geänderten Zeilen animieren, mit transform, opacity und einer verblassenden Hintergrundfarbe; das Neuanordnen nutzt FLIP allein mit transform.',
  interactionLabel: 'Zustandswechsel',
  trigger: 'Öffnen der Glocke oder Eintreffen einer neuen Benachrichtigung',
  techniques: ['Begrenztes Ungelesen-Badge', 'Nach Zeit gruppierte Liste', 'Neuanordnung per FLIP', 'Hervorhebung beim Einfügen', 'Höfliche Ansage per Live-Region'],
  parameters: {
    badgeMax: { label: 'Badge-Obergrenze', description: 'Die Zahl, oberhalb derer das Badge „N+“ zeigt.' },
    highlight: { label: 'Hervorhebung bei Eingang', description: 'Wie lange eine neu eingetroffene Benachrichtigung hervorgehoben bleibt.' },
    animateBadge: { label: 'Badge animieren', description: 'Lässt das Badge aufploppen, wenn sich seine Zahl ändert.' },
  },
  presets: {
    balanced: { name: 'Ausgewogen' },
    quiet: { name: 'Ruhig' },
    noticeable: { name: 'Auffällig' },
  },
  comparison: {
    baselineLabel: 'Nur flüchtige Toasts',
    enhancedLabel: 'Benachrichtigungszentrale',
    description:
      'Mit Toasts allein ist eine Meldung, die eintrifft, während niemand hinsieht, verloren; die Zentrale behält jede Benachrichtigung mit ihrem Ungelesen-Status.',
  },
  instruction: 'Öffne die Glocke, klicke auf eine Benachrichtigung und nutze dann „Neue Benachrichtigung simulieren“.',
  related: {
    'toast-stack': 'Flüchtige Benachrichtigungen, die eine Zentrale ergänzt, indem sie Verpasstes behält.',
    'avatar-stack': 'Eine weitere kompakte Anzeige für Personen und Anzahl, wie sie in kollaborativen Produkten vorkommt.',
    'dropdown-menu': 'Das Panel öffnet sich wie ein Menü über einen Button und schließt sich auf dieselbe Weise.',
    'connection-status': 'Eine weitere dauerhafte Fläche für den Systemstatus, für die Verbindung statt für Meldungen.',
    odometer: 'Zahlen können zwischen Werten rollen, statt aufzuploppen.',
  },
})
