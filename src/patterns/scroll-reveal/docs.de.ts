import type { DocsTranslation } from '@/registry/localize'
import type { ScrollRevealConfig } from './index'

/** Decimal comma for German prose (never inside code). */
const num = (value: number) => String(value).replace('.', ',')

const documentation: DocsTranslation<ScrollRevealConfig>['documentation'] = {
  overview: {
    whatItIs:
      'Ein beim Scrollen ausgelöstes Einblenden animiert ein Element aus einem verborgenen Zustand (transparent, verschoben, skaliert oder unscharf) in seinen Endzustand, sobald es in den sichtbaren Teil eines Scrollbereichs kommt. Es macht aus einer langen Seite eine Abfolge von Momenten statt eines einzigen statischen Blatts.',
    howItWorks:
      'Jedes einblendbare Element wird mit einem IntersectionObserver beobachtet, dessen root der scrollende Container ist. Überschreitet das Schnittverhältnis (intersection ratio) des Elements die eingestellte Schwelle, schaltet der Observer-Callback es in den sichtbaren Zustand, und ein CSS-Übergang übernimmt die Animation. Elemente, die im selben Callback die Schwelle überschreiten, erhalten in Lesereihenfolge eine wachsende Übergangsverzögerung (Staffelung). Mit „Nur einmal einblenden“ wird das Element danach nicht mehr beobachtet; andernfalls kehrt es beim Verlassen in den verborgenen Zustand zurück und animiert beim erneuten Eintreten noch einmal. Beobachtet wird ein unbewegter Wrapper; transformiert wird das Kind darin, denn ein verschobenes oder skaliertes Ziel würde seine eigene Schnittgeometrie verändern und zu spät auslösen.',
    trigger: 'Ein Element überschreitet die Sichtbarkeitsschwelle seines Scroll-Containers (Scrollen per Mausrad, Trackpad, Touch, Tastatur oder Scrollleiste).',
    whyUseful:
      'Es lenkt die Aufmerksamkeit auf das, was gerade hinzugekommen ist, gibt langen Seiten einen Rhythmus und vermeidet es, Inhalte zu animieren, die noch nicht zu sehen sind.',
    userExperience:
      'Inhalte finden ihren Platz genau in dem Moment, in dem sie ins Bild kommen. Gut gemacht fällt es kaum auf; schlecht gemacht lässt es Lesende auf Text warten, der bereits in Reichweite ist.',
    commonlyUsed: ['Marketing- und Produkt-Landingpages', 'Versionshinweise und Feature-Listen', 'Portfolio- und Fallstudienseiten', 'Feeds und Kartenraster, die weitere Inhalte nachladen'],
  },
  technical: {
    animationProperties: ['opacity', 'transform: translate3d() / scale()', 'filter: blur()', 'transition-delay (Staffelung)'],
    implementationTechniques: [
      'IntersectionObserver mit dem Scroll-Container als root und einem threshold zwischen 0 und 1',
      'Einen unbewegten Wrapper beobachten und sein Kind animieren',
      'Staffelung, indem die Einträge eines Observer-Callbacks gesammelt und nach Position sortiert werden',
      'Elemente nach dem ersten Einblenden nicht mehr beobachten (unobserve), wenn der Effekt nur einmal laufen soll',
      'Scrollgesteuerte CSS-Animationen (animation-timeline: view()) als deklarative Alternative',
    ],
    suggestedTiming: '300 – 700 ms pro Element, 40 – 120 ms Staffelung und 12 – 32 px Bewegung. Die ganze Abfolge so kurz halten, dass Text fast sofort lesbar ist.',
    suggestedEasing: 'Eine Ease-out-Kurve wie cubic-bezier(0.22, 1, 0.36, 1): Elemente treffen schnell ein und kommen sanft zur Ruhe.',
    performance: [
      'IntersectionObserver kommt im eigenen Code ohne Scroll-Listener und ohne Layout-Abfragen aus.',
      'opacity und transform animieren; filter: blur() sparsam einsetzen, weil es in jedem Frame neu gezeichnet wird und bei großen Elementen mehr kostet.',
      'will-change nicht auf jedes Element setzen, sondern nur auf Elemente, die gleich animiert werden.',
      'Elemente nach dem Einblenden nicht mehr beobachten, wenn der Effekt nur einmal läuft.',
    ],
    accessibility: [
      'Inhalte müssen im DOM stehen und ohne JavaScript oder Animation lesbar sein; nur verbergen, wenn feststeht, dass das Skript läuft, z. B. über eine Klasse, die das Skript hinzufügt.',
      'Verborgene, aber vorhandene Inhalte werden von Screenreadern weiterhin vorgelesen und sind per Tastatur erreichbar; display: none oder visibility: hidden nie als verborgenen Zustand verwenden.',
      'prefers-reduced-motion beachten: Bewegung, Skalierung und Unschärfe weglassen und höchstens kurz einblenden oder die Inhalte sofort zeigen.',
      'Wichtige Inhalte nicht verzögern. Wer per Tab zu einem Element unterhalb des sichtbaren Bereichs springt, sollte es bereits eingeblendet vorfinden, sobald der Fokus es ins Bild scrollt.',
    ],
    compatibility: [
      'IntersectionObserver wird von allen aktuellen großen Browsern unterstützt.',
      'Scrollgesteuerte CSS-Animationen (animation-timeline: scroll() / view()) sind neuer, und die Unterstützung unterscheidet sich zwischen Browsern. Die Kompatibilitätstabelle auf MDN prüfen und @supports (animation-timeline: view()) verwenden, damit andere Browser auf ein Einblenden per Observer oder auf statische Inhalte zurückfallen.',
    ],
  },
  bestPractices: {
    whenToUse: [
      'Lange redaktionelle oder Marketing-Seiten, deren Abschnitte nacheinander ins Bild kommen',
      'Kartenraster und Feature-Listen mit klarer Lesereihenfolge',
      'Momente, in denen ein sanftes Gefühl von Fortschritt das Verständnis unterstützt',
    ],
    whenNotToUse: [
      'Dichte Nachschlage- oder Dokumentationsseiten, die überflogen und durchsucht werden',
      'Inhalte, zu denen direkt über Anker, Suche oder Tastatur gesprungen wird',
      'Primäre Aktionen und Formularfelder, die sofort nutzbar sein müssen',
    ],
    recommendedBehavior: [
      'Nur einmal einblenden; eine Wiederholung bei jedem erneuten Eintreten ermüdet schnell',
      'Strecke und Dauer moderat halten und eine kurze Staffelung verwenden',
      'Eine Schwelle verwenden, damit ein Element erst eingeblendet wird, wenn ein nennenswerter Teil davon sichtbar ist',
      'Elemente, die beim Laden bereits im sichtbaren Bereich liegen, sofort einblenden',
    ],
    commonMistakes: [
      'Das Element beobachten, das transformiert wird, sodass der Auslöser vom Zustand der Animation abhängt',
      'Inhalte nur per CSS verbergen, sodass sie unsichtbar bleiben, wenn das Skript scheitert',
      'Alles auf der Seite animieren, sodass nichts mehr heraussticht',
      'Einen threshold von 1 bei Elementen verwenden, die höher als der Viewport sind und deshalb nie eingeblendet werden können',
      'Lange Staffelungsketten, durch die spätere Elemente erst Sekunden nach dem Sichtbarwerden erscheinen',
    ],
    mobile: [
      'Touch-Scrollen kann schnell sein; Dauern kurz halten, damit Inhalte zur Ruhe kommen, bevor weitergescrollt wird, und Unschärfe auf leistungsschwachen Geräten vermeiden.',
    ],
    reducedMotion: 'Bewegung, Skalierung und Unschärfe durch ein kurzes Überblenden der opacity ersetzen oder die Inhalte sofort ohne Übergang zeigen.',
  },
  useCases: [
    { context: 'Produktmarketing', example: 'Feature-Karten, die nacheinander nach oben einblenden, während Besucher durch den Feature-Abschnitt scrollen.' },
    { context: 'Versionshinweise', example: 'Jeder Eintrag im Changelog wird eingeblendet, sobald er den Lesebereich erreicht.' },
    { context: 'Portfolio', example: 'Projektkacheln gleiten von unten herein, nach Spalten gestaffelt.' },
  ],
  interpretationNote:
    '„Scroll reveal“ ist ein Branchenbegriff, kein Standard; verwandte Bezeichnungen sind „animate on scroll“ und „reveal on scroll“. Gemeint ist hier eine Eingangsanimation, die ausgelöst wird, wenn ein Element in einem Scroll-Container sichtbar wird, keine Animation, deren Fortschritt an die Scrollposition gekoppelt ist (das ist das Modell der scrollgesteuerten Animationen, das die Dokumentation als Alternative erwähnt).',
}

