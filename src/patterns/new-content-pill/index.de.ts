import { definePatternTranslation } from '@/registry/localize'

export default definePatternTranslation({
  aliases: ['Neue-Beiträge-Button', 'Hinweis auf neue Beiträge', 'Neue-Nachrichten-Button', 'Pill-Button für neue Inhalte'],
  shortDescription: 'Ein Pill-Button „↑ 3 neue Beiträge“ sammelt eintreffende Einträge, sodass sich der gerade gelesene Inhalt nie verschiebt.',
  description:
    'Während die Lesenden weiter unten in einem Feed oder Verlauf sind, werden neue Einträge zurückgehalten, statt oberhalb eingefügt zu werden. Ein Pill-Button mit einer Anzahl erscheint; wer ihn aktiviert, scrollt nach oben, und das Neue wird hervorgehoben. Ist man bereits ganz oben, werden neue Einträge direkt mit einer kurzen Animation eingefügt.',
  tags: ['Feed', 'Pill-Button', 'neue Beiträge', 'Scrollen', 'Live-Updates', 'Scrollposition', 'Layoutverschiebung', 'Zähler'],
  searchKeywords: [
    'Button für neue Beiträge',
    'neue Einträge beim Scrollen',
    'Feed springt, wenn neue Inhalte kommen',
    'neue Beiträge anzeigen wie bei Twitter',
    'Sprung zu ungelesenen Nachrichten',
    'verhindern, dass sich Inhalte beim Lesen verschieben',
  ],
  performanceNote:
    'Der Pill-Button und die neuen Einträge animieren transform und opacity; die Liste nutzt FLIP. Das Layout wird vor und nach jedem Einfügen je einmal gelesen, und die zurückgehaltenen Einträge bleiben bis zum Aufdecken außerhalb des DOM.',
  interactionLabel: 'Scroll-Interaktion',
  trigger: 'Neue Daten treffen ein, während weg von der Oberkante gescrollt ist, und das Aktivieren des Pill-Buttons',
  techniques: ['Puffer für zurückgehaltene Einträge', 'Ausgleich der Scrollposition', 'overflow-anchor: none', 'FLIP beim direkten Einfügen', 'Unterbrechbare Scroll-Animation', 'Fokus auf den ersten neuen Eintrag'],
  parameters: {
    showCount: { label: 'Anzahl zeigen', description: 'Nimmt die Zahl der neuen Einträge in die Beschriftung des Pill-Buttons auf.' },
    scrollDuration: { label: 'Scroll-Dauer', description: 'Wie lange das Scrollen nach oben dauert; bei 0 springt es sofort.' },
    highlightMs: { label: 'Hervorhebungsdauer', description: 'Wie lange neu aufgedeckte Einträge hervorgehoben bleiben.' },
  },
  presets: {
    quick: { name: 'Schnell', description: 'Schnelles Scrollen, kurze Hervorhebung.' },
    balanced: { name: 'Ausgewogen' },
    gentle: { name: 'Sanft', description: 'Langsameres Scrollen mit langer Hervorhebung.' },
    'no-count': { name: 'Ohne Anzahl', description: 'Eine allgemeine Beschriftung „Neue Beiträge“.' },
  },
  comparison: {
    baselineLabel: 'Oben einfügen',
    enhancedLabel: 'Pill-Button für neue Inhalte',
    description: 'Oben einfügen verschiebt den Inhalt, den die Lesenden gerade ansehen; der Pill-Button hält ihn an seinem Platz, bis sie danach fragen.',
  },
  instruction: 'Scrolle im Feed nach unten, drücke ein paarmal „Neuen Beitrag simulieren“ und aktiviere dann den Pill-Button.',
  related: {
    'back-to-top': 'Ein weiteres kontextbezogenes Bedienelement, das beim Scrollen erscheint und nach oben zurückführt.',
    'smooth-scrolling': 'Das animierte Scrollen nach oben folgt derselben Idee eines unterbrechbaren Scrollens.',
    'list-item-removal': 'Hält eine Liste ebenfalls mit FLIP stabil, wenn sich ihre Einträge ändern.',
    'typing-indicator': 'Ein weiterer Weg, Live-Aktivität in einen Verlauf zu bringen, ohne den Inhalt zu verschieben.',
    'toast-stack': 'Beide sagen asynchrone Updates zurückhaltend (polite) an, ohne die Lesenden zu unterbrechen.',
  },
})
