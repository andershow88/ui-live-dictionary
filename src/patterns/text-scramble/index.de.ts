import { definePatternTranslation } from '@/registry/localize'

export default definePatternTranslation({
  aliases: ['Text-Dekodier-Effekt', 'Verwürfelter Text', 'Entschlüsselungs-Animation', 'Hacker-Text-Effekt', 'Zeichen-Shuffle'],
  shortDescription: 'Text entsteht aus zufälligen Zeichen und wird Buchstabe für Buchstabe lesbar.',
  description:
    'Jedes Zeichen durchläuft zuerst zufällige Glyphen aus einem gewählten Zeichensatz und rastet dann auf seinem endgültigen Buchstaben ein. Die Zeichen rasten mit einer Verzögerung zueinander und in einer gewählten Reihenfolge ein. Der Effekt lenkt die Aufmerksamkeit auf eine Nachricht und deutet Dekodieren oder Verarbeiten an. Er sollte deterministisch sein und darf den echten Text nicht vor assistiven Technologien verbergen.',
  tags: ['Scramble', 'Dekodieren', 'Entschlüsseln', 'Glitch', 'Text', 'Typografie', 'Einblendung', 'Chiffre', 'Zeichen'],
  searchKeywords: [
    'Text dekodieren',
    'Text verwürfeln',
    'Text entschlüsseln',
    'Hacker-Text',
    'Matrix-Texteffekt',
    'zufällige Zeichen werden zu Text',
    'Animation mit durcheinandergewürfeltem Text',
    'Chiffre aufdecken',
  ],
  performanceNote:
    'Nur der Textinhalt weniger Elemente ändert sich. Eine Monospace-Schrift oder Zellen mit fester Breite verwenden, sonst verursachen wechselnde Glyphenbreiten in jedem Frame Layoutverschiebungen.',
  interactionLabel: 'Zustandsübergang',
  trigger: 'Eine Nachricht erscheint oder ändert sich',
  techniques: ['Pseudozufällige Glyphen mit Seed', 'Staffelung pro Zeichen', 'Zeitbasiertes Rendering', 'Monospace-Layout'],
  parameters: {
    charset: {
      label: 'Zeichensatz',
      description: 'Die Glyphen, die angezeigt werden, solange ein Zeichen noch nicht aufgelöst ist.',
      options: { symbols: 'Symbole', letters: 'Buchstaben', binary: 'Binär', hex: 'Hexadezimal', blocks: 'Blöcke' },
    },
    duration: { label: 'Dauer des Verwürfelns', description: 'Wie lange jedes Zeichen verwürfelt wird, bevor es einrastet.' },
    stagger: { label: 'Staffelung', description: 'Verzögerung zwischen dem Einrasten benachbarter Zeichen.' },
    cycle: { label: 'Intervall der Glyphenwechsel', description: 'Wie oft ein noch nicht aufgelöstes Zeichen eine neue zufällige Glyphe wählt.' },
    direction: {
      label: 'Richtung der Auflösung',
      description: 'Die Reihenfolge, in der die Zeichen einrasten.',
      options: { 'left-to-right': 'Von links nach rechts', 'right-to-left': 'Von rechts nach links', 'center-out': 'Von der Mitte nach außen', random: 'Zufällige Reihenfolge' },
    },
    seed: { label: 'Zufalls-Seed', description: 'Derselbe Seed erzeugt immer genau dieselbe Abfolge von Glyphen.' },
  },
  presets: {
    balanced: { name: 'Ausgewogen' },
    terminal: { name: 'Terminal', description: 'Binärziffern, langsam und gleichmäßig.' },
    cipher: { name: 'Chiffre', description: 'Hexadezimale Zeichen, die in zufälliger Reihenfolge einrasten.' },
    glitch: { name: 'Glitch', description: 'Blöcke, die von der Mitte nach außen einrasten.' },
  },
  comparison: {
    baselineLabel: 'Sofortiger Text',
    enhancedLabel: 'Scramble-Effekt',
    description: 'Ohne den Effekt ersetzt die neue Nachricht einfach die alte; das Verwürfeln gibt ihr einen Moment des Ankommens.',
  },
  instruction: 'Wähle eine Nachricht aus oder drücke „Erneut dekodieren“, um den Effekt zu wiederholen.',
  related: {
    odometer: 'Ein weiterer Wertübergang pro Zeichen, bei dem Ziffern rollen, statt verwürfelt zu werden.',
    'mask-reveal': 'Text lässt sich auch mit Masken Zeile für Zeile statt Zeichen für Zeichen einblenden.',
    'scroll-reveal': 'Der Scramble-Effekt wird oft ausgelöst, wenn eine Überschrift in den sichtbaren Bereich scrollt.',
    'icon-crossfade': 'Eine ruhigere Art, Inhalte auszutauschen, wenn ein starker Effekt ablenken würde.',
  },
})
