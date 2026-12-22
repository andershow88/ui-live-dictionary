import type { DocsTranslation } from '@/registry/localize'
import type { SharedElementConfig } from './index'

const documentation: DocsTranslation<SharedElementConfig>['documentation'] = {
  overview: {
    whatItIs:
      'Eine Shared Element Transition verbindet zwei Ansichten, indem ein Element, etwa ein Vorschaubild, ein Kartenbild oder ein Titel, sichtbar von seiner Position in der ersten Ansicht an seine Position in der zweiten wandert. Man nimmt ein Objekt wahr, das seine Form ändert, statt eines Bildschirms, der durch einen anderen ersetzt wird.',
    howItWorks:
      'Das Rechteck des Elements wird in der kompakten Ansicht gemessen (First) und erneut in der erweiterten Ansicht (Last). Ein transform, der das Last-Rechteck zurück auf das First-Rechteck abbildet, wird angewendet (Invert) und dann zu none animiert (Play). Weil sich nur transform und opacity ändern, kann der Browser die Animation auf dem Compositor ausführen. Der übrige Detailinhalt wird eingeblendet, nachdem die gemeinsamen Elemente angekommen sind.',
    trigger: 'Das Auswählen eines kompakten Eintrags (Klick, Tippen, Enter) öffnet die Detailansicht; ein Schließen-Button, Esc oder die Zurück-Geste kehrt den Übergang um.',
    whyUseful:
      'Sie bewahrt den Kontext. Es bleibt sichtbar, woher die Detailansicht kam und wohin das Schließen zurückführt; das lässt die Navigation räumlich wirken und verringert die Desorientierung durch einen abrupten Bildschirmwechsel.',
    userExperience: 'Das angetippte Bild wächst zum Kopfbereich der Detailansicht, während der Titel an seinen Platz gleitet. Beim Schließen schrumpft es zurück in seine Karte.',
    commonlyUsed: [
      'Fotogalerien und Lightboxen',
      'Produkt- und Projektkarten, die sich zu Detailseiten öffnen',
      'Mail- oder Dateilisten, die ein Inspektor-Panel öffnen',
      'Navigation in mobilen Apps („Hero“-Übergänge der Plattformen)',
    ],
  },
  technical: {
    animationProperties: ['transform: translate() scale()', 'opacity', 'transform-origin: top left'],
    implementationTechniques: [
      'FLIP: First, Last, Invert, Play. Messen, das DOM ändern, den inversen transform anwenden und ihn per Animation zurücknehmen.',
      'Shared Element Transition: die allgemeine Idee, ein Element über zwei Ansichten hinweg zuzuordnen. FLIP ist eine Möglichkeit, das umzusetzen; die View Transitions API (view-transition-name) ist der eingebaute Mechanismus des Browsers.',
      'Layout-Animation: ein Element zwischen Layout-Zuständen derselben Ansicht animieren (eine Liste neu ordnen, ein Panel in der Größe ändern). Sie nutzt denselben Messansatz, braucht aber keine zwei verschiedenen Ansichten.',
      'Ungleichmäßige Skalierung für bildartige Medien; gleichmäßige Skalierung (Verhältnis der Höhen) für Text, damit die Glyphen nicht verzerrt werden.',
      'Gestaffeltes Einblenden des übrigen Detailinhalts, nachdem die gemeinsamen Elemente zur Ruhe gekommen sind.',
    ],
    suggestedTiming: '300 – 500 ms für das Aufklappen; das Zuklappen kann etwas kürzer sein. Größere Wege rechtfertigen längere Dauern.',
    suggestedEasing: 'Eine abbremsende Kurve wie cubic-bezier(0.22, 1, 0.36, 1) oder eine Feder. Lineare Bewegung über große Distanzen vermeiden.',
    performance: [
      'Nur transform und opacity animieren; nicht width, height, top oder left.',
      'Mit getBoundingClientRect() einmal vor und einmal nach der Änderung messen, nicht in jedem Frame.',
      'Das Skalieren einer großen Bitmap ist auf der GPU günstig, kann aber unscharf wirken; Quellbilder groß genug für die erweiterte Größe halten.',
      'Ungleichmäßige Skalierung verzerrt Inhalte mit festem Seitenverhältnis (Text, Icons, abgerundete Ecken). Nur das reine Medienelement skalieren und Text getrennt bewegen.',
    ],
    accessibility: [
      'Beim Öffnen den Fokus in die Detailansicht verschieben und ihn beim Schließen an den auslösenden Eintrag zurückgeben.',
      'Die erweiterte Ansicht als Dialog (role="dialog" mit zugänglichem Namen) oder als echte Navigation zu einer neuen Seite bereitstellen und Esc unterstützen.',
      'Den Inhalt hinter einer modalen Detailansicht inert halten, damit Tastatur- und Screenreader-Nutzer ihn nicht erreichen.',
      'Bei prefers-reduced-motion: reduce statt der räumlichen Bewegung eine kurze Überblendung verwenden.',
    ],
    compatibility: [
      'Element.animate() (Web Animations API) ist in aktuellen Evergreen-Browsern verfügbar.',
      'Die View Transitions API: Übergänge innerhalb desselben Dokuments (document.startViewTransition) werden in Chromium-basierten Browsern, Safari 18+ und Firefox 144+ unterstützt. Wo sie fehlt, einen Fallback bereitstellen (einen sofortigen Wechsel oder eine FLIP-Umsetzung).',
    ],
  },
  bestPractices: {
    whenToUse: [
      'Ein kompakter Eintrag öffnet eine Detailansicht, die dasselbe Bild oder denselben Titel enthält',
      'Die Herkunft der Detailansicht soll erkennbar bleiben',
      'Navigation zwischen Hierarchieebenen, bei der räumlicher Kontext hilft',
    ],
    whenNotToUse: [
      'Die beiden Ansichten haben kein gemeinsames visuelles Element',
      'Sehr häufige, schnelle Navigation, bei der die Bewegung zum Hindernis wird',
      'Seiten, die vollständig neu laden und kein Element zwischen den Ansichten erhalten können',
    ],
    recommendedBehavior: [
      'Nur die wirklich gemeinsamen Elemente animieren; alles andere danach einblenden.',
      'Beim Schließen dieselbe Bewegung umkehren, damit sie vorhersehbar ist.',
      'Den Übergang unterbrechbar halten: Schließen während des Öffnens kehrt von der aktuellen Position aus um.',
      'Scrollposition und Fokus der Ausgangsansicht erhalten.',
    ],
    commonMistakes: [
      'width und height animieren, was in jedem Frame Layout auslöst',
      'Text mit ungleichmäßiger Skalierung verzerren',
      'Vergessen, das ursprüngliche Element auszublenden, sodass es während der Bewegung doppelt erscheint',
      'Den Fokus nicht behandeln, sodass Tastaturnutzer hinter dem Overlay zurückbleiben',
    ],
    mobile: [
      'Den Übergang mit einer Wischgeste vom Rand oder Ziehen zum Schließen kombinieren und das gemeinsame Element dem Finger folgen lassen.',
      'Auf kleinen Bildschirmen, wo die Wege kurz sind, die Dauer kurz halten.',
    ],
    reducedMotion: 'Das wandernde Element durch eine kurze Überblendung (etwa 150 – 200 ms) ersetzen; Fokusbehandlung und Struktur bleiben unverändert.',
  },
  useCases: [
    { context: 'Projekt-Dashboards', example: 'Eine Projektkarte klappt zur Projektseite mit demselben Titelbild und Titel auf.' },
    { context: 'Fotogalerien', example: 'Ein Vorschaubild wächst in einer Lightbox zum vollen Bild.' },
    { context: 'Mail- und Dateimanager', example: 'Eine Listenzeile öffnet sich zu einem Inspektor-Panel, das dasselbe Icon und denselben Namen zeigt.' },
  ],
  interpretationNote:
    '„Expand the same element“ beschreibt die Absicht einer Shared Element Transition (auch Hero-Animation oder Container Transform genannt). Die Demo zeigt drei übliche Varianten: Karte zur Detailseite, Vorschaubild zum vollen Bild und Listeneintrag zum Inspektor. FLIP wird als Technik gezeigt; die View Transitions API (view-transition-name) ist der Mechanismus der Plattform für dieselbe Idee.',
}

