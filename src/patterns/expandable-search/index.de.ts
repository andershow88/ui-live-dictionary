import { definePatternTranslation } from '@/registry/localize'

export default definePatternTranslation({
  aliases: ['Aufklappbare Suche', 'Ausklappbares Suchfeld', 'Suchsymbol wird zum Eingabefeld', 'Animiertes Suchfeld', 'Einklappbare Suchleiste'],
  shortDescription: 'Ein kompaktes Suchsymbol wächst zu einem funktionierenden Suchfeld mit Live-Ergebnissen und klappt danach wieder zusammen.',
  description:
    'Ein Such-Icon-Button braucht in einer Symbolleiste kaum Platz. Wird er aktiviert, wächst das Bedienelement zu einem Texteingabefeld, und der Fokus wandert hinein; Tippen filtert die Ergebnisse live und hebt den passenden Text hervor, ein Button zum Leeren setzt die Suche zurück, und Esc oder das Verlassen eines leeren Felds klappt es wieder zum Icon zusammen.',
  tags: ['Suche', 'Eingabefeld', 'Aufklappen', 'Einklappen', 'Symbolleiste', 'Combobox', 'Filter', 'Fokus', 'Button zum Leeren'],
  searchKeywords: [
    'Suche aufklappen',
    'aufklappbare Suchleiste',
    'Animation des Suchsymbols',
    'Suchsymbol wird zum Eingabefeld',
    'einklappbare Suche',
    'Suchfeld wird breiter',
    'Live-Suchergebnisse mit Hervorhebung',
    'Suche in der Symbolleiste',
  ],
  performanceNote:
    'Nur ein absolut positioniertes Element ändert seine Breite, sodass die übrigen Elemente der Symbolleiste nie neu umbrechen. Das Ergebnispanel animiert opacity und transform. Ein paar Dutzend Einträge zu filtern ist trivial; große Datenmengen brauchen Debouncing oder Virtualisierung.',
  interactionLabel: 'Zustandswechsel',
  trigger: 'Aktivieren des Suchsymbols; Tippen im aufgeklappten Feld',
  techniques: ['Breitenübergang an einem absolut positionierten Element', 'Fokusverwaltung', 'Live-Filterung', 'Hervorheben der Treffer', 'Tastaturbedienung einer Combobox'],
  parameters: {
    duration: { label: 'Dauer', description: 'Länge der Animation beim Auf- und Zuklappen.' },
    easing: { label: 'Easing', description: 'Zeitkurve der Breitenänderung.' },
    expandedWidth: { label: 'Breite aufgeklappt', description: 'Breite des aufgeklappten Felds (in der Vorschau).' },
    highlightMatches: { label: 'Treffer hervorheben', description: 'Markiert den passenden Teil jedes Ergebnisnamens.' },
    collapseOnBlur: { label: 'Beim Verlassen einklappen', description: 'Klappt das Feld ein, wenn es leer ist und den Fokus verliert.' },
    maxResults: { label: 'Maximale Ergebnisse', description: 'Wie viele Ergebnisse höchstens aufgelistet werden.' },
  },
  presets: {
    balanced: { name: 'Ausgewogen' },
    snappy: { name: 'Zackig' },
    smooth: { name: 'Sanft' },
    wide: { name: 'Breit' },
  },
  comparison: {
    baselineLabel: 'Sofortiger Wechsel',
    enhancedLabel: 'Aufklappend',
    description:
      'Beide Versionen sind voll funktionsfähig. Die einfache Variante tauscht das Icon in einem einzigen Frame gegen das Feld; die aufklappende Version wächst aus dem Icon heraus, sodass der Zusammenhang klar bleibt.',
  },
  instruction: 'Klicke auf das Suchsymbol und tippe dann einen Dateinamen wie „road“ oder „report“.',
  related: {
    'dropdown-menu': 'Ein weiteres vorübergehendes Bedienelement in der Symbolleiste, das Fokusverwaltung und Schließen braucht.',
    'staged-focus': 'Nutzt ebenfalls Bewegung, um die Aufmerksamkeit auf den Teil der Oberfläche zu lenken, der gerade relevant geworden ist.',
    'sticky-navigation': 'Suchfelder sitzen oft in Sticky-Headern, in denen der Platz begrenzt ist.',
    'sliding-indicator': 'Ein verwandtes Navigationselement auf Ebene der Symbolleiste mit federanimierter Auswahl.',
    'command-palette': 'Ein Suchfeld, das sich überall per Tastenkürzel öffnet und neben dem Finden von Inhalten auch Befehle ausführt.',
  },
})
