import type { DocsTranslation } from '@/registry/localize'
import type { HoverCardConfig } from './index'

const documentation: DocsTranslation<HoverCardConfig>['documentation'] = {
  overview: {
    whatItIs:
      'Eine Hover Card ist eine schwebende Vorschau dessen, worauf ein Link verweist: ein Profil hinter einer @Erwähnung, ein Repository hinter einem Namen, eine Seite hinter einer URL. Anders als ein Tooltip kann sie strukturierte Inhalte enthalten (einen Avatar, eine Kurzbiografie, Zahlen, einen Button); anders als ein Popover öffnet sie sich bei Hover oder Fokus statt per Klick.',
    howItWorks:
      'Ruht der Zeiger für die Dauer der Öffnungsverzögerung auf einem Auslöser, wird eine gemeinsame Karte darunter (oder darüber) positioniert. Bewegt sich der Zeiger weg, startet eine Schließverzögerung, und eine transparente Brücke zwischen Auslöser und Karte zählt als Teil der Karte, sodass der Zeiger hineinwandern kann, ohne dass sie sich schließt. Das Betreten der Karte bricht das Schließen ab; das Verlassen startet es erneut. Fährt der Zeiger über einen Namen, ohne zu verweilen, passiert nichts, weil der Öffnungs-Timer beim Verlassen abgebrochen wird. Tastaturfokus auf dem Link öffnet die Karte sofort, Tab wechselt zu ihren Bedienelementen, und Esc schließt sie.',
    trigger: 'Zeiger ruht auf einem Link oder Avatar, oder Tastaturfokus auf dem Link.',
    whyUseful:
      'Sie bietet Kontext genau dann, wenn sich Lesende fragen „Wer ist das?“, ohne Seitenwechsel oder Klick und ohne dauerhafte Unordnung.',
    userExperience:
      'Ruht der Zeiger auf einem Namen, erscheint eine Karte mit kurzer Biografie und einem Button „Folgen“. Wechselt er hinein, bleibt sie; bewegt er sich weg, verschwindet sie. Selbst wenn der Zeiger über einen Absatz voller Namen streicht, bleibt alles ruhig.',
    commonlyUsed: [
      'Nutzererwähnungen und Avatare in Kommentaren, Chats und Issue-Trackern',
      'Linkvorschauen für Repositorys, Issues oder Dokumente',
      'Vorschauen von Zitaten oder Quellen',
      'Produkt- und Ortsvorschauen in Listen',
    ],
  },
  technical: {
    animationProperties: ['opacity (etwa 100 – 150 ms)', 'transform: translate() zur Positionierung', 'visibility (nach dem Ausblenden umgeschaltet)'],
    implementationTechniques: [
      'Eine gemeinsame Karte, positioniert aus dem Rechteck des aktiven Auslösers; sie klappt über den Auslöser, wenn darunter kein Platz ist, und wird an den horizontalen Rändern des Containers begrenzt.',
      'Ein Timer für die Öffnungsverzögerung, der beim Pointer-Enter startet und beim Pointer-Leave abgebrochen wird, sodass ein vorbeifahrender Zeiger nichts öffnet.',
      'Ein Timer für die Schließverzögerung, der beim Verlassen von Auslöser oder Karte startet und beim Betreten eines der beiden abgebrochen wird.',
      'Eine Hover-Brücke: transparenter Innenabstand zwischen Auslöser und Karte, der zur Trefferfläche der Karte gehört.',
      'Fokusbehandlung: Fokus auf einem Link öffnet die Karte sofort, Tab vom Link aus wechselt zum ersten Bedienelement der Karte, Blur plant das Schließen ein, und Esc schließt sie.',
      'Timer, die auf der Uhr der Demo laufen, damit Wiedergabegeschwindigkeit und Pause gelten.',
    ],
    suggestedTiming: 'Öffnungsverzögerung etwa 300 – 700 ms, Schließverzögerung etwa 150 – 300 ms, Überblendung 100 – 150 ms.',
    suggestedEasing: 'Eine kurze lineare Überblendung; keine große Bewegung, weil die Karte nicht vom Text ablenken soll.',
    performance: [
      'Ein einziges Kartenelement wird für alle Auslöser wiederverwendet, sodass das DOM klein bleibt, egal wie viele Erwähnungen es gibt.',
      'Nur opacity und transform ändern sich; die Position wird einmal pro Öffnen gemessen.',
      'Den Inhalt der Vorschau verzögert laden oder rendern, idealerweise schon beim Start des Öffnungs-Timers.',
    ],
    accessibility: [
      'WCAG 1.4.13 Content on Hover or Focus: Die Karte muss schließbar (Esc), hoverbar (der Zeiger kann auf sie wechseln) und beständig sein (sie bleibt, bis sie geschlossen wird oder nicht mehr relevant ist).',
      'Wichtige Informationen nie nur in der Karte verstecken: Name und Kontext sind auf der Seite sichtbar, die Karte ergänzt Details.',
      'Der Auslöser ist ein echter Link (ein Anker mit href), damit er fokussierbar ist und als Link angesagt wird; die Karte öffnet sich auch bei Tastaturfokus.',
      'Die Karte ist per Tastatur erreichbar (Tab vom Link aus wechselt zu ihren Bedienelementen), und ihre Bedienelemente haben sichtbare Fokusindikatoren und zugängliche Namen.',
      'Touch-Geräte kennen kein Hovern: Der Link muss trotzdem an ein sinnvolles Ziel führen, etwa zum vollständigen Profil.',
      'Ergebnisse von Aktionen in der Karte (zum Beispiel „Du folgst jetzt Priya Nair“) über eine Live-Region mit aria-live="polite" ansagen.',
    ],
    compatibility: [
      'Pointer Events sind breit implementiert. In der Produktion setTimeout für die Verzögerungen verwenden oder eine Headless-Komponente wie die Hover Card von Radix UI, die dieselben Verzögerungen und dasselbe Schließen umsetzt.',
    ],
  },
  bestPractices: {
    whenToUse: ['Ergänzender Kontext für Links, Erwähnungen und Avatare', 'Inhalte, die schön zu haben, aber zum Weitermachen nicht nötig sind', 'Desktop-Oberflächen mit präzisem Zeiger'],
    whenNotToUse: [
      'Wichtige Informationen oder Hauptaktionen (auf die Seite selbst setzen)',
      'Touch-first-Produkte, in denen es kein Hovern gibt',
      'Reine Beschriftungen (einen Tooltip verwenden)',
      'Inhalte, die nur per Klick erreichbar sein sollen (ein Popover verwenden)',
    ],
    recommendedBehavior: [
      'Eine Öffnungsverzögerung von einigen hundert Millisekunden verwenden, damit ein vorbeifahrender Zeiger nichts öffnet',
      'Eine Schließverzögerung und eine Hover-Brücke verwenden, damit der Zeiger die Karte erreichen kann',
      'Bei Tastaturfokus öffnen und mit Esc schließen',
      'Den Inhalt der Karte kurz halten; auf die vollständige Seite verlinken',
      'Den Auslöser als normalen Link mit echtem Ziel belassen',
    ],
    commonMistakes: [
      'Sofort beim Betreten öffnen und sofort beim Verlassen schließen, sodass Karten flackern, während der Zeiger über eine Reihe von Namen fährt',
      'Eine Lücke zwischen Auslöser und Karte, die die Karte schließt, bevor der Zeiger ankommt',
      'Karten nur für Hover, die Tastaturnutzer nicht öffnen können',
      'Karten, die den Auslöser oder den gerade gelesenen Text verdecken',
      'Die einzige Kopie wichtiger Informationen in die Karte legen',
    ],
    mobile: ['Nicht vom Hovern abhängen. Ein Tippen auf den Link sollte zum vollständigen Inhalt führen (oder ein Sheet öffnen), und auf Touch-Geräten kann die Karte einfach nicht erscheinen.'],
    reducedMotion:
      'Bei reduzierter Bewegung wird die Karte nur 100 ms lang überblendet. Verzögerungen, Brücke, Fokusverhalten und die Behandlung von Esc bleiben unverändert; es gibt keine Bewegung, die entfallen müsste.',
  },
  useCases: [
    { context: 'Kommentar-Threads', example: 'Eine Profilkarte mit Biografie, Zahlen und einem Button „Folgen“ für @Erwähnungen und Avatare, wie in dieser Demo.' },
    { context: 'Issue-Tracker', example: 'Eine Vorschau eines verlinkten Issues (Titel, Status, zuständige Person) innerhalb einer Beschreibung.' },
    { context: 'Dokumentation und Artikel', example: 'Eine Zusammenfassung einer zitierten Quelle oder verlinkten Seite.' },
  ],
}

