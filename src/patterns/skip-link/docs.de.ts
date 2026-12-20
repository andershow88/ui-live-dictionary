import type { DocsTranslation } from '@/registry/localize'
import type { SkipLinkConfig } from './index'

const documentation: DocsTranslation<SkipLinkConfig>['documentation'] = {
  overview: {
    whatItIs:
      'Ein Skip-Link ist ein seiteninterner Link an erster Stelle im Dokument, mit dem Menschen, die Tastatur oder Schaltersteuerung nutzen, wiederholte Blöcke wie den Header und die Navigation der Website überspringen und direkt zum Hauptinhalt gelangen. Meist ist er unsichtbar, bis er Tastaturfokus erhält.',
    howItWorks:
      'Der Link ist das erste fokussierbare Element. Er verweist mit einem gewöhnlichen Fragment-Link auf die main-Landmark. Er ist visuell verborgen (aus dem sichtbaren Bereich verschoben, nie display: none oder visibility: hidden, was ihn aus der Tab-Reihenfolge entfernen würde) und wird mit :focus eingeblendet. Das Aktivieren verschiebt den Fokus auf das Ziel; weil eine Landmark wie main standardmäßig nicht fokussierbar ist, bekommt das Ziel tabindex="-1", damit es programmatisch fokussiert werden kann, und das nächste Drücken von Tab macht dort weiter. Der Zähler in der Demo zeigt die Wirkung: Ohne den Link ist jeder Navigationslink ein Tab-Stopp vor dem Inhalt; mit ihm genügen ein Tab-Anschlag und Enter.',
    trigger: 'Das erste Drücken von Tab nach dem Laden der Seite, gefolgt von Enter auf dem eingeblendeten Link.',
    whyUseful:
      'Wiederholte Navigation ist einmal erträglich, kostet aber auf jeder Seite Zeit für Menschen, die nicht zeigen und klicken können. Ein Skip-Link ist ein günstiger, weithin verstandener Weg, sie zu umgehen, und hilft auch Menschen, die Bildschirmlupen oder Sprachsteuerung nutzen.',
    userExperience:
      'Mausnutzer bemerken ihn nie. Tastaturnutzer drücken einmal Tab, sehen oben links einen klar beschrifteten Link erscheinen, drücken Enter und befinden sich an der Überschrift der Seite, die Navigation hinter sich.',
    commonlyUsed: ['Marketing- und Dokumentationsseiten mit langer Navigation', 'Webanwendungen mit dauerhaft sichtbarer Seitenleiste', 'E-Commerce-Seiten mit Mega-Menüs', 'Websites von Behörden und öffentlicher Verwaltung'],
  },
  technical: {
    animationProperties: ['transform: translateY() und opacity zum Einblenden des Links (optional)', 'background-color für die Hervorhebung des Fokus am Ziel'],
    implementationTechniques: [
      'Ein <a href="#main"> als allererstes fokussierbares Element der Seite',
      'Verbergen durch Positionieren außerhalb des Bildschirms oder Verschieben aus dem Viewport; Einblenden mit :focus (oder :focus-visible)',
      'tabindex="-1" am Ziel, damit es programmatisch fokussiert werden kann, ohne zum Tab-Stopp zu werden',
      'Scrollen und Fokus gemeinsam behandeln: focus({ preventScroll: true }), gefolgt von einem expliziten Scrollen, wenn ein Sticky-Header das Ziel verdecken würde',
      'In einer Single-Page-Anwendung den Fokus in einem Klick-Handler verschieben, weil der Router das möglicherweise nicht übernimmt',
    ],
    suggestedTiming: 'In etwa 150 – 200 ms einblenden oder sofort; die Hervorhebung des Ziels 1 – 2 Sekunden lang halten.',
    suggestedEasing: 'ease-out für das Einblenden. Sonst ist nichts animiert.',
    performance: ['Für das grundlegende Pattern ist kein Skript nötig.', 'Beim Erscheinen des Links ändern sich nur transform und opacity.'],
    accessibility: [
      'Den Link in der Tab-Reihenfolge halten, während er verborgen ist: kein display: none und kein visibility: hidden.',
      'Ist er fokussiert, muss er vollständig sichtbar sein, mit ausreichendem Kontrast, lesbarer Größe und einem unverkennbaren Fokusindikator.',
      'Der Linktext nennt das Ziel, z. B. „Zum Hauptinhalt springen“.',
      'Das Ziel braucht tabindex="-1"; sonst scrollen manche Browser zwar dorthin, lassen den Fokus aber zurück.',
      'Ein Skip-Link ist ein Weg, Blöcke zu umgehen. Landmarks (header, nav, main) und Überschriften sind weitere, und die WCAG behandeln sie als Alternativen; für reine Tastaturnutzer bleibt der Skip-Link der zuverlässigste.',
      'Sticky-Header können das fokussierte Ziel verdecken; scroll-margin-top oder scroll-padding-top verwenden.',
    ],
    compatibility: ['Fragment-Links und tabindex="-1" werden in allen aktuellen Browsern unterstützt. Das Verhalten in den eigenen Ziel-Browsern und Screenreadern prüfen, besonders in Single-Page-Anwendungen.'],
  },
  bestPractices: {
    whenToUse: ['Jede Seite mit wiederholten Blöcken vor dem Hauptinhalt', 'Seiten mit langer Navigation oder mehreren Bedienelementen im Header', 'Anwendungen mit einer dauerhaften Seitenleiste vor dem Inhalt'],
    whenNotToUse: ['Seiten, die mit dem Hauptinhalt beginnen und keine wiederholten Blöcke haben', 'Als Ersatz für richtige Landmarks und Überschriften; beides verwenden'],
    recommendedBehavior: [
      'Den Link zum ersten fokussierbaren Element machen',
      'Den Link bei Fokus mit kontrastreichem Stil einblenden',
      'Den Fokus auf das Ziel verschieben, nicht nur die Scrollposition',
      'Auf komplexen Seiten für jeden großen wiederholten Block einen Skip-Link anbieten',
    ],
    commonMistakes: [
      'Den Link mit display: none verbergen, wodurch er aus dem Tastaturweg verschwindet',
      'Auf ein Element verweisen, das keinen Fokus erhalten kann, sodass der nächste Tab-Anschlag wieder oben beginnt',
      'Den Link hinter dem Sticky-Header oder zu klein zum Lesen einblenden',
      'Das Sprungziel ohne sichtbare Fokusanzeige lassen, sodass Nutzer nicht wissen, wo sie sind',
    ],
    mobile: ['Touch-Nutzer brauchen den Link meist nicht, externe Tastaturen und Schaltergeräte aber schon. Solange er verborgen bleibt, kostet er nichts.'],
    reducedMotion:
      'Der Link erscheint mit einer kurzen Änderung der Deckkraft, statt hereinzugleiten, und der Seitencontainer springt zum Ziel, statt weich zu scrollen; Fokus und Hervorhebung verhalten sich identisch.',
  },
  useCases: [
    { context: 'Marketing-Website', example: 'Ein Mega-Menü mit zehn Links überspringen und zur Seitenüberschrift gelangen.' },
    { context: 'Webanwendung', example: 'Seitenleiste und Symbolleiste überspringen und zum Inhaltsbereich gelangen.' },
    { context: 'Dokumentation', example: 'Den globalen Header und die Versionsauswahl überspringen und zum Artikel gelangen.' },
  ],
}

