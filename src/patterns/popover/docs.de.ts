import type { DocsTranslation } from '@/registry/localize'
import type { PopoverConfig } from './index'

const documentation: DocsTranslation<PopoverConfig>['documentation'] = {
  overview: {
    whatItIs:
      'Ein Popover ist eine kleine, nicht modale Fläche, die neben dem Bedienelement erscheint, das sie geöffnet hat, und zugehörige Inhalte oder Bedienelemente enthält: Freigabeoptionen, ein Filterformular, ein Kommentarfeld. Anders als ein Dialog blockiert es die Seite nicht; anders als ein Tooltip kann es interaktive Inhalte enthalten.',
    howItWorks:
      'Der Auslöser ist ein Button mit aria-expanded und aria-controls. Beim Öffnen wird das Popover relativ zum Rechteck des Auslösers auf der bevorzugten Seite mit einem kleinen Abstand positioniert. Reicht der Platz nicht, klappt es auf die gegenüberliegende Seite um, und es verschiebt sich entlang des Rands, sodass es im Container bleibt; ein Pfeil wird so versetzt, dass er weiterhin auf den Auslöser zeigt. Der Fokus wandert zum ersten Bedienelement im Popover. Esc oder ein Klick daneben (Light Dismiss) schließt es; Esc gibt den Fokus an den Auslöser zurück, ein Klick daneben lässt den Fokus dort, wo geklickt wurde.',
    trigger: 'Klick oder Aktivierung des Auslöser-Buttons per Tastatur.',
    whyUseful:
      'Es hält eine Nebenaufgabe direkt neben dem Bedienelement, das sie braucht, ohne Kontextwechsel und ohne die Seite zu blockieren. Dank Kollisionsbehandlung funktioniert dieselbe Komponente überall im Layout, auch an den Rändern.',
    userExperience:
      'Das Panel erscheint neben dem Button, sein Pfeil zeigt darauf, und es bleibt immer vollständig sichtbar. Ein Klick an eine andere Stelle oder Esc schließt es.',
    commonlyUsed: ['Panels für Freigabe und Berechtigungen', 'Filter- und Sortierformulare in Symbolleisten', 'Kommentar- oder Notizfelder direkt im Inhalt', 'Datums- und Farbauswahl', 'Konto- und Benachrichtigungs-Panels'],
  },
  technical: {
    animationProperties: [
      'opacity',
      'transform: scale(0.96) mit einigen Pixeln translate in Richtung des Auslösers',
      'transform-origin am Pfeil, sodass das Popover aus dem Auslöser heraus wächst',
      'visibility (nach dem schließenden Übergang umgeschaltet)',
    ],
    implementationTechniques: [
      'Native Popover API: popover="auto" am Panel und popovertarget am Button liefern den Top Layer, Light Dismiss bei Klick daneben und Esc sowie die Fokusrückgabe an das auslösende Element.',
      'CSS Anchor Positioning: anchor-name am Auslöser, position-anchor und position-area (oder anchor()) am Popover und position-try-fallbacks zum Umklappen, wenn das Popover überlaufen würde.',
      'Fallback in JavaScript: Die Rechtecke von Auslöser und Container beim Öffnen einmal messen, eine Seite wählen, umklappen, wenn die bevorzugte Seite zu wenig Platz hat, die Position auf der Querachse begrenzen und den Pfeil versetzen.',
      'ARIA: aria-expanded und aria-controls am Auslöser; role="dialog" mit Beschriftung an einem Popover, das interaktive Inhalte enthält.',
      'Light Dismiss über pointerdown auf dem umgebenden Container (diese Demo) oder das native Verhalten eines auto-Popovers.',
    ],
    suggestedTiming: 'Öffnen 120 – 180 ms, Schließen etwas schneller.',
    suggestedEasing: 'Eine abbremsende Kurve wie cubic-bezier(0.22, 1, 0.36, 1) mit einem transform-origin am Auslöser.',
    performance: [
      'Einmal beim Öffnen messen statt bei jedem Scroll- oder Pointer-Ereignis.',
      'Nur opacity und transform werden animiert.',
      'Wenn die Seite scrollt oder ihre Größe ändert, während das Popover offen ist, die Platzierung neu berechnen oder es schließen.',
    ],
    accessibility: [
      'Der Auslöser braucht aria-expanded und aria-controls; das Popover braucht einen zugänglichen Namen (aria-labelledby oder aria-label), wenn es interaktive Inhalte enthält.',
      'Beim Öffnen den Fokus auf das erste Bedienelement setzen und ihn an den Auslöser zurückgeben, wenn das Popover mit Esc oder einem Button darin geschlossen wird.',
      'Esc muss es schließen; auch Tab aus dem Popover heraus sollte es schließen, damit der Fokus nie hinter einem unsichtbaren Panel landet.',
      'Kein Popover für wichtige Informationen verwenden, die Nutzer sehen müssen – es ist standardmäßig verborgen.',
      'Ziele und Fokusindikatoren folgen dem üblichen Minimum von 24 × 24 px.',
    ],
    compatibility: [
      'Die Popover API und CSS Anchor Positioning sind neuere Funktionen der Plattform. Beide per Feature-Erkennung prüfen (HTMLElement.prototype.hasOwnProperty("popover"), CSS.supports("anchor-name: --a")) und für die unterstützten Browser einen Fallback mit Positionierung in JavaScript behalten.',
    ],
  },
  bestPractices: {
    whenToUse: ['Kurze, kontextbezogene Inhalte oder Bedienelemente, die zu einem Auslöser gehören', 'Aufgaben, die die Seite nicht blockieren sollen', 'Formulare auf Ebene der Symbolleiste wie Teilen oder Filtern'],
    whenNotToUse: [
      'Entscheidungen, die die Nutzer unterbrechen müssen (einen modalen Dialog verwenden)',
      'Reine Texthinweise (einen Tooltip verwenden) oder Aktionslisten (ein Menü verwenden)',
      'Lange Formulare oder mehrstufige Abläufe (einen Dialog, eine Seitenleiste oder eine eigene Seite verwenden)',
      'Wichtige Informationen, die immer sichtbar sein sollten',
    ],
    recommendedBehavior: [
      'Per Klick oder Tastatur öffnen, nicht allein durch Hover',
      'Das Popover nah am Auslöser halten und den Pfeil darauf zeigen lassen',
      'Umklappen und verschieben, statt das Popover abschneiden zu lassen',
      'Mit Esc und bei Klick daneben schließen; bei Esc den Fokus an den Auslöser zurückgeben',
    ],
    commonMistakes: [
      'Das Popover einmal mit festen Versätzen positionieren und den Rand von Fenster oder Container nicht berücksichtigen',
      'Es in einem Elternelement mit overflow: hidden rendern, sodass es abgeschnitten wird (den Top Layer oder ein Portal verwenden)',
      'Keine Behandlung von Esc, oder der Fokus bleibt nach dem Schließen auf einem verborgenen Element',
      'Globale Klick-Listener, die nie entfernt werden',
      'Etwas Interaktives allein per Hover öffnen',
    ],
    mobile: [
      'Auf schmalen Bildschirmen ist ein Popover mit mehreren Bedienelementen oft besser ein Bottom Sheet. Ziele mindestens 44 px groß halten und sicherstellen, dass die Bildschirmtastatur das Popover nicht verdecken kann.',
    ],
    reducedMotion: 'Bei reduzierter Bewegung wird das Popover nur 100 ms lang eingeblendet: keine Skalierung und keine Verschiebung. Platzierung, Fokus und Schließen bleiben unverändert.',
  },
  useCases: [
    { context: 'Dokumenteditoren', example: 'Ein Popover „Teilen“ mit Optionen für den Linkzugriff, wie in dieser Demo.' },
    { context: 'Datentabellen und Dashboards', example: 'Ein Filter-Popover, das an einem Spaltenkopf oder einem Button der Symbolleiste verankert ist.' },
    { context: 'Werkzeuge für die Zusammenarbeit', example: 'Ein Kommentarfeld, das sich über einem Button nahe dem unteren Bildschirmrand öffnet.' },
  ],
  interpretationNote:
    'Diese Demo positioniert das Popover mit JavaScript innerhalb ihres eigenen Containers und verwendet nicht das popover-Attribut, das es in den Top Layer des Browsers außerhalb der Vorschau verschieben würde. In einem Produkt, wo verfügbar, die native Popover API mit CSS Anchor Positioning verwenden.',
}

