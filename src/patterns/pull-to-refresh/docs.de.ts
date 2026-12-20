import type { DocsTranslation } from '@/registry/localize'
import type { PullToRefreshConfig } from './index'

const documentation: DocsTranslation<PullToRefreshConfig>['documentation'] = {
  overview: {
    whatItIs:
      'Mit Pull to Refresh lässt sich eine scrollende Liste neu laden, indem man sie über ihren oberen Rand nach unten zieht. Eine Anzeige folgt dem Ziehen und ändert sich, sobald es weit genug ist, um zu zählen; wird jenseits dieses Punkts losgelassen, startet das Laden, und neue Inhalte werden oben eingefügt.',
    howItWorks:
      'Beginnt ein Ziehen, während die Liste bereits ganz nach oben gescrollt ist, ist jede weitere Bewegung nach unten kein Scrollen mehr, sondern ein Ziehen. Der Inhalt wird um einen gedämpften Anteil der Fingerstrecke verschoben, sodass er sich umso weniger bewegt, je weiter der Finger geht. Beim Überschreiten einer Schwelle ändert sich die Anzeige (der Pfeil dreht sich um, und der Text lautet „Zum Aktualisieren loslassen“). Wird jenseits der Schwelle losgelassen, bleibt die Liste während des Ladens bei einem Halteversatz stehen; vor der Schwelle federt sie zurück, und nichts passiert.',
    trigger: 'Ein Ziehen nach unten per Touch (oder Zeiger), das bei Scrollposition 0 beginnt.',
    whyUseful:
      'Es bietet einen naheliegenden, daumenfreundlichen Weg, in einem Feed frische Daten anzufordern, und die wechselnde Anzeige zeigt, wann Loslassen etwas bewirkt. Es ist eine Abkürzung, nie der einzige Weg: Ein sichtbarer Button zum Aktualisieren dient Nutzern von Maus, Tastatur und assistiven Technologien.',
    userExperience:
      'Die Liste fühlt sich an, als hinge sie am Finger, und drückt zunehmend dagegen. Die Anzeige bestätigt den Auslösepunkt, der Ladezustand bleibt sichtbar, solange er andauert, und die neuen Einträge erscheinen dort, wo der Blick ohnehin ist: oben.',
    commonlyUsed: ['Social-Media- und Nachrichten-Feeds', 'E-Mail- und Nachrichtenlisten', 'Aktivitäts- und Benachrichtigungslisten', 'Statuslisten für Bestellungen oder Tickets'],
  },
  technical: {
    animationProperties: ['transform: translateY (Versatz des Inhalts)', 'height und opacity (Anzeige)', 'transform: rotate (Pfeil)', 'height (Aufdecken neuer Zeilen)'],
    implementationTechniques: [
      'Pointer Events: bei pointerdown nur scharf schalten, wenn scrollTop 0 ist; das Ziehen beginnen, wenn die erste Bewegung nach unten geht; den Zeiger mit Pointer Capture festhalten',
      'Gedämpfte Umrechnung offset = (1 − 1 / (x·c / d + 1)) · d, mit x als Fingerstrecke, c als Widerstand und d als maximalem Ziehweg',
      'Eine Schwelle für den Versatz (nicht für die Fingerstrecke) entscheidet zwischen „bereit“ und „zurückfedern“',
      'Ein nicht passiver touchmove-Listener am Listenelement ruft preventDefault nur auf, solange ein Ziehen aktiv ist, damit der Browser nicht gleichzeitig scrollt oder selbst zieht',
      'overscroll-behavior-y: contain am Scroll-Container verhindert, dass Scroll-Chaining und die eigenen Overscroll-Effekte des Browsers mit der eigenen Anzeige konkurrieren',
      'touch-action: pan-y lässt normales vertikales Scrollen für alle anderen Gesten funktionieren',
    ],
    suggestedTiming: 'Zurückfedern oder Zusammenklappen 300 – 400 ms; den Ladezustand lange genug sichtbar halten, damit er wahrgenommen wird. Umdrehen des Pfeils in der Anzeige etwa 200 ms.',
    suggestedEasing: 'ease-out (abbremsend) für die Rückkehr; ein Überschwingen ist nicht nötig.',
    performance: ['Beim Ziehen ändert sich nur transform; das DOM ist klein. Nicht bei jeder Bewegung das Layout lesen: scrollTop einmal zu Beginn der Geste prüfen.'],
    accessibility: [
      'Eine Ziehgeste ist eine Ziehbewegung: eine Alternative anbieten, die sich mit einem einzelnen Zeiger ohne Ziehen bedienen lässt. WCAG 2.2 SC 2.5.7 (Dragging Movements) ist relevant; hier hat die Kopfzeile einen Button zum Aktualisieren mit dem zugänglichen Namen „Feed aktualisieren“.',
      'Das Ergebnis in einer höflichen Live-Region ansagen („Feed aktualisiert. 3 neue Beiträge.“) und den Ladezustand als busy kennzeichnen.',
      'Für assistive Technologien ist die Anzeige dekorativ; „bereit“ nicht allein über die Bewegung signalisieren: Auch der Text ändert sich.',
      'Der Scroll-Container ist fokussierbar, damit Tastaturnutzer ihn scrollen können; die Demo gibt keine Garantie für die Konformität zur Barrierefreiheit.',
    ],
    compatibility: [
      'overscroll-behavior per Feature-Erkennung prüfen; wo es nicht unterstützt wird, wendet der Browser womöglich weiterhin sein eigenes Overscroll- oder Pull-to-Refresh-Verhalten an, und die eigene Geste kann damit konkurrieren.',
      'Manche Browser bieten auf Seitenebene ein eigenes Pull to Refresh an. Overscroll an der Liste einzudämmen ist der Weg, dort die Kontrolle über die Geste zu behalten.',
    ],
  },
  bestPractices: {
    whenToUse: [
      'Listen, deren Inhalt sich auf dem Server ändert, während sie betrachtet werden',
      'Touch-first-Feeds und -Posteingänge',
      'Überall, wo manuelles Neuladen ein häufiger Wunsch ist',
    ],
    whenNotToUse: ['Inhalte, die sich selbst in Echtzeit aktualisieren', 'Reine Desktop-Apps, in denen ein Button oder Tastenkürzel zum Aktualisieren genügt', 'Listen, bei denen es nichts neu zu laden gibt'],
    recommendedBehavior: [
      'Immer zusätzlich einen sichtbaren Button oder eine Menüaktion anbieten',
      'Widerstand leisten: Je weiter gezogen wird, desto weniger bewegt sich der Inhalt',
      'Die Anzeige am Auslösepunkt ändern und sagen, was Loslassen bewirkt',
      'Die Liste während des Ladens bei einem Halteversatz halten und neue Inhalte dann oben einfügen',
      'Bei zu frühem Loslassen zurückfedern',
    ],
    commonMistakes: [
      'Nur die Geste unterstützen, ohne zugängliche Alternative',
      'Das Pull to Refresh des Browsers und das eigene gleichzeitig auslösen lassen',
      'Keine Ladeanzeige nach dem Loslassen',
      'Eine so kleine Schwelle, dass sie beim Zurückscrollen nach oben versehentlich auslöst',
    ],
    mobile: ['Für Touch gedacht. Das Ziehen darf das Hochscrollen der Liste nicht stören, und ein Ziehen darf nur beginnen, wenn die Liste ganz oben ist.'],
    reducedMotion:
      'Bei reduzierter Bewegung folgt der Inhalt weiterhin einem aktiven Ziehen (das ist direkte Manipulation), aber der Pfeil dreht sich nicht mehr (Text und ein Häkchen-Symbol zeigen die Bereitschaft an), es gibt keine Animation beim Zurückfedern, und neue Einträge erscheinen sofort.',
  },
  useCases: [
    { context: 'Feeds', example: 'Die neuesten Beiträge über den aktuellen laden.' },
    { context: 'E-Mail', example: 'Bei Bedarf nach neuen Nachrichten suchen.' },
    { context: 'Sendungsverfolgung', example: 'Eine Liste mit Lieferstatus aktualisieren.' },
  ],
}

