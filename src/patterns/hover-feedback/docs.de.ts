import type { DocsTranslation } from '@/registry/localize'
import type { HoverFeedbackConfig } from './index'

/** Decimal comma for numbers in German running text (never inside code). */
const num = (value: number) => String(value).replace('.', ',')

const documentation: DocsTranslation<HoverFeedbackConfig>['documentation'] = {
  overview: {
    whatItIs:
      'Hover-Feedback ist eine kurze visuelle Änderung an einem interaktiven Element, solange der Zeiger darüber ist. Es bestätigt, dass das Element ein Ziel ist und ein Klick etwas bewirkt.',
    howItWorks:
      'Das Element hat einen Ruhe- und einen Hover-Stil. Ein CSS-Übergang interpoliert in etwa 100 – 200 ms zwischen beiden. Die hier verglichenen Gestaltungen ändern jeweils eine Gruppe von Eigenschaften: Hintergrundtönung, Erhebung (Schatten und leichtes Anheben), Skalierung, Rahmenfarbe oder Text-/Icon-Farbe – oder sie kombinieren einige davon. Textlinks erhalten eine eigene Gestaltung, die gleitende Unterstreichung: Eine Unterstreichung wächst beim Hovern und bei Tastaturfokus vom linken Rand aus herein und schrumpft, wenn der Zeiger den Link verlässt, zum rechten Rand hin hinaus.',
    trigger: 'Der Zeiger betritt (und verlässt) ein interaktives Element.',
    whyUseful:
      'Wer mit dem Zeiger arbeitet, kann einen Button nicht allein am Aussehen von einer Beschriftung unterscheiden. Eine schnelle Reaktion auf Hover bestätigt sofort, verringert Fehlklicks und lässt eine Oberfläche reaktionsfreudig wirken.',
    userExperience:
      'Die Elemente scheinen den Zeiger wahrzunehmen. Wer über eine Liste fährt, hinterlässt eine Spur sanfter Hervorhebungen, die verblassen, während der Zeiger weiterwandert.',
    commonlyUsed: ['Listen- und Tabellenzeilen', 'Karten, die eine Detailansicht öffnen', 'Icon-Buttons in Symbolleisten', 'Primäre und sekundäre Buttons', 'Navigationslinks'],
  },
  technical: {
    animationProperties: ['background-color', 'border-color', 'color', 'box-shadow', 'transform: translateY() scale()', 'transform: scaleX() mit transform-origin (gleitende Unterstreichung)'],
    implementationTechniques: [
      'Ein CSS-Übergang, der nur die Eigenschaften auflistet, die sich ändern',
      'Tönung mit color-mix() gegen die Vordergrundfarbe, sodass dieselbe Regel im hellen und im dunklen Erscheinungsbild funktioniert',
      'Erhebung als größerer, weicherer box-shadow zusammen mit einem Anheben um 1 – 2 px',
      'Ein kürzerer oder verkleinerter Zustand für :active als Feedback beim Drücken',
      'Gleitende Unterstreichung: Ein ::after-Pseudoelement unter dem Link skaliert von scaleX(0) auf scaleX(1); sein transform-origin ist in Ruhe rechts und beim Hovern links, sodass die Linie von links hereinkommt und nach rechts hinausgeht',
      'Das Pseudoelement braucht einen einzeiligen Link (display: inline-block). Bei Links, die umbrechen können, stattdessen background-size eines linear-gradient-Hintergrunds am Inline-Link animieren; er folgt jeder Zeile',
    ],
    suggestedTiming: '100 – 160 ms für Hintergründe und Farben; 150 – 250 ms für Erhebung und Skalierung. Das Verlassen darf genauso schnell oder etwas schneller sein als das Betreten.',
    suggestedEasing: 'Eine abbremsende Kurve wie ease-out oder cubic-bezier(0.2, 0, 0, 1). Bei dichten Listen kein Überschwingen; das bleibt verspielten Bedienelementen vorbehalten.',
    performance: [
      'Eigenschaften in transition-property ausdrücklich auflisten statt „all“ zu verwenden.',
      'transform und opacity lassen sich im Compositor animieren; box-shadow und background-color lösen einen Repaint aus, sind für ein einzelnes Element aber günstig.',
      'Beim Hovern weder width noch height oder margin animieren – das verschiebt benachbarte Inhalte.',
    ],
    accessibility: [
      'Auf Touchscreens gibt es kein Hovern: Alle Informationen oder Aktionen, die nur beim Hovern erscheinen, müssen auch per Fokus und Tippen erreichbar sein.',
      ':focus-visible einen Stil geben, der mindestens so deutlich ist wie der Hover-Stil; Interaktivität nicht allein durch Hover anzeigen.',
      'Hover- und Fokusstile dürfen ihre Bedeutung nicht allein über eine Farbänderung vermitteln (WCAG 1.4.1 Use of Color).',
      'prefers-reduced-motion berücksichtigen: Farb- und Hintergrundänderungen beibehalten, Anheben und Skalierung weglassen.',
      'Eine Unterstreichung, die nur beim Hovern erscheint, passt zu Navigations- und Footer-Links, deren Position sie als Links kennzeichnet. Links im Fließtext sollten auch in Ruhe unterstrichen bleiben, damit sie nicht allein an der Farbe erkannt werden (WCAG 1.4.1, Fehler F73).',
      'Die gleitende Unterstreichung auch bei :focus-visible zeigen und einen Fokusrahmen beibehalten: Tastaturnutzer erhalten dieselbe Bestätigung wie Zeigernutzer.',
    ],
  },
  bestPractices: {
    whenToUse: ['Jedes mit dem Zeiger bedienbare Bedienelement und jede anklickbare Zeile', 'Karten, die sich wie Links oder Buttons verhalten', 'Elemente in Symbolleisten und Navigation'],
    whenNotToUse: [
      'Nicht interaktiver Text oder dekorative Karten – Feedback würde eine Funktion vortäuschen, die sie nicht haben',
      'Als einziger Weg, ein Bedienelement anzuzeigen (Touch-Geräte kennen kein Hovern)',
    ],
    recommendedBehavior: [
      'Pro Komponententyp eine vorherrschende Gestaltung wählen und sie einheitlich verwenden',
      'Die Änderung dezent halten: Eine Tönung von 4 – 8 %, ein Anheben um 2 px oder eine Skalierung um 2 – 3 % reicht meist aus',
      'Für kleine Bedienelemente einen schnelleren Übergang verwenden, für Karten einen etwas langsameren',
      'Einen eigenen gedrückten Zustand ergänzen',
      'Die gleitende Unterstreichung für Navigations-, Footer- und andere alleinstehende Links reservieren; Links im Fließtext behalten ihre Unterstreichung und verstärken sie nur',
    ],
    commonMistakes: [
      'Skalierung an Zeilen oder Text, die benachbarte Inhalte umbrechen oder unscharf werden lässt',
      'Übergänge auf „all“, die unbeabsichtigte Eigenschaften animieren',
      'Unterschiedliche Gestaltungen für ähnliche Komponenten, wodurch die Oberfläche uneinheitlich wirkt',
      'Hover-Stile, die auf Touch-Geräten nie zurückgesetzt werden und nach dem Tippen einen „klebenden“ Hover-Zustand hinterlassen',
      'Bei Links im Fließtext die Unterstreichung entfernen und sie nur beim Hovern zeigen',
    ],
    mobile: ['Hover-Stile in @media (hover: hover) einschließen, damit Touch-Geräte keinen klebenden Hover-Zustand bekommen; stattdessen einen gedrückten Zustand anbieten.'],
    reducedMotion:
      'Farb-, Hintergrund- und Rahmenänderungen bleiben; Verschiebung und Skalierung entfallen. Die gleitende Unterstreichung wird zu einem kurzen Einblenden (höchstens 150 ms) einer Unterstreichung in voller Breite.',
  },
  useCases: [
    { context: 'Dateibrowser', example: 'Zeilen werden beim Hovern getönt und zeigen ihre Zeilenaktionen.' },
    { context: 'Dashboard', example: 'Kennzahlenkarten heben sich leicht an, um zu signalisieren, dass sie eine Detailansicht öffnen.' },
    { context: 'Symbolleiste', example: 'Icon-Buttons erhalten einen abgerundeten Hintergrund, sodass die Zielfläche sichtbar wird.' },
    { context: 'Website-Navigation', example: 'Links im Header zeichnen beim Hovern und bei Tastaturfokus eine Unterstreichung von links herein.' },
  ],
  interpretationNote:
    '„Hover Feedback“ ist ein beschreibender Name, kein etablierter Begriff. Er wird hier als die Gesamtheit der dezenten Zustandsänderungen beim Hovern verstanden (Hintergrund, Erhebung, Skalierung, Rahmen, Farbe und eine gleitende Unterstreichung für Textlinks), die sich vergleichen und einstellen lassen.',
}

