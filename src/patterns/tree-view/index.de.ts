import { definePatternTranslation } from '@/registry/localize'

export default definePatternTranslation({
  name: 'Baumansicht',
  aliases: ['Dateibaum', 'Verzeichnisbaum', 'Ordnerbaum', 'Hierarchische Liste', 'Verschachtelter Baum'],
  shortDescription: 'Aufklappbare Hierarchie mit Höhenanimation, Einrückungslinien und dem vollständigen Tastaturmodell der APG.',
  description:
    'Ein Projekt-Explorer, in dem Ordner mit einer Höhenanimation und einem rotierenden Chevron auf- und zuklappen. Er setzt das Tastaturmodell des WAI-ARIA-Patterns „Tree View“ um (Pfeiltasten, Pos1/Ende, Type-ahead, Enter) mit Roving Tabindex und stellt aria-expanded, aria-level, aria-setsize, aria-posinset und aria-selected bereit.',
  tags: ['Baum', 'Baumansicht', 'Datei-Explorer', 'Hierarchie', 'Auf- und Zuklappen', 'Roving Tabindex', 'aria-expanded', 'Type-ahead', 'Verschachtelt'],
  searchKeywords: [
    'Datei-Explorer in der Seitenleiste',
    'Ordner auf- und zuklappen',
    'Verschachtelte Ordner',
    'Tastaturnavigation im Baum',
    'Pfeiltasten im Baum',
    'Einklappbare Hierarchie',
    'Dateibaum eines Projekts',
  ],
  performanceNote:
    'Das Aufklappen animiert eine Grid-Spur und löst Layout nur für die animierte Gruppe aus; der Chevron animiert transform. Sehr große Bäume sollten nur die sichtbaren Knoten rendern.',
  interactionLabel: 'Tastatur-Interaktion',
  trigger: 'Klicken auf einen Knoten oder die Pfeiltasten, Pos1, Ende, Type-ahead und Enter',
  techniques: ['Roving Tabindex', 'ARIA-Rollen für Bäume', 'Abflachen der sichtbaren Knoten', 'Type-ahead', 'Höhenübergang über Grid-Zeilen', 'Fokusring aus dem Zustand'],
  parameters: {
    duration: { label: 'Dauer des Aufklappens', description: 'Wie lange ein Ordner zum Auf- oder Zuklappen braucht.' },
    indent: { label: 'Einrückung', description: 'Horizontaler Versatz pro Verschachtelungsebene.' },
    guides: { label: 'Einrückungslinien', description: 'Zeichnet für jede aufgeklappte Gruppe eine senkrechte Linie.' },
    typeAheadDelay: { label: 'Rücksetzen der Type-ahead-Suche', description: 'Pause, nach der getippte Zeichen eine neue Suche beginnen.' },
  },
  presets: {
    balanced: { name: 'Ausgewogen' },
    snappy: { name: 'Flott' },
    relaxed: { name: 'Entspannt', description: 'Langsamere Animation und breitere Einrückung.' },
    plain: { name: 'Schlicht', description: 'Keine Einrückungslinien.' },
  },
  comparison: {
    baselineLabel: 'Verschachtelte Listen, kein Tastaturmodell',
    enhancedLabel: 'Baumansicht',
    description:
      'Die einfache Variante zeigt jeden Ordner aufgeklappt, mit nicht fokussierbaren Zeilen; die Baumansicht klappt Zweige zu und unterstützt das vollständige Tastaturmodell.',
  },
  instruction: 'Klicke auf Ordner oder springe mit Tab in den Baum und nutze die Pfeiltasten, Pos1, Ende und getippte Buchstaben.',
  related: {
    'dropdown-menu': 'Ein weiteres zusammengesetztes Widget mit einem Tastaturmodell mit Roving Focus.',
    'sliding-indicator': 'Zeigt ebenfalls die aktuelle Position in einer Navigationsstruktur.',
    'sticky-navigation': 'Bäume sind ein häufiger Baustein von Navigationen in Seitenleisten.',
    'virtualized-list': 'Große Bäume werden als flache Liste der sichtbaren Knoten virtualisiert.',
    'sortable-table': 'Das andere Pattern zur Datendarstellung in dieser Sammlung mit einem festgelegten Tastaturmodell.',
    'roving-tabindex': 'Die Tastaturtechnik, die der Baum nutzt: ein einziger Tab-Stopp, und die Pfeiltasten bewegen den Fokus zwischen den Elementen.',
  },
})
