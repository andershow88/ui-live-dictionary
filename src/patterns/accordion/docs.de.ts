import type { DocsTranslation } from '@/registry/localize'
import type { AccordionConfig } from './index'

const documentation: DocsTranslation<AccordionConfig>['documentation'] = {
  overview: {
    whatItIs:
      'Ein Akkordeon ist eine vertikal gestapelte Reihe von Überschriften, von denen jede einen Inhaltsabschnitt ein- oder ausblendet. Nur die Überschriften sind immer sichtbar; die Nutzer entscheiden, welche Bereiche sie lesen.',
    howItWorks:
      'Jede Überschrift enthält einen Button. Der Button trägt aria-expanded (true, wenn sein Bereich angezeigt wird) und aria-controls (die id des Bereichs). Ihn zu aktivieren schaltet den Zustand um. Im Einzelmodus schließt das Öffnen eines Abschnitts die anderen; im Mehrfachmodus wird jeder Abschnitt unabhängig umgeschaltet. Die Höhe des Bereichs wird animiert, indem ein Grid-Container von 0fr zu 1fr übergeht, sodass der Inhalt nie eine gemessene Pixelhöhe braucht.',
    trigger: 'Klick, Tippen, Enter oder Leertaste auf eine Abschnittsüberschrift.',
    whyUseful:
      'Es hält lange, überfliegbare Inhalte kompakt. Alle Abschnittstitel sind auf einen Blick zu sehen, und man öffnet nur, was man braucht – passend für FAQs, Gruppen von Einstellungen und Filterbereiche.',
    userExperience:
      'Ein Klick auf eine Überschrift klappt ihren Bereich sanft auf, während sich der Chevron dreht; im Einzelmodus klappt der zuvor geöffnete Abschnitt gleichzeitig zu.',
    commonlyUsed: ['FAQ-Seiten', 'Gruppen von Einstellungen und Präferenzen', 'Filterbereiche in Such- und Shop-Listen', 'Mobile Navigation und Footer'],
  },
  technical: {
    animationProperties: ['grid-template-rows: 0fr → 1fr', 'transform: rotate() am Chevron', 'visibility (beim Schließen verzögert)'],
    implementationTechniques: [
      'Ein Überschriftenelement mit einem Button, der aria-expanded und aria-controls trägt',
      'Ein Bereich mit role="region" und aria-labelledby, das auf seinen Button verweist (das APG empfiehlt dies für eine kleine Zahl von Bereichen)',
      'Ein Grid-Wrapper, dessen einzige Zeile zwischen 0fr und 1fr übergeht, mit einem inneren Element mit min-height: 0 und overflow: hidden',
      'visibility: hidden an geschlossenen Bereichen, gesetzt nach dem Zuklappen, sodass zugeklappter Inhalt die Tab-Reihenfolge und den Accessibility Tree verlässt',
      'Optionale Tastaturunterstützung: Pfeil nach oben/unten, Pos1 und Ende bewegen den Fokus zwischen den Überschriften',
    ],
    suggestedTiming: 'Etwa 200 – 320 ms. Lange Bereiche lesen sich am oberen Ende besser, kurze FAQ-Antworten am unteren.',
    suggestedEasing: 'Eine ease-out-Kurve wie cubic-bezier(0.22, 1, 0.36, 1): schneller Start, sanfte Landung. Für den Chevron dasselbe Easing verwenden.',
    performance: [
      'Ein Übergang von grid-template-rows löst Layout für den Bereich und die Inhalte darunter aus. Für eine Handvoll Abschnitte ist das vertretbar, aber Dutzende gleichzeitig zu animieren sollte man vermeiden.',
      'Die Höhe nicht in jedem Frame per JavaScript animieren; den Browser die Spurgröße interpolieren lassen.',
      'Den Inhalt eines Bereichs während der Animation günstig im Layout halten (keine großen Bilder ohne Abmessungen).',
    ],
    accessibility: [
      'Echte Überschriften mit einem Button darin verwenden, damit Screenreader-Nutzer über Überschriften navigieren können und der Button nativ fokussierbar ist.',
      'Den Zustand mit aria-expanded bereitstellen und Button und Bereich mit aria-controls verbinden.',
      'Zugeklappte Bereiche dürfen per Tastatur oder Screenreader nicht erreichbar sein: visibility: hidden (nach dem Übergang) oder das hidden-Attribut verwenden.',
      'Jeder Überschrift einen sichtbaren Fokusindikator geben und die Klickflächen angenehm groß halten.',
      'Muss ein Abschnitt immer geöffnet bleiben, an seinem Button aria-disabled="true" setzen, statt den Button zu entfernen.',
    ],
    compatibility: [
      'Die Animation von grid-template-rows zwischen 0fr und 1fr setzt voraus, dass Grid-Spuren interpolierbar sind; die Unterstützung per Feature Detection prüfen und auf ein sofortiges Umschalten zurückfallen, wenn ältere Browser unterstützt werden müssen.',
      'interpolate-size: allow-keywords erlaubt Übergänge der Höhe zu und von auto. Als Progressive Enhancement behandeln: Wo es nicht unterstützt wird, ändert der Bereich seine Höhe einfach sofort.',
    ],
  },
  bestPractices: {
    whenToUse: [
      'Der Inhalt ist lang, aber jeder Abschnitt ist optionale Lektüre',
      'Die Abschnittstitel sind aussagekräftig genug, um daraus zu wählen',
      'Der Platz auf dem Bildschirm ist begrenzt, besonders auf Mobilgeräten',
    ],
    whenNotToUse: [
      'Nutzer müssen Inhalte über Abschnitte hinweg vergleichen (sie nebeneinander zeigen)',
      'Fast alle öffnen jeden Abschnitt (den Inhalt direkt zeigen)',
      'Der Inhalt ist für die Aufgabe unverzichtbar und darf nicht verborgen sein',
    ],
    recommendedBehavior: [
      'Den Einzelmodus verwenden, wenn Abschnitte Alternativen sind; den Mehrfachmodus, wenn Menschen mehrere Abschnitte vergleichen oder zu ihnen zurückkehren',
      'Die ganze Überschriftenzeile klickbar machen, nicht nur den Chevron',
      'Den Zustand geöffnet oder geschlossen nicht nur am Icon sichtbar machen (zum Beispiel durch einen kräftigeren Hintergrund oder eine stärkere Schrift)',
      'Den geöffneten Zustand erhalten, wenn die Nutzer zurücknavigieren, sofern es darauf ankommt',
    ],
    commonMistakes: [
      'Die Höhe mit einer fest codierten max-height animieren, die lange Inhalte abschneidet oder das Schließen verzögert',
      'Zugeklappten Inhalt fokussierbar lassen, sodass Tab auf unsichtbaren Bedienelementen landet',
      'Nur das Icon klickbar machen',
      'Akkordeons über mehrere Ebenen verschachteln',
    ],
    mobile: ['Überschriften in voller Breite und mindestens 44 px Höhe verwenden und interaktive Inhalte vermeiden, die von Hover abhängen.'],
    reducedMotion:
      'Bei reduzierter Bewegung ändert der Bereich seine Größe sofort, und nur sein Text wird etwa 120 ms lang überblendet; der Chevron klappt um, ohne sich zu drehen. Der geöffnete Zustand wird weiterhin über aria-expanded angesagt.',
  },
  useCases: [
    { context: 'Support- und Preisseiten', example: 'Fragen zur Abrechnung, bei denen jede Antwort ein kurzer Absatz ist.' },
    { context: 'Einstellungen', example: 'Gruppierte Einstellungen wie Benachrichtigungen, Datenschutz und Integrationen.' },
    { context: 'Filter', example: 'Facettengruppen in einer Produktliste, mehrere gleichzeitig geöffnet.' },
  ],
}