function implementation(config: PopoverConfig): ReturnType<DocsTranslation<PopoverConfig>['implementation']> {
  const { flip, shift } = config
  return {
    native: {
      explanation:
        'Der Ansatz der Plattform: Das popover-Attribut liefert Top Layer, Light Dismiss, Esc und Fokusrückgabe; CSS Anchor Positioning platziert das Panel und klappt es um, wenn es nicht passt. Beides per Feature-Erkennung prüfen und die JavaScript-Version als Fallback behalten.',
      notes: [
        'Beim Fallback in JavaScript aria-expanded und aria-controls am Auslöser selbst setzen.',
        'Das Verschieben entlang des Rands braucht Fallbacks oder Skript; CSS Anchor Positioning allein klappt nur zwischen vordefinierten Positionen um.',
      ],
    },
    react: {
      label: 'React + TypeScript (gemessene Platzierung)',
      explanation: `Der Fallback und der Ansatz dieser Demo: Auslöser und Container beim Öffnen einmal messen, dann das Popover ${flip ? 'umklappen' : 'auf seiner Seite lassen'} und ${shift ? 'verschieben' : 'nicht verschieben'} und den Pfeil versetzen.`,
      notes: [
        'Die Platzierung in einem Layout-Effekt berechnen, damit das Popover nie an einer veralteten Position erscheint.',
        'Das Popover bei Scrollen und Größenänderungen schließen oder neu platzieren.',
      ],
    },
  }
}

