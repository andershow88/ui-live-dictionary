import type { DocsTranslation } from '@/registry/localize'
import type { CollapsibleSidebarConfig } from './index'

const documentation: DocsTranslation<CollapsibleSidebarConfig>['documentation'] = {
  overview: {
    whatItIs:
      'Eine einklappbare Seitenleiste ist ein Navigationsbereich, der von einem breiten Drawer mit Beschriftungen zu einer schmalen Leiste aus Icons schrumpfen kann, statt zu verschwinden. Die Icon-Leiste hält jedes Ziel einen Klick entfernt und gibt dem Inhaltsbereich mehr Platz.',
    howItWorks:
      'Ein Umschalt-Button mit aria-expanded wechselt zwischen einem ausgeklappten und einem eingeklappten Zustand. Die Breite der Seitenleiste wird animiert, die Beschriftungen blenden aus, und die Icons bleiben an derselben horizontalen Position, sodass nichts springt. In der Icon-Leiste zeigt jedes Icon bei Hover und bei Tastaturfokus einen Tooltip mit seinem Namen. Navigationsgruppen klappen an Ort und Stelle auf und klappen zuerst die Seitenleiste aus, wenn sie aus der Icon-Leiste heraus benutzt werden. Ein Tastenkürzel wie Cmd/Strg+B schaltet sie per Tastatur um.',
    trigger: 'Der Umschalt-Button, das Tastenkürzel Cmd/Strg+B oder die Wahl einer Gruppe, während die Seitenleiste eine Icon-Leiste ist.',
    whyUseful:
      'Wer das Produkt kennt, gewinnt horizontalen Platz zurück, ohne die Orientierung zu verlieren: Die Icons bleiben als Anker, die aktive Seite ist weiterhin markiert, und die vollen Beschriftungen sind einen Klick entfernt.',
    userExperience:
      'Die Seitenleiste gleitet zu einer schmalen Icon-Leiste, während die Beschriftungen ausblenden. Hovern oder Fokussieren eines Icons zeigt seinen Namen, und die Markierung des aktiven Eintrags bleibt in beiden Zuständen an ihrem Icon ausgerichtet.',
    commonlyUsed: ['SaaS-Dashboards und Admin-Konsolen', 'E-Mail- und Messaging-Apps', 'Entwicklerwerkzeuge und Dokumentationsseiten', 'Design- und Projektmanagement-Apps'],
  },
  technical: {
    animationProperties: ['width (die Seitenleiste)', 'opacity (Beschriftungen, Badges)', 'grid-template-rows (Navigationsgruppen)'],
    implementationTechniques: [
      'Ein einziges Element, dessen Breite per CSS-Transition zwischen zwei Werten wechselt',
      'Icons mit festem Innenabstand positioniert, damit sie sich beim Ändern der Breite nicht bewegen',
      'Beschriftungen bleiben im DOM (opacity und Beschneiden), damit die zugänglichen Namen in der Icon-Leiste gleich bleiben',
      'aria-expanded und aria-controls am Umschalter; aria-current="page" am aktiven Link',
      'Zustandsgesteuerte Tooltips bei Hover und Tastaturfokus, positioniert anhand der gemessenen Geometrie des Eintrags',
      'Ein Tastenkürzel, das am Container der Anwendung behandelt wird',
    ],
    suggestedTiming:
      '200 – 280 ms für die Änderung der Breite; beim Einklappen blenden die Beschriftungen etwas schneller aus, als sich die Breite ändert, und beim Ausklappen etwas verzögert ein, damit sie nie umbrechen.',
    suggestedEasing: 'Ease-out wie cubic-bezier(0.22, 1, 0.36, 1) für die Breite; linear oder Ease-out für die opacity der Beschriftungen.',
    performance: [
      'Eine Animation der Breite löst ein Layout der Seitenleiste und des Inhaltsbereichs aus. Für einen einzelnen Bereich mit kleinem DOM ist das unproblematisch; bei schwerem Inhalt transform auf einem Overlay animieren oder eine feste Inhaltsbreite verwenden.',
      'Mit white-space: nowrap und overflow: hidden verhindern, dass Beschriftungen während des Übergangs umbrechen.',
      'Layout nicht in jedem Frame lesen; den Anker des Tooltips einmal messen, wenn er erscheint.',
    ],
    accessibility: [
      'Der Umschalter ist ein Button mit aria-expanded und aria-controls, das auf die Seitenleiste verweist; sein Name ändert sich nur, wenn der reine Icon-Zustand eine klarere Beschriftung braucht, und er muss weiterhin jeden sichtbaren Text enthalten.',
      'Den Linktext in der Icon-Leiste im DOM behalten, damit assistive Technologien jedes Ziel weiterhin ansagen; ihn nicht durch eine abweichende Beschriftung nur für das Icon ersetzen.',
      'Die aktuelle Seite mit aria-current="page" kennzeichnen und sich nicht allein auf Farbe verlassen (die Demo nutzt zusätzlich einen Balken).',
      'Tooltips bei Tastaturfokus wie bei Hover zeigen und sie in einem echten Produkt mit Esc schließbar machen (WCAG 1.4.13 Content on Hover or Focus).',
      'Verborgene Einträge einer Gruppe sind inert, sodass sie keinen Fokus erhalten können.',
    ],
    compatibility: [
      'Das Attribut inert nimmt hier eingeklappte Einträge einer Gruppe aus der Tab-Reihenfolge; per Feature-Erkennung prüfen oder, wo es fehlt, aria-hidden mit tabindex="-1" verwenden.',
    ],
  },
  bestPractices: {
    whenToUse: ['Apps mit fünf oder mehr Zielen auf oberster Ebene', 'Breite Layouts, in denen der Inhalt vom zusätzlichen Platz profitiert', 'Täglich genutzte Produkte, in denen Icons schnell gelernt werden'],
    whenNotToUse: ['Wenige Ziele, die in eine obere Leiste passen', 'Mobile Layouts (eine untere Tab-Leiste oder einen Drawer verwenden)', 'Icons, die ohne Beschriftung mehrdeutig sind'],
    recommendedBehavior: [
      'Wiedererkennbare Icons verwenden und in der Icon-Leiste die Beschriftung immer als Tooltip anbieten.',
      'Die Icons während des Übergangs an Ort und Stelle halten und die Wahl der Nutzer speichern (zum Beispiel im Local Storage).',
      'Den Umschalter leicht auffindbar machen und ein Tastenkürzel anbieten.',
      'Die Seitenleiste ausklappen, wenn eine Gruppe aus der Icon-Leiste benutzt wird, statt ein schwebendes Untermenü über dem Inhalt zu öffnen.',
    ],
    commonMistakes: [
      'Icons, die seitlich springen, während die Breite animiert wird',
      'Beschriftungen, die während des Übergangs umbrechen oder mitten im Wort abgeschnitten werden',
      'Tooltips nur bei Hover',
      'Ein eingeklappter Zustand, in dem die aktive Seite nicht mehr erkennbar ist',
    ],
    mobile: [
      'Auf kleinen Bildschirmen die Icon-Leiste durch eine untere Tab-Leiste oder einen überlagernden Drawer ersetzen; eine dauerhafte Icon-Leiste lässt selten genug Breite für den Inhalt.',
    ],
    reducedMotion:
      'Bei reduzierter Bewegung wechseln Breite und Sichtbarkeit der Beschriftungen sofort. Den Zustandswechsel zeigt das Layout selbst, daher hängt nichts von der Animation ab.',
  },
  useCases: [
    { context: 'Projektwerkzeuge', example: 'Übersicht, Eingang, Projekte (eine Gruppe), Berichte und Einstellungen, die beim Bearbeiten auf Icons einklappen.' },
    { context: 'Admin-Konsolen', example: 'Eine lange Liste von Bereichen, die auf Laptop-Bildschirmen erreichbar bleiben muss.' },
    { context: 'Dokumentation', example: 'Ein Baum von Abschnitten, der für konzentriertes Lesen auf Icons einklappt.' },
  ],
  interpretationNote:
    'Eingeklappt ist die Komponente als Navigation Rail (Material Design) bekannt, ausgeklappt als Navigation Drawer. Die Demo vereint beides in einer Komponente. Die Vergleichsvariante zeigt ein Hamburger-Menü, das die Navigation vollständig verbirgt.',
}