function implementation(config: AccordionConfig): ReturnType<DocsTranslation<AccordionConfig>['implementation']> {
  const { selection, duration } = config
  const single = selection === 'single'
  return {
    'react-ts': {
      explanation: `Überschriften mit Buttons, aria-expanded und aria-controls. Die Bereiche werden über ${duration} ms mit grid-template-rows animiert. ${single ? 'Das Öffnen eines Abschnitts schließt die anderen.' : 'Die Abschnitte werden unabhängig voneinander umgeschaltet.'}`,
    },
    css: {
      explanation: 'Interpolation der Grid-Spur von 0fr zu 1fr. visibility wird nach dem Zuklappen umgeschaltet, damit geschlossener Inhalt den Accessibility Tree verlässt.',
    },
    html: {
      explanation:
        'Reicht ein natives Element, bietet <details> ein Umschalten mit eingebauter Tastaturunterstützung. Das name-Attribut gruppiert details-Elemente so, dass das Öffnen eines Elements die anderen schließt – das ergibt den Einzelmodus ohne Skript.',
      notes: ['Den Inhalt von <details> zu animieren ist eingeschränkter als bei einem eigenen Bedienelement; das Verhalten in den unterstützten Browsern testen.'],
    },
  }
}

function prompt(config: AccordionConfig): string {
  return `Baue ein barrierefreies Akkordeon (einen Stapel aufklappbarer Abschnitte) in React und TypeScript.

Struktur: Jeder Abschnitt hat ein Überschriftenelement mit einem Button darin. Der Button hat aria-expanded und aria-controls, das auf den Bereich verweist; der Bereich hat role="region" und aria-labelledby, das zurück auf den Button verweist. Erzeuge jede id mit useId().

Verhalten: ${config.selection === 'single' ? 'Einzelmodus, sodass das Öffnen eines Abschnitts die anderen schließt und ein geöffneter Abschnitt wieder geschlossen werden kann' : 'Mehrfachmodus, sodass jeder Abschnitt unabhängig umgeschaltet wird'}. Unterstütze Enter und Leertaste (nativer Button) sowie Pfeil nach oben, Pfeil nach unten, Pos1 und Ende, um den Fokus zwischen den Überschriften zu bewegen.

Animation: Lass grid-template-rows des Bereichs über ${config.duration} ms mit ${config.easing} zwischen 0fr und 1fr übergehen; das innere Element verwendet min-height: 0 und overflow: hidden. ${config.rotateChevron ? `Drehe den Chevron mit derselben Dauer und demselben Easing um 180°.` : 'Lass den Chevron unbewegt.'} Setze visibility: hidden an geschlossenen Bereichen, nachdem das Zuklappen beendet ist, damit sie weder fokussierbar noch lesbar sind.

Barrierefreiheit: sichtbarer Fokusring an jeder Überschrift, Überschriftenhöhe auf Touch-Geräten mindestens 44 px, Textkontrast von mindestens 4,5:1. Entferne bei prefers-reduced-motion die Übergänge von Höhe und Drehung und verwende höchstens eine Überblendung der opacity von 120 ms.

Gestalte es als ruhige Karte mit haarfeinen Trennlinien zwischen den Abschnitten und Design-Tokens für die Farben.`
}

export { documentation, implementation, prompt }