const LABELS: Record<string, string> = {
  background: 'Hintergrundtönung',
  elevation: 'Erhebung',
  scale: 'Skalierung',
  border: 'Rahmen',
  color: 'Farbe',
  underline: 'Gleitende Unterstreichung',
  combined: 'Kombiniert',
}

/** Underline thickness: the same rule as the English docs and the demo (2 px at intensity 1×, 1 to 4 px). */
const thickness = (intensity: number) => Math.min(4, Math.max(1, Math.round(4 * intensity) / 2))

function implementation(config: HoverFeedbackConfig): ReturnType<DocsTranslation<HoverFeedbackConfig>['implementation']> {
  if (config.treatment === 'underline') {
    return {
      css: {
        explanation: `Eine gleitende Unterstreichung für Navigationslinks: eine ${num(thickness(config.intensity))} px dicke Linie unter dem Link, die in ${config.duration} ms von links hereinkommt und nach rechts hinausgeht. Links im Fließtext behalten eine Unterstreichung in Ruhe.`,
        notes: [
          'transform-origin wechselt sofort (es ist nicht Teil des Übergangs), daher wächst eine verborgene Linie immer von links und schrumpft nach rechts.',
          'Bei Links, die über mehrere Zeilen umbrechen können, statt eines Pseudoelements background-size eines linear-gradient-Hintergrunds am Inline-Link animieren.',
        ],
      },
      react: {
        explanation:
          'Dieselbe gleitende Unterstreichung, bei der Hover und Tastaturfokus im State gehalten werden – für Komponenten, die ohnehin über Props gestaltet werden, oder wenn Hover weiteres Verhalten steuern soll.',
        notes: ['Am Link zusätzlich einen sichtbaren Fokusrahmen beibehalten (zum Beispiel mit :focus-visible in CSS); die Unterstreichung ergänzt ihn.'],
      },
    }
  }
  return {
    css: {
      explanation: `Die Gestaltung „${LABELS[config.treatment] ?? config.treatment}“ mit einer Intensität von ${num(config.intensity)}×. Die Farben verweisen auf Custom Properties (--foreground, --card, --accent), die du in deinem Theme definierst.`,
      notes: ['Die Hover-Regeln stehen in @media (hover: hover), damit Touch-Geräte ihren Ruhestil behalten.'],
    },
    react: {
      explanation:
        'Wenn der Hover-Zustand in JavaScript verfolgt werden muss (zum Beispiel, um einen Tooltip oder einen simulierten Zeiger zu steuern), ihn im State halten und den Stil daraus ableiten.',
    },
  }
}