function implementation(config: SharedElementConfig): ReturnType<DocsTranslation<SharedElementConfig>['implementation']> {
  const subject =
    config.example === 'card'
      ? 'eine Karte, die sich zu einer Detailansicht öffnet'
      : config.example === 'thumbnail'
        ? 'ein Vorschaubild, das sich zu einer Detailansicht öffnet'
        : 'eine Listenzeile, die sich zu einer Detailansicht öffnet'
  return {
    flip: {
      explanation: `FLIP ohne Framework für ${subject}. Das gemeinsame Element wird in beiden Ansichten über data-shared="<id>" zugeordnet.`,
      notes: [
        'Für Text eine eigene, gleichmäßige Skalierung verwenden, damit die Glyphen nicht verzerrt werden.',
        'Nach dem Schließen den Fokus an den auslösenden Eintrag zurückgeben und ihn beim Öffnen in die Detailansicht verschieben.',
      ],
    },
    'view-transitions': {
      explanation:
        'Der Mechanismus der Plattform: Der Browser erstellt Schnappschüsse des alten und des neuen Zustands jedes Elements mit passendem view-transition-name und animiert zwischen ihnen.',
      notes: [
        'View Transitions innerhalb desselben Dokuments sind in Chromium-basierten Browsern, Safari 18+ und Firefox 144+ verfügbar; einen Fallback beibehalten.',
        'view-transition-name nur am angeklickten Eintrag setzen (zum Beispiel im Klick-Handler), damit die Namen eindeutig bleiben.',
      ],
    },
    'motion-react': {
      explanation: 'layoutId von Motion ordnet Elemente über Renderings hinweg einander zu und übernimmt die FLIP-Animation.',
      notes: ['layoutId setzt voraus, dass beide Elemente vom selben React-Baum gerendert werden.'],
    },
  }
}

