import { definePatternTranslation } from '@/registry/localize'

export default definePatternTranslation({
  aliases: ['Virtualisierte Liste', 'Listenvirtualisierung', 'Virtuelles Scrollen', 'Virtuelle Liste'],
  shortDescription: 'Eine sehr lange Liste rendert nur die Zeilen nahe dem sichtbaren Bereich, in einem Spacer, der die volle Scrollhöhe hält.',
  description:
    'Ein Scroll-Container enthält einen Spacer mit der Höhe der ganzen Liste und mountet nur die sichtbaren Zeilen plus einen Overscan, absolut positioniert und mit stabilen Keys. Ein Seitenpanel zeigt den gemounteten Bereich, damit die Technik sichtbar wird; Pfeiltasten bewegen die aktive Zeile und scrollen sie in den sichtbaren Bereich. Die einfache Variante rendert jede Zeile, für die Demo begrenzt.',
  tags: ['Virtualisierung', 'Windowing', 'Virtuelles Scrollen', 'Overscan', 'Lange Liste', 'Performance', 'react-window', 'Spacer', 'DOM-Größe'],
  searchKeywords: [
    'Nur sichtbare Zeilen rendern',
    'Performance langer Listen',
    '10.000 Zeilen flüssig scrollen',
    'Liste mit vielen Einträgen zu langsam',
    'Nur rendern, was auf dem Bildschirm ist',
    'Liste mit virtuellem Scrollen',
  ],
  performanceNote:
    'Der Aufwand für Rendering, Layout und Speicher hängt von der Zahl der gemounteten Zeilen ab, nicht von der Größe der Datenmenge. Der Scroll-Handler leistet konstante Arbeit, variable Zeilenhöhen erfordern jedoch Messen und Zwischenspeichern.',
  interactionLabel: 'Scroll-Interaktion',
  trigger: 'Scrollen des Containers oder Bewegen der aktiven Zeile per Tastatur',
  techniques: ['Fensterberechnung', 'Spacer-Element', 'Absolute Positionierung', 'Overscan', 'Stabile Keys', 'ResizeObserver', 'Aktive Zeile bleibt gemountet'],
  parameters: {
    itemCount: { label: 'Anzahl der Einträge', description: 'Größe der Datenmenge. Die einfache Variante begrenzt, was sie rendert.' },
    rowHeight: { label: 'Zeilenhöhe', description: 'Feste Höhe jeder Zeile.' },
    overscan: { label: 'Overscan', description: 'Zusätzliche Zeilen, die über und unter dem sichtbaren Bereich gemountet werden.' },
  },
  presets: {
    balanced: { name: 'Ausgewogen' },
    dense: { name: 'Dicht', description: 'Kompakte Zeilen bedeuten mehr gemountete Zeilen.' },
    tight: { name: 'Enges Fenster', description: 'Kein Overscan: Beim schnellen Scrollen erscheinen Zeilen womöglich verspätet.' },
    huge: { name: 'Riesig' },
  },
  comparison: {
    baselineLabel: 'Jede Zeile rendern',
    enhancedLabel: 'Virtualisiert',
    description:
      'Die einfache Variante mountet jede Zeile (hier auf 1.000 begrenzt, damit die App schnell bleibt); die virtualisierte Liste mountet unabhängig von der Größe nur das sichtbare Fenster.',
  },
  instruction: 'Scrolle die Liste oder fokussiere sie und nutze die Pfeiltasten, Bild auf/ab, Pos1 und Ende.',
  related: {
    'infinite-scroll': 'Eine andere Antwort auf lange Listen: weitere Daten laden, während gescrollt wird.',
    'sortable-table': 'Große Tabellen kombinieren Sortieren mit Virtualisierung.',
    'smooth-scrolling': 'Bei beiden geht es um das Scrollen innerhalb eines Containers.',
    'tree-view': 'Große Bäume werden oft als flache Liste der sichtbaren Knoten virtualisiert.',
    'back-to-top': 'Ein schneller Weg zurück zum Anfang einer langen Liste.',
  },
})
