import type { Dictionary } from '@/i18n'
import type { Keep } from '@/i18n/demo'

export default {
  // Treatments (the pill under the stage and the notice of the script)
  Background: 'Hintergrund',
  Elevation: 'Erhebung',
  Scale: 'Skalierung',
  Border: 'Rahmen',
  Colour: 'Farbe',
  'Underline sweep': 'Gleitende Unterstreichung',
  Combined: 'Kombiniert',
  'Hover changes nothing — every element looks the same until it is clicked': 'Hovern ändert nichts – jedes Element sieht gleich aus, bis es angeklickt wird',

  // Links (Underline sweep)
  Primary: 'Primär',
  Overview: 'Übersicht',
  Activity: 'Aktivität',
  Analytics: 'Analysen',
  Settings: 'Einstellungen',
  Privacy: 'Datenschutz',
  Terms: 'AGB',
  Status: 'Status',
  Help: 'Hilfe',
  'Your export is ready': 'Dein Export ist fertig',
  'The usage report for March finished at 09:42. <link>Download the report</link> or find it later under Reports.':
    'Der Nutzungsbericht für März war um 09:42 fertig. <link>Lade ihn herunter</link> oder finde ihn später unter „Berichte“.',

  // File panel
  'Project Assets': 'Projektdateien',
  '12 items': '12 Elemente',
  Search: 'Suchen',
  Share: 'Teilen',
  'More options': 'Weitere Optionen',
  'Edited 2 hours ago': 'Vor 2 Stunden bearbeitet',
  '2.4 MB · Yesterday': '2,4 MB · Gestern',
  '18 KB · Monday': '18 KB · Montag',
  '8.1 MB · Last week': '8,1 MB · Letzte Woche',
  'Storage Used': 'Belegter Speicher',
  '13.6 GB': '13,6 GB',
  'of 20 GB': 'von 20 GB',
  Documents: 'Dokumente',
  '8.2 GB': '8,2 GB',
  Images: 'Bilder',
  '5.4 GB': '5,4 GB',
  // Shown on the card: short forms keep the footer row about as wide as in English.
  'Synced 2 minutes ago': 'Vor 2 Min. synchronisiert',
  'Upload file': 'Hochladen',

  // Script: links
  'Navigation link': 'Navigationslink',
  'Over a navigation link, an underline sweeps in from the left': 'Über einem Navigationslink gleitet eine Unterstreichung von links herein',
  'Over a navigation link, an underline appears at once': 'Über einem Navigationslink erscheint sofort eine Unterstreichung',
  'Over a navigation link, nothing changes': 'Über einem Navigationslink ändert sich nichts',
  'Underline sweep, {duration} ms': 'Gleitende Unterstreichung, {duration} ms',
  'No response: the pointer gets no confirmation': 'Keine Reaktion: Der Zeiger erhält keine Bestätigung',
  'Next link': 'Nächster Link',
  'Moving on, it leaves to the right while the next one sweeps in': 'Beim Weiterbewegen gleitet sie nach rechts hinaus, während die nächste hereingleitet',
  'Moving on, it disappears and the next link gets one': 'Beim Weiterbewegen verschwindet sie, und der nächste Link bekommt eine',
  'Moving on, no link responds': 'Beim Weiterbewegen reagiert kein Link',
  'Text link': 'Textlink',
  'A link inside text keeps its underline at rest; hover makes it stronger': 'Ein Link im Text bleibt auch in Ruhe unterstrichen; Hovern macht die Linie kräftiger',
  'The link inside text is underlined, but does not respond either': 'Der Link im Text ist unterstrichen, reagiert aber ebenfalls nicht',
  'Links in running text stay underlined, so they never rely on colour alone': 'Links im Fließtext bleiben unterstrichen und sind so nie allein an der Farbe erkennbar',
  Keyboard: 'Tastatur',
  'Keyboard focus shows the same underline as hover': 'Tastaturfokus zeigt dieselbe Unterstreichung wie Hovern',
  'Keyboard focus shows only the focus ring': 'Tastaturfokus zeigt nur den Fokusring',

  // Script: file panel
  'List row': 'Listenzeile',
  'The pointer moves over a list row': 'Der Zeiger bewegt sich über eine Listenzeile',
  '{label} treatment, {duration} ms': 'Gestaltung „{label}“, {duration} ms',
  'No hover feedback: the row looks exactly as before': 'Kein Hover-Feedback: Die Zeile sieht genau aus wie vorher',
  Card: 'Karte',
  'Moving to the next element — the previous one eases back to rest': 'Weiter zum nächsten Element – das vorige gleitet sanft in die Ruhelage zurück',
  'Moving to the next element — the previous one is back at rest at once': 'Weiter zum nächsten Element – das vorige ist sofort wieder in Ruhe',
  'Moving on, nothing marks which element is under the pointer': 'Beim Weiterbewegen zeigt nichts an, welches Element unter dem Zeiger liegt',
  'Icon button': 'Icon-Button',
  'Small controls get the same treatment': 'Kleine Bedienelemente erhalten dieselbe Gestaltung',
  'Small controls give no sign either': 'Auch kleine Bedienelemente geben kein Zeichen',
  'Feedback confirms the target before the click': 'Das Feedback bestätigt das Ziel vor dem Klick',
  'Only a click shows whether this icon is a control': 'Erst ein Klick zeigt, ob dieses Icon ein Bedienelement ist',
  'Primary button': 'Primärer Button',
  'Pressing adds a second, shorter feedback state': 'Drücken fügt einen zweiten, kürzeren Feedback-Zustand hinzu',
  'Press feedback is off: pressing keeps the hover state': 'Feedback beim Drücken ist aus: Drücken behält den Hover-Zustand bei',
  'Pressing changes nothing either': 'Auch Drücken ändert nichts',
} satisfies Dictionary

export const keep: Keep = [
  // Sample company and file names stay as they are.
  'Northwind',
  'Design System.fig',
  'Monthly Report.pdf',
  'Product Roadmap.md',
  'Brand Guidelines.pdf',
  // CSS properties of each treatment, shown in the pill under the stage.
  'background-color',
  'box-shadow + translateY',
  'transform: scale()',
  'border-color',
  'color',
  'transform: scaleX() + transform-origin',
  'background + border + shadow + translateY + scale',
]