function implementation(config: HoverCardConfig): ReturnType<DocsTranslation<HoverCardConfig>['implementation']> {
  return {
    react: {
      explanation:
        'Ein Hover-Card-Hook für eine Liste von Auslösern, die sich eine Karte teilen. Der Öffnungs-Timer wird abgebrochen, wenn der Zeiger den Auslöser verlässt, der Schließ-Timer, wenn er Auslöser oder Karte betritt. Die Positionierung ist der Kürze halber weggelassen (den Auslöser mit getBoundingClientRect messen und die Karte darunter platzieren).',
      notes: [
        'suppressed.current zurücksetzen, wenn der Zeiger den Auslöser verlässt oder der Fokus wandert.',
        'Tab vom Auslöser aus den Fokus in die Karte setzen lassen (auf ihr erstes Bedienelement) und Tab vom letzten Bedienelement der Karte nach dem Auslöser fortsetzen lassen.',
        'Für die Produktion die HoverCard von Radix UI in Betracht ziehen, die diese Verzögerungen, das Schließen und die Positionierung bereitstellt.',
      ],
    },
    css: {
      explanation: `Die Karte, ihre Überblendung und ${config.bridge ? 'die Hover-Brücke' : 'eine einfache Lücke (keine Brücke; nur die Schließverzögerung hilft dem Zeiger hinüber)'}.`,
    },
  }
}

