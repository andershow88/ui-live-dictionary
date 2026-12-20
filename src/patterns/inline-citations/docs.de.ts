import type { DocsTranslation } from '@/registry/localize'
import type { InlineCitationsConfig } from './index'

const documentation: DocsTranslation<InlineCitationsConfig>['documentation'] = {
  overview: {
    whatItIs:
      'Inline Citations versehen die einzelnen Aussagen einer generierten Antwort mit nummerierten Markierungen und ordnen jede Markierung einer Quelle zu. Hovern oder Fokussieren einer Markierung hebt den Satz hervor, den sie belegt, und zeigt eine Vorschau der Quelle; Aktivieren springt zum vollständigen Eintrag in einer Quellenliste.',
    howItWorks:
      'Die Antwort wird als Sätze (oder Spans) gespeichert, jeder mit den IDs der Quellen, die ihn belegen. Jeder Satz rendert einen Chip mit der Nummer der Quelle. Bei Hover oder Fokus öffnet der Chip eine Vorschau mit dem Titel der Quelle, dem Dokument, aus dem sie stammt, und dem relevanten Auszug, und der Satz wird hervorgehoben. Aktivieren des Chips scrollt die Quellenliste zum passenden Eintrag, hebt ihn hervor und setzt den Fokus darauf. Die Quellenliste verwendet dieselben Nummern wie die Chips.',
    trigger: 'Hovern mit dem Zeiger, Tastaturfokus oder Aktivieren eines Quellen-Chips.',
    whyUseful:
      'Man kann eine Aussage dort prüfen, wo man sie liest, statt eine Liste am Ende zu durchsuchen. Eine sichtbare Zuordnung von Aussage zu Quelle erleichtert die Einschätzung, wie weit man einer Antwort trauen kann, und macht unbelegte Sätze leicht erkennbar.',
    userExperience: 'Hinter jedem Satz sitzen kleine nummerierte Chips. Zeigt man auf einen, erklärt er sich an Ort und Stelle; ein Klick führt zur genauen Quelle.',
    commonlyUsed: ['KI-Antwortmaschinen und Chat-Assistenten', 'Assistenten für Wissensdatenbanken und Richtlinien', 'Werkzeuge für Recherche und Zusammenfassung', 'Wikis und Dokumentation mit Fußnoten'],
  },
  technical: {
    animationProperties: ['background-color (Hervorhebung von Satz und Quelle)', 'opacity (Einblenden der Vorschau)', 'scrollTop (Sprung zur Quelle)'],
    implementationTechniques: [
      'Die Antwort als Segmente mit Quellen-IDs modellieren, nicht als flachen String mit Markierungen, damit die Hervorhebung genau den belegten Text umschließen kann.',
      'Den Chip als <button> mit einem zugänglichen Namen rendern, der Nummer und Quelle enthält, zum Beispiel „Quelle 2: Northwind-Reiserichtlinie · Abschnitt 5.1“. Die sichtbare Nummer bleibt Teil des Namens.',
      'Die Vorschau bei Pointer-Enter und bei Fokus zeigen; offen halten, solange der Zeiger darauf ist (kurze Schließverzögerung), und mit Esc schließen.',
      'Die Vorschau aus offsetLeft/offsetTop des Chips innerhalb eines positionierten Wrappers platzieren und auf die Breite des Wrappers begrenzen.',
      'Für den Sprung den Quellen-Container selbst scrollen (scrollTo oder ein animiertes scrollTop), nie die Seite, und dann focus({ preventScroll: true }) auf dem Eintrag (tabindex="-1") aufrufen.',
      'Für Chips und Einträge dieselben IDs/Nummern verwenden und eine einzige Datenquelle für beide pflegen.',
    ],
    suggestedTiming: 'Einblenden der Vorschau 100 – 150 ms; Schließverzögerung etwa 150 – 200 ms, damit der Zeiger zur Vorschau gelangen kann; Scrollen zur Quelle etwa 300 – 400 ms.',
    suggestedEasing: 'ease-out für das Einblenden der Vorschau und das Scrollen.',
    performance: [
      'Das Pattern besteht aus einer Handvoll Buttons und einem Overlay; Performance ist kein Thema.',
      'Die Position des Chips nur messen, wenn die Vorschau öffnet, nicht bei jeder Zeigerbewegung.',
    ],
    accessibility: [
      'Chips sind echte Buttons mit Namen wie „Quelle 2: …“; reines Hover-Verhalten ist nie der einzige Weg zur Information, weil Fokus und Aktivieren ebenfalls funktionieren.',
      'Inhalt, der bei Hover oder Fokus erscheint, sollte schließbar (Esc), hoverbar und beständig sein, bis man sich wegbewegt (WCAG 1.4.13).',
      'Die offene Vorschau per aria-describedby mit ihrem Chip verknüpfen und role="tooltip" für eine nicht interaktive Vorschau verwenden; interaktive Inhalte gehören stattdessen in ein Popover oder einen Dialog.',
      'Sich nicht allein auf Farbe verlassen: Der hervorgehobene Satz und der aktive Chip ändern auch Form oder Gewicht, und die Quellenliste wiederholt die Nummern als Text.',
      'Chips brauchen eine Zielgröße von mindestens 24 × 24 px (WCAG 2.2 Target Size Minimum) und einen sichtbaren Fokus.',
      'Die Quellenliste per Tastatur erreichbar halten (sie ist scrollbar) und den Sprung höflich (polite) ansagen.',
    ],
  },
  bestPractices: {
    whenToUse: [
      'Antworten, die sich auf Dokumente stützen, die man öffnen kann',
      'Assistenten für Richtlinien, Recht, Medizin oder Forschung, bei denen Aussagen geprüft werden müssen',
      'Zusammenfassungen mehrerer Quellen',
    ],
    whenNotToUse: ['Antworten ohne externe Quellen, bei denen Chips leere Dekoration wären', 'Sehr kurze Antworten, bei denen eine einzige Quellenzeile genügt'],
    recommendedBehavior: [
      'Pro Aussage belegen, nicht pro Absatz, damit die Zuordnung aussagekräftig ist.',
      'Titel, Herkunft und den relevanten Auszug in der Vorschau zeigen.',
      'Im Text und in der Quellenliste dieselbe Nummerierung verwenden.',
      'Deutlich machen, wenn ein Satz keine Quelle hat.',
      'Das Originaldokument aus der Quellenliste öffnen, nicht aus dem Chip.',
    ],
    commonMistakes: [
      'Eine Liste von Links am Ende ohne Verbindung zu einzelnen Aussagen',
      'Chips, die zu klein zum Treffen sind oder zu dicht beieinanderliegen',
      'Vorschauen, die verschwinden, wenn sich der Zeiger auf sie zubewegt',
      'Quellenangaben, die auf eine Quelle verweisen, die den Satz nicht belegt',
      'Beim Sprung zu einer Quelle die ganze Seite scrollen',
    ],
    mobile: ['Auf Touch-Geräten gibt es kein Hovern: Tippen auf einen Chip öffnet die Vorschau (oder führt direkt zur Quelle), und ein zweites Tippen oder die Quellenliste führt weiter.'],
    reducedMotion:
      'Die Vorschau erscheint ohne Einblendung, die Quellenliste springt zum Eintrag, statt sanft zu scrollen, und Hervorhebungen wechseln sofort. Hover, Fokus und Aktivieren verhalten sich gleich.',
  },
  useCases: [
    { context: 'Richtlinien-Assistent', example: 'Eine Antwort zu Reiseregeln, die die Abschnitte einer internen Richtlinie angibt.' },
    { context: 'Recherche-Zusammenfassung', example: 'Ein Absatz, in dem jedes Ergebnis auf das Dokument verweist, aus dem es stammt.' },
    { context: 'Kundensupport', example: 'Antwortvorschläge, die die Artikel der Wissensdatenbank angeben, auf denen sie beruhen.' },
  ],
  interpretationNote:
    '„Inline Citations“ ist der gängige Produktbegriff für nummerierte Quellenmarkierungen in generierten Antworten. Die Quellen in dieser Demo sind fiktive interne Dokumente, die für die Demo geschrieben wurden.',
}

