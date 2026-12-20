import type { DocsTranslation } from '@/registry/localize'
import type { BreadcrumbsConfig } from './index'

const documentation: DocsTranslation<BreadcrumbsConfig>['documentation'] = {
  overview: {
    whatItIs:
      'Breadcrumbs zeigen als Pfad aus Links, wo die aktuelle Seite in einer Hierarchie liegt, von der obersten Ebene bis zur aktuellen Seite. Ist der Pfad für den verfügbaren Platz zu lang, klappen die mittleren Ebenen in einen Button „…“ zusammen, der eine kleine Liste der ausgeblendeten Ebenen öffnet.',
    howItWorks:
      'Der Pfad ist eine nav-Landmark mit einer geordneten Liste von Links. Die aktuelle Seite ist der letzte Eintrag und mit aria-current="page" gekennzeichnet; die Chevrons oder Schrägstriche zwischen den Einträgen sind dekorativ und vor assistiven Technologien verborgen. Damit der Pfad in einen schmalen Container passt, wird die natürliche Breite jedes Eintrags einmal gemessen, und die kleinste Zahl mittlerer Einträge, mit der der Pfad passt, wandert in ein Disclosure; der erste Eintrag und die letzten Einträge bleiben immer sichtbar.',
    trigger: 'Ein Klick auf eine übergeordnete Ebene, um dorthin zu navigieren, oder auf den Button „…“, um eingeklappte Ebenen zu zeigen. Die Breite des Containers entscheidet, was einklappt.',
    whyUseful:
      'Ein Breadcrumb-Pfad zeigt, wo man sich befindet, und führt mit einem Klick beliebig viele Ebenen nach oben. Das Einklappen der Mitte hält auf schmalen Bildschirmen den Anfang (den Kontext) und das Ende (die aktuelle Seite) sichtbar.',
    userExperience:
      'In einem breiten Container ist der ganze Pfad sichtbar. Wird er schmaler, verschwinden die mittleren Ebenen nacheinander hinter „…“, die aktuelle Seite verschwindet nie, und jede ausgeblendete Ebene bleibt über das Menü erreichbar.',
    commonlyUsed: ['Datei- und Dokumentbrowser', 'Kategorieseiten im E-Commerce', 'Admin-Konsolen und Einstellungsbäume', 'Dokumentationsseiten'],
  },
  technical: {
    animationProperties: ['Keine nötig; das Einklappen ist eine Layoutänderung. Das Menü nutzt transform und opacity.'],
    implementationTechniques: [
      'nav mit aria-label="Breadcrumb", die eine geordnete Liste (ol) enthält',
      'aria-current="page" am letzten Eintrag',
      'Dekorative Trennzeichen mit aria-hidden="true" (oder per CSS erzeugtem Inhalt)',
      'Eine verborgene Messzeile plus ResizeObserver, um zu berechnen, wie viele Einträge einklappen',
      'Ein Disclosure-Button (aria-expanded, aria-controls), der eine Liste von Links zeigt',
    ],
    suggestedTiming: 'Keine Animation für das Einklappen selbst; wenn das Disclosure animiert wird, genügen 120 – 160 ms für opacity und eine leichte Skalierung.',
    suggestedEasing: 'Ease-out für das Disclosure; keines für das Einklappen.',
    performance: [
      'Die natürlichen Breiten einmal messen (und erneut, wenn sich Schriften oder Beschriftungen ändern) statt bei jedem Resize-Ereignis; die Zahl der eingeklappten Einträge aus den zwischengespeicherten Breiten neu berechnen.',
      'Den Container mit ResizeObserver beobachten statt auf das Resize-Ereignis des Fensters zu hören, damit der Pfad auf seinen eigenen Container reagiert.',
      'Layout nicht in einer Schleife lesen; ein Lesevorgang für alle Einträge genügt.',
    ],
    accessibility: [
      'Den Pfad in eine nav-Landmark mit einem zugänglichen Namen wie „Brotkrümelnavigation“ einbetten und eine geordnete Liste verwenden, damit die Hierarchie zugänglich ist.',
      'Die aktuelle Seite mit aria-current="page" kennzeichnen; sie kann ein Link oder reiner Text sein.',
      'Rein dekorative Trennzeichen vor assistiven Technologien verbergen.',
      'Der Button „…“ braucht einen zugänglichen Namen, der sagt, was er zeigt (zum Beispiel „3 ausgeblendete Ebenen anzeigen“), und aria-expanded.',
      'Jeden eingeklappten Eintrag per Tastatur erreichbar halten; die Demo nutzt ein Disclosure mit Links statt einer menu-Rolle, daher ist kein Tastaturmodell für Menüs nötig.',
    ],
    compatibility: [
      'ResizeObserver ist in aktuellen Browsern verfügbar. Wo er fehlt, beim Resize-Ereignis des Fensters neu berechnen.',
      'Ein Abschneiden des letzten Eintrags nur mit CSS über text-overflow: ellipsis funktioniert überall; das Einklappen in ein Menü braucht JavaScript.',
    ],
  },
  bestPractices: {
    whenToUse: ['Hierarchien mit drei oder mehr Ebenen', 'Websites und Apps, in denen man direkt auf tiefen Seiten landet', 'Als zusätzliche Hilfe neben der Hauptnavigation'],
    whenNotToUse: ['Flache Websites mit einer oder zwei Ebenen', 'Lineare Abläufe wie ein Checkout (einen Stepper verwenden)', 'Als einzige Navigation'],
    recommendedBehavior: [
      'Die oberste Ebene und die aktuelle Seite sichtbar halten; zuerst die Mitte einklappen.',
      'Jeden Eintrag außer der aktuellen Seite als Link anlegen und die Linktexte kurz halten.',
      'In einer Single-Page-App nach dem Navigieren über einen Breadcrumb den Fokus auf die Überschrift der neuen Seite setzen.',
      'Einen sehr langen Titel der aktuellen Seite mit Auslassungspunkten kürzen, statt ihn umbrechen zu lassen.',
    ],
    commonMistakes: [
      'Den Pfad in mehrere Zeilen umbrechen lassen oder die aktuelle Seite abschneiden',
      'Breadcrumbs für den Verlauf der besuchten Seiten statt für die Hierarchie verwenden',
      'Trennzeichen, die Screenreader vorlesen',
      'Ein Button „…“ ohne zugänglichen Namen oder Zustand',
    ],
    mobile: [
      'Nur die übergeordnete Ebene zeigen (einen Link „zurück zu Kampagnen“) oder auf oberste Ebene, „…“ und aktuelle Seite einklappen. Tippziele mindestens 24 × 24 CSS-Pixel groß halten, mit sichtbarem Fokusindikator.',
    ],
    reducedMotion: 'Beim Einklappen gibt es keine Bewegung, die entfallen könnte. Bei reduzierter Bewegung öffnet sich das Disclosure mit einer kurzen Überblendung statt einer Skalierung.',
  },
  useCases: [
    { context: 'Dateibrowser', example: 'Workspace / Marketing / 2026 / Kampagnen / Q4 Launch / Medien, das einklappt, wenn der Bereich schmaler wird.' },
    { context: 'E-Commerce', example: 'Startseite / Outdoor / Zelte / Trekkingzelte über einer Produktliste.' },
    { context: 'Dokumentation', example: 'Anleitungen / Komponenten / Navigation / Breadcrumbs.' },
  ],
  interpretationNote:
    'Die Demo ist ein Dateibrowser in einem Container, dessen Breite sich durch Ziehen am Griff (oder mit den Pfeiltasten) ändern lässt. Nur auf dem Pfad zu „Medien“ lassen sich Ordner öffnen; die anderen Zeilen sind statisch. Die Variante ohne Einklappen zeigt den einfachen Pfad, der umbricht oder abgeschnitten wird.',
}

