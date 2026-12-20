import { definePatternTranslation } from '@/registry/localize'

export default definePatternTranslation({
  aliases: ['Gestreamte Antwort', 'Token-Streaming', 'Antwort Wort für Wort', 'Schreibmaschinen-Effekt', 'Generierung stoppen'],
  shortDescription: 'Eine generierte Antwort entsteht Chunk für Chunk – mit Schreibmarke, Auto-Scroll, das beim Zurücklesen pausiert, und Stopp.',
  description:
    'Statt auf eine vollständige Antwort zu warten, hängt die Oberfläche Text an, sobald er eintrifft, und zeigt eine Schreibmarke nur, solange der Stream offen ist. Auto-Scroll folgt dem Ende, pausiert aber, wenn man nach oben scrollt, und die Generierung lässt sich stoppen, wobei die Teilantwort erhalten bleibt. Der Abschluss wird assistiven Technologien einmal angesagt statt bei jedem Chunk.',
  tags: ['Streaming', 'Chat', 'KI', 'Schreibmarke', 'Auto-Scroll', 'Generierung stoppen', 'Markdown', 'Chunks'],
  searchKeywords: [
    'ChatGPT-Tippeffekt',
    'Text erscheint Wort für Wort',
    'KI-Antwort streamen',
    'Button Generierung stoppen',
    'Chat beim Streaming automatisch scrollen',
    'zur neuesten Nachricht springen',
    'KI-Antwort mit Schreibmaschinen-Effekt',
    'Chat mit Server-Sent Events',
  ],
  performanceNote:
    'Text wird viele Male pro Sekunde angehängt. Renders bündeln (einmal pro Animation Frame oder alle 50 – 100 ms), frühere Blöcke memoisieren und einmal pro Bündel scrollen, damit lange Antworten flüssig bleiben.',
  interactionLabel: 'Datenaktualisierung',
  trigger: 'Chunks einer generierten Antwort treffen nach und nach ein',
  techniques: ['Inkrementelles Anhängen', 'Progressives Markdown-Rendering', 'Scroll-Verankerung am Ende', 'Abbrechbare Anfrage', 'Separate Live-Region (polite)'],
  parameters: {
    chunkInterval: { label: 'Chunk-Intervall', description: 'Zeit zwischen zwei Text-Chunks.' },
    chunkWords: { label: 'Wörter pro Chunk', description: 'Wie viele Wörter mit jedem Chunk ankommen.' },
    caret: { label: 'Schreibmarke', description: 'Zeigt eine Schreibmarke an der Einfügeposition, solange der Stream offen ist.' },
    followStream: { label: 'Stream folgen', description: 'Scrollt zum Ende, solange man am Ende ist; pausiert, wenn man nach oben scrollt.' },
  },
  presets: {
    balanced: { name: 'Ausgewogen' },
    fast: { name: 'Schnell', description: 'Kurze Intervalle, größere Chunks.' },
    'word-by-word': { name: 'Wort für Wort', description: 'Ein Wort nach dem anderen, wie bei einem langsamen Modell.' },
    bursty: { name: 'Stoßweise', description: 'Große Chunks mit Pausen dazwischen.' },
  },
  comparison: {
    baselineLabel: 'Spinner, dann alles',
    enhancedLabel: 'Streaming',
    description:
      'Die einfache Variante zeigt einen Spinner, bis die ganze Antwort existiert, und setzt sie dann auf einmal ein. Mit Streaming kann man lesen, scrollen und stoppen, während die Antwort noch geschrieben wird.',
  },
  instruction: 'Drücke „Neu generieren“, um die Antwort zu streamen. Scrolle während des Streamings nach oben oder drücke „Generierung stoppen“.',
  related: {
    'skeleton-to-content': 'Ein anderer Weg, Wartezeit zu überbrücken: mit Platzhaltern statt mit Teilinhalten.',
    'text-scramble': 'Ein Effekt zum Enthüllen von Text; Streaming zeigt echten Inhalt, während er entsteht, statt als Dekoration.',
    'button-to-progress': 'Beide zeigen, dass gearbeitet wird; Streaming zeigt das Ergebnis selbst, keine Fortschrittsanzeige.',
    'reasoning-disclosure': 'Die Statuszeile, die der Wartezeit vorausgeht und sie erklärt, bevor eine Antwort zu streamen beginnt.',
    'doherty-threshold': 'Streaming hält die Antwortzeit unter der Schwelle, ab der Menschen das Gefühl haben zu warten.',
  },
})
