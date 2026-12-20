import type { DocsTranslation } from '@/registry/localize'
import type { GhostTextConfig } from './index'

const documentation: DocsTranslation<GhostTextConfig>['documentation'] = {
  overview: {
    whatItIs:
      'Eine Inline-Vervollständigung (Ghost Text) zeigt eine vorgeschlagene Fortsetzung in gedämpftem Stil direkt hinter der Schreibmarke, mitten in dem Text, den man gerade schreibt. Der Vorschlag ist erst Teil des Textes, wenn er übernommen wird.',
    howItWorks:
      'Nach einer kurzen Tipppause fordert der Editor eine Vervollständigung für den Text vor der Schreibmarke an und zeigt sie in einer gedämpften Farbe hinter beziehungsweise nach der Schreibmarke. Tab übernimmt sie ganz; eine Pfeiltaste mit Modifikator (Strg oder ⌘ + →) übernimmt das nächste Wort; Esc verwirft sie. Ein getipptes Zeichen, das zum Vorschlag passt, verbraucht ihn Zeichen für Zeichen, jedes andere Zeichen verwirft ihn. Tab übernimmt nur, solange ein Vorschlag sichtbar ist, und behält den Rest der Zeit sein normales Fokusverhalten.',
    trigger: 'Eine Tipppause, während die Schreibmarke am Ende des Textes steht; übernommen wird per Tastatur.',
    whyUseful:
      'Der Vorschlag erscheint dort, wo der Blick ohnehin ist, sodass Übernehmen oder Ignorieren kaum Aufmerksamkeit kostet. Verglichen mit einem separaten Panel für Vorschläge gibt es keinen Kontextwechsel und keine Zeigerbewegung: Man tippt weiter oder drückt eine Taste.',
    userExperience:
      'Man sieht eine blasse Fortsetzung des Satzes. Man kann weitertippen, als wäre sie nicht da, sie Wort für Wort oder ganz übernehmen oder sie wegwischen.',
    commonlyUsed: ['Code-Editoren und IDEs', 'E-Mail- und Dokumenteditoren', 'Chat- und Kommentarfelder', 'Kommandozeilen und Abfrage-Editoren'],
  },
  technical: {
    animationProperties: ['opacity (optionale kurze Einblendung des Vorschlags)', 'color'],
    implementationTechniques: [
      'Textarea-Overlay: Hinter einer transparenten Textarea ein Spiegelelement mit identischer Schrift, identischem Innenabstand, gleicher Breite und gleichem Umbruchverhalten rendern. Das Spiegelelement enthält den aktuellen Text in einem unsichtbaren Span, gefolgt vom Vorschlag in einem gedämpften Span, sodass der Vorschlag genau wie echter Text umbricht.',
      'Alternativ einen Rich-Text-Editor verwenden und den Vorschlag als Dekoration rendern, die nicht Teil des Dokuments ist (zum Beispiel eine Widget-Dekoration in ProseMirror oder eine Inline-Dekoration in CodeMirror).',
      'Anfragen per Debounce verzögern: Den Timer bei jeder Eingabe starten und eine Vervollständigung erst anfordern, wenn die Pause abgelaufen ist und die Schreibmarke am Ende des Textes steht. Ausstehende Anfragen bei jeder Eingabe abbrechen.',
      'Tasten in onKeyDown behandeln: Tab übernimmt nur, wenn ein Vorschlag sichtbar ist (nur dann preventDefault aufrufen); Strg/⌘ + ArrowRight übernimmt das nächste Wort; Esc verwirft ohne den Text zu ändern.',
      'Bei jeder Eingabe den eingefügten Text mit dem Anfang des Vorschlags vergleichen: Passt er, wird der Vorschlag kürzer; passt er nicht, wird er verworfen und eine neue Anfrage eingeplant.',
      'Sich den Text merken, bei dem ein Vorschlag verworfen wurde, damit derselbe Vorschlag erst wieder angefordert wird, wenn sich der Text ändert.',
    ],
    suggestedTiming: 'Nach einer Tipppause von 300 – 800 ms anfragen. Den Vorschlag sofort zeigen, wenn er ankommt; eine Einblendung von 100 – 150 ms ist optional.',
    suggestedEasing: 'ease-out für eine optionale Einblendung; keine Bewegung.',
    performance: [
      'Anfragen per Debounce verzögern und abbrechen; nie eine pro Tastendruck senden.',
      'Das Spiegelelement klein halten: Es enthält nur den aktuellen Text und den Vorschlag.',
      'Nur den Span des Vorschlags neu rendern, wenn sich der Vorschlag ändert.',
    ],
    accessibility: [
      'Der Vorschlag ist kein echter Text. Vom Feld per aria-describedby auf einen sichtbaren Hinweis („Tab zum Übernehmen“) verweisen, damit Tastatur- und Screenreader-Nutzer ihn entdecken können, und neue Vorschläge über eine Live-Region höflich (polite) und knapp ansagen, statt sie bei jedem Tastendruck vorzulesen.',
      'Das Spiegelelement vor assistiven Technologien verbergen (aria-hidden), damit der Text nicht doppelt gelesen wird.',
      'Den Tastaturfokus nie festhalten: Tab muss den Fokus weiter verschieben, sobald kein Vorschlag sichtbar ist, und Esc bietet einen gleichwertigen Weg, abzulehnen.',
      'Auch gedämpfter Ghost Text braucht ausreichenden Kontrast zum Hintergrund; sich nicht allein auf Farbe verlassen und zum Beispiel zusätzlich den Hinweis zeigen.',
      'Eine Einstellung anbieten, mit der sich Inline-Vorschläge abschalten lassen.',
    ],
  },
  bestPractices: {
    whenToUse: ['Freies Schreiben, bei dem Vervollständigungen vorhersehbar sind', 'Code, Befehle und Vorlagen', 'Felder, in denen das Übernehmen mit einer Taste echte Mühe spart'],
    whenNotToUse: [
      'Felder, in denen Vorschläge private Daten gegenüber anderen Personen offenlegen könnten',
      'Kurze strukturierte Eingaben, für die ein Select oder eine Combobox mit einer Liste von Optionen besser geeignet ist',
      'Kontexte, in denen Tab bereits für die Navigation unverzichtbar ist und nicht anders belegt werden kann',
    ],
    recommendedBehavior: [
      'Nur einen Vorschlag zeigen, und nur, wenn die Schreibmarke am Ende des Textes steht.',
      'Den Vorschlag optisch unterscheidbar, aber lesbar gestalten.',
      'Bei langen Vorschlägen teilweises Übernehmen (Wort für Wort) unterstützen.',
      'Den Vorschlag sofort ausblenden, wenn etwas getippt wird, das ihm widerspricht.',
      'Die Taste zum Übernehmen in einem Hinweis zeigen, solange ein Vorschlag sichtbar ist.',
    ],
    commonMistakes: [
      'Tab dauerhaft abfangen, was eine Tastaturfalle erzeugt',
      'Vorschläge, die erscheinen, während noch getippt wird, und sich unter der Schreibmarke verschieben',
      'Den Vorschlag wie echten Text aussehen lassen, sodass unklar ist, was gesendet wird',
      'Jeden Tastendruck an den Server senden, statt per Debounce zu verzögern',
      'Denselben Text gleich wieder vorschlagen, nachdem er verworfen wurde',
    ],
    mobile: [
      'Ohne Hardwaretastatur gibt es kein Tab; eine Tippfläche auf dem Vorschlag oder einen sichtbaren Button zum Übernehmen anbieten und ihn von der Bildschirmtastatur freihalten.',
    ],
    reducedMotion: 'Der Vorschlag erscheint und verschwindet sofort, ohne Einblendung, Bewegung oder animierte Schreibmarke. Nichts an diesem Pattern hängt von Bewegung ab.',
  },
  useCases: [
    { context: 'E-Mail-Editor', example: 'Ein Antwortentwurf, der nach einer Pause den nächsten Satz vorschlägt.' },
    { context: 'Code-Editor', example: 'Ein nach der Signatur vorgeschlagener Funktionsrumpf, übernommen mit Tab.' },
    { context: 'Support-Konsole', example: 'Vorgefertigte Antworten, die sich vervollständigen, während ein Support-Mitarbeiter die ersten Wörter tippt.' },
  ],
  interpretationNote:
    '„Ghost Text“ ist der informelle Name, den viele Editoren für die gedämpfte Vorschau eines Vorschlags verwenden; „Inline Completion“ ist die beschreibende Bezeichnung. Keiner der beiden Begriffe ist standardisiert, und das Pattern ist mit einer Autocomplete-Listbox verwandt, aber nicht dasselbe.',
}

