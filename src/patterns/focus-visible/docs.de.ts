import type { DocsTranslation } from '@/registry/localize'
import type { FocusVisibleConfig } from './index'

const documentation: DocsTranslation<FocusVisibleConfig>['documentation'] = {
  overview: {
    whatItIs:
      'Ein sichtbarer Fokusindikator zeigt Tastaturnutzern, welches Bedienelement auf den nächsten Tastendruck reagiert. Mit der Pseudoklasse :focus-visible kann eine Seite einen auffälligen Rahmen zeigen, wenn der Fokus per Tastatur ankommt, ohne ihn auf Buttons zu zeichnen, die gerade mit der Maus angeklickt wurden.',
    howItWorks:
      'Browser wenden für :focus-visible eine Heuristik an: Fokus durch Tastaturnavigation passt, ebenso Fokus auf Texteingabefeldern; Fokus durch einen Mausklick auf einen Button passt in der Regel nicht. Die Demo setzt dieselbe Idee im State um: Sie verfolgt, ob die letzte Eingabe vom Zeiger oder von einer Taste kam, und zeichnet ein einziges Rahmen-Element nur bei Tastaturfokus oder in Textfeldern. Der Rahmen ist eine 2 px breite Outline mit 2 px Abstand, damit er auf jedem Hintergrund lesbar bleibt, und er gleitet mit einem kurzen Übergang zum nächsten Bedienelement. In der Produktion das CSS mit :focus-visible schreiben und den Browser entscheiden lassen; die Demo bildet die Logik nach, weil per Skript gesetzter Fokus :focus-visible nicht auslöst. Außerdem zeigt die Demo mit scroll-padding an ihrem eigenen Scroll-Container, dass ein Sticky-Header das fokussierte Bedienelement nicht verdecken darf.',
    trigger: 'Bewegung des Tastaturfokus (Tab, Umschalt+Tab, Pfeiltasten); ein Mausklick auf einen Button zeigt den Rahmen nicht.',
    whyUseful:
      'Ohne sichtbaren Indikator verlieren Tastaturnutzer ihre Position auf der Seite. Mit :focus-visible vermeiden Designer die visuelle Unruhe von Rahmen bei jedem Klick und behalten den Indikator für alle, die ihn brauchen.',
    userExperience:
      'Nach einem Klick auf einen Button bleibt die Oberfläche ruhig. Nach einem Druck auf Tab erscheint ein deutlicher Rahmen, der beim Navigieren von Bedienelement zu Bedienelement wandert.',
    commonlyUsed: ['Buttons, Links und Formularelemente', 'Eigene Widgets wie Schalter, Tabs und Menüs', 'Designsysteme mit einem gemeinsamen Fokus-Token', 'Seiten mit Sticky-Headern und -Footern'],
  },
  technical: {
    animationProperties: ['outline, outline-offset oder box-shadow für den Rahmen selbst', 'transform, width und height, wenn ein einzelnes Rahmen-Element zwischen Bedienelementen wandert (wie in dieser Demo)'],
    implementationTechniques: [
      ':focus-visible { outline: 2px solid var(--focus); outline-offset: 2px } an interaktiven Elementen',
      'Die Outline nie entfernen, ohne sie zu ersetzen; wenn outline: none nötig ist, eine ebenso sichtbare Alternative bereitstellen',
      'Eine Fokusfarbe mit ausreichendem Kontrast sowohl zum Bedienelement als auch zur Seite, im hellen wie im dunklen Erscheinungsbild',
      'scroll-padding-top und scroll-padding-bottom am Scroll-Container, damit der Fokus nicht von Sticky-Leisten verdeckt wird',
      'Ein zustandsgesteuerter Rahmen (Eingabemodalität aus keydown und pointerdown verfolgt), wo per Skript gesetzter Fokus wie Tastaturfokus aussehen muss, etwa in Demos und Tests',
      'Optional eine Lücke zwischen Bedienelement und Rahmen, damit er sich von hellen wie von dunklen Hintergründen abhebt',
    ],
    suggestedTiming: '100 – 180 ms, wenn der Rahmen wandert oder überblendet; ganz ohne Animation ist ebenfalls in Ordnung.',
    suggestedEasing: 'cubic-bezier(0.22, 1, 0.36, 1) (ease-out).',
    performance: [
      'Änderungen an outline und opacity sind günstig. Ein wandernder Rahmen nutzt transform, width und height; dafür nur ein einziges Element verwenden.',
      'Die Geometrie einmal pro Fokus-Event lesen, nicht in Schleifen.',
    ],
    accessibility: [
      'Die WCAG verlangen, dass der Tastaturfokus sichtbar ist (2.4.7). Das neuere Kriterium Focus Appearance (2.4.13) beschreibt Mindestgröße und Kontrast; die angestrebte Konformitätsstufe prüfen.',
      'Focus Not Obscured (2.4.11) bedeutet, dass ein fokussiertes Bedienelement nicht vollständig von seiteneigenen Inhalten wie einem Sticky-Header verdeckt sein darf; scroll-padding ist die einfachste Lösung.',
      'Nicht allein auf Farbe setzen; eine eindeutige Farbe mit einer klaren Form (Outline) und ausreichender Stärke kombinieren.',
      'Mindestens 3:1 Kontrast zwischen Rahmen und angrenzenden Farben sicherstellen.',
      'Hochkontrast- und forced-colors-Modi entfernen eigene Farben; eine Outline statt nur eines box-shadow beibehalten, damit der Browser sie umfärben kann.',
      'Texteingabefelder sollten den Fokus immer zeigen: Gleich wird getippt.',
    ],
    compatibility: [':focus-visible wird in aktuellen Browsern unterstützt; die genaue Heuristik unterscheidet sich leicht zwischen ihnen. Eine :focus-Rückfalllösung nur bereitstellen, wenn sehr alte Browser unterstützt werden müssen.'],
  },
  bestPractices: {
    whenToUse: ['Immer. Jedes interaktive Element braucht einen Fokusstil.'],
    whenNotToUse: ['Den Indikator nie ganz entfernen. Den Fokus nicht an Elementen verbergen, die ihn per Tastatur erhalten können.'],
    recommendedBehavior: [
      'Ein einziges Fokus-Token im ganzen Produkt verwenden',
      'Den Rahmen mit Abstand setzen, damit er das Bedienelement nicht berührt',
      'Ein Rahmen von etwa 2 px mit 2 px Abstand ist ein guter Ausgangspunkt',
      'Testen, indem die ganze Seite nur mit Tab durchlaufen wird',
    ],
    commonMistakes: [
      'outline: none ohne Ersatz',
      'Ein Rahmen in derselben Farbe wie Bedienelement oder Hintergrund',
      'Rahmen, die von overflow: hidden an einem Elternelement abgeschnitten werden',
      'Sticky-Header, die das fokussierte Element verdecken',
      'Eigene Bedienelemente (div mit onClick), die überhaupt keinen Fokus erhalten können',
    ],
    mobile: ['Auf Touch-Geräten erscheinen Fokusrahmen meist nur, wenn eine externe Tastatur verwendet wird. Dasselbe CSS deckt beides ab.'],
    reducedMotion: 'Der Rahmen erscheint und verschwindet mit einer kurzen Änderung der Deckkraft, ohne zu wandern; seine Position ändert sich sofort.',
  },
  useCases: [
    { context: 'Einstellungsformular', example: 'Rahmen an Eingabefeldern, Schaltern, Buttons und Links beim Navigieren mit Tab.' },
    { context: 'Datentabelle', example: 'Ein Fokusrahmen an der aktiven Zelle, der nicht unter die Sticky-Kopfzeile gerät.' },
    { context: 'Designsystem', example: 'Ein einziges --focus-Token, das jede Komponente verwendet.' },
  ],
}