function underlinePrompt(config: HoverFeedbackConfig): string {
  const t = num(thickness(config.intensity))
  return `Implementiere eine gleitende Unterstreichung als Hover-Feedback für Navigationslinks.

Visuelles Verhalten: Jeder Navigationslink hat eine ${t} px dicke Unterstreichung in seiner Textfarbe, gezeichnet von einem ::after-Pseudoelement direkt unter dem Text (position: absolute; left: 0; right: 0; bottom: -2px; der Link ist display: inline-block). In Ruhe ist die Linie transform: scaleX(0) mit transform-origin: right. Beim Hovern (innerhalb von @media (hover: hover)) und bei :focus-visible wird sie zu scaleX(1) mit transform-origin: left, sodass sie von links hereingleitet und, wenn der Zeiger den Link verlässt, nach rechts hinausgleitet. Übergang: transform über ${config.duration} ms mit dem Easing ${config.easing}; transform-origin wird nicht animiert.

Links im Fließtext sind anders: Sie behalten in Ruhe eine sichtbare Unterstreichung (1 px, Abstand 3 px) und verstärken sie beim Hovern nur, damit sie nie allein an der Farbe erkannt werden (WCAG 1.4.1).

Anforderungen:
- Links bleiben echte <a href>-Elemente und behalten zusätzlich zur Unterstreichung einen sichtbaren :focus-visible-Rahmen.
- Animiere nur transform, niemals width, was in jedem Frame ein Layout auslösen würde.
- Zeige bei prefers-reduced-motion: reduce statt der gleitenden Bewegung die Unterstreichung in voller Breite mit einem opacity-Übergang von höchstens 150 ms.
- Animiere bei Links, die über mehrere Zeilen umbrechen können, statt eines Pseudoelements background-size eines linear-gradient-Hintergrunds am Inline-Link.`
}

function prompt(config: HoverFeedbackConfig): string {
  if (config.treatment === 'underline') return underlinePrompt(config)
  return `Implementiere einheitliches Hover-Feedback für interaktive Elemente (Listenzeilen, Karten, Icon-Buttons und Buttons).

Gestaltung: ${LABELS[config.treatment] ?? config.treatment}, mit einer Intensität von ${num(config.intensity)}× der Standardstärke. Dauer des Übergangs ${config.duration} ms mit dem Easing ${config.easing}. Feedback beim Drücken: ${config.pressFeedback ? 'beim Drücken auf 0,97 skalieren' : 'keines'}.

Verhalten:
- Ruhe- und Hover-Stil werden mit einem CSS-Übergang interpoliert, der nur die sich ändernden Eigenschaften auflistet (background-color, border-color, color, box-shadow, transform) – niemals "transition: all".
- Töne mit color-mix() gegen die Vordergrundfarbe, damit die Gestaltung im hellen und im dunklen Erscheinungsbild funktioniert.
- Erhebung bedeutet einen größeren, weicheren Schatten plus ein Anheben um 1 – 2 px; die Skalierung bleibt unter 1,04, damit Text weder unscharf wird noch umbricht.
- Beim Verlassen kehrt ein Element mit demselben Timing in die Ruhelage zurück.

Anforderungen:
- Wende Hover-Regeln nur innerhalb von @media (hover: hover) an, um klebende Hover-Zustände auf Touch-Geräten zu vermeiden.
- Stelle einen :focus-visible-Stil bereit, der mindestens so deutlich ist wie der Hover-Stil.
- Behalte bei prefers-reduced-motion: reduce Farb- und Hintergrundänderungen bei und entferne Verschiebung und Skalierung.
- Verwende pro Komponententyp eine vorherrschende Gestaltung, damit die Oberfläche einheitlich wirkt.`
}

export { documentation, implementation, prompt }
