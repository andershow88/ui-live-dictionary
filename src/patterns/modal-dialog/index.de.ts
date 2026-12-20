import { definePatternTranslation } from '@/registry/localize'

export default definePatternTranslation({
  name: 'Modaler Dialog',
  aliases: ['Modal', 'Dialogfenster', 'Modales Fenster', 'Dialog mit Fokusfalle', 'Pop-up-Dialog'],
  shortDescription: 'Ein Dialog, der die Seite dahinter blockiert: Der Fokus wandert hinein, Tab bleibt darin, Esc schließt, der Fokus kehrt zurück.',
  description:
    'Ein modaler Dialog unterbricht die Seite, um eine einzelne, fokussierte Entscheidung oder Eingabe zu erfragen. Ein Scrim dunkelt den Inhalt dahinter ab, der Rest der Seite wird inert, der Tastaturfokus wandert in den Dialog und bleibt dort, und beim Schließen kehrt der Fokus zu dem Bedienelement zurück, das ihn geöffnet hat.',
  tags: ['Dialog', 'Modal', 'Scrim', 'Fokusfalle', 'inert', 'Esc', 'Fokusrückgabe', 'aria-modal'],
  searchKeywords: [
    'Pop-up, das die Seite blockiert',
    'Fokus im Dialog festhalten',
    'Hintergrund hinter einem Pop-up abdunkeln',
    'Dialog mit Esc schließen',
    'Fokus nach dem Schließen eines Dialogs zurückgeben',
    'Rest der Seite inert machen',
  ],
  performanceNote: 'Dialog und Scrim animieren nur opacity und transform. Die Fokusfalle ist ein keydown-Handler am Dialog; solange er offen ist, findet keine Layout-Arbeit statt.',
  interactionLabel: 'Zustandswechsel',
  trigger: 'Aktivieren eines Buttons oder Links, der eine sofortige Entscheidung oder Eingabe braucht',
  techniques: ['Fokusfalle', 'Fokusrückgabe', 'Inerter Hintergrund', 'Scrim', 'aria-modal'],
  parameters: {
    duration: { label: 'Übergangsdauer', description: 'Länge des Skalierens und Überblendens beim Öffnen und Schließen des Dialogs.' },
    scrim: { label: 'Stärke des Scrims', description: 'Wie stark die Seite hinter dem Dialog abgedunkelt wird.' },
    blur: { label: 'Hintergrund weichzeichnen', description: 'Zeichnet die abgedunkelte Seite leicht weich; das kostet beim Zeichnen mehr als ein einfacher Scrim.' },
    closeOnScrim: { label: 'Schließen per Klick auf den Scrim', description: 'Ein Klick auf den abgedunkelten Bereich schließt den Dialog; bei destruktiven Dialogen oder ungespeicherten Daten ausschalten.' },
    initialFocus: {
      label: 'Anfangsfokus',
      description: 'Welches Bedienelement beim Öffnen den Fokus erhält: das erste Eingabefeld oder die am wenigsten destruktive Aktion.',
      options: { field: 'Erstes Feld', safe: 'Abbrechen' },
    },
  },
  presets: {
    standard: { name: 'Standard' },
    subtle: { name: 'Dezent', description: 'Leichter Scrim, schneller Übergang.' },
    focused: { name: 'Fokussiert', description: 'Starker Scrim mit weichgezeichneter Seite.' },
    safe: { name: 'Vorsichtig', description: 'Der Fokus beginnt auf „Abbrechen“, und der Scrim schließt nicht.' },
    instant: { name: 'Sofort' },
  },
  comparison: {
    baselineLabel: 'Ohne Fokusverwaltung',
    enhancedLabel: 'Modaler Dialog',
    description: 'Die einfache Variante sieht aus wie ein Dialog, lässt den Fokus aber auf dem Button dahinter, hält die Seite per Tastatur erreichbar und ignoriert Esc.',
  },
  instruction: 'Öffne den Dialog, drücke mehrmals Tab, um den Fokus umlaufen zu sehen, und drücke dann Esc.',
  related: {
    'staged-focus': 'Dunkelt ebenfalls die Umgebung ab, um die Aufmerksamkeit auf einer Ebene zu halten; dieses Pattern ergänzt das Fokus- und Inert-Verhalten.',
    'dropdown-menu': 'Teilt das Verhalten „Fokus hinein, Esc schließt, Fokus zurück“, ist aber nicht modal.',
    'side-drawer': 'Ein modales Panel, das vom Rand hereingleitet und auf denselben Fokusregeln beruht.',
    'bottom-sheet': 'Das mobile Gegenstück: eine modale oder nicht modale Fläche, die am unteren Rand verankert ist.',
    popover: 'Die nicht modale Alternative, wenn die Seite dahinter bedienbar bleiben soll.',
  },
})
