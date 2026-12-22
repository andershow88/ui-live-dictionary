import type { Dictionary } from '@/i18n'
import type { Keep } from '@/i18n/demo'

export default {
  // Mini dashboard
  Overview: 'Übersicht',
  Activity: 'Aktivität',
  Analytics: 'Analysen',
  Settings: 'Einstellungen',
  'Switch to light theme': 'Zum hellen Erscheinungsbild wechseln',
  'Switch to dark theme': 'Zum dunklen Erscheinungsbild wechseln',
  'Monthly Usage': 'Monatsnutzung',
  '12.4%': '12,4 %',
  '$1,284.50': '1.284,50 $',
  'Active Sessions': 'Aktive Sitzungen',
  '2,418': '2.418',
  'Storage Used': 'Belegter Speicher',
  '68 GB of 100 GB': '68 GB von 100 GB',
  Appearance: 'Erscheinungsbild',
  'Use the dark theme across the dashboard': 'Dunkles Erscheinungsbild im ganzen Dashboard verwenden',
  'Dark theme': 'Dunkles Erscheinungsbild',

  // Script
  Trigger: 'Auslöser',
  'A pointer approaches the theme toggle': 'Ein Zeiger nähert sich dem Umschalter für das Erscheinungsbild',
  'Clicking switches the mini app from light to dark': 'Ein Klick schaltet die Mini-App von hell auf dunkel',
  Reveal: 'Einblendung',
  'The circle is centred on the toggle that was clicked': 'Der Kreis hat seinen Mittelpunkt im angeklickten Umschalter',
  'The circle starts at the exact click position': 'Der Kreis beginnt genau an der Klickposition',
  'The circle starts at the centre, independent of the click': 'Der Kreis beginnt in der Mitte, unabhängig vom Klick',
  'The circle starts at the bottom-left corner, independent of the click': 'Der Kreis beginnt in der unteren linken Ecke, unabhängig vom Klick',
  'Every colour changes in a single frame': 'Alle Farben wechseln in einem einzigen Bild',
  'Nothing shows what caused the change, or where it began': 'Nichts zeigt, was den Wechsel ausgelöst hat oder wo er begann',
  'A second trigger toggles back, just as abruptly': 'Ein zweiter Auslöser schaltet zurück, genauso abrupt',
  'Both themes are rendered at once; a clipping circle decides which one is visible':
    'Beide Erscheinungsbilder werden gleichzeitig gerendert; ein Clipping-Kreis entscheidet, welches sichtbar ist',
  Reverse: 'Umkehr',
  'A second trigger toggles back, with the same origin': 'Ein zweiter Auslöser schaltet zurück, mit demselben Ursprung',
  'A second trigger toggles back, with the origin at the new click': 'Ein zweiter Auslöser schaltet zurück, mit dem Ursprung am neuen Klick',
  'Toggle state, icon and colours all belong to the demo, not to the application': 'Schalterzustand, Icon und Farben gehören zur Demo, nicht zur Anwendung',
} satisfies Dictionary

export const keep: Keep = [
  // Sample company name of the mini dashboard.
  'Northwind',
]