function implementation(_config: BreadcrumbsConfig): ReturnType<DocsTranslation<BreadcrumbsConfig>['implementation']> {
  return {
    collapse: {
      label: 'Logik zum Einklappen (TypeScript)',
      explanation:
        'Eine reine Funktion: Aus den natürlichen Breiten aller Einträge und der verfügbaren Breite ergibt sich, wie viele mittlere Einträge in das Menü „…“ wandern.',
    },
    react: {
      explanation: 'Ein Breadcrumb-Pfad, der seine Einträge einmal misst, seinen Container beobachtet und die Mitte in ein Disclosure einklappt.',
      notes: [
        'Das Disclosure mit Esc und bei einem Klick außerhalb schließen und nach Esc den Fokus an den Button „…“ zurückgeben.',
        'In einer echten App sind die Links die des eigenen Routers; die Demo verhindert die Navigation und tauscht stattdessen ihren eigenen Inhalt aus.',
      ],
    },
    css: {
      label: 'CSS (ohne JavaScript)',
      explanation: 'Muss die Mitte nie in ein Menü einklappen, kann CSS allein den Pfad in einer Zeile halten und die aktuelle Seite kürzen.',
    },
  }
}

function prompt(config: BreadcrumbsConfig): string {
  const tail = config.tailItems === 1 ? 'den letzten Eintrag' : `die letzten ${config.tailItems} Einträge`
  return `Baue einen responsiven Breadcrumb-Pfad, der seine mittleren Ebenen in ein Menü „…“ einklappt.

Inhalt: ein tiefer Pfad, zum Beispiel Workspace / Marketing / 2026 / Kampagnen / Q4 Launch / Medien, über einer Ordneransicht. Ein Klick auf eine übergeordnete Ebene navigiert dorthin (der Pfad wird bis zu dieser Ebene gekürzt, die Ordneransicht wechselt, und der Fokus wandert auf die Überschrift der neuen Seite; sage den Wechsel in einer höflichen Live-Region an).

Semantik: ein nav-Element mit aria-label="Breadcrumb", das eine geordnete Liste enthält. Jeder Eintrag außer dem letzten ist ein Link; der letzte Eintrag hat aria-current="page". Die Trennzeichen (${config.separator === 'slash' ? 'Schrägstriche' : 'Chevrons'}) sind dekorativ und vor assistiven Technologien verborgen.

Responsives Verhalten: Der Pfad liegt in einem Container, dessen Breite sich ändern kann (ein ziehbarer Griff oder die Pfeiltasten an einem Griff mit der Rolle slider). Miss die natürliche Breite jedes Eintrags einmal in einer verborgenen Zeile und beobachte den Container mit ResizeObserver. Behalte immer den ersten Eintrag und ${tail}; klappe die kleinste Zahl mittlerer Einträge, beginnend mit dem nach der obersten Ebene, in einen Icon-Button „…“ ein. Der Button hat aria-expanded, aria-controls und einen Namen wie „3 ausgeblendete Ebenen anzeigen“; er zeigt eine kleine Liste von Links zu den ausgeblendeten Ebenen (ein Disclosure, keine menu-Rolle). Esc oder ein Klick außerhalb schließt sie, Esc gibt den Fokus an den Button zurück. Passt der Pfad dann immer noch nicht, kürze die aktuelle Seite mit Auslassungspunkten, statt sie umbrechen zu lassen.

Vergleich: Die Variante ohne Einklappen ist dieselbe Liste von Links in einer Zeile mit flex-wrap (${config.baselineStyle === 'clip' ? 'hier mit overflow: hidden abgeschnitten' : 'hier in mehrere Zeilen umbrechend'}), die bei Platzmangel umbricht oder die aktuelle Seite verdeckt.

Gestaltung: nur Tokens, Zielflächen von mindestens 24 px, ein sichtbarer Fokusring, keine Animation für das Einklappen selbst; das Menü erscheint mit einer kurzen Skalierung und Einblendung (bei prefers-reduced-motion nur eine Einblendung).

Ergebnis: Man sieht immer, wo man ist, und erreicht jede übergeordnete Ebene mit einem Klick oder per Tastatur.`
}

export { documentation, implementation, prompt }
