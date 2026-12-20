import { definePatternTranslation } from '@/registry/localize'

export default definePatternTranslation({
  aliases: ['Mehrfachauswahl', 'Sammelaktionen', 'Stapelverarbeitung', 'Alle auswählen', 'Bereichsauswahl'],
  shortDescription: 'Checkboxen pro Zeile, eine Kopf-Checkbox mit drei Zuständen, Bereiche per Umschalt und eine Aktionsleiste für Sammelaktionen.',
  description:
    'Zeilen werden per Checkbox ausgewählt, Bereiche mit Umschalt + Klick oder per Tastatur mit Umschalt + Pfeiltaste. Eine Checkbox in der Kopfzeile zeigt den Zustand „teilweise ausgewählt“, eine kontextbezogene Aktionsleiste gleitet mit der Anzahl und den Aktionen herein, und ein Banner bietet an, die Auswahl über die sichtbare Seite hinaus zu erweitern. Esc hebt die Auswahl auf.',
  tags: ['Auswahl', 'Checkbox', 'Indeterminate', 'Umschalt-Klick', 'Bereichsauswahl', 'Aktionsleiste', 'Stapel', 'Posteingang', 'Alle auswählen'],
  searchKeywords: [
    'Mehrere Zeilen auswählen',
    'Checkbox zum Auswählen aller Einträge',
    'Mit Umschalt-Klick einen Bereich auswählen',
    'Aktionsleiste erscheint bei Auswahl',
    'Mehrere E-Mails archivieren',
    'Alle 248 Unterhaltungen auswählen',
    'Checkbox teilweise ausgewählt',
  ],
  performanceNote:
    'Die Auswahl ist ein Nachschlagen in einem Set, die Symbolleiste gleitet per transform und opacity, und entfernte Zeilen rücken mit einer FLIP-Animation nach, die nur transform nutzt.',
  interactionLabel: 'Zeiger-Interaktion',
  trigger: 'Umschalten der Checkboxen in den Zeilen, Bereiche per Umschalt + Klick oder Umschalt + Pfeiltaste, oder die Checkbox in der Kopfzeile',
  techniques: ['Checkbox mit drei Zuständen', 'Bereichsauswahl', 'Kontextbezogene Aktionsleiste', 'Banner „Alle auswählen“', 'Roving Tabindex', 'FLIP', 'Live-Region'],
  parameters: {
    selectAllBanner: {
      label: 'Banner „Alle auswählen“',
      description: 'Bietet an, die Auswahl auf alle Unterhaltungen zu erweitern, sobald die ganze Seite ausgewählt ist.',
    },
  },
  presets: {
    full: { name: 'Mit Banner' },
    'page-only': { name: 'Nur die Seite', description: 'Die Auswahl bleibt auf die geladene Seite beschränkt.' },
  },
  comparison: {
    baselineLabel: 'Nur Buttons pro Zeile',
    enhancedLabel: 'Mehrfachauswahl',
    description:
      'Die einfache Variante bietet Archivieren und Löschen als Buttons in jeder Zeile, viele Einträge bedeuten also viele Klicks; die verbesserte Liste wendet eine Aktion auf alles Ausgewählte an.',
  },
  instruction: 'Hake ein paar Unterhaltungen an, wähle mit Umschalt + Klick einen Bereich aus oder nutze Leertaste und Umschalt + Pfeiltaste.',
  related: {
    'list-item-removal': 'Das Archivieren oder Löschen ausgewählter Zeilen endet mit der Animation zum Ausblenden und Zusammenziehen.',
    'swipe-actions': 'Die Alternative pro Eintrag auf Touch-Geräten.',
    'toast-stack': 'Destruktive Sammelaktionen werden meist mit einem Toast samt Rückgängig bestätigt.',
    'faceted-filters': 'Filter und Sammelaktionen werden bei großen Listen oft gemeinsam genutzt.',
    'sortable-table': 'Datentabellen kombinieren häufig Sortieren mit der Auswahl von Zeilen.',
  },
})