function implementation(config: FocusVisibleConfig): ReturnType<DocsTranslation<FocusVisibleConfig>['implementation']> {
  const { ringWidth, ringOffset, scrollPadding } = config
  return {
    css: {
      explanation: `Ein ${ringWidth} px breiter Rahmen mit ${ringOffset} px Abstand über :focus-visible${scrollPadding ? ', dazu Scroll-Padding für einen Sticky-Header' : ''}.`,
      notes: ['In gewöhnlichen Produkten ist dieses CSS alles, was nötig ist; der Browser wendet seine :focus-visible-Heuristik an.'],
    },
    typescript: { explanation: 'Die Modalitäts-Heuristik ausgeschrieben, für Fälle, in denen der Fokus per Skript verschoben wird und :focus-visible nicht greift.' },
    html: { explanation: 'Stil-Hook für das Modalitäts-Skript oben.' },
  }
}

function prompt(config: FocusVisibleConfig): string {
  return `Implementiere ein System sichtbarer Fokusindikatoren für ein Einstellungsformular mit Buttons, einem Link, zwei Schaltern und Texteingabefeldern.

Darstellung
- Tastaturfokus zeichnet einen ${config.ringWidth} px breiten, durchgezogenen Rahmen in einer --focus-Farbe mit ${config.ringOffset} px Abstand (Lücke), lesbar im hellen und im dunklen Erscheinungsbild (mindestens 3:1 gegenüber angrenzenden Farben).
- Ein Mausklick auf einen Button zeigt den Rahmen nicht; Texteingabefelder zeigen ihn immer. :focus-visible verwenden und den Browser entscheiden lassen; wo der Fokus per Skript verschoben wird, die Eingabemodalität verfolgen (keydown oder pointerdown) und denselben Rahmen anwenden.
- Der Rahmen wandert mit einem ease-out-Übergang von ${config.transitionMs} ms zwischen den Bedienelementen (bei prefers-reduced-motion nur opacity).
- Nie outline: none ohne Ersatz verwenden. Eine Outline beibehalten (nicht nur box-shadow), damit der forced-colors-Modus funktioniert.

Layout
- Die Einstellungsseite scrollt in einem eigenen Container mit einem 52 px hohen Sticky-Header. ${config.scrollPadding ? 'scroll-padding-top (Höhe des Headers plus Rahmen und ein Rand) und scroll-padding-bottom am Container setzen, damit ein fokussiertes Bedienelement nie unter dem Header verborgen ist.' : 'Kein Scroll-Padding hinzufügen (diese Variante zeigt das Problem, dass fokussierte Bedienelemente verdeckt werden können).'}
- Schalter nutzen role="switch" mit aria-checked und einer sichtbaren Beschriftung.

Prüfe das Ergebnis, indem du das ganze Formular nur mit Tab und Umschalt+Tab durchläufst.`
}

export { documentation, implementation, prompt }