const EFFECT_LABEL: Record<string, string> = { fade: 'Einblenden', slide: 'Nach oben gleiten', scale: 'Skalieren', blur: 'Unschärfe', 'blur-slide': 'Unschärfe + nach oben gleiten' }

function implementation(config: ScrollRevealConfig): ReturnType<DocsTranslation<ScrollRevealConfig>['implementation']> {
  const { effect } = config
  return {
    typescript: {
      explanation: `IntersectionObserver schaltet eine Klasse um; das CSS unten übernimmt die Animation. Effekt: ${EFFECT_LABEL[effect] ?? effect}.`,
      notes: [
        'Das CSS (zweiter Tab) legt den verborgenen und den sichtbaren Zustand sowie den Übergang fest.',
        'Den Scroll-Container als root übergeben; mit root: null meldet der Observer relativ zum Viewport des Browsers.',
      ],
    },
    css: {
      label: 'CSS-Zustände',
      explanation: 'Verborgener Zustand, sichtbarer Zustand, Fallback ohne JavaScript und Umgang mit reduzierter Bewegung.',
    },
    react: {
      explanation:
        'Eine kleine Komponente, die ihre Kinder einblendet; der CSS-Tab wird unverändert verwendet. Mit index lassen sich Elemente staffeln, die in einem Raster gemeinsam erscheinen (eine Annäherung pro Element an das Sortieren der Einträge oben).',
    },
    'scroll-driven': {
      label: 'CSS, scrollgesteuert',
      explanation: 'Eine deklarative Alternative ohne JavaScript, gekoppelt an die Scrollposition statt an die Zeit.',
      notes: ['Die Unterstützung unterscheidet sich zwischen Browsern; immer per Feature Detection prüfen und einen Fallback behalten.'],
    },
  }
}

