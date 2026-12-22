import type { DocsTranslation } from '@/registry/localize'
import type { TooltipConfig } from './index'

const documentation: DocsTranslation<TooltipConfig>['documentation'] = {
  overview: {
    whatItIs:
      'Ein Tooltip ist eine kurze, nicht interaktive Textbeschriftung, die zu einem Bedienelement gehört. Er ist der übliche Weg, reine Icon-Buttons zu benennen und ein Tastenkürzel zu zeigen, ohne Platz für eine sichtbare Beschriftung zu verbrauchen.',
    howItWorks:
      'Ruht der Zeiger auf einem Bedienelement, startet eine Öffnungsverzögerung; ist sie abgelaufen, erscheint der Tooltip neben dem Element. Solange ein Tooltip offen ist (und für ein kurzes Zeitfenster nach seinem Schließen), zeigt ein benachbartes Element seinen Tooltip sofort, sodass sich das Absuchen einer Symbolleiste flüssig anfühlt. Wechselt der Zeiger vom Element auf den Tooltip, bleibt dieser offen, weil eine kurze Schließverzögerung und eine transparente Brücke die Lücke abdecken. Tastaturfokus zeigt den Tooltip sofort, und Esc schließt ihn, ohne den Fokus zu verschieben. Drücken des Elements blendet ihn aus. Solange der Tooltip sichtbar ist, verweist das Element mit aria-describedby auf ihn.',
    trigger: 'Zeiger ruht auf einem Bedienelement (nach der Öffnungsverzögerung) oder Tastaturfokus erreicht es (sofort).',
    whyUseful:
      'Er macht kompakte Icon-Bedienelemente zu beschrifteten für alle, die unsicher sind, was ein Icon bedeutet, und kann Tastenkürzel zeigen – alles, ohne die Oberfläche zu überladen.',
    userExperience:
      'Nichts blitzt auf, solange der Zeiger nur vorbeistreift. Ruht er auf einem Button, erscheint dessen Name; gleitet er die Symbolleiste entlang, folgt jeder Name ohne Verzögerung; wer mit Tab hindurchgeht, sieht dieselben Beschriftungen.',
    commonlyUsed: [
      'Icon-Symbolleisten in Editoren und Design-Tools',
      'Reine Icon-Buttons in Navigationsleisten und Tabellenzeilen',
      'Gekürzter Text, dessen vollständiger Wert gebraucht wird (als Ergänzung, nicht als einzige Quelle)',
      'Hinweise auf Tastenkürzel',
    ],
  },
  technical: {
    animationProperties: ['opacity (etwa 100 – 120 ms)', 'transform: translate(), um zwischen benachbarten Bedienelementen zu gleiten', 'visibility (nach dem Ausblenden umgeschaltet)'],
    implementationTechniques: [
      'Ein gemeinsames Tooltip-Element, das aus dem Rechteck des Auslösers positioniert und per transform verschoben wird.',
      'Ein Timer für die Öffnungsverzögerung, der beim Pointer-Enter startet und beim Verlassen abgebrochen wird; ein Zeitfenster ohne Verzögerung, das den Timer kurz nach einem geöffneten Tooltip umgeht.',
      'Eine Schließverzögerung plus eine transparente „Brücke“ aus Innenabstand zwischen Bedienelement und Tooltip, damit der Zeiger den Tooltip erreichen kann (hoverbarer Inhalt).',
      'Focus- und Blur-Handler zeigen und verbergen den Tooltip für Tastaturnutzer sofort; Esc schließt ihn; Pointer-Down auf dem Bedienelement blendet ihn aus.',
      'role="tooltip" an der Blase und aria-describedby am Bedienelement, solange er angezeigt wird; das Bedienelement behält seinen eigenen zugänglichen Namen (bei Icon-Buttons ein aria-label).',
      'Timer, die auf der Uhr der Demo laufen, damit Wiedergabegeschwindigkeit und Pause auch für die Verzögerungen gelten.',
    ],
    suggestedTiming: 'Öffnungsverzögerung etwa 500 – 700 ms für Zeiger, 0 ms für Tastaturfokus; Zeitfenster ohne Verzögerung 200 – 400 ms; Schließverzögerung 100 – 200 ms; Überblendung 100 – 150 ms.',
    suggestedEasing: 'Eine kurze lineare Überblendung; für das Gleiten zwischen Bedienelementen eine abbremsende Kurve wie cubic-bezier(0.22, 1, 0.36, 1).',
    performance: [
      'Ein einziges Tooltip-Element wird wiederverwendet, sodass das DOM klein bleibt, egal wie viele Bedienelemente es gibt.',
      'Nur opacity und transform ändern sich.',
      'Den Auslöser einmal messen, wenn der Tooltip erscheint, nicht bei jeder Zeigerbewegung.',
    ],
    accessibility: [
      'WCAG 1.4.13 Content on Hover or Focus verlangt, dass zusätzlicher Inhalt schließbar (Esc), hoverbar (der Zeiger kann darauf wechseln) und beständig ist (er bleibt, bis er geschlossen wird oder nicht mehr relevant ist).',
      'Reine Icon-Bedienelemente brauchen einen eigenen zugänglichen Namen (aria-label); der Tooltip ergänzt ihn und darf nicht die einzige Quelle des Namens sein. Eine sichtbare Beschriftung gehört in den zugänglichen Namen (Label in Name).',
      'Der Tooltip erscheint bei Tastaturfokus ebenso wie beim Hovern und wird über role="tooltip" und aria-describedby bereitgestellt.',
      'Tooltips enthalten nur Text: Interaktive Inhalte gehören in ein Popover oder eine Hover-Card.',
      'Touch-Geräte kennen kein Hovern; wichtige Informationen dürfen nicht in einem Tooltip versteckt werden.',
      'Das native title-Attribut ist kein Ersatz: In den meisten Browsern erscheint es nicht bei Tastaturfokus, lässt sich nicht gestalten und hat eine vom Browser bestimmte Verzögerung.',
    ],
    compatibility: [
      'Pointer Events sind breit implementiert. Die Timer der Demo laufen auf der Demo-Uhr; in der Produktion setTimeout verwenden (oder eine Headless-Bibliothek wie Radix UI oder React Aria, die Verzögerung und Zeitfenster ohne Verzögerung bereits umsetzen).',
    ],
  },
  bestPractices: {
    whenToUse: ['Reine Icon-Bedienelemente benennen', 'Tastenkürzel zeigen', 'Kurze ergänzende Hinweise, die zum Erledigen einer Aufgabe nicht nötig sind'],
    whenNotToUse: [
      'Wichtige Anweisungen, Fehlermeldungen oder Hilfetexte (inline anzeigen)',
      'Interaktive Inhalte oder lange Texte (ein Popover oder eine Hover-Card verwenden)',
      'Touch-first-Oberflächen, in denen es kein Hovern gibt',
      'Bedienelemente, die bereits eine sichtbare Textbeschriftung mit derselben Aussage haben',
    ],
    recommendedBehavior: [
      'Beim Hovern nach kurzer Verzögerung und bei Tastaturfokus sofort anzeigen',
      'Die Verzögerung für benachbarte Bedienelemente überspringen, kurz nachdem ein Tooltip angezeigt wurde',
      'Offen halten, solange der Zeiger auf dem Bedienelement oder dem Tooltip ist',
      'Mit Esc und beim Drücken des Bedienelements schließen',
      'Den Text auf wenige Wörter beschränken',
    ],
    commonMistakes: [
      'Tooltips bei jeder Mausbewegung sofort zeigen, sodass sie flackern, während der Zeiger über eine Symbolleiste fährt',
      'Tooltips, die verschwinden, wenn sich der Zeiger auf sie zubewegt',
      'Tooltips nur für die Maus, die bei Fokus nie erscheinen',
      'Sich für den einzigen zugänglichen Namen oder für wichtige Inhalte auf das title-Attribut verlassen',
      'Tooltips, die das Nachbarelement des gerade betrachteten Elements verdecken, sodass es nicht erreichbar ist',
    ],
    mobile: ['Sich auf Touch-Geräten nicht auf Tooltips verlassen. Sichtbare Beschriftungen verwenden, einen Hinweis bei langem Drücken nur als Zusatz.'],
    reducedMotion:
      'Bei reduzierter Bewegung wird der Tooltip nur 100 ms lang überblendet: kein Gleiten zwischen Bedienelementen. Die Verzögerungen, das Zeitfenster ohne Verzögerung, das Fokusverhalten und die Behandlung von Esc bleiben unverändert.',
  },
  useCases: [
    { context: 'Texteditoren', example: 'Buttons für Fett, Kursiv, Unterstrichen, Link, Liste und Code mit ihren Tastenkürzeln, wie in dieser Demo.' },
    { context: 'Navigationsleisten', example: 'Icons einer eingeklappten Seitenleiste, die den Namen des Ziels zeigen.' },
    { context: 'Datentabellen', example: 'Aktions-Icons in Tabellenzeilen wie Duplizieren und Archivieren.' },
  ],
  interpretationNote:
    'Die einfache Variante simuliert den nativen title-Tooltip des Browsers: Den echten zeichnet der Browser, daher unterscheiden sich Verzögerung und Aussehen zwischen Browsern und Systemen. Die simulierte Verzögerung von einer Sekunde und der schlichte Kasten sind illustrativ, keine Messwerte.',
}

