import { definePatternTranslation } from '@/registry/localize'

export default definePatternTranslation({
  aliases: ['Passwortstärke-Anzeige', 'Passwortstärke', 'Anzeige der Passwortsicherheit', 'Passwort anzeigen/verbergen'],
  shortDescription: 'Ein Passwortfeld mit segmentierter Stärkeanzeige, Textbeschriftung und Hinweisen, die sich beim Tippen aktualisieren.',
  description:
    'Während ein neues Passwort getippt wird, aktualisieren sich eine segmentierte Anzeige, eine Textbeschriftung und ein kurzer, umsetzbarer Hinweis live, und ein Umschalter blendet den Text ein. Die Demo nutzt eine nachvollziehbare, längengewichtete Heuristik und eine winzige Liste gängiger Passwörter; echte Produkte sollten gegen große Listen bekannter oder geleakter Passwörter prüfen.',
  tags: ['Passwort', 'Stärke', 'Anzeige', 'Passwort anzeigen', 'Hinweis', 'Registrierung', 'Passphrase', 'aria-pressed', 'Live-Rückmeldung'],
  searchKeywords: [
    'Balken für die Passwortstärke',
    'Button zum Anzeigen und Verbergen des Passworts',
    'Anzeige für schwaches oder starkes Passwort',
    'Rückmeldung zu Passwortregeln',
    'Hinweis für Passphrasen',
    'Feld zum Erstellen eines Passworts',
  ],
  performanceNote: 'Die Heuristik besteht aus wenigen Zeichenkettenoperationen pro Tastendruck; die Anzeige blendet nur die Hintergrundfarbe von fünf kleinen Elementen über.',
  interactionLabel: 'Rückmeldung',
  trigger: 'Tippen im Passwortfeld; Drücken des Umschalters zum Anzeigen/Verbergen',
  techniques: [
    'Live-Bewertung per Heuristik',
    'Segmentierte Anzeige mit Textbeschriftung',
    'Umschalter zum Anzeigen/Verbergen mit aria-pressed',
    'Verzögerte Ansage (polite)',
    'Umsetzbarer Hinweistext',
  ],
  parameters: {
    minLength: { label: 'Mindestlänge', description: 'Kürzestes Passwort, das die Anzeige akzeptiert, in Zeichen gezählt; verschiebt auch jede Stufe.' },
    showHints: { label: 'Hinweise zeigen', description: 'Zeigt den umsetzbaren Satz unter der Anzeige.' },
    checkCommon: { label: 'Gängige Passwörter prüfen', description: 'Markiert Passwörter, die in der Demo-Liste bekannter Passwörter stehen.' },
    revealed: { label: 'Sichtbar starten', description: 'Startet mit sichtbarem statt verborgenem Passwort.' },
  },
  presets: {
    standard: { name: 'Standard' },
    strict: { name: 'Streng' },
    quiet: { name: 'Ruhig' },
    revealed: { name: 'Sichtbar' },
  },
  comparison: {
    baselineLabel: 'Statische Regeln',
    enhancedLabel: 'Live-Anzeige',
    description:
      'Die einfache Variante listet Zusammensetzungsregeln auf und gibt keine Rückmeldung, bis das Formular abgesendet wird; die Anzeige reagiert auf jeden Tastendruck und sagt, was sich verbessern lässt.',
  },
  instruction: 'Tippe ein Passwort wie „summer2024“ und dann eine längere Folge zusammenhangloser Wörter.',
  related: {
    'inline-validation': 'Live-Rückmeldung auf Feldebene, die erklärt, wie sich der Wert korrigieren lässt.',
    'otp-input': 'Ein weiteres Feld für Zugangsdaten, bei dem Autofill, Einfügen und klare Meldungen wichtig sind.',
    'autosave-status': 'Vermittelt den Fortschritt ebenfalls mit Text und einer Ansage (polite).',
    'icon-crossfade': 'Der Umschalter zum Anzeigen/Verbergen tauscht zwei Icons für einen Zustand des Bedienelements.',
    'floating-label': 'Eine Feldbeschriftung, die beim Tippen sichtbar bleibt, oft im selben Registrierungsformular.',
  },
})