function prompt(config: ScrollRevealConfig): string {
  const { effect, threshold, duration, distance, stagger, once, easing } = config
  const effectText: Record<string, string> = {
    fade: 'blenden ein (opacity 0 → 1)',
    slide: `blenden ein und gleiten dabei um ${distance} px nach oben (translate3d)`,
    scale: 'blenden ein und skalieren dabei von 0,86 auf 1',
    blur: 'blenden ein und werden dabei von blur(12px) zu none scharf',
    'blur-slide': `blenden ein, werden von blur(10px) aus scharf und gleiten um ${distance} px nach oben`,
  }
  return `Implementiere ein beim Scrollen ausgelöstes Einblenden („animate on scroll“) für die Elemente in einem scrollbaren Container.

Verhalten
- Elemente sind anfangs verborgen und ${effectText[effect] ?? effect}, sobald sie in den sichtbaren Bereich des Scroll-Containers kommen.
- Verwende einen IntersectionObserver mit dem Scroll-Container als \`root\` und einem threshold von ${num(threshold)}: Ein Element wird eingeblendet, sobald mindestens ${Math.round(threshold * 100)} % davon sichtbar sind.
- Beobachte ein unbewegtes Wrapper-Element und animiere sein Kind, damit sich die Geometrie des Auslösers während der Animation nicht ändert.
- Jedes Element wechselt über ${duration} ms mit dem Easing ${easing} in seinen Endzustand und animiert dabei nur opacity${effect === 'fade' ? '' : ' sowie bei Bedarf transform und filter'}.
- Elemente, die im selben Observer-Callback sichtbar werden, werden in Lesereihenfolge (von oben nach unten, dann von links nach rechts) um je ${stagger} ms gestaffelt.
- ${once ? 'Blende jedes Element einmal ein und beobachte es danach nicht mehr.' : 'Verbirg Elemente wieder, wenn sie den Bereich verlassen, und animiere sie beim erneuten Eintreten noch einmal (kürzerer Übergang ohne Verzögerung beim Verbergen).'}

Barrierefreiheit und Robustheit
- Inhalte bleiben im DOM und lesbar; verwende nie display: none oder visibility: hidden als verborgenen Zustand.
- Verbirg Elemente nur, wenn JavaScript läuft (füge dem Wurzelelement eine Klasse „js“ hinzu), damit die Inhalte sichtbar sind, falls das Skript scheitert.
- Entferne bei prefers-reduced-motion: reduce Bewegung, Skalierung, Unschärfe und Staffelung; verwende höchstens eine opacity-Überblendung von ${Math.min(duration, 220)} ms.

Performance
- Keine Scroll-Listener; verwende nur den Observer. Animiere opacity und transform; setze Unschärfe sparsam ein.
- Setze will-change nicht dauerhaft auf allen Elementen.

Ergänze optional eine progressive Verbesserung mit scrollgesteuerten CSS-Animationen (animation-timeline: view()) hinter @supports und behalte die Observer-Variante als Fallback.

Das Ergebnis soll ruhig und ausgefeilt wirken: Inhalte finden ihren Platz, ohne das Lesen zu verzögern.`
}

export { documentation, implementation, prompt }