function implementation(config: SkipLinkConfig): ReturnType<DocsTranslation<SkipLinkConfig>['implementation']> {
  const { highlightMs } = config
  return {
    html: { explanation: 'Der Skip-Link steht im DOM an erster Stelle; das Ziel ist die main-Landmark mit tabindex="-1".' },
    css: {
      explanation: 'Der Link wird aus dem sichtbaren Bereich verschoben, bleibt aber fokussierbar, und erscheint bei Fokus.',
      notes: ['Für den verborgenen Zustand nicht display: none oder visibility: hidden verwenden.'],
    },
    typescript: { explanation: `Optionale Erweiterung: explizite Fokusbehandlung und eine Hervorhebung des Ziels für ${highlightMs} ms.` },
  }
}

function prompt(config: SkipLinkConfig): string {
  return `Implementiere einen Link „Zum Hauptinhalt springen“ für eine Seite, deren Header ein Logo, ${config.navLinks} Navigationslinks und einen Such-Button enthält.

Verhalten
- Der Skip-Link ist das erste fokussierbare Element im DOM. Er ist visuell verborgen (aus dem Viewport verschoben, opacity 0), bleibt aber in der Tab-Reihenfolge; nie display: none oder visibility: hidden.
- Bei Fokus erscheint er oben links auf der Seite (12 px Abstand vom Rand) mit kontrastreichem Hintergrund, gut lesbarem Text und einem 2 px breiten Fokusrahmen mit 2 px Abstand.
- Das Aktivieren verschiebt den Tastaturfokus auf die main-Landmark (tabindex="-1", focus({ preventScroll: true })) und scrollt den Hauptbereich in den sichtbaren Bereich, wobei scroll-margin-top einen Sticky-Header berücksichtigt.
- Das Ziel zeigt etwa ${config.highlightMs} ms lang eine kurze Hervorhebung, damit sichtbar ist, wohin der Fokus gegangen ist. Das nächste Drücken von Tab führt zum ersten Bedienelement im Hauptinhalt.
- Ein Vergleich der Tab-Anschläge ist optional: Ohne den Link sind ${config.navLinks + 3} Tab-Anschläge nötig, um das erste Bedienelement im Inhalt zu erreichen; mit ihm ein Tab-Anschlag plus Enter.

Barrierefreiheit
- Der Linktext beschreibt das Ziel. Kontrast von mindestens 4,5:1 für Text und 3:1 für den Fokusindikator.
- Funktioniert für Menschen, die Tastatur, Schaltersteuerung oder Sprachsteuerung nutzen; außerdem richtige Landmarks (header, nav, main) und Überschriften beibehalten.
- Bei prefers-reduced-motion: reduce mit einer kurzen Änderung der Deckkraft einblenden und springen statt weich zu scrollen.

Performance: reines CSS für das Einblenden; ein winziger Klick-Handler nur für das Fokusmanagement.`
}

export { documentation, implementation, prompt }