function implementation(_config: InlineCitationsConfig): ReturnType<DocsTranslation<InlineCitationsConfig>['implementation']> {
  return {
    react: {
      explanation: 'Sätze mit Quellen-IDs, zugängliche Chips, eine hoverbare Vorschau und ein Sprung, der nur die Quellenliste scrollt.',
      notes: [
        'Die Vorschau aus offsetLeft/offsetTop des Chips innerhalb eines Wrappers mit position: relative platzieren.',
        'Eine role="status"-Region verwenden, um den Sprung anzusagen, wenn er nicht anders erkennbar ist.',
      ],
    },
    css: {
      explanation: 'Ein Chip, der die Zielgröße von 24 × 24 px erfüllt, und die Hervorhebungen.',
    },
  }
}

function prompt(config: InlineCitationsConfig): string {
  const { hideDelay, highlightSentence } = config
  return `Implementiere Quellenangaben im Text (Inline Citations) für eine KI-Antwort in React + TypeScript.

Inhalt
- Die Antwort hat vier Sätze. Hinter jedem Satz steht ein nummerierter Quellen-Chip. Eine Quellenliste darunter verwendet dieselben Nummern und zeigt Dokumentname (zum Beispiel „Northwind-Reiserichtlinie · Abschnitt 4.2“), Titel und Auszug. Fiktive interne Dokumente verwenden.

Verhalten
- Hovern oder Fokussieren eines Chips öffnet unterhalb des Chips eine Vorschau (Titel, Dokument, Auszug)${highlightSentence ? ' und hebt den belegten Satz hervor' : ''}. Die Vorschau bleibt offen, solange der Zeiger darauf ist (Schließen nach ${hideDelay} ms), und Esc schließt sie.
- Aktivieren eines Chips (Klick, Enter oder Leertaste) scrollt die Quellenliste zum passenden Eintrag (nicht die Seite), hebt ihn hervor und setzt mit focus({ preventScroll: true }) den Fokus darauf.

Barrierefreiheit
- Chips sind <button>-Elemente mit Namen wie „Quelle 2: Northwind-Reiserichtlinie · Abschnitt 5.1“, mindestens 24 × 24 px groß und mit sichtbarem Fokus.
- Die offene Vorschau per aria-describedby mit ihrem Chip verknüpfen (role="tooltip"). Hervorhebungen sind nicht das einzige Signal: Der aktive Chip ändert seine Füllung, und die Quellen wiederholen die Nummern.
- Die scrollbare Quellenliste ist per Tastatur fokussierbar. Den Sprung mit einer höflichen (polite) Statusmeldung ansagen.
- Bei prefers-reduced-motion: reduce Einblendungen weglassen und sofort zur Quelle springen.

Zu vermeidende einfache Variante: eine schlichte Liste von Links am Ende der Antwort ohne Zuordnung von Aussagen zu Quellen.`
}

export { documentation, implementation, prompt }