function implementation(_config: TooltipConfig): ReturnType<DocsTranslation<TooltipConfig>['implementation']> {
  return {
    react: {
      explanation:
        'Eine Tooltip-Gruppe, die die Verzögerungslogik für alle Bedienelemente einer Symbolleiste übernimmt. Jedes Element meldet Pointer-Enter/-Leave und Focus/Blur an die Gruppe; die Gruppe entscheidet, wann der Tooltip erscheint.',
      notes: [
        'suppressed.current zurücksetzen, wenn der Zeiger das Bedienelement verlässt oder der Fokus wandert, damit der nächste Besuch den Tooltip wieder zeigen kann.',
        'Bibliotheken wie Radix UI Tooltip und React Aria setzen dasselbe Verhalten für Verzögerung, Zeitfenster ohne Verzögerung und Schließen um.',
      ],
    },
    css: {
      explanation: 'Die Blase, ihre Überblendung und die Brücke, die sie offen hält, während der Zeiger auf sie wechselt.',
    },
  }
}

function prompt(config: TooltipConfig): string {
  return `Implementiere ein barrierefreies Tooltip-System für eine Icon-Symbolleiste (Fett, Kursiv, Unterstrichen, Link einfügen, Aufzählung, Code), jeder Button mit einem aria-label und einem aria-pressed-Zustand.

Hover-Verhalten: Ruht der Zeiger ${config.openDelay} ms auf einem Button, erscheint ein Tooltip mit der Beschriftung und dem Tastenkürzel. Ist ein Tooltip offen, zeigt ein benachbarter Button seinen Tooltip sofort, und für ${config.skipDelay} ms nach dem Schließen eines Tooltips überspringt auch der nächste Button die Verzögerung; nach einer längeren Pause gilt die Verzögerung wieder. Das Verlassen eines Buttons startet eine Schließverzögerung von ${config.closeDelay} ms; der Tooltip hat eine transparente Brücke zum Button und bleibt offen, solange der Zeiger darauf ist (WCAG 1.4.13: hoverable). Das Drücken eines Buttons blendet seinen Tooltip aus.

Tastatur: Die Symbolleiste nutzt einen Roving Tabindex mit ArrowLeft, ArrowRight, Home und End. Tastaturfokus zeigt den Tooltip sofort; Esc schließt ihn, ohne den Fokus zu verschieben, und er erscheint erst wieder, wenn Zeiger oder Fokus den Button verlassen und erneut erreichen.

Semantik: ein gemeinsames Element mit role="tooltip", ${config.side === 'bottom' ? 'unterhalb' : 'oberhalb'} des Buttons positioniert (auf die andere Seite wechseln, wenn kein Platz ist, und innerhalb des Containers halten) und per transform verschoben; der aktive Button verweist mit aria-describedby darauf. Der Tooltip enthält nur Text.

Bewegung: über 120 ms einblenden und über 130 ms zwischen benachbarten Buttons gleiten; bei prefers-reduced-motion eine Überblendung von 100 ms und kein Gleiten.

Erwartetes Ergebnis: Tooltips blitzen nie auf, während der Zeiger über die Symbolleiste fährt, erscheinen beim Wechsel zwischen Nachbarn sofort und stehen auch Tastaturnutzern zur Verfügung.`
}

export { documentation, implementation, prompt }
