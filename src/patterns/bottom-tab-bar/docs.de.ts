import type { DocsTranslation } from '@/registry/localize'
import type { BottomTabBarConfig } from './index'

const documentation: DocsTranslation<BottomTabBarConfig>['documentation'] = {
  overview: {
    whatItIs:
      'Eine untere Tab-Leiste ist eine Reihe von drei bis fünf Zielen der obersten Ebene, fest am unteren Rand eines mobilen Bildschirms und in Reichweite des Daumens. Das aktuelle Ziel ist hervorgehoben, meist mit einem gefüllten Icon und einem Indikator, und jedes Ziel behält seinen eigenen Zustand.',
    howItWorks:
      'Jeder Tab ist ein Link zu einem Bereich der obersten Ebene. Die Wahl eines Tabs bewegt einen einzigen pillenförmigen Indikator per transform unter das Icon, füllt das aktive Icon und überblendet den Inhalt. Alle Bereiche bleiben gemountet, sodass jeder seine Scrollposition behält; die Wahl des bereits aktiven Tabs scrollt seine Liste wieder nach oben, statt nichts zu tun. Ein Badge an einem Tab (hier „Eingang“) zeigt eine Anzahl und steht assistiven Technologien auch als Text zur Verfügung.',
    trigger: 'Tippen (oder Klicken) auf einen Tab; Enter oder Leertaste, wenn ein Tab den Tastaturfokus hat.',
    whyUseful:
      'Alle Hauptziele sind sichtbar und nur ein Tippen entfernt, was schneller und leichter auffindbar ist als ein Hamburger-Menü. Weil jeder Tab seine Scrollposition behält, wechselt man zwischen Bereichen, ohne die Stelle zu verlieren.',
    userExperience:
      'Tippen auf einen Tab lässt den Indikator dorthin gleiten, das Icon füllt sich, und der Inhalt blendet zum neuen Bereich über. Bei der Rückkehr zu einem Tab ist alles genau dort, wo es war; Tippen auf den aktuellen Tab springt in seiner Liste nach oben.',
    commonlyUsed: ['Mobile Apps und mobile Web-Apps', 'Social-, Musik- und Shopping-Apps', 'Banking- und Produktivitäts-Apps', 'Progressive Web Apps mit wenigen Bereichen'],
  },
  technical: {
    animationProperties: ['transform: translateX() für den Indikator', 'opacity für die Überblendung des Inhalts', 'transform: scale() für den gedrückten Zustand'],
    implementationTechniques: [
      'Ein Raster gleich breiter Tabs mit einem einzigen Indikator, der per translateX(index × 100%) verschoben wird',
      'Alle Bildschirme gemountet und gestapelt; inaktive werden mit opacity, visibility und dem Attribut inert verborgen',
      'Jeder Bildschirm ist sein eigener Scroll-Container, daher bleiben die Scrollpositionen erhalten',
      'Erneutes Wählen des aktiven Tabs scrollt seinen Container nach oben (per Tween oder scroll-behavior: smooth)',
      'nav-Landmark mit Links und aria-current="page", dazu eine Anzahl für Screenreader am Badge',
    ],
    suggestedTiming: '200 – 300 ms für den Indikator und etwa gleich lang für die Überblendung; 120 – 160 ms für die Rückmeldung beim Drücken.',
    suggestedEasing: 'Ein sanftes Ease-out oder ein leichtes Überschwingen für den Indikator (cubic-bezier(0.34, 1.3, 0.5, 1)); lineare opacity für die Überblendung.',
    performance: [
      'Indikator und gedrückter Zustand animieren nur transform; die Überblendung animiert nur opacity.',
      'Inaktive Bildschirme günstig halten: mit visibility verborgen, und sehr lange Listen eventuell virtualisieren.',
      'Den Safe-Area-Abstand am unteren Bildschirmrand beachten, damit der Home-Indikator die Leiste nicht verdeckt.',
    ],
    accessibility: [
      'Die Semantik wählen, die zum Verhalten passt. Ist jeder Tab ein Ziel (eine Route oder ein anderer Bildschirm), eine nav-Landmark mit Links und aria-current="page" verwenden; so macht es die Demo, und man wechselt mit Tab zwischen den Tabs.',
      'Schalten die Tabs nur Bereiche innerhalb einer Seite um, stattdessen das Tabs-Pattern verwenden: role="tablist", role="tab" mit aria-selected, role="tabpanel" und Navigation mit Pfeiltasten über einen Roving Tabindex.',
      'Die beiden Modelle nicht mischen: kein role="tab" an Links und kein aria-current an Tabs des Tabs-Patterns.',
      'Für jeden Tab eine sichtbare Textbeschriftung behalten; Tabs nur mit Icon sind schwerer zu verstehen und zu benennen.',
      'Anzahlen auf Badges als Text bereitstellen (zum Beispiel „3 ungelesen“), nicht nur als farbigen Punkt, und den neuen Bereich in einer höflichen Live-Region ansagen.',
      'Verborgene Bildschirme inert machen, damit der Fokus nicht in sie gelangt.',
    ],
    compatibility: [
      'Das Attribut inert ist in aktuellen Browsern breit implementiert; wo es fehlt, visibility: hidden mit aria-hidden kombinieren.',
      'Mit env(safe-area-inset-bottom) die Leiste auf Geräten mit Home-Indikator auffüllen.',
    ],
  },
  bestPractices: {
    whenToUse: ['Drei bis fünf Ziele der obersten Ebene mit ähnlicher Bedeutung', 'Mobile-first-Produkte, bei denen die Daumenzone zählt', 'Apps, in denen häufig zwischen Bereichen gewechselt wird'],
    whenNotToUse: [
      'Mehr als fünf Ziele (einen Navigation Drawer oder einen Tab „Mehr“ verwenden)',
      'Desktop-Layouts, in die eine Seitenleiste oder eine obere Navigation besser passt',
      'Hierarchische oder schrittweise Abläufe',
    ],
    recommendedBehavior: [
      'Die Leiste auf den Bildschirmen der obersten Ebene sichtbar halten und Zustand und Scrollposition jedes Tabs bewahren.',
      'Den aktiven Zustand mit mehr als Farbe unverwechselbar machen: ein gefülltes Icon, ein Indikator und eine fettere Beschriftung.',
      'Nach oben scrollen (und zum Anfang des Bereichs zurückkehren), wenn der aktive Tab erneut gewählt wird.',
      'Die Tabs in derselben Reihenfolge halten und sie nicht je nach Kontext ausblenden oder umsortieren.',
    ],
    commonMistakes: [
      'Scrollposition oder Zustand eines Tabs bei jeder Wahl zurücksetzen',
      'Die Leiste für Aktionen statt für Ziele verwenden',
      'Tabs nur mit Icon, ohne Beschriftungen',
      'Die Leiste beim Scrollen ausblenden, sodass die Ziele verschwinden, wenn man sie braucht',
    ],
    mobile: [
      'Wo der Platz es erlaubt, Zielflächen von mindestens 44 pt (Apple) oder 48 dp (Material) verwenden und nie unter 24 CSS-Pixel gehen. Platz für den Gestenbereich des Systems am unteren Bildschirmrand freihalten.',
    ],
    reducedMotion:
      'Bei reduzierter Bewegung springt der Indikator zum neuen Tab, der Inhalt wechselt ohne Überblendung, und das Scrollen nach oben geschieht sofort. Das gefüllte Icon, die Schriftstärke der Beschriftung und aria-current zeigen den Zustand weiterhin.',
  },
  useCases: [
    { context: 'Produktivitäts-Apps', example: 'Start, Suche, Eingang und Profil mit einem Badge für Ungelesenes an „Eingang“.' },
    { context: 'Medien- und Social-Apps', example: 'Feed, Entdecken, Mediathek und Konto, die jeweils ihre Position in einer langen Liste behalten.' },
    { context: 'Banking-Apps', example: 'Konten, Zahlungen, Karten und Mehr als dauerhafte Ziele der obersten Ebene.' },
  ],
  interpretationNote:
    'Apple nennt dies eine Tab Bar, Material Design eine Navigation Bar; „Bottom Navigation“ ist der übliche Name im Web. Die Demo ist ein Rahmen in Smartphone-Größe mit einem Touch-Zeiger. Die Vergleichsvariante erreicht dieselben Ziele über ein Hamburger-Menü.',
}

