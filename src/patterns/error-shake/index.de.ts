import { definePatternTranslation } from '@/registry/localize'

export default definePatternTranslation({
  aliases: ['Schütteln bei Fehler', 'Fehler-Schütteln', 'Schütteln bei ungültiger Eingabe', 'Schütteln bei falschem Passwort', 'Schüttel-Animation im Formular'],
  shortDescription: 'Ein Feld schüttelt sich kurz, wenn eine Eingabe abgelehnt wird, ergänzt durch Rahmen, Icon und Meldung.',
  description:
    'Nach einem fehlgeschlagenen Absenden schwingt der Container des Feldes mit einer abklingenden Sinuswelle waagerecht hin und her, wie ein Kopfschütteln. Die Bewegung kommt immer zusammen mit einem roten Rahmen, einem Fehler-Icon und einer konkreten Meldung, und der Fokus kehrt mit markiertem Text ins Feld zurück. Bei reduzierter Bewegung bleiben nur die statischen Hinweise.',
  tags: ['Schütteln', 'Fehler', 'Validierung', 'Wackeln', 'gedämpfte Schwingung', 'Formular', 'Passwort', 'Feedback'],
  searchKeywords: [
    'Eingabefeld schüttelt sich bei falscher Eingabe',
    'Animation bei falschem Passwort',
    'Schüttel-Animation bei ungültigem Formular',
    'Formularfeld wackelt',
    'Feedback bei ungültiger Eingabe',
    'Schütteleffekt beim Login',
  ],
  performanceNote: 'Nur transform an einem kleinen Element ändert sich, daher läuft die Animation im Compositor ohne Layout.',
  interactionLabel: 'Feedback',
  trigger: 'Ein abgelehntes Absenden eines Formulars oder eine fehlgeschlagene Validierung',
  techniques: ['Keyframes aus einer gedämpften Sinuswelle', 'Web Animations API', 'aria-invalid und Alert-Meldung', 'Fokussieren und Markieren bei Fehler'],
  parameters: {
    amplitude: { label: 'Amplitude', description: 'Größte waagerechte Auslenkung zu Beginn des Schüttelns.' },
    cycles: { label: 'Schwingungen', description: 'Anzahl der Hin-und-her-Bewegungen.' },
    duration: { label: 'Dauer', description: 'Gesamtlänge des Schüttelns.' },
  },
  presets: {
    balanced: { name: 'Ausgewogen' },
    subtle: { name: 'Dezent', description: 'Klein und kurz, für dichte Formulare.' },
    emphatic: { name: 'Nachdrücklich' },
  },
  comparison: {
    baselineLabel: 'Nur Text',
    enhancedLabel: 'Schütteln mit Hinweisen',
    description: 'Die einfache Variante fügt nur eine Fehlerzeile ein; die andere ergänzt Schütteln, Rahmen, Icon und die Rückkehr des Fokus.',
  },
  instruction: 'Gib ein beliebiges Passwort außer „correct-horse“ ein und drücke „Anmelden“.',
  related: {
    'confirmation-pulse': 'Das positive Gegenstück: ein kurzes Signal, dass etwas gelungen ist.',
    'toggle-squash': 'Eine weitere kleine, physisch wirkende Mikrointeraktion an einem Bedienelement.',
    'checkmark-draw': 'Erfolgs-Feedback als Gegenstück zum Feedback bei Fehlern.',
    'button-to-progress': 'Auch der Absenden-Button kann Fortschritts- und Fehlerzustände zeigen.',
    'inline-validation': 'Meldungen direkt am Feld, die erklären, was falsch ist und wie es sich beheben lässt.',
  },
})