function prompt(config: SharedElementConfig): string {
  const { duration, easing, staggerContent, example } = config
  const exampleText =
    example === 'card'
      ? 'ein Raster aus Projektkarten (Titelbild, Titel, Untertitel), das sich zu einer vollständigen Detailseite mit Hero-Bild, Titel, Beschreibung und Statistiken aufklappt'
      : example === 'thumbnail'
        ? 'ein Raster aus quadratischen Vorschaubildern, das sich zu einer großen Bildansicht mit Bildunterschrift und Download-Button aufklappt'
        : 'eine Liste von Einträgen mit kleinen Vorschaubildern, die rechts ein Inspektor-Panel öffnet, das dasselbe Vorschaubild vergrößert mit Titel und Metadaten zeigt'
  return `Implementiere eine Shared Element Transition (Hero-Animation, FLIP-Technik) für ${exampleText}.

Verhalten
- Das Auswählen eines Eintrags (Klick, Tippen oder Enter) öffnet die Detailansicht. Bild und Titel des Eintrags sind gemeinsame Elemente: Sie müssen sichtbar von ihrer Position in der kompakten Ansicht an ihre Position in der Detailansicht wandern und skalieren, statt eingeblendet zu werden.
- Das Schließen (Schließen-Button, Esc) kehrt die Bewegung um: Die gemeinsamen Elemente kehren zum auslösenden Eintrag zurück, dann wird die Detailansicht entfernt. Das ursprüngliche Element ausblenden, solange seine Kopie unterwegs ist, damit es nie doppelt erscheint.
- FLIP verwenden: First mit getBoundingClientRect() messen, die Detailansicht rendern (Last), den inversen transform anwenden (translate + scale, transform-origin oben links) und ihn dann mit element.animate() zu none animieren. Für das Bild eine ungleichmäßige Skalierung verwenden, für Text eine gleichmäßige (Verhältnis der Höhen). Nur transform und opacity animieren.
- Dauer ${duration} ms, Easing ${easing}. Der Hintergrund der Detailansicht blendet über etwa 70 % dieser Zeit ein.
- ${staggerContent ? 'Den übrigen Detailinhalt (Beschreibung, Statistiken, Aktionen) einblenden, nachdem die gemeinsamen Elemente angekommen sind, nacheinander im Abstand von etwa 70 ms, mit einer kurzen Animation von opacity und 10 px translateY.' : 'Den übrigen Detailinhalt gemeinsam einblenden, nachdem die gemeinsamen Elemente angekommen sind, mit einer kurzen Animation von opacity und 10 px translateY.'}
- Die View Transitions API (view-transition-name, document.startViewTransition) darf verwendet werden, wo sie verfügbar ist; FLIP oder einen sofortigen Wechsel als Fallback beibehalten.

Barrierefreiheit
- Die Detailansicht hat role="dialog" und einen zugänglichen Namen. Beim Öffnen den Fokus hineinverschieben, beim Schließen an den auslösenden Eintrag zurückgeben, Esc unterstützen und den Inhalt dahinter inert machen.
- Bei prefers-reduced-motion: reduce statt der räumlichen Bewegung eine Überblendung von ${Math.round(duration * 0.3)} ms verwenden.

Performance
- Das Layout pro Übergang nur zweimal messen; niemals width, height, top oder left animieren. Den Übergang unterbrechbar machen.

Endergebnis: Öffnen und Schließen wirken wie ein einziges, durchgehendes Objekt, das seine Größe ändert, ohne Sprung am Anfang oder Ende der Animation.`
}

export { documentation, implementation, prompt }