function implementation(_config: PullToRefreshConfig): ReturnType<DocsTranslation<PullToRefreshConfig>['implementation']> {
  return {
    react: {
      explanation: 'Eine Ziehgeste an einem Scroll-Container mit Widerstand, einer Schwelle und einem sichtbaren Button zum Aktualisieren.',
      notes: ['Statustext mit aria-live und aria-busy während des Ladens ergänzen.', 'Den Übergang bei prefers-reduced-motion weglassen.'],
    },
    css: {
      explanation: 'Overscroll an der Liste eindämmen, damit die eigenen Effekte des Browsers nicht mit der eigenen Geste konkurrieren.',
    },
  }
}

/** Decimal comma for numbers in German running text. */
const num = (value: number) => String(value).replace('.', ',')

function prompt(config: PullToRefreshConfig): string {
  return `Baue einen Feed mit Pull to Refresh in React und TypeScript.

Layout: eine Karte in Handygröße mit einer Kopfzeile („Team-Feed“ und ein sichtbarer Icon-Button zum Aktualisieren mit dem Namen „Feed aktualisieren“) und einer scrollbaren Liste in einem eigenen overflow-y-Container mit overscroll-behavior-y: contain und touch-action: pan-y.

Geste: Bei pointerdown nur scharf schalten, wenn scrollTop 0 ist. Geht die Bewegung nach unten, den Zeiger mit Pointer Capture festhalten und die Liste um einen gedämpften Versatz (1 − 1 / (x·${num(config.resistance)} / 150 + 1)) · 150 verschieben, sodass sie dem Finger mit zunehmendem Widerstand folgt. Ein nicht passiver touchmove-Listener an der Liste ruft preventDefault nur während eines aktiven Ziehens auf. Die Anzeige liegt hinter der Liste, ihre Höhe entspricht dem Versatz, mit einem Pfeil, der sich umdreht, und einem Text, der von „Zum Aktualisieren ziehen“ zu „Zum Aktualisieren loslassen“ wechselt, sobald der Versatz ${config.threshold} px erreicht.

Loslassen: Unterhalb der Schwelle auf 0 zurückfedern (etwa 320 ms, ease-out) und nichts tun. An oder jenseits der Schwelle bei etwa ${Math.min(config.threshold, 56)} px mit einem Spinner und „Wird aktualisiert…“ halten, etwa ${config.loadMs} ms laden und dann 3 neue Beiträge oben einfügen, während die Anzeige zusammenklappt.

Barrierefreiheit: Der Button zum Aktualisieren macht dasselbe ohne Geste; „Feed aktualisiert. 3 neue Beiträge.“ in einer höflichen Live-Region ansagen; Bewegung nicht zum einzigen Signal machen. Reduzierte Bewegung: das Folgen beim Ziehen beibehalten, die Drehung des Pfeils und das Zurückfedern weglassen, Einträge sofort einfügen. Kein konkurrierendes Pull to Refresh des Browsers: overscroll-behavior verwenden. Nur Design-Tokens verwenden.`
}

export { documentation, implementation, prompt }
