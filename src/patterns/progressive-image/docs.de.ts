import type { DocsTranslation } from '@/registry/localize'
import type { ProgressiveImageConfig } from './index'

const documentation: DocsTranslation<ProgressiveImageConfig>['documentation'] = {
  overview: {
    whatItIs:
      'Progressives Laden von Bildern zeigt einen leichtgewichtigen Ersatz für ein Bild (eine dominante Farbe oder eine winzige unscharfe Version, oft LQIP genannt, Low-Quality Image Placeholder) in einem Bereich, der bereits die endgültigen Proportionen des Bilds hat, und blendet dann zum vollständigen Bild über, sobald es geladen ist.',
    howItWorks:
      'Der Container reserviert Platz über ein Seitenverhältnis (oder width- und height-Attribute), sodass das Layout ab dem ersten Zeichnen feststeht. Ein unscharfer, detailarmer Platzhalter füllt den Bereich. Sobald das vollständige Bild geladen und dekodiert ist, blendet es über dem Platzhalter ein. Bilder weit unterhalb des Viewports werden gar nicht erst angefordert, bis man sich ihnen nähert (Lazy Loading); das spart Bandbreite für Inhalte, die vielleicht nie angesehen werden.',
    trigger: 'Laden der Seite für sichtbare Bilder; Scrollen für Bilder unterhalb des sichtbaren Bereichs.',
    whyUseful:
      'Ohne reservierten Bereich schiebt ein spät eintreffendes Bild den Text nach unten, während man liest (eine Layoutverschiebung). Ohne Platzhalter ist der Bereich leer, und das Bild taucht schlagartig auf. Das Pattern beseitigt beide Probleme und lässt langsame Verbindungen ruhiger wirken.',
    userExperience: 'Zuerst erscheint ein weicher Farbschleier in den richtigen Proportionen, der dann zum Bild wird, während ringsum alles still steht.',
    commonlyUsed: ['Artikel und Blogs mit Titelbildern', 'Galerien und Produktlisten', 'Social-Media-Feeds', 'Dokumentations- und Marketingseiten'],
  },
  technical: {
    animationProperties: ['opacity (Überblendung)', 'filter: blur() am Platzhalter (statisch, nicht animiert)'],
    implementationTechniques: [
      'Platz reservieren: width- und height-Attribute am img setzen (der Browser leitet daraus ein Seitenverhältnis ab) oder die CSS-Eigenschaft aspect-ratio am Container verwenden.',
      'Platzhalter: die dominante Farbe als Hintergrund oder ein winziges Bild (zum Beispiel 20 px breit, als Data-URI eingebettet), hochskaliert mit filter: blur(). Beim Build oder Upload berechnen, nicht im Browser.',
      'Enthüllen: das vollständige Bild mit opacity 0 über dem Platzhalter rendern und im load-Event des Bilds auf 1 setzen (wo verfügbar img.decode() verwenden, um Ruckeln beim ersten Zeichnen zu vermeiden). Den Platzhalter danach entfernen.',
      'Lazy Loading: loading="lazy" an img-Elementen unterhalb des sichtbaren Bereichs verwenden und es bei dem Bild vermeiden, das am wahrscheinlichsten der größte Inhalt im sichtbaren Bereich ist. Für eigenes Verhalten einen IntersectionObserver mit rootMargin verwenden, damit das Laden kurz vor dem Eintritt des Bilds in den Viewport beginnt.',
      'Den Alternativtext des echten Bilds immer am img-Element behalten; der Platzhalter ist dekorativ.',
      'In dieser Demo sind die Bilder lokal erzeugte Inline-SVG-Szenen, und das Laden wird mit Timern simuliert; es wird kein Netzwerk verwendet.',
    ],
    suggestedTiming: 'Überblendung 300 – 600 ms. Radius der Unschärfe des Platzhalters etwa 12 – 30 px, leicht skaliert (etwa 1,1 – 1,2), damit unscharfe Ränder außerhalb des Bereichs bleiben.',
    suggestedEasing: 'ease-out für die Überblendung.',
    performance: [
      'Ein fester, reservierter Bereich verhindert Layoutverschiebungen; opacity lässt sich gut vom Compositor verarbeiten.',
      'Platzhalter winzig halten (eine Farbe oder einige hundert Bytes) und mit CSS unscharf machen, statt große unscharfe Dateien auszuliefern.',
      'Bilder unterhalb des sichtbaren Bereichs per Lazy Loading laden; das wichtigste Bild im sichtbaren Bereich nicht.',
      'Responsive Bilder (srcset und sizes) bevorzugen, damit die Datei zur Anzeigegröße passt.',
    ],
    accessibility: [
      'Das endgültige Bild hat einen aussagekräftigen Alternativtext (oder alt="", wenn es dekorativ ist). Der Platzhalter ist aria-hidden.',
      'Bei wichtigen Bildern optional den Abschluss über eine Live-Region (polite) ansagen; bei dekorativen Inhalten ist das meist unnötig.',
      'prefers-reduced-motion respektieren: eine sehr kurze oder gar keine Überblendung verwenden.',
      'Sich nicht allein auf den Platzhalter verlassen, um Inhalte zu vermitteln; er ist nur ein Ersatz.',
    ],
    compatibility: [
      'Das loading-Attribut und CSS aspect-ratio sind in aktuellen Browsern verfügbar; per Feature-Erkennung prüfen und bei Bedarf auf sofortiges Laden und explizite width/height zurückfallen.',
    ],
  },
  bestPractices: {
    whenToUse: ['Bilder, deren Größe vorab bekannt ist', 'Bildlastige Seiten und Galerien', 'Verbindungen, bei denen Bilder spürbar Zeit brauchen'],
    whenNotToUse: ['Winzige Icons, die sofort laden', 'Das eine wichtigste Bild im sichtbaren Bereich, bei dem eine einfache, frühe Anfrage besser ist als Lazy Loading', 'Bilder, deren Abmessungen unbekannt sind und nicht reserviert werden können'],
    recommendedBehavior: [
      'Den Bereich immer mit width/height oder aspect-ratio reservieren.',
      'Einen Platzhalter verwenden, der den dominanten Farben des Bilds ähnelt.',
      'Nur Bilder unterhalb des sichtbaren Bereichs per Lazy Loading laden.',
      'Den Übergang kurz und auf der ganzen Seite einheitlich halten.',
    ],
    commonMistakes: [
      'Kein reservierter Platz, sodass geladene Bilder den Text nach unten schieben (Layoutverschiebung)',
      'Lazy Loading für das Titelbild, wodurch sich der sichtbarste Inhalt verzögert',
      'Schwere Platzhalter, die so viel kosten wie ein kleines Bild',
      'Den Alternativtext am endgültigen Bild vergessen',
    ],
    mobile: ['Responsive Bildquellen und bei langsamen Verbindungen eine etwas größere rootMargin verwenden, damit Bilder bereitstehen, während man scrollt.'],
    reducedMotion: 'Die Überblendung wird auf etwa 120 ms verkürzt, was einen abrupten Wechsel trotzdem vermeidet; der Platzhalter bleibt unscharf, was eine statische Darstellung ist, und der reservierte Bereich garantiert, dass sich nichts bewegt.',
  },
  useCases: [
    { context: 'Redaktion', example: 'Ein Titelfoto erscheint aus einem unscharfen Farbschleier, während der Text des Artikels an seinem Platz bleibt.' },
    { context: 'E-Commerce', example: 'Produktraster reservieren jede Kachel, sodass die Seite nicht springt, während Vorschaubilder laden.' },
    { context: 'Galerien', example: 'Bilder unterhalb des sichtbaren Bereichs werden angefordert, während man zu ihnen scrollt.' },
  ],
}

