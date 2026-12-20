import type { Dictionary } from '@/i18n'
import type { Keep } from '@/i18n/demo'

export default {
  // Folders. “Workspace” and “Marketing” are the usual words in German too; short names keep the trail’s widths close to English.
  Workspace: 'Workspace',
  Marketing: 'Marketing',
  Campaigns: 'Kampagnen',
  Assets: 'Medien',
  Product: 'Produkt',
  Finance: 'Finanzen',
  'Brand Library': 'Markenbibliothek',
  Events: 'Veranstaltungen',
  Reports: 'Berichte',
  Copy: 'Texte',
  Schedule: 'Zeitplan',
  '{count} item': '{count} Element',
  '{count} items': '{count} Elemente',
  '1.8 MB': '1,8 MB',

  'Navigated to {name}': 'Navigiert zu {name}',
  Breadcrumb: 'Brotkrümelnavigation',
  'Show {count} hidden level': '{count} ausgeblendete Ebene anzeigen',
  'Show {count} hidden levels': '{count} ausgeblendete Ebenen anzeigen',
  'Container width': 'Containerbreite',
  '{width} pixels': '{width} Pixel',
  'Container width · {width} px': 'Containerbreite · {width} px',

  // Script
  Narrow: 'Schmal',
  'The container gets narrower': 'Der Container wird schmaler',
  'The trail wraps onto extra lines or is cut off — the current page can disappear': 'Der Pfad bricht in weitere Zeilen um oder wird abgeschnitten – die aktuelle Seite kann verschwinden',
  Narrower: 'Schmaler',
  'Full path': 'Ganzer Pfad',
  'A deep path fits while there is room': 'Ein tiefer Pfad passt, solange Platz ist',
  'The current page is marked with aria-current="page"; separators are decorative': 'Die aktuelle Seite ist mit aria-current="page" markiert; die Trennzeichen sind dekorativ',
  Resize: 'Größe ändern',
  'Drag the handle: middle items collapse into “…”': 'Ziehe am Griff: Die mittleren Einträge klappen in „…“ zusammen',
  'The root and the current page stay visible; the middle moves into a menu': 'Die oberste Ebene und die aktuelle Seite bleiben sichtbar; die Mitte wandert in ein Menü',
  Menu: 'Menü',
  'The hidden levels are one click away': 'Die ausgeblendeten Ebenen sind nur einen Klick entfernt',
  'Choosing an ancestor navigates and moves focus to the new heading': 'Die Wahl einer übergeordneten Ebene navigiert dorthin und setzt den Fokus auf die neue Überschrift',
  Expand: 'Verbreitern',
} satisfies Dictionary

export const keep: Keep = [
  // Sample project and campaign names, file names.
  'Q4 Launch',
  'Spring Sale',
  'Partner Webinars',
  'Hero Banner.png',
  'Email Header.png',
  'Launch Video.mp4',
  // The current path under the heading: the translated folder names joined with “ / ”.
  /^Workspace( \/ [^/]+)*$/,
]
