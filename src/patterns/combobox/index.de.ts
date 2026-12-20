import { definePatternTranslation } from '@/registry/localize'

export default definePatternTranslation({
  aliases: ['Kombinationsfeld', 'Autovervollständigung', 'Durchsuchbare Auswahl', 'Auswahlfeld mit Suche', 'Filterbares Dropdown'],
  shortDescription: 'Ein Textfeld mit filterbarer Popup-Liste: tippen zum Eingrenzen, Pfeiltasten zum Bewegen, Enter zum Auswählen.',
  description:
    'Ein Eingabefeld mit role="combobox" steuert eine Popup-Listbox. Tippen filtert die Optionen und hebt die passenden Zeichen hervor, Pfeiltasten bewegen eine aktive Option, während der Fokus im Feld bleibt, Enter übernimmt sie, und Esc schließt die Liste (ein zweites Esc leert das Feld). Gruppen, ein Zustand „Keine Treffer“ und ein Häkchen am aktuellen Wert vervollständigen das Pattern.',
  tags: ['Combobox', 'Autovervollständigung', 'Typeahead', 'Listbox', 'Filter', 'Auswahl', 'aria-activedescendant', 'Tastatur', 'Suche'],
  searchKeywords: [
    'Eingabe mit Autovervollständigung',
    'durchsuchbares Dropdown',
    'Auswahl durch Tippen filtern',
    'Dropdown mit Suche',
    'Auswahlfeld mit Texteingabe',
    'Typeahead-Feld',
    'Optionen beim Tippen filtern',
    'Vorschläge beim Tippen',
  ],
  performanceNote:
    'Ein paar Dutzend Zeichenketten pro Tastendruck zu filtern ist trivial, und das Popup animiert nur opacity und transform. Listen mit Tausenden Einträgen brauchen Filtern mit Debounce oder außerhalb des Hauptthreads und eine virtualisierte Liste.',
  interactionLabel: 'Tastatur-Interaktion',
  trigger: 'Tippen im Feld oder die Pfeiltaste nach unten / oben, um die Optionen zu öffnen und durch sie zu navigieren',
  techniques: ['Fokusverwaltung mit aria-activedescendant', 'Live-Filterung mit hervorgehobenen Treffern', 'Gruppierte Listbox', 'Live-Region (polite)', 'Leerzustand'],
  parameters: {
    matchMode: {
      label: 'Suchmodus',
      description: 'Ob die Suche irgendwo im Namen oder nur an seinem Anfang passen darf.',
      options: { contains: 'Enthält', 'starts-with': 'Beginnt mit' },
    },
    highlightMatches: { label: 'Treffer hervorheben', description: 'Hebt die Zeichen hervor, die zur Suche passen.' },
    wrap: { label: 'Umlaufende Navigation', description: 'Die Pfeiltaste nach unten springt von der letzten Option zur ersten, und umgekehrt.' },
    openOnFocus: { label: 'Bei Fokus öffnen', description: 'Öffnet die Liste, sobald das Feld den Fokus erhält, statt erst bei Klick oder Tippen.' },
    maxVisible: { label: 'Sichtbare Zeilen', description: 'Wie viele Zeilen die Liste zeigt, bevor sie scrollt.' },
  },
  presets: {
    balanced: { name: 'Ausgewogen', description: 'Suche nach Teilstrings mit Hervorhebung.' },
    strict: { name: 'Strenges Präfix', description: 'Nur Namen, die mit der Suche beginnen, passen.' },
    compact: { name: 'Kompakt', description: 'Eine kurze Liste, die sich öffnet, sobald das Feld fokussiert wird.' },
    plain: { name: 'Schlicht', description: 'Keine Hervorhebung, kein Umlauf.' },
  },
  comparison: {
    baselineLabel: 'Natives Select',
    enhancedLabel: 'Combobox',
    description: 'Ein natives Select listet jede Zeitzone ungefiltert auf, sodass man scrollen und suchen muss; die Combobox grenzt die Liste beim Tippen ein.',
  },
  instruction: 'Klicke in das Feld und tippe eine Stadt, nutze dann die Pfeiltasten und Enter.',
  related: {
    'expandable-search': 'Nutzt dieselbe Combobox-Semantik (aria-activedescendant, live aktualisierte Ergebnisse) für ein Suchfeld.',
    'dropdown-menu': 'Ein weiteres Popup, das ein aktives Element führt und der Tastaturbedienung der APG folgt.',
    'mention-autocomplete': 'Eine Vorschlagsliste, die durch Tippen in einem Texteingabefeld ausgelöst wird.',
    'slash-command-menu': 'Eine filterbare Listbox, die durch ein getipptes Auslösezeichen geöffnet wird.',
    'command-palette': 'Dieselbe filternde Liste mit Navigation per Pfeiltasten, von überall per Tastenkürzel in einem Dialog geöffnet.',
  },
})