function implementation(_config: BottomTabBarConfig): ReturnType<DocsTranslation<BottomTabBarConfig>['implementation']> {
  return {
    react: {
      explanation:
        'Eine untere Navigationsleiste mit einem einzigen gleitenden Indikator, einem Badge mit Anzahl, gemounteten Bildschirmen, die ihre Scrollposition behalten, und Scrollen nach oben beim erneuten Wählen des aktiven Tabs.',
      notes: [
        'Schalten die Tabs nur Bereiche innerhalb einer Seite um, role="tablist" / "tab" / "tabpanel" mit Navigation per Pfeiltasten (das Tabs-Pattern) statt Links mit aria-current verwenden.',
        'Bevorzugt die Links des eigenen Routers verwenden, damit jeder Tab eine echte URL hat; die Scrollposition jedes Bereichs bei der Rückkehr dorthin bewahren.',
      ],
    },
    css: {
      explanation: 'Die Tab-Leiste, der gleitende Indikator und die überblendenden Bildschirme.',
    },
  }
}

function prompt(config: BottomTabBarConfig): string {
  return `Baue eine mobile untere Tab-Leiste in einem Rahmen in Smartphone-Größe.

Tabs: Start, Suche, Eingang (mit einem Badge mit der Anzahl 3) und Profil, vier gleich breite Ziele in einer Leiste am unteren Rand. Jedes Ziel hat einen eigenen Bildschirm mit realistischem Inhalt (ein Feed, ein Suchfeld mit letzten Suchen, Nachrichten, ein Profil mit Einstellungszeilen), der lang genug zum Scrollen ist.

Semantik: Verwende eine nav-Landmark mit aria-label="Primary" und Links mit aria-current="page" am aktiven Link (jeder Tab ist ein Ziel). Erkläre in einem Kommentar, dass das Tabs-Pattern (tablist, tab, tabpanel, Pfeiltasten) das richtige Modell wäre, wenn die Tabs nur Bereiche innerhalb einer Seite umschalten würden. Stelle das Badge als Text bereit („3 ungelesen“) und sage den neuen Bereich in einer höflichen Live-Region an.

Aktiver Zustand: Ein einziger pillenförmiger Indikator hinter dem aktiven Icon bewegt sich per transform: translateX(index * 100%) in ${config.duration} ms (cubic-bezier(0.34, 1.3, 0.5, 1)); das aktive Icon ist gefüllt, die Beschriftung wird fetter und dunkler${config.labels === 'active' ? '; inaktive Beschriftungen sind verborgen, nur die aktive Beschriftung ist sichtbar' : '; alle Beschriftungen bleiben sichtbar'}. Das Drücken eines Tabs gibt eine kleine Rückmeldung durch Verkleinern.

Inhalt: Halte alle Bildschirme gemountet und gestapelt; der neue Bildschirm blendet über (nur opacity, etwa ${Math.round(config.duration * 0.8)} ms), inaktive Bildschirme werden mit visibility und dem Attribut inert verborgen. Jeder Bildschirm ist sein eigener Scroll-Container, sodass er seine Scrollposition behält, wenn man zurückkommt.

Erneutes Wählen: ${config.resetOnReselect ? 'Tippen auf den bereits aktiven Tab scrollt seine Liste sanft wieder nach oben' : 'Tippen auf den bereits aktiven Tab bewirkt nichts'}.

Reduzierte Bewegung: kein Gleiten des Indikators und keine Überblendung (sofort), sofortiges Scrollen nach oben. Beachte env(safe-area-inset-bottom). Zielflächen mindestens 44 px hoch; sichtbare Fokusringe.

Vergleichsvariante: ein Hamburger-Button in der App-Leiste, der ein Menü mit denselben vier Zielen öffnet; ein Wechsel mountet den Bildschirm neu und verliert seine Scrollposition.

Ergebnis: Hauptziele, die immer sichtbar sind, mit eindeutigem Zustand und ohne verlorenen Kontext.`
}

export { documentation, implementation, prompt }
