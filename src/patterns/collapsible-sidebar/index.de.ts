import { definePatternTranslation } from '@/registry/localize'

export default definePatternTranslation({
  aliases: ['Einklappbare Seitenleiste', 'Icon-Leiste', 'Mini-Seitenleiste', 'Einklappbare Navigation'],
  shortDescription: 'Eine Seitenleiste, die zu einer Icon-Leiste schrumpft, mit ausblendenden Beschriftungen, Tooltips und einem Tastenkürzel.',
  description:
    'Statt die Navigation zu verbergen, schrumpft eine einklappbare Seitenleiste zu einer Leiste aus Icons. Die Breite wird animiert, Beschriftungen blenden aus, die Icons und die Markierung des aktiven Eintrags bleiben ausgerichtet, die Icon-Leiste zeigt Tooltips bei Hover und Tastaturfokus, und ein Umschalter mit aria-expanded (plus das Tastenkürzel Cmd/Strg+B) wechselt den Zustand. Navigationsgruppen klappen an Ort und Stelle auf.',
  tags: ['Seitenleiste', 'Navigation Rail', 'Drawer', 'Einklappen', 'Icon-Leiste', 'Tooltip', 'aria-expanded', 'Tastenkürzel', 'App-Shell'],
  searchKeywords: [
    'Seitenleiste auf Icons einklappen',
    'Mini-Seitenleiste',
    'Navigation nur mit Icons',
    'Seitenleiste per Tastenkürzel umschalten',
    'Tooltips bei eingeklappter Seitenleiste',
    'aufklappbare Navigationsgruppen',
    'Seitenleiste einer App-Shell',
  ],
  performanceNote:
    'Der Übergang der Breite löst ein Layout der Seitenleiste und des Inhalts daneben aus. Für eine kleine App-Shell ist das günstig; Beschriftungen und Badges animieren nur opacity.',
  interactionLabel: 'Zustandsübergang',
  trigger: 'Der Umschalt-Button, Cmd/Strg+B oder das Öffnen einer Gruppe aus der Icon-Leiste',
  techniques: [
    'Übergang der Breite',
    'Verzögertes Ein- und Ausblenden der Beschriftungen',
    'Feste Icon-Position',
    'Zustandsgesteuerte Tooltips',
    'Aufklappbare Gruppen mit grid-template-rows',
    'Tastenkürzel',
  ],
  parameters: {
    duration: { label: 'Animationsdauer', description: 'Dauer des Übergangs der Breite; die Beschriftungen blenden im Verhältnis dazu aus und ein.' },
    railWidth: { label: 'Breite der Icon-Leiste', description: 'Breite der Seitenleiste, wenn sie auf Icons eingeklappt ist.' },
    tooltips: { label: 'Tooltips in der Icon-Leiste', description: 'Zeigt im eingeklappten Zustand bei Hover und Tastaturfokus einen Tooltip mit dem Namen des Ziels.' },
  },
  presets: {
    standard: { name: 'Standard' },
    snappy: { name: 'Zackig' },
    relaxed: { name: 'Entspannt' },
    'wide-rail': { name: 'Breite Icon-Leiste' },
  },
  comparison: {
    baselineLabel: 'Hamburger-Menü',
    enhancedLabel: 'Icon-Leiste',
    description:
      'Ein Hamburger-Menü verbirgt die Navigation vollständig, sodass kein Ziel sichtbar ist; die Icon-Leiste behält die Icons und die aktive Seite im Blick.',
  },
  instruction: 'Klicke auf „Einklappen“, hovere über die Icons, oder setze den Fokus in die App und drücke Cmd/Strg+B.',
  related: {
    'sliding-indicator': 'Die Markierung des aktiven Eintrags in einer Navigation, hier in beiden Breiten ausgerichtet.',
    'sticky-navigation': 'Ein weiterer Weg, die Navigation verfügbar zu halten, während der Inhalt den Platz bekommt.',
    breadcrumbs: 'Sekundäre Navigation, die neben einer Seitenleiste funktioniert.',
    'bottom-tab-bar': 'Das mobile Gegenstück für die Hauptnavigation.',
    'command-palette': 'Ein Weg per Tastatur zu denselben Zielen.',
  },
})
