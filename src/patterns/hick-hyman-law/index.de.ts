import { definePatternTranslation } from '@/registry/localize'

export default definePatternTranslation({
  aliases: ['Hick-Hyman-Gesetz', 'Hicksches Gesetz', 'Hick’sches Gesetz', 'Wahlreaktionszeit'],
  shortDescription: 'Die Entscheidungszeit wächst mit der Zahl gleich wahrscheinlicher Optionen – finde Befehle und vergleiche Layouts.',
  description:
    'Das Hick-Hyman-Gesetz setzt die Wahlreaktionszeit in Beziehung zur Informationsmenge einer Entscheidung: RT = a + b × log₂(n + 1) für n gleich wahrscheinliche Alternativen. In diesem Experiment findest du Befehle unter 2, 4, 8 oder 16 Optionen in flachen, gruppierten, durchsuchbaren und schrittweise aufgedeckten Layouts. Es ist illustrativ und enthält neben der Entscheidungszeit auch Such- und Zeigezeit.',
  tags: ['Hick', 'Hyman', 'Auswahl', 'Entscheidungszeit', 'Reaktionszeit', 'Menügestaltung', 'Progressive Disclosure', 'Informationstheorie', 'UX-Gesetz'],
  searchKeywords: [
    'Hicksches Gesetz',
    'Hick',
    'Hick-Hyman-Gesetz',
    'Anzahl der Optionen',
    'Entscheidungszeit',
    'zu viele Optionen',
    'Länge eines Menüs',
    'Überforderung durch zu viel Auswahl',
    'Progressive Disclosure',
    'überladene Oberfläche',
    'gruppiertes Menü',
  ],
  performanceNote: 'Einige Dutzend DOM-Knoten und ein kleines SVG-Diagramm; im Leerlauf läuft keine Animationsschleife.',
  interactionLabel: 'Interaktives Experiment',
  trigger: 'Finde und wähle den genannten Befehl so schnell und genau wie möglich',
  techniques: ['Wahlreaktionsaufgabe', 'Gruppierung', 'Filtern per Suche', 'Progressive Disclosure', 'Lineare Regression'],
  parameters: {
    choices: {
      label: 'Anzahl der Optionen (n)',
      description: 'Wie viele Befehle angeboten werden. Jeder ist mit gleicher Wahrscheinlichkeit das Ziel.',
      options: { '2': '2', '4': '4', '8': '8', '16': '16' },
    },
    layout: {
      label: 'Organisation',
      description: 'Wie dieselben Befehle organisiert sind. Im Vergleichsmodus ist die linke Seite immer eine ungeordnete, überladene Wand.',
      options: { flat: 'Flache Liste', grouped: 'Gruppiert', searchable: 'Durchsuchbar', progressive: 'Progressive Disclosure' },
    },
    shuffle: { label: 'Bei jedem Versuch neu mischen', description: 'Verschiebt die Befehle bei jedem Versuch an neue Positionen. Ausgeschaltet kannst du die Positionen lernen (Übungseffekt).' },
    trials: { label: 'Versuche pro Durchlauf', description: 'Anzahl der Befehle, die in einem Durchlauf gefunden werden sollen.' },
    protocol: {
      label: 'Protokoll',
      description: 'Einzeln: ein Durchlauf mit dem gewählten n. Serie: n = 2, 4, 8 und 16 nacheinander durchlaufen.',
      options: { single: 'Einzeln', sweep: 'Serie 2→16' },
    },
  },
  presets: {
    balanced: { name: 'Ausgewogen' },
    few: { name: 'Zwei Optionen', description: 'Die kleinste Entscheidung.' },
    wall: { name: 'Sechzehn, flach', description: 'Sechzehn Befehle in einer flachen Liste.' },
    searchable: { name: 'Durchsuchbar', description: 'Tippen zum Filtern statt Absuchen.' },
    sweep: { name: 'Serie 2→16', description: 'Alle vier Größen durchlaufen, um den Trend zu sehen.' },
  },
  comparison: {
    baselineLabel: 'Überladen',
    enhancedLabel: 'Gut organisiert',
    description:
      'Die linke Seite zeigt alle Befehle als ungeordnete, dichte Wand, die bei jedem Versuch neu gemischt wird; die rechte Seite verwendet die gewählte Organisation. Auf beiden Seiten läuft derselbe geskriptete Zeiger.',
  },
  instruction: 'Klicke auf „Start“ und finde dann so schnell und genau wie möglich den Befehl, der in der Aufforderung genannt wird.',
  related: {
    'fitts-law': 'Das Gegenstück für die Bewegungszeit: Das Auswählen kostet Zeit (Hick-Hyman) und das Erreichen der Auswahl ebenfalls (Fitts).',
    'dropdown-menu': 'In einem Menü zählen Anzahl und Gruppierung der Optionen am meisten.',
    'expandable-search': 'Suchen ersetzt das Absuchen einer langen Liste von Optionen.',
    'origin-aware-menu': 'Progressive Disclosure: Optionen erst zeigen, wenn ihr übergeordnetes Element geöffnet wird.',
    'doherty-threshold': 'Ein weiteres Zeitgesetz: wie schnell das System auf die Auswahl reagieren sollte.',
    chunking: 'Optionen in wenige beschriftete Gruppen fassen: ein üblicher Weg, eine lange Liste von Optionen überschaubar zu halten.',
  },
})
