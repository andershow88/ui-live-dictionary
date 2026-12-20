import { definePatternTranslation } from '@/registry/localize'

export default definePatternTranslation({
  aliases: ['Inline-Vervollständigung', 'Inline-Vorschlag', 'Autovervollständigung im Text', 'Vorschlag mit Tab übernehmen', 'KI-Autovervollständigung'],
  shortDescription: 'Ein blasser Vorschlag folgt der Schreibmarke; Tab übernimmt ihn, Strg/⌘ + → ein Wort, und Esc verwirft ihn.',
  description:
    'Nach einer kurzen Tipppause erscheint direkt hinter der Schreibmarke eine blasse Fortsetzung des Textes. Tab übernimmt sie ganz, eine Pfeiltaste mit Modifikator das nächste Wort, Esc verwirft sie, und Weitertippen verbraucht oder verwirft sie. Tab übernimmt nur, solange ein Vorschlag sichtbar ist, und hält den Tastaturfokus daher nie fest.',
  tags: ['Ghost Text', 'Autovervollständigung', 'Vorschlag', 'Tastatur', 'Editor', 'Tab', 'Vervollständigung', 'Debounce'],
  searchKeywords: [
    'grauer Text hinter dem Cursor',
    'Vorschlag mit Tab übernehmen',
    'Vorschlag wie bei Copilot',
    'Autovervollständigung beim Tippen',
    'Vorschlag erscheint hinter der Schreibmarke',
    'Tastenkürzel für das nächste Wort',
    'Textvorhersage im Textfeld',
  ],
  performanceNote: 'Nur ein kleines Spiegelelement wird neu gerendert. Anfragen zur Vervollständigung per Debounce verzögern und abbrechen, damit nicht bei jedem Tastendruck eine gesendet wird.',
  interactionLabel: 'Tastatur-Interaktion',
  trigger: 'Eine Tipppause; übernommen mit Tab oder Strg/⌘ + →',
  techniques: [
    'Textarea mit Spiegelebene',
    'Anfragen mit Debounce',
    'Tastenbehandlung mit bedingtem preventDefault',
    'Abgleich der Eingabe mit dem Anfang des Vorschlags',
    'Hinweis, auf den aria-describedby verweist',
  ],
  parameters: {
    pauseDelay: { label: 'Pause vor dem Vorschlag', description: 'Wie lange das Tippen pausieren muss, bevor ein Vorschlag erscheint.' },
    wordAccept: { label: 'Wortweise übernehmen', description: 'Lässt Strg oder ⌘ + → nur das nächste Wort übernehmen.' },
    showHint: {
      label: 'Sichtbarer Hinweis',
      description: 'Zeigt die Tasten zum Übernehmen, solange ein Vorschlag sichtbar ist (für Screenreader bleibt der Hinweis in jedem Fall verfügbar).',
    },
  },
  presets: {
    balanced: { name: 'Ausgewogen' },
    eager: { name: 'Eifrig', description: 'Schlägt schon nach einer sehr kurzen Pause vor.' },
    calm: { name: 'Ruhig', description: 'Wartet auf eine längere Pause und blendet den Hinweis aus.' },
  },
  comparison: {
    baselineLabel: 'Separates Panel',
    enhancedLabel: 'Inline-Vervollständigung',
    description:
      'In der einfachen Variante steht der Vorschlag in einem Panel und muss angeklickt werden. Die Inline-Vervollständigung hält ihn an der Schreibmarke und übernimmt ihn mit einer Taste.',
  },
  instruction: 'Klicke in die Nachricht, tippe und halte inne. Drücke Tab zum Übernehmen, Strg oder ⌘ + → für das nächste Wort und Esc zum Verwerfen.',
  related: {
    'expandable-search': 'Eine weitere Texteingabe, bei der Vorschläge helfen, hier als Liste statt im Text.',
    'staged-focus': 'Beide hängen von vorhersehbarem Tastaturfokus ab; Tab muss weiter funktionieren, wenn kein Vorschlag sichtbar ist.',
    'streaming-response': 'Generierter Text, der nach und nach ankommt, dort als ganze Antwort statt als Vorschlag an der Schreibmarke.',
    'ai-diff-review': 'Der nächste Schritt nach einem Vorschlag: generierte Änderungen prüfen und übernehmen.',
  },
})
