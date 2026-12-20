import { definePatternTranslation } from '@/registry/localize'

export default definePatternTranslation({
  name: 'Befehlspalette',
  aliases: ['Befehlsmenü', 'Schnellaktionen', 'Cmd-K-Menü'],
  shortDescription: 'Ein tastaturorientiertes Overlay, das jeden Befehl per Fuzzy-Suche findet und ausführt, mit Gruppen und verschachtelten Seiten.',
  description:
    'Ein Tastenkürzel wie Cmd/Strg+K öffnet eine durchsuchbare Liste von Befehlen. Ein Fuzzy-Abgleich ordnet die Ergebnisse und hebt die passenden Zeichen hervor, die Ergebnisse sind gruppiert und zeigen ihre Tastenkürzel, Pfeiltasten verschieben die aktive Option, während der Fokus im Feld bleibt, und Enter führt den Befehl aus. Befehle können verschachtelte Seiten öffnen, und die Rücktaste in einem leeren Feld führt zurück.',
  tags: ['Befehlspalette', 'Cmd K', 'Fuzzy-Suche', 'Combobox', 'Tastenkürzel', 'Schnellaktionen', 'Omnibar', 'Verschachtelte Befehle'],
  searchKeywords: [
    'Cmd-K-Menü',
    'Cmd+K drücken, um zu suchen',
    'nach Befehlen suchen',
    'Befehle mit Fuzzy-Suche finden',
    'Overlay für Schnellaktionen',
    'mit der Tastatur zu einer Seite springen',
    'Suche im Stil von Spotlight',
    'Starter per Tastenkürzel',
  ],
  performanceNote: 'Eine lokale Befehlsliste zu filtern kostet pro Tastendruck nur wenige Zeichenkettenvergleiche; das Overlay animiert nur transform und opacity.',
  interactionLabel: 'Tastatur-Interaktion',
  trigger: 'Cmd/Strg+K oder ein Klick auf den Such-Button',
  techniques: [
    'Fuzzy-Abgleich als Teilfolge',
    'Combobox mit aria-activedescendant',
    'Gruppierte Listbox',
    'Verschachtelte Seiten mit einem Seitenstapel',
    'Fokusrückgabe',
    'Behandlung von Tastenkürzeln',
  ],
  parameters: {
    duration: { label: 'Animationsdauer', description: 'Dauer des Erscheinens der Palette.' },
    showGroups: { label: 'Gruppenüberschriften anzeigen', description: 'Beschriftet die Abschnitte „Zuletzt verwendet“, „Aktionen“ und „Navigation“ der Ergebnisse.' },
  },
  presets: {
    standard: { name: 'Standard' },
    snappy: { name: 'Zackig' },
    soft: { name: 'Weich' },
    instant: { name: 'Sofort' },
  },
  comparison: {
    baselineLabel: 'Verschachtelte Menüs',
    enhancedLabel: 'Befehlspalette',
    description:
      'Ohne Palette stecken dieselben Befehle in verschachtelten Menüs, die man kennen und durchklicken muss; die Palette erreicht sie, indem man ein paar Buchstaben tippt.',
  },
  instruction: 'Klicke in das Fenster und drücke Cmd/Strg+K, tippe dann „Design“, „Posteingang“ oder „Status“.',
  related: {
    'dropdown-menu': 'Der Weg über Menüs zu denselben Befehlen: langsamer zu finden, aber immer sichtbar.',
    'expandable-search': 'Ein weiterer Einstieg in die Suche, der sich aus einem kompakten Auslöser öffnet.',
    'collapsible-sidebar': 'Die sichtbare Navigation, die eine Befehlspalette für Power-User ergänzt.',
    'context-menu': 'Ein per Zeiger geöffnetes Menü mit Befehlen für das Objekt unter dem Zeiger.',
    combobox: 'Das zugrunde liegende ARIA-Pattern: ein Texteingabefeld, das eine Listbox filtert und einen virtuellen Fokus mit aria-activedescendant bewegt.',
    'slash-command-menu': 'Befehle, die direkt beim Schreiben angeboten werden, geöffnet durch die Eingabe von / an der Einfügemarke.',
  },
})
