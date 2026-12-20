import { definePatternTranslation } from '@/registry/localize'

export default definePatternTranslation({
  aliases: ['Kalender-Heatmap', 'Aktivitäts-Heatmap', 'Aktivitätskalender', 'Beitragskalender'],
  shortDescription: 'Aktivität pro Tag als Raster aus Wochen und Wochentagen, nach Menge eingefärbt, mit Tooltip und Tastaturbedienung.',
  description:
    'Jeder Tag ist eine Zelle in einem Raster, dessen Spalten Wochen und dessen Zeilen Wochentage sind. Der Farbton wird mit dem Wert stufenweise kräftiger, sodass Wochenrhythmus und ruhige Phasen auf einen Blick sichtbar werden; Monats- und Wochentagsbeschriftungen, eine Legende von weniger zu mehr und eine Summe rahmen das Raster ein. Ein Tooltip, ein zugänglicher Name für jede Zelle und die Navigation mit den Pfeiltasten liefern den genauen Wert und das Datum, ohne sich auf Farbe zu verlassen.',
  tags: ['Heatmap', 'Kalender', 'Beitragsgrafik', 'Aktivität', 'Datenvisualisierung', 'Raster', 'Tooltip', 'Farbskala', 'Legende', 'aria-activedescendant'],
  searchKeywords: [
    'Beitragsgrafik wie bei GitHub',
    'Aktivität pro Tag als Raster',
    'Kalender-Heatmap der Commits',
    'tägliche Aktivität über ein Jahr',
    'Wochen als Spalten, Wochentage als Zeilen',
    'Kalenderraster für einen Habit-Tracker',
    'ruhige Tage und volle Wochen zeigen',
  ],
  performanceNote:
    'Sechs Monate sind etwa 190 Zellen, zwölf Monate etwa 370. Das Raster wird einmal pro Konfiguration gerendert; Hover, Fokus und Auswahl verschieben drei Umriss-Ebenen, statt die Zellen neu zu rendern, und die gestaffelte Einblendung animiert nur die opacity.',
  interactionLabel: 'Zeiger-Interaktion',
  trigger: 'Zeiger über einer Zelle, Pfeiltasten, solange das Raster den Fokus hat, oder die Wahl eines Tages',
  techniques: [
    'Beispieldaten aus einem Seed',
    'Tagesarithmetik mit ganzen Zahlen in UTC',
    'Wochen als Spalten',
    'Gestufte Farbskala mit color-mix()',
    'Raster mit aria-activedescendant',
    'Tooltip innerhalb der Komponente',
    'Gestaffelte Einblendung',
  ],
  parameters: {
    range: { label: 'Zeitraum', description: 'Wie viele Monate bis heute das Raster zeigt; längere Zeiträume bekommen kleinere Zellen.', options: { '3': '3 Monate', '6': '6 Monate', '12': '12 Monate' } },
    levels: { label: 'Farbstufen', description: 'In wie viele Farbtöne die aktiven Tage aufgeteilt werden, vom hellsten bis zum kräftigsten.' },
    weekStart: { label: 'Woche beginnt am', description: 'Der Wochentag in der obersten Zeile jeder Spalte.', options: { monday: 'Montag', sunday: 'Sonntag' } },
    weekdayLabels: { label: 'Wochentagsbeschriftung', description: 'Zeigt Mo, Mi und Fr neben den Zeilen in der großen Vorschau.' },
    cellShape: { label: 'Zellenform', description: 'Abgerundete Ecken oder scharfkantige Quadrate für die Tageszellen.', options: { rounded: 'Abgerundet', square: 'Eckig' } },
    stagger: { label: 'Gestaffelte Einblendung', description: 'Blendet die Zellen Woche für Woche ein, wenn die Demo startet.' },
  },
  presets: {
    balanced: { name: 'Ausgewogen', description: 'Sechs Monate, vier Stufen, abgerundete Zellen.' },
    year: { name: 'Ganzes Jahr', description: 'Zwölf Monate mit Wochen ab Sonntag und eckigen Zellen.' },
    quarter: { name: 'Quartal', description: 'Drei Monate mit großen Zellen und fünf Stufen.' },
    minimal: { name: 'Minimal', description: 'Drei Stufen, keine Wochentagsbeschriftung und keine Einblendung.' },
  },
  comparison: {
    baselineLabel: 'Monatssummen',
    enhancedLabel: 'Kalender-Heatmap',
    description: 'Eine Liste von Monatssummen ergibt dieselbe Summe, verbirgt aber den Rhythmus innerhalb der Wochen; die Heatmap zeigt volle Werktage, leere Wochenenden und ruhige Phasen auf einen Blick.',
  },
  instruction: 'Bewege den Zeiger über die Tage, klicke einen an, um seine Commits zu sehen, oder fokussiere das Raster und nutze die Pfeiltasten.',
  related: {
    'chart-tooltip': 'Eine weitere Datendarstellung, deren genaue Werte beim Hovern oder mit dem Tastaturfokus in einem Tooltip erscheinen.',
    'roving-tabindex': 'Der andere Weg, ein Raster zu einem einzigen Tab-Stopp zu machen; diese Heatmap behält den Fokus stattdessen mit aria-activedescendant auf dem Raster.',
    'date-range-picker': 'Baut auf derselben Tagesarithmetik und einem Raster aus Tagen auf, dient aber der Wahl eines Zeitraums statt dem Ablesen von Werten.',
    'sortable-table': 'Wenn genaue Vergleiche wichtiger sind als der Rhythmus, gehören dieselben Tageswerte in eine sortierbare Tabelle.',
    'week-strip': 'Markiert Tage mit Einträgen durch einen Punkt, eine Woche nach der anderen, statt Monate von Tagen nach Menge einzufärben.',
  },
})
