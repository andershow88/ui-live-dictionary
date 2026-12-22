import type { DocsTranslation } from '@/registry/localize'
import type { StickyNavigationConfig } from './index'

const documentation: DocsTranslation<StickyNavigationConfig>['documentation'] = {
  overview: {
    whatItIs:
      'Eine Sticky-Navigation hält einen Header oder eine Navigationsleiste in Reichweite, während der Inhalt darunter scrollt. Varianten passen die Leiste an das Scrollen an: Sie kann fest stehen bleiben, sich beim Lesen nach unten ausblenden, beim Scrollen nach oben zurückkehren, nach kurzem Scrollen schrumpfen oder durchscheinend werden, sodass der Inhalt durchschimmert.',
    howItWorks:
      'Die Leiste nutzt position: sticky mit top: 0 innerhalb des Scroll-Containers, sodass der Browser sie ganz ohne Skript angeheftet hält. Die Verhaltensvarianten ergänzen einen kleinen Scroll-Handler: Er misst den Scrollversatz, summiert die Bewegung in der aktuellen Richtung und reagiert erst, wenn die summierte Strecke einen Schwellenwert überschreitet, damit winziges Zittern und das Nachfedern des Trackpads die Leiste nicht umschalten. „Beim Scrollen nach unten ausblenden“ blendet die Leiste aus und bringt sie erst am Anfang des Inhalts zurück; „Beim Scrollen nach oben einblenden“ (oft Headroom genannt) holt sie zusätzlich beim ersten Scrollen nach oben zurück. „Verkleinert“ reduziert nach einem Scrollversatz die sichtbare Höhe der Leiste, ohne die Layout-Box zu ändern, sodass der Inhalt nicht springt. „Durchscheinend“ blendet den Hintergrund ein und wendet backdrop-filter an, sobald Inhalt darunter hindurchläuft.',
    trigger: 'Scrollversatz und Scrollrichtung des Inhaltsbereichs.',
    whyUseful:
      'Eine Navigation, die immer in Reichweite ist, erspart den langen Weg zurück nach oben, während automatisch ausblendende Varianten auf kleinen Viewports dem Inhalt Platz zurückgeben.',
    userExperience:
      'Die Leiste wirkt wie ein stabiler Rahmen um den Inhalt. Ausblendende Varianten lassen das Lesen großzügiger wirken und reagieren auf die Absicht: Eine Bewegung nach oben bedeutet meist „Ich will woandershin“.',
    commonlyUsed: ['Dokumentations- und Artikelseiten', 'Dashboards und Admin-Konsolen', 'Kategorieseiten im E-Commerce', 'Mobile Web-Apps mit knappem vertikalem Platz'],
  },
  technical: {
    animationProperties: ['transform: translate3d() zum Ausblenden', 'height oder scale zum Verkleinern', 'background-color, box-shadow und backdrop-filter für die Transparenz'],
    implementationTechniques: [
      'position: sticky; top: 0 an der Leiste innerhalb des Scroll-Containers (der nächste scrollende Vorfahr bildet den Bezugsrahmen für sticky)',
      'Richtungserkennung mit summiertem Delta und Zurücksetzen bei einem Richtungswechsel',
      'Ausblenden per transform am Sticky-Element, sodass sein Platz im Layout erhalten bleibt',
      'Verkleinern einer visuellen Ebene innerhalb eines Wrappers fester Höhe, um Layoutverschiebungen und Rückkopplungen mit dem Scrollen zu vermeiden',
      'backdrop-filter: blur() mit halbtransparentem Hintergrund für durchscheinende Leisten',
    ],
    suggestedTiming: '200 – 300 ms für die Übergänge beim Ausblenden, Einblenden und Verkleinern; eine Richtungsschwelle von 6 – 12 px.',
    suggestedEasing: 'Eine Ease-out-Kurve wie cubic-bezier(0.22, 1, 0.36, 1); die Leiste sollte zügig verschwinden und ankommen.',
    performance: [
      'Zum Ausblenden transform und opacity bevorzugen; top oder margin nicht animieren.',
      'Die Layouthöhe einer Sticky-Leiste nicht abhängig vom Scrollversatz ändern; das verschiebt den Inhalt und kann den Scroll-Handler erneut auslösen.',
      'Backdrop-Blur ist bei großen Leisten und auf leistungsschwachen Geräten vergleichsweise teuer; den Blur-Radius moderat halten und einen deckenden Fallback in Betracht ziehen.',
      'Der Scroll-Handler rechnet nur, aber Zustandsänderungen bedingt halten, damit React nicht bei jedem Scroll-Ereignis neu rendert.',
    ],
    accessibility: [
      'Ist die Leiste ausgeblendet, sie aus dem Accessibility-Tree und der Tab-Reihenfolge nehmen (visibility: hidden nach dem Übergang) und wieder einblenden, bevor die Tastatur hineinwechselt (wenn der Scrollbereich den Fokus erhält und bei Tab), denn eine ausgeblendete Leiste kann keinen Fokus annehmen.',
      'Eine Sticky-Leiste kann beim Tabben oder beim Folgen von Ankerlinks das fokussierte Element verdecken; scroll-padding-top (oder scroll-margin-top) in Höhe der Leiste verwenden.',
      'Wenn sich die Leiste ausblendet, einen sichtbaren Weg zur Navigation ohne Zurückscrollen anbieten, zum Beispiel einen Skip-Link oder ein Tastenkürzel.',
      'Durchscheinende Hintergründe für alle Inhalte, die darunter hindurchlaufen können, oberhalb der WCAG-Kontrastschwellen halten; Text über einem weichgezeichneten Hintergrund kann den Kontrast verfehlen.',
      'Bei prefers-reduced-motion: reduce die Gleitbewegung durch ein kurzes Überblenden oder einen sofortigen Wechsel ersetzen.',
    ],
    compatibility: [
      'position: sticky wird in allen aktuellen großen Browsern unterstützt; es versagt, wenn ein Vorfahr zwischen Leiste und Scroll-Container overflow auf einen anderen Wert als visible setzt.',
      'backdrop-filter wird in aktuellen großen Browsern unterstützt; für Umgebungen ohne Unterstützung einen deckenden oder halbdeckenden Hintergrund vorsehen.',
    ],
  },
  bestPractices: {
    whenToUse: [
      'Lange Seiten, auf denen häufig zwischen Abschnitten gewechselt wird',
      'Anwendungen, in denen Hauptnavigation oder Aktionen erreichbar bleiben müssen',
      'Kleine Viewports, in denen eine aus- und einblendende Leiste Platz zum Lesen zurückgewinnt',
    ],
    whenNotToUse: [
      'Seiten mit sehr wenig vertikalem Platz, auf denen schon eine schmale Leiste viel kostet (zum Beispiel Smartphones im Querformat)',
      'Kurze Seiten, die auf einen Bildschirm passen',
      'Inhalte, die überwiegend linear gelesen werden, ohne zu navigieren – es sei denn, die Leiste blendet sich aus',
    ],
    recommendedBehavior: [
      'Die Leiste schmal halten (48 – 64 px) und sie eher verkleinern oder ausblenden, als sie dominieren zu lassen',
      'Einen kleinen Schwellenwert verwenden und beim ersten nennenswerten Scrollen nach oben einblenden',
      'Die Leiste ganz oben immer zeigen, ebenso wenn ein Bedienelement darin den Fokus erhält',
      'Die Leiste mit scroll-padding-top berücksichtigen',
    ],
    commonMistakes: [
      'Die Leiste schon bei winzigen Scrollbewegungen ausblenden, sodass sie flackert',
      'Die Layout-Box der Leiste beim Scrollen in der Größe ändern, sodass die Seite springt',
      'Ankerziele und fokussierte Elemente mit der Leiste verdecken',
      'Die Leiste auf Mobilgeräten hoch und wuchtig machen, sodass wenig Platz für Inhalt bleibt',
      'Die Leiste beim Scrollen nach unten dauerhaft ausblenden, ohne schnellen Weg zurück',
    ],
    mobile: [
      'Auf Touch-Geräten blenden auch die Symbolleisten des Browsers beim Scrollen aus und ein; nicht gegen sie animieren und die Leiste kompakt halten. Das Einblenden beim Scrollen nach oben einer Leiste vorziehen, die immer sichtbar ist.',
    ],
    reducedMotion: 'Die Leiste überblenden statt sie gleiten zu lassen, oder zur immer sichtbaren Variante wechseln und das Aussehen ohne Bewegung ändern.',
  },
  useCases: [
    { context: 'Dokumentation', example: 'Ein angehefteter Header mit Suche und Abschnittslinks, der nach dem ersten Bildschirm schmaler wird.' },
    { context: 'Mobiles Web', example: 'Ein Header, der beim Lesen verschwindet und zurückkehrt, wenn nach oben gescrollt wird.' },
    { context: 'Marketing-Websites', example: 'Ein transparenter Header über einem Hero-Bereich, der zu einer weichgezeichneten Leiste wird, sobald die Seite scrollt.' },
  ],
  interpretationNote:
    '„Sticky nav“ ist die Kurzform für eine angeheftete (sticky) Navigationsleiste, benannt nach CSS position: sticky. Die fünf Varianten der Quellbeschreibung werden alle über einen Parameter gezeigt. „Beim Scrollen nach oben einblenden“ wird nach der Bibliothek headroom.js, die das Verhalten populär gemacht hat, oft auch Headroom genannt.',
}

