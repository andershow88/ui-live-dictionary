import { definePatternTranslation } from '@/registry/localize'

export default definePatternTranslation({
  aliases: ['Sortierbare Tabelle', 'Tabelle nach Spalte sortieren', 'Spaltensortierung', 'Sortierbare Datentabelle'],
  shortDescription: 'Buttons in den Spaltenüberschriften sortieren die Zeilen, zeigen die Richtung und ordnen die Zeilen mit einer FLIP-Animation neu.',
  description:
    'Jede Spaltenüberschrift enthält einen Button. Wird er aktiviert, sortiert er die Spalte aufsteigend, beim nächsten Mal absteigend; das sortierte th trägt aria-sort und ein Richtungs-Icon, die Zeilen gleiten mit einer FLIP-Animation an ihre neuen Positionen, Zahlenspalten sind rechtsbündig mit Tabellenziffern, und das Ergebnis wird per aria-live="polite" angesagt. Die Kopfzeile bleibt über dem scrollenden Tabellenkörper fixiert (sticky).',
  tags: ['Tabelle', 'Sortieren', 'aria-sort', 'Spaltenüberschrift', 'FLIP', 'Sticky-Kopfzeile', 'Tabellenziffern', 'Datentabelle'],
  searchKeywords: [
    'Tabelle nach Spalte sortieren',
    'Auf Spaltenüberschrift klicken zum Sortieren',
    'Pfeil für aufsteigend und absteigend',
    'Animation beim Umsortieren von Tabellenzeilen',
    'Fixierte Tabellenkopfzeile',
    'Sortier-Icon in der Überschrift',
  ],
  performanceNote:
    'Animiert wird nur transform, gemessen wird einmal vor und einmal nach dem Umsortieren. Sehr große Tabellen sollten auf dem Server sortiert oder virtualisiert werden.',
  interactionLabel: 'Datenänderung',
  trigger: 'Aktivieren eines Buttons in einer Spaltenüberschrift',
  techniques: ['Buttons in den Überschriften', 'aria-sort', 'Stabile Sortierung', 'FLIP', 'Sticky-Kopfzeile', 'Tabellenziffern', 'Ansage über eine Live-Region'],
  parameters: {
    rowCount: { label: 'Zeilen', description: 'Wie viele Rechnungen die Tabelle enthält.' },
    duration: { label: 'Dauer der Zeilenbewegung', description: 'Wie lange die Zeilen brauchen, um an ihre neuen Positionen zu gleiten.' },
    easing: { label: 'Easing', description: 'Zeitfunktion der Zeilenbewegung.' },
    highlightColumn: { label: 'Sortierte Spalte hervorheben', description: 'Färbt die Zellen der sortierten Spalte dezent ein.' },
  },
  presets: {
    balanced: { name: 'Ausgewogen' },
    snappy: { name: 'Flott' },
    smooth: { name: 'Sanft', description: 'Ein langsameres, weicheres Einpendeln.' },
    minimal: { name: 'Minimal', description: 'Keine Spaltenfärbung, kurze Bewegung.' },
  },
  comparison: {
    baselineLabel: 'Zeilen springen, keine Anzeige',
    enhancedLabel: 'Anzeige und FLIP',
    description:
      'Die einfache Variante sortiert sofort um, ohne Anzeige und ohne Ansage; die verbesserte Tabelle zeigt die Richtung, setzt aria-sort und animiert die Zeilen.',
  },
  instruction: 'Klicke auf eine Spaltenüberschrift, um zu sortieren, und klicke dann noch einmal darauf, um die Reihenfolge umzukehren.',
  related: {
    'list-item-removal': 'Nutzt dieselbe FLIP-Technik, damit benachbarte Zeilen sich bewegen, statt zu springen.',
    'sticky-navigation': 'Teilt die Sticky-Positionierung, die hier die Tabellenkopfzeile festhält.',
    'faceted-filters': 'Filtern und Sortieren werden oft kombiniert, um eine Datenmenge einzugrenzen.',
    'virtualized-list': 'Für sehr lange Tabellen nur die sichtbaren Zeilen rendern.',
    'sliding-indicator': 'Eine weitere Möglichkeit zu zeigen, welche Option gerade aktiv ist.',
  },
})