function implementation(_config: ProgressiveImageConfig): ReturnType<DocsTranslation<ProgressiveImageConfig>['implementation']> {
  return {
    'html-css': {
      explanation: 'Ein reservierter Bereich, ein unscharfer Platzhalter und das echte Bild, das beim Laden einblendet. width- und height-Attribute plus aspect-ratio halten das Layout stabil.',
      notes: [
        'REPLACE_WITH_THUMBNAIL_BASE64 durch ein etwa 20 px breites JPEG ersetzen (Base64-kodiert); es und die dominante Farbe beim Upload oder Build erzeugen, nicht im Browser.',
        'Das Skript prüft img.complete, weil ein Bild aus dem Cache bereits fertig sein kann, bevor der Listener angehängt wird.',
      ],
    },
    react: {
      explanation: 'Eine wiederverwendbare Komponente, die den Bereich reserviert, den Platzhalter zeigt und das Bild einblendet. Lazy Loading übernimmt der Browser.',
      notes: ['Für das Titelbild im sichtbaren Bereich loading="eager" übergeben (und fetchpriority="high" in Betracht ziehen).'],
    },
  }
}

function prompt(config: ProgressiveImageConfig): string {
  const { blur, fade, loadTime, lazy } = config
  return `Setze progressives Laden von Bildern (Blur-up / LQIP) für einen Artikel mit Titelbild und zweispaltiger Galerie um.

Layout
- Jedes Bild sitzt in einem Bereich mit reserviertem Seitenverhältnis (16:9 für das Titelbild, 4:3 für Galeriebilder), sodass beim Laden der Bilder keine Layoutverschiebung entsteht. Der Text darunter darf sich nie bewegen.

Platzhalter und Enthüllen
- Zeige zuerst einen Platzhalter: die dominante Farbe des Bilds mit weichen Farbflecken, um ${blur}px unscharf gemacht und auf 1.2 skaliert, damit unscharfe Ränder verborgen bleiben. Er ist dekorativ (aria-hidden).
- Sobald das vollständige Bild geladen ist (hier nach etwa ${loadTime} ms simuliert, je Bild leicht unterschiedlich), blende über: opacity des Bilds 0 → 1 und opacity des Platzhalters 1 → 0 über ${fade} ms mit ease-out.
- ${lazy ? 'Lazy Loading: Nur das Titelbild lädt sofort. Bilder unterhalb des sichtbaren Bereichs beginnen zu laden, wenn sie dem Viewport des eigenen Scroll-Containers des Artikels nahe kommen (IntersectionObserver mit diesem Container als root). Zeige, welche Bilder noch nicht angefordert sind.' : 'Sofortiges Laden: Jedes Bild beginnt sofort zu laden.'}
- Erzeuge die Bilder lokal (Inline-SVG-Szenen); lade nie Bilder aus dem Netz.
- Die zu vermeidende einfache Variante: kein reservierter Platz und kein Platzhalter, sodass Bilder spät und schlagartig auftauchen und den Text nach unten schieben. Miss und zeige, um wie viele Pixel sich der Inhalt darunter verschoben hat.

Barrierefreiheit und Performance
- Gib jedem endgültigen Bild einen aussagekräftigen Alternativtext. Sag für dekorative Platzhalter nichts an.
- Verkürze die Überblendung bei prefers-reduced-motion: reduce auf etwa 120 ms.
- Animiere nur opacity; halte Platzhalter winzig.

Endergebnis: eine stabile Seite, auf der Bilder aus weicher Farbe zu Details werden, ohne dass etwas springt.`
}

export { documentation, implementation, prompt }