function implementation(_config: CollapsibleSidebarConfig): ReturnType<DocsTranslation<CollapsibleSidebarConfig>['implementation']> {
  return {
    react: {
      explanation:
        'Eine Seitenleiste, deren Breite zwischen ausgeklapptem Zustand und Icon-Leiste animiert wird, mit Beschriftungen, die im DOM bleiben, einem Umschalter mit aria-expanded und dem Tastenkürzel Cmd/Strg+B.',
      notes: [
        'Den Tooltip neben dem fokussierten oder gehoverten Eintrag positionieren (einmal messen) und ihn in einem echten Produkt mit Esc ausblenden.',
        'Die Demo hält die Icons auf einem festen Innenabstand, damit sie sich nicht bewegen; in beiden Breiten denselben Wert verwenden.',
      ],
    },
    css: {
      explanation: 'Der Übergang der Breite, das Ausblenden der Beschriftungen und die Anpassung für reduzierte Bewegung.',
    },
  }
}

function prompt(config: CollapsibleSidebarConfig): string {
  return `Baue in einem Anwendungsrahmen eine einklappbare Seitenleiste, die zu einer Icon-Leiste schrumpft.

Layout: eine Seitenleiste mit einer Logozeile, einer Hauptnavigation (Übersicht, Eingang mit einem Badge für Ungelesenes, eine aufklappbare Gruppe „Projekte“ mit drei Projekten, Berichte) und einem unteren Bereich mit Einstellungen und einem Umschalter „Einklappen“. Der Inhaltsbereich zeigt den Seitentitel und einige Kennzahlen. Ausgeklappte Breite 224 px, Breite der Icon-Leiste ${config.railWidth} px.

Einklappen: Animiere die Breite der Seitenleiste über ${config.duration} ms mit cubic-bezier(0.22, 1, 0.36, 1). Die Beschriftungen blenden aus (etwas schneller als die Breite) und beim Ausklappen leicht verzögert ein, damit sie nie umbrechen. Die Icons behalten in beiden Zuständen dieselbe horizontale Position (fester linker Innenabstand). Der aktive Eintrag behält seinen Hintergrund und einen Akzentbalken von 3 px, damit die Markierung ausgerichtet bleibt. Der Badge für Ungelesenes wird in der Icon-Leiste zu einem kleinen Punkt am Icon.

Barrierefreiheit: eine nav-Landmark mit aria-label="Main", Links mit aria-current="page" am aktiven Link und Beschriftungen, die in der Icon-Leiste im DOM bleiben. Der Umschalter ist ein Button mit aria-expanded und aria-controls, das auf die Seitenleiste verweist; eingeklappt ist sein zugänglicher Name „Seitenleiste ausklappen“ (er muss seinen sichtbaren Text enthalten). Ein Klick auf eine Gruppe im eingeklappten Zustand klappt die Seitenleiste aus und öffnet die Gruppe. Einträge einer Gruppe sind inert, solange sie verborgen sind. Behandle Cmd/Strg+B am Container der Anwendung (nicht global).

Tooltips: ${config.tooltips ? 'Zeige in der Icon-Leiste bei Hover mit dem Zeiger und bei Tastaturfokus einen Tooltip mit dem Namen des Ziels, positioniert neben dem Eintrag anhand seiner gemessenen Geometrie' : 'Tooltips sind in dieser Konfiguration ausgeschaltet, die Icon-Leiste verlässt sich also allein auf die Icons'}.

Reduzierte Bewegung: Breiten und Sichtbarkeit der Beschriftungen sofort ändern. Nur Tokens verwenden und Zielflächen von mindestens 24 px einhalten.

Vergleichsvariante: ein Hamburger-Button, der die ganze Seitenleiste verbirgt (Breite 0, kein Übergang) und keine Icons zurücklässt.

Ergebnis: eine Seitenleiste, die Platz zurückgibt, ohne dass die Orientierung verloren geht.`
}

export { documentation, implementation, prompt }
