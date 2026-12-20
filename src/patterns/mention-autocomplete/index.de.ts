import { definePatternTranslation } from '@/registry/localize'

export default definePatternTranslation({
  aliases: ['@-Erwähnungen', 'Erwähnungen mit @', 'Personen erwähnen', 'Erwähnungsvorschläge', 'Teammitglied markieren'],
  shortDescription: 'Tippe „@“ in einem Eingabefeld, um eine Liste von Teammitgliedern zu erhalten und eine atomare Erwähnung einzufügen.',
  description:
    'Ein „@“ und ein paar Buchstaben listen passende Teammitglieder mit Initialen-Avatar und Rolle unter der aktuellen Zeile auf. Pfeiltasten und Enter oder Tab fügen eine Erwähnung ein, die sich wie eine Einheit verhält: Die Rücktaste entfernt das ganze Token. Die Liste schließt sich mit Esc oder bei einem Leerzeichen ohne Treffer, und die Anzahl der Ergebnisse wird höflich angesagt.',
  tags: ['Erwähnung', 'Autovervollständigung', '@-Zeichen', 'Kommentarfeld', 'Token', 'Listbox', 'Teammitglieder', 'Tastatur', 'Schreibmarke'],
  searchKeywords: [
    'Autovervollständigung für @-Erwähnungen',
    'Person in einem Kommentar markieren',
    '@ tippen, um jemanden zu erwähnen',
    'Personen im Text erwähnen',
    'Vorschläge für Personen beim Tippen',
    'atomares Token im Eingabefeld',
    'Erwähnungen im Kommentarfeld',
    'Erwähnungsauswahl im Chat',
  ],
  performanceNote:
    'Eine kurze Liste pro Tastendruck abzugleichen ist trivial. Der Anker an der Schreibmarke wird einmal pro Änderung über ein Spiegelelement gemessen, und die Liste animiert nur die Deckkraft.',
  interactionLabel: 'Tastatur-Interaktion',
  trigger: '„@“ am Wortanfang tippen, dann Buchstaben, Pfeiltasten und Enter oder Tab',
  techniques: ['Erkennen des Auslösers von der Schreibmarke aus', 'Abgleich von Wortanfängen', 'Bereiche der Erwähnungen durch Änderungen nachführen', 'Atomares Löschen und Überspringen mit der Schreibmarke', 'Spiegelelement zum Verankern an der Schreibmarke', 'Listbox mit Active Descendant'],
  parameters: {
    maxResults: { label: 'Max. Vorschläge', description: 'Wie viele Teammitglieder die Liste höchstens zeigt.' },
    trailingSpace: { label: 'Leerzeichen danach', description: 'Fügt nach einer eingefügten Erwähnung ein Leerzeichen ein, damit man sofort weitertippen kann.' },
    highlightMatches: { label: 'Treffer hervorheben', description: 'Hebt den passenden Anfang jedes Namens in der Liste hervor.' },
  },
  presets: {
    balanced: { name: 'Ausgewogen' },
    short: { name: 'Kurze Liste', description: 'Höchstens drei Vorschläge.' },
    plain: { name: 'Schlicht', description: 'Keine Hervorhebung und kein Leerzeichen danach.' },
  },
  comparison: {
    baselineLabel: 'Einfacher @Name-Text',
    enhancedLabel: 'Erwähnung mit Vorschlägen',
    description: 'Bei reinem Text bestätigt nichts, dass es die Person gibt oder dass sie benachrichtigt wird; die Autovervollständigung fügt ein geprüftes Token ein.',
  },
  instruction: 'Klicke in das Kommentarfeld und tippe „@“, gefolgt von ein paar Buchstaben eines Namens.',
  related: {
    'slash-command-menu': 'Dieselbe Technik aus getipptem Auslöser und Listbox, ausgelöst durch „/“.',
    combobox: 'Das zugrunde liegende Tastatur- und ARIA-Modell einer gefilterten Popup-Liste.',
    'avatar-stack': 'Eine weitere Art, Personen in Kollaborationsoberflächen kompakt darzustellen.',
    'expandable-search': 'Live gefilterte Ergebnisse mit hervorgehobenen Treffern und höflich angesagter Anzahl.',
  },
})
