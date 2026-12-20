import { definePatternTranslation } from '@/registry/localize'

export default definePatternTranslation({
  aliases: ['Facettenfilter', 'Facettensuche', 'Facettierte Suche', 'Facettennavigation', 'Filterleiste mit Anzahlen', 'Produktfilter'],
  shortDescription: 'Facettengruppen mit Live-Anzahlen der Ergebnisse, entfernbaren Filter-Chips und Ergebnissen, die sich bei jeder Auswahl aktualisieren.',
  description:
    'Checkbox-Facetten zeigen, wie viele Ergebnisse jede Option liefern würde. Eine Auswahl aktualisiert die Liste sofort: Wegfallende Ergebnisse blenden aus, die übrigen gleiten an ihren Platz (FLIP), und neue blenden ein. Aktive Filter erscheinen als entfernbare Chips mit „Alle entfernen“, Optionen ohne Ergebnisse sind deaktiviert und zeigen ihre Anzahl, und die Zahl der Ergebnisse wird über eine Live-Region (polite) angesagt.',
  tags: ['Facetten', 'Filter', 'Facettensuche', 'Anzahlen', 'Chips', 'Checkbox-Gruppe', 'E-Commerce', 'Live-Ergebnisse', 'FLIP', 'Neuanordnung'],
  searchKeywords: [
    'Filterleiste mit Anzahlen',
    'Produkte nach Marke und Preis filtern',
    'Chips für aktive Filter',
    'alle Filter entfernen',
    'Optionen ohne Ergebnisse deaktivieren',
    'Filter aktualisieren Ergebnisse sofort',
    'Neuanordnung beim Filtern',
    'Ergebnisse ordnen sich beim Filtern neu an',
    'animierte Filterergebnisse',
  ],
  performanceNote: 'Die Anzahlen werden in einem Durchlauf über die Daten berechnet, und die Ergebnisse animieren nur transform und opacity. Bei großen Datenmengen sollten die Anzahlen der Facetten auf dem Server berechnet werden.',
  interactionLabel: 'Datenaktualisierung',
  trigger: 'Eine Option einer Facette umschalten, einen Chip entfernen oder alle Filter entfernen',
  techniques: ['Anzahlen pro Facette', 'UND/ODER-Filterlogik', 'Deaktivierte leere Optionen', 'Filter-Chips', 'FLIP', 'Ausblenden wegfallender Ergebnisse', 'Ansage über eine Live-Region'],
  parameters: {
    duration: { label: 'Übergang der Ergebnisse', description: 'Wie lange Ergebnisse brauchen, um sich zu bewegen und zu erscheinen; wegfallende Ergebnisse blenden in 60 % dieser Zeit aus.' },
    easing: { label: 'Easing', description: 'Zeitfunktion für Ergebnisse, die sich bewegen und erscheinen; wegfallende Ergebnisse werden beim Ausblenden schneller.' },
    emptyOptions: {
      label: 'Leere Optionen',
      description: 'Ob Optionen ohne Ergebnisse deaktiviert (mit ihrer Anzahl) oder ausgeblendet werden.',
      options: { disable: 'Deaktivieren', hide: 'Ausblenden' },
    },
  },
  presets: {
    balanced: { name: 'Ausgewogen' },
    snappy: { name: 'Zackig' },
    smooth: { name: 'Sanft', description: 'Ein langsamerer, weicherer Übergang der Ergebnisse.' },
    compact: { name: 'Kompakte Facetten', description: 'Leere Optionen werden ausgeblendet, um die Liste zu verkürzen.' },
  },
  comparison: {
    baselineLabel: 'Formular mit „Anwenden“',
    enhancedLabel: 'Facettenfilter',
    description: 'Die einfache Variante sammelt die Auswahl und wendet sie erst auf Knopfdruck an, ohne Anzahlen und ohne Zusammenfassung; die Variante mit Facetten zeigt Anzahlen und Chips und aktualisiert die Ergebnisse sofort.',
  },
  instruction: 'Hake Marken, Bauarten und Preisbereiche an und entferne Filter dann über die Chips.',
  related: {
    'sortable-table': 'Sortieren und Filtern sind die beiden üblichen Wege, eine Datenmenge einzugrenzen.',
    'list-item-removal': 'Nutzt dieselbe FLIP-Idee, damit verbleibende Einträge gleiten statt zu springen.',
    'bulk-selection': 'Große Listen kombinieren Filter mit Aktionen für mehrere Einträge.',
    'expandable-search': 'Suche und Facetten arbeiten zusammen, um Einträge zu finden.',
    'skeleton-to-content': 'Wenn Filter Netzwerkanfragen auslösen, halten Skeletons das Layout stabil.',
    'empty-state': 'Was angezeigt wird, wenn eine Suche oder eine Kombination von Filtern nichts findet.',
  },
})
