import { definePatternTranslation } from '@/registry/localize'

export default definePatternTranslation({
  aliases: ['Diagramm-Tooltip', 'Fadenkreuz-Tooltip', 'Tooltip im Diagramm', 'Diagramm-Fadenkreuz'],
  shortDescription: 'Ein Fadenkreuz rastet am nächstgelegenen Datenpunkt ein, und ein Tooltip zeigt dessen Wert und Veränderung.',
  description:
    'Bewegt sich der Zeiger über ein Diagramm, rasten eine senkrechte Hilfslinie und ein aktiver Punkt am nächstgelegenen Datenpunkt ein. Ein Tooltip folgt dem Zeiger, zeigt den Wert und die Veränderung gegenüber dem vorherigen Zeitraum und wechselt nahe den Rändern die Seite. Das Diagramm ist per Tastatur fokussierbar, und seine Daten stehen als Tabelle zur Verfügung.',
  tags: ['Diagramm', 'Tooltip', 'Fadenkreuz', 'SVG', 'Datenvisualisierung', 'Hover', 'Nächster Punkt', 'Flächendiagramm'],
  searchKeywords: [
    'Wert beim Hovern über ein Diagramm anzeigen',
    'Tooltip im Liniendiagramm beim Hovern',
    'Senkrechte Linie folgt der Maus im Diagramm',
    'Am nächsten Datenpunkt einrasten',
    'Tabelle als Alternative zum Diagramm',
    'Tooltip wechselt am Rand die Seite',
  ],
  performanceNote:
    'Den nächsten Punkt zu finden ist reine Arithmetik auf der Zeigerposition. Fadenkreuz, Punkt und Tooltip bewegen sich per transform, und der Zustand ändert sich nur, wenn sich der aktive Punkt ändert.',
  interactionLabel: 'Zeiger-Interaktion',
  trigger: 'Zeigerbewegung über dem Diagramm oder Pfeiltasten, wenn es den Fokus hat',
  techniques: ['Einrasten am nächsten Punkt', 'Umrechnung in viewBox-Koordinaten', 'Seitenwechsel des Tooltips am Rand', 'Navigation per Tastatur', 'Tabelle als Alternative'],
  parameters: {
    tooltipOffset: { label: 'Abstand des Tooltips', description: 'Abstand zwischen Zeiger und Tooltip.' },
    snapDuration: { label: 'Dauer des Einrastens', description: 'Wie lange Fadenkreuz und Punkt zu einem neuen Datenpunkt gleiten.' },
    showTableToggle: { label: 'Tabellenumschalter', description: 'Zeigt den Button „Als Tabelle anzeigen“, der die Daten als echte Tabelle bereitstellt.' },
  },
  presets: {
    balanced: { name: 'Ausgewogen' },
    instant: { name: 'Sofort', description: 'Das Fadenkreuz springt, ohne zu gleiten.' },
    smooth: { name: 'Sanft', description: 'Ein längeres Gleiten zwischen den Punkten.' },
  },
  comparison: {
    baselineLabel: 'Statisches Diagramm',
    enhancedLabel: 'Fadenkreuz-Tooltip',
    description:
      'Ohne Tooltip lassen sich genaue Werte nur an den Achsen schätzen; das interaktive Diagramm zeigt sie samt der Veränderung zum Vormonat.',
  },
  instruction: 'Bewege den Zeiger über das Diagramm oder fokussiere es und drücke die Pfeiltasten.',
  related: {
    'pointer-spotlight': 'Eine weitere visuelle Reaktion, die der Zeigerposition über einer Fläche folgt.',
    odometer: 'Wird oft genutzt, um die Hauptzahl eines Diagramms zu animieren, wenn sich die Daten ändern.',
    'hover-feedback': 'Die grundlegende Hover-Reaktion, auf der Tooltips aufbauen.',
    'resizable-panels': 'Diagramme stehen häufig in größenveränderbaren Panels und müssen mit ihnen skalieren.',
    tooltip: 'Das allgemeine Pattern: eine kurze, nicht interaktive Beschriftung, die nach einer Verzögerung bei Hover oder Tastaturfokus erscheint.',
  },
})
