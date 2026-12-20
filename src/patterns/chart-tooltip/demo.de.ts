import type { Dictionary } from '@/i18n'
import type { Keep } from '@/i18n/demo'

export default {
  // Short month names, as Intl de-DE writes them.
  Jan: 'Jan.',
  Feb: 'Feb.',
  Mar: 'März',
  Apr: 'Apr.',
  May: 'Mai',
  Jun: 'Juni',
  Jul: 'Juli',
  Aug: 'Aug.',
  Sep: 'Sept.',
  Oct: 'Okt.',
  Nov: 'Nov.',
  Dec: 'Dez.',

  // Amounts in thousands of dollars ("$78.4k" → „78,4k $“, short enough for the axis labels) and changes.
  '${amount}k': '{amount}k $',
  $0: '0 $',
  '+{value}%': '+{value} %',
  '−{value}%': '−{value} %',
  '{change} vs {month}': '{change} vs. {month}',

  'Monthly revenue': 'Monatlicher Umsatz',
  'View as table': 'Als Tabelle anzeigen',
  'Monthly revenue table': 'Tabelle des monatlichen Umsatzes',
  'Monthly revenue in thousands of dollars, January to December 2026': 'Monatlicher Umsatz in Tausend Dollar, Januar bis Dezember 2026',
  Month: 'Monat',
  Revenue: 'Umsatz',
  'Change vs previous month': 'Änderung vs. Vormonat',
  'Monthly revenue, January to December 2026. Use the left and right arrow keys to move between months.':
    'Monatlicher Umsatz, Januar bis Dezember 2026. Wechsle mit den Pfeiltasten nach links und rechts zwischen den Monaten.',
  'Monthly revenue, January to December 2026': 'Monatlicher Umsatz, Januar bis Dezember 2026',
  'First month of the year': 'Erster Monat des Jahres',
  'Move the pointer over the chart, or focus it and use the arrow keys.': 'Bewege den Zeiger über das Diagramm oder fokussiere es und nutze die Pfeiltasten.',
  'A static chart: exact values are not available without reading the axes.': 'Ein statisches Diagramm: Genaue Werte lassen sich nur an den Achsen ablesen.',
  '{month} 2026: revenue {amount}, first month of the year.': '{month} 2026: Umsatz {amount}, erster Monat des Jahres.',
  '{month} 2026: revenue {amount}, up {change} percent from {previous}.': '{month} 2026: Umsatz {amount}, gegenüber {previous} um {change} Prozent gestiegen.',
  '{month} 2026: revenue {amount}, down {change} percent from {previous}.': '{month} 2026: Umsatz {amount}, gegenüber {previous} um {change} Prozent gesunken.',

  // Script
  Hover: 'Hover',
  'Moving across the chart shows nothing; values must be estimated from the axes': 'Die Bewegung über das Diagramm zeigt nichts; Werte müssen an den Achsen geschätzt werden',
  'Exact values and the change from the previous month stay hidden': 'Genaue Werte und die Änderung zum Vormonat bleiben verborgen',
  Edge: 'Rand',
  'Near the edge there is still nothing to read': 'Auch am Rand gibt es nichts abzulesen',
  Keyboard: 'Tastatur',
  'The chart cannot be reached from the keyboard': 'Das Diagramm ist per Tastatur nicht erreichbar',
  Table: 'Tabelle',
  'There is no table with the exact values': 'Es gibt keine Tabelle mit den genauen Werten',
  'Moving across the chart snaps a crosshair to the nearest month': 'Beim Bewegen über das Diagramm rastet ein Fadenkreuz am nächstgelegenen Monat ein',
  'The dot and the tooltip lock to the data point, not to the exact pointer position': 'Punkt und Tooltip rasten am Datenpunkt ein, nicht an der genauen Zeigerposition',
  'Near the right edge the tooltip flips to the other side of the pointer': 'Nahe am rechten Rand wechselt der Tooltip auf die andere Seite des Zeigers',
  'The chart is focusable: arrow keys move between points': 'Das Diagramm ist fokussierbar: Pfeiltasten wechseln zwischen den Punkten',
  'The same data is available as a real table': 'Dieselben Daten gibt es auch als echte Tabelle',
  'A table gives exact values to everyone, including screen reader users': 'Eine Tabelle liefert allen die genauen Werte, auch Screenreader-Nutzern',
} satisfies Dictionary

export const keep: Keep = []