function prompt(config: HoverCardConfig): string {
  return `Implementiere eine barrierefreie Hover Card für Nutzererwähnungen in einem Kommentar-Thread („Onboarding v2 · Design-Review“ mit drei Kommentaren).

Auslöser: Die Namen der Verfassenden und die @Erwähnungen sind echte Links (Anker mit href; Klicks werden in der Demo verhindert), und die Avatare sind reine Zeiger-Auslöser, die den Namenslink doppeln. Ein gemeinsames Kartenelement wird für alle wiederverwendet.

Zeigerverhalten: Ruht der Zeiger ${config.openDelay} ms auf einem Auslöser, öffnet sich die Karte darunter (nach oben klappen, wenn kein Platz ist, und innerhalb des Containers halten). Wer den Auslöser vor Ablauf der Verzögerung verlässt, öffnet nichts. Das Verlassen von Auslöser oder Karte startet eine Schließverzögerung von ${config.closeDelay} ms, die beim Betreten eines der beiden abgebrochen wird. ${config.bridge ? 'Eine transparente Brücke von 8 px zwischen Auslöser und Karte gehört zur Karte, sodass der Zeiger hineinwandern kann.' : 'Es gibt keine Brücke: Nur die Schließverzögerung lässt den Zeiger die Lücke überqueren.'} Die Karte zeigt einen Avatar mit Initialen, Namen, @Handle, eine Kurzbiografie, die Zahl der Follower und der gefolgten Konten, Rolle und Ort sowie einen Button „Folgen“ / „Folge ich“, der die Follower-Zahl aktualisiert und das Ergebnis über eine Live-Region mit aria-live="polite" ansagt.

Tastatur: Fokus auf einem Link öffnet die Karte sofort; Tab vom Link aus wechselt zum Button „Folgen“ in der Karte, und Tab von dort geht zum nächsten Link weiter; Esc schließt die Karte (und gibt den Fokus an den Link zurück, wenn er in der Karte war), und sie bleibt geschlossen, bis Zeiger oder Fokus den Auslöser verlassen und erneut erreichen. WCAG 1.4.13: Die Karte ist schließbar, hoverbar und beständig. Wichtige Informationen nie nur in die Karte legen.

Bewegung: über 140 ms einblenden (100 ms bei prefers-reduced-motion); keine Bewegung über die Positionierung hinaus.

Erwartetes Ergebnis: kein Flackern, während der Zeiger über Namen streicht, eine Karte, die sich immer erreichen lässt, und dieselbe Vorschau für Tastaturnutzer.`
}

export { documentation, implementation, prompt }