function implementation(_config: GhostTextConfig): ReturnType<DocsTranslation<GhostTextConfig>['implementation']> {
  return {
    react: {
      explanation:
        'Eine Textarea mit einer Spiegelebene für den Vorschlag. Anfragen werden per Debounce verzögert, Tab übernimmt nur, solange ein Vorschlag sichtbar ist, und Tippen verbraucht oder verwirft ihn.',
      notes: [
        '.field muss Schrift, Innenabstand, Breite und white-space: pre-wrap zwischen Spiegelelement und Textarea teilen, damit der Vorschlag wie echter Text umbricht.',
        'Eine role="status"-Region ergänzen, die einmal „Vorschlag verfügbar. Drücke Tab zum Übernehmen.“ sagt, wenn ein Vorschlag erscheint.',
      ],
    },
    css: {
      explanation: 'Gemeinsame Typografie für Spiegelelement und Textarea sowie der gedämpfte Stil des Vorschlags.',
    },
  }
}

function prompt(config: GhostTextConfig): string {
  const { pauseDelay, wordAccept, showHint } = config
  return `Implementiere eine Inline-Vervollständigung („Ghost Text“) für den Nachrichtentext eines E-Mail-Editors in React + TypeScript.

Verhalten
- Nach einer Tipppause von ${pauseDelay} ms, während die Schreibmarke am Ende des Textes steht, eine Vervollständigung anfordern und sie in gedämpfter Farbe direkt hinter der Schreibmarke zeigen. Ausstehende Anfragen bei jeder Eingabe abbrechen.
- Tab übernimmt den ganzen Vorschlag, aber nur, solange einer sichtbar ist; sonst muss Tab weiter den Fokus verschieben (keine Tastaturfalle).
- ${wordAccept ? 'Strg oder ⌘ + Pfeil nach rechts übernimmt das nächste Wort des Vorschlags.' : 'Teilweises Übernehmen (Wort für Wort) wird nicht angeboten.'}
- Esc verwirft den Vorschlag, ohne den Text zu ändern, und derselbe Vorschlag wird erst wieder angefordert, wenn sich der Text ändert.
- Ein getipptes Zeichen, das zum Anfang des Vorschlags passt, verbraucht ihn; jedes andere Zeichen verwirft ihn und startet den Pausen-Timer neu. Bewegt sich die Schreibmarke vom Ende weg, wird er verworfen.

Umsetzung
- Textarea über einem Spiegelelement (aria-hidden) mit identischer Typografie und identischem Umbruch; das Spiegelelement zeigt den getippten Text unsichtbar, gefolgt vom Vorschlag in einem gedämpften Span.
- ${showHint ? 'Einen sichtbaren Hinweis („Tab zum Übernehmen“) zeigen, solange ein Vorschlag sichtbar ist, und von der Textarea per aria-describedby darauf verweisen.' : 'Den Hinweis als Text nur für Screenreader behalten, auf den die Textarea per aria-describedby verweist.'}
- „Vorschlag verfügbar. Drücke Tab zum Übernehmen.“ einmal und höflich (polite) ansagen, wenn ein Vorschlag erscheint.
- Gedämpfter Text behält einen Kontrast von mindestens 4,5:1. Eine Animation ist nicht nötig; eine Einblendung darf höchstens 150 ms dauern und entfällt bei prefers-reduced-motion.

Zu vermeidende einfache Variante: Vorschläge in einem separaten Panel abseits der Schreibmarke, die angeklickt werden müssen.`
}

export { documentation, implementation, prompt }