const LABEL: Record<string, string> = {
  always: 'Immer sticky',
  'hide-down': 'Beim Scrollen nach unten ausblenden',
  'reveal-up': 'Beim Scrollen nach oben einblenden',
  condensed: 'Verkleinerter Header',
  translucent: 'Durchscheinender Header',
}

function implementation(config: StickyNavigationConfig): ReturnType<DocsTranslation<StickyNavigationConfig>['implementation']> {
  const { behavior } = config
  return {
    css: {
      explanation: `Styles für „${LABEL[behavior] ?? behavior}“. Das Sticky-Verhalten selbst braucht kein JavaScript.`,
      notes: ['position: sticky funktioniert nur, wenn kein Vorfahr zwischen Header und Scroll-Container mit overflow: hidden/auto abschneidet.'],
    },
    typescript: {
      explanation: 'Richtungserkennung mit summierter Bewegung; sie schaltet nur data-Attribute um, auf die das CSS oben reagiert.',
    },
    react: {
      explanation: 'Dieselbe Logik als Hook, der die Ref des Scroll-Containers und den Zustand des Headers zurückgibt.',
    },
  }
}

function prompt(config: StickyNavigationConfig): string {
  const { behavior, threshold, condenseAt, duration } = config
  const behaviorText: Record<string, string> = {
    always: 'Der Header ist immer oben am Scroll-Container angeheftet (position: sticky) und bekommt einen dezenten Schatten, sobald Inhalt unter ihm hindurchgescrollt ist.',
    'hide-down':
      'Der Header wird ausgeblendet (translateY(-100%)), wenn über seine Höhe hinaus nach unten gescrollt wird, und erscheint erst wieder, wenn der Anfang des Inhalts erreicht ist oder die Tastatur (Tab) hineinwechselt.',
    'reveal-up': 'Der Header wird ausgeblendet, wenn über seine Höhe hinaus nach unten gescrollt wird, und erscheint beim ersten nennenswerten Scrollen nach oben sofort wieder (das „Headroom“-Verhalten).',
    condensed: `Nach ${condenseAt} px Scrollen wird der Header von 64 px auf 44 px verkleinert (Logo und Schrift schrumpfen), ohne seine Layout-Box zu ändern, und nahe dem Anfang wieder vergrößert.`,
    translucent: `Ganz oben ist der Header über dem Hero-Bereich transparent. Nach ${condenseAt} px Scrollen wird er zu einer halbtransparenten Fläche mit Backdrop-Blur und einer haarfeinen Trennlinie, mit einem deckenden Fallback, wo backdrop-filter nicht unterstützt wird.`,
  }
  return `Implementiere einen Sticky-Navigations-Header (${LABEL[behavior] ?? behavior}).

Verhalten
- ${behaviorText[behavior] ?? behaviorText.always}
- position: sticky; top: 0 innerhalb des Scroll-Containers verwenden, nicht position: fixed. Der Header behält eine konstante Layouthöhe, sodass der Inhalt nie springt.
- ${behavior === 'hide-down' || behavior === 'reveal-up' ? `Die Scrollrichtung mit einem summierten Delta und einer Schwelle von ${threshold} px erkennen; ein Richtungswechsel setzt die Summe zurück. Bewegungen unterhalb der Schwelle ignorieren.` : `Das Aussehen nur aus dem Scrollversatz ableiten; für jede Richtungslogik eine Schwelle von ${threshold} px verwenden.`}
- Übergänge dauern ${duration} ms mit cubic-bezier(0.22, 1, 0.36, 1) und animieren transform, opacity und Farbe statt Layout-Eigenschaften.

Barrierefreiheit
- Den Header immer zeigen, wenn der Fokus in ihn wandert; ein ausgeblendeter Header muss visibility: hidden haben, damit er die Tab-Reihenfolge verlässt.
- scroll-padding-top in Höhe des Headers ergänzen, damit Ankerziele und fokussierte Elemente nicht verdeckt werden.
- Ausreichenden Textkontrast über allen Inhalten sicherstellen, die unter einem durchscheinenden Header hindurchlaufen können.
- prefers-reduced-motion berücksichtigen: das Gleiten durch kurzes Überblenden oder keine Animation ersetzen.

Performance
- Passiver Scroll-Listener, nur Rechenoperationen und bedingte Zustandsänderungen, sodass nicht bei jedem Scroll-Ereignis neu gerendert wird.

Das Ergebnis soll sich wie ein stabiler, unaufdringlicher Rahmen um den Inhalt anfühlen.`
}

export { documentation, implementation, prompt }