function prompt(config: PopoverConfig): string {
  const side = { bottom: 'untere', top: 'obere', right: 'rechte', left: 'linke' }[config.placement]
  return `Implementiere ein barrierefreies, nicht modales Popover, das an einem Auslöser-Button verankert ist („Teilen“ in der Symbolleiste eines Dokuments und „Kommentar“ nahe der unteren rechten Ecke).

Semantik: Der Auslöser ist ein <button> mit aria-expanded und aria-controls, das auf das Popover verweist; das Popover hat role="dialog" und einen zugänglichen Namen (aria-labelledby auf seine Überschrift), weil es Bedienelemente enthält (Radiobuttons für den Linkzugriff und einen Button „Fertig“ oder ein Kommentar-Textfeld und einen Button „Posten“).

Platzierung: die ${side} Seite des Auslösers bevorzugen, mit ${config.gap} px Abstand und mindestens ${config.margin} px Abstand zum Rand des Containers. ${config.flip ? 'Wenn die bevorzugte Seite zu wenig Platz hat, auf die gegenüberliegende Seite umklappen. ' : 'Nicht umklappen. '}${config.shift ? 'Das Popover entlang des Rands verschieben, sodass es im Container bleibt. ' : 'Nicht verschieben. '}${config.arrow ? 'Einen 10 px großen Pfeil zeigen, der auch nach dem Verschieben des Popovers auf die Mitte des Auslösers zeigt. ' : 'Kein Pfeil. '}Einmal beim Öffnen messen (Rechtecke von Auslöser und Container), nicht in jedem Frame. Wo verfügbar, die native Popover API mit CSS Anchor Positioning bevorzugen und per Feature-Erkennung prüfen.

Interaktion: Beim Öffnen wandert der Fokus zum ersten Bedienelement. Esc schließt das Popover und gibt den Fokus an den Auslöser zurück. Ein pointerdown außerhalb von Popover und Auslöser schließt es (Light Dismiss), ohne den Fokus zu stehlen. Tab aus dem Popover heraus schließt es. Ergebnisse (zum Beispiel „Kommentar gepostet“) über eine Live-Region mit aria-live="polite" ansagen.

Bewegung: Von 0,96 aus über 160 ms einblenden und skalieren, mit transform-origin am Pfeil und einigen Pixeln Verschiebung in Richtung des Auslösers; bei prefers-reduced-motion nur 100 ms einblenden.

Erwartetes Ergebnis: Das Popover ist immer vollständig sichtbar, klar seinem Auslöser zugeordnet und vollständig per Tastatur bedienbar.`
}

export { documentation, implementation, prompt }
