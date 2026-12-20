import type { DocsTranslation } from '@/registry/localize'
import type { RovingTabindexConfig } from './index'

const documentation: DocsTranslation<RovingTabindexConfig>['documentation'] = {
  overview: {
    whatItIs:
      'Roving Tabindex ist eine Tastaturtechnik für zusammengesetzte Widgets wie Symbolleisten, Tab-Listen, Menüs und Radiogruppen. Das ganze Widget ist ein einziger Tab-Stopp; darin bewegen die Pfeiltasten den Fokus zwischen den Elementen.',
    howItWorks:
      'Genau ein Element hat tabindex="0"; alle anderen haben tabindex="-1", wodurch sie per Skript fokussierbar bleiben, aber aus der Tab-Reihenfolge herausfallen. Beim Drücken einer Pfeiltaste setzt das Skript das bisherige Element auf -1 und das neue auf 0 und ruft focus() darauf auf. Pos1 und Ende springen zum ersten und letzten Element. Tab verlässt das Widget; weil das zuletzt aktive Element weiterhin tabindex="0" hat, landet die Rückkehr ins Widget (z. B. mit Umschalt+Tab) dort, wo man es verlassen hat. Die Demo zeigt unter jedem Button den aktuellen tabindex-Wert an und zählt, wie viele Tab-Anschläge nötig sind, um die Symbolleiste zu durchqueren.',
    trigger: 'Pfeiltasten, Pos1 und Ende, während der Fokus im Widget ist; Tab und Umschalt+Tab zum Betreten und Verlassen.',
    whyUseful:
      'Eine Symbolleiste mit einem Dutzend Buttons würde sonst jedem Durchgang durch die Seite ein Dutzend Tab-Stopps hinzufügen. Tastaturnutzer bekommen einen kurzen Weg durch die Seite und eine schnelle, vorhersehbare Bewegung innerhalb des Widgets.',
    userExperience:
      'Tab landet auf einem einzigen Button, die Pfeiltasten gleiten die Reihe entlang, und der nächste Tab-Anschlag macht mit dem Rest der Seite weiter. Das Widget merkt sich, wo man war.',
    commonlyUsed: ['Symbolleisten zur Textformatierung', 'Tab-Listen und Segmented Controls', 'Menüleisten und Menüs', 'Radiogruppen und Umschaltgruppen', 'Grids und Baumansichten'],
  },
  technical: {
    animationProperties: ['Keine erforderlich. Die Fokusanzeige kann einen kurzen Übergang von outline oder background nutzen.'],
    implementationTechniques: [
      'Ein Element mit tabindex="0", alle anderen mit tabindex="-1" (der Roving Tabindex)',
      'Ein keydown-Handler am Container, der Pfeiltasten, Pos1 und Ende auf einen neuen Index abbildet',
      'Die tabindex-Werte aktualisieren und element.focus() aufrufen, beides zusammen, damit Tab-Stopp und Fokus nie auseinanderlaufen',
      'role="toolbar" mit einem zugänglichen Namen und aria-orientation, wenn das Layout vertikal ist',
      'Alternative: den DOM-Fokus auf dem Container lassen und aria-activedescendant auf das aktive Element setzen; die Elemente brauchen dann ids und einen sichtbaren aktiven Stil, den das Skript zeichnet',
    ],
    suggestedTiming: 'Sofort. Fokusbewegungen sollten nicht animiert werden.',
    suggestedEasing: 'Nicht zutreffend.',
    performance: [
      'Zwei tabindex-Attribute zu aktualisieren und focus() aufzurufen ist vernachlässigbar.',
      'Den Roving-Index an einer Stelle halten (State oder Ref), statt ihn bei jedem Tastendruck aus dem DOM zurückzulesen.',
    ],
    accessibility: [
      'Dem Tastaturmodell der WAI-ARIA Authoring Practices für die Rolle des Widgets folgen: Symbolleisten nutzen Pfeil links/rechts (oder Pfeil oben/unten, wenn sie vertikal sind), Pos1 und Ende.',
      'Bewusst entscheiden, ob die Pfeiltasten an den Enden umlaufen; das APG behandelt das als optional.',
      'Dem Container eine Rolle und einen zugänglichen Namen geben (role="toolbar" aria-label="Text formatting").',
      'Jedes Element behält einen sichtbaren Fokusindikator. Auch Elemente mit tabindex="-1" brauchen einen, wenn der Fokus auf sie verschoben wird.',
      'Tab muss das Widget verlassen; den Fokus nicht einsperren.',
      'aria-activedescendant ist die Alternative: Der DOM-Fokus bleibt auf dem Container, und das aktive Element wird per id referenziert. Das vermeidet das Verschieben des Fokus, verlangt aber, den aktiven Zustand selbst zu zeichnen und das aktive Element selbst in den sichtbaren Bereich zu scrollen, und die Unterstützung in assistiven Technologien ist uneinheitlich, daher testen.',
      'Deaktivierte Elemente sind in einer Symbolleiste meist weiterhin mit den Pfeiltasten erreichbar, damit Nutzer sie entdecken können; das je nach Widget entscheiden.',
    ],
    compatibility: ['tabindex und focus() werden überall unterstützt. Das Verhalten mit den Screenreadern prüfen, die unterstützt werden sollen; die Ansagen zusammengesetzter Widgets unterscheiden sich zwischen ihnen.'],
  },
  bestPractices: {
    whenToUse: ['Gruppen aus drei oder mehr zusammengehörigen Bedienelementen, die sich wie ein Widget verhalten', 'Symbolleisten, Tab-Listen, Menüs, Radiogruppen, Grids und Baumansichten'],
    whenNotToUse: [
      'Zwei unabhängige Buttons, die Nutzer jeweils für sich erreichen',
      'Formulare mit unabhängigen Feldern; jedes Feld sollte ein Tab-Stopp bleiben',
      'Inhalte, in denen die Pfeiltasten die Seite scrollen und keine zusammengesetzte Rolle passt',
    ],
    recommendedBehavior: [
      'Das erste Element (oder das zuletzt aktive) zum einzigen Tab-Stopp machen',
      'Pos1 und Ende unterstützen',
      'Sich das zuletzt aktive Element merken, wenn der Fokus das Widget verlässt und zurückkehrt',
      'Das Element mit tabindex="0" mit dem fokussierten Element synchron halten',
    ],
    commonMistakes: [
      'tabindex="0" auf mehrere Elemente setzen, was den Zweck verfehlt',
      'Den Fokus bewegen, ohne tabindex zu aktualisieren, sodass Tab zu einem anderen Element zurückkehrt',
      'tabindex="-1" auf jedes Element setzen, sodass Tastaturnutzer keinen Einstiegspunkt haben',
      'Den Fokusrahmen von Elementen entfernen, die programmatisch fokussiert werden',
      'Das Pattern auf unabhängige Buttons anwenden, wodurch Bedienelemente vor Tastaturnutzern verborgen werden',
    ],
    mobile: ['Touch-Nutzer tippen Elemente direkt an. Eine Hardware-Tastatur an Tablet oder Smartphone sollte genauso funktionieren.'],
    reducedMotion: 'Es ist keine Bewegung beteiligt. Die Demo nutzt nur einen kurzen Farbübergang am Hintergrund der Buttons, der bei reduzierter Bewegung abgeschaltet wird.',
  },
  useCases: [
    { context: 'Rich-Text-Editor', example: 'Eine Formatierungsleiste, die einen Tab-Stopp statt acht belegt.' },
    { context: 'Tab-Liste', example: 'Pfeiltasten wechseln die Tabs, während Tab zum Panel weitergeht.' },
    { context: 'Menüleiste einer Anwendung', example: 'Pfeil links und Pfeil rechts wechseln zwischen den Menüs der obersten Ebene.' },
  ],
}

function implementation(config: RovingTabindexConfig): ReturnType<DocsTranslation<RovingTabindexConfig>['implementation']> {
  const { wrap, homeEnd } = config
  return {
    html: { explanation: 'Nur der erste Button ist in der Tab-Reihenfolge; der Container hat eine Rolle und einen Namen.' },
    typescript: { explanation: `Pfeiltasten${homeEnd ? ', Pos1 und Ende' : ''} verschieben den einzigen tabindex="0"; die Navigation ${wrap ? 'läuft an den Enden um' : 'hält an den Enden an'}.` },
    react: {
      explanation: 'Der Roving-Index liegt im State; der tabindex im DOM wird daraus abgeleitet.',
      notes: ['Bei einem sehr großen Widget vermeidet aria-activedescendant viele fokussierbare Elemente, um den Preis, das aktive Styling selbst zu verwalten.'],
    },
  }
}

function prompt(config: RovingTabindexConfig): string {
  return `Baue eine barrierefreie Formatierungs-Symbolleiste mit der Roving-Tabindex-Technik.

Struktur
- Ein Container mit role="toolbar", aria-label="Text formatting" und aria-orientation="horizontal", der acht Icon-Buttons enthält (Fett, Kursiv, Unterstrichen, Linksbündig, Zentriert, Rechtsbündig, Aufzählung, Link einfügen). Umschalt-Buttons stellen aria-pressed bereit.
- Genau ein Button hat tabindex="0"; alle anderen haben tabindex="-1". Die Symbolleiste ist ein einziger Tab-Stopp.

Tastatur
- Pfeil rechts und Pfeil links bewegen den Fokus zum nächsten und zum vorherigen Button; die Navigation ${config.wrap ? 'läuft an beiden Enden um' : 'hält am ersten und letzten Button an'}.
- ${config.homeEnd ? 'Pos1 springt zum ersten Button und Ende zum letzten.' : 'Pos1 und Ende werden nicht behandelt.'}
- Das Bewegen des Fokus aktualisiert die tabindex-Werte (altes Element -1, neues Element 0) und ruft focus() auf. Ein Klick auf ein Element macht es ebenfalls zum Tab-Stopp.
- Tab und Umschalt+Tab verlassen die Symbolleiste; bei der Rückkehr landet der Fokus auf dem zuletzt aktiven Button. Den Fokus nie einsperren.
- Enter und Leertaste aktivieren den fokussierten Button.

Darstellung
- Einen deutlichen Fokusrahmen (2 px, mit Abstand) am fokussierten Button zeigen, gesteuert von der Tastaturnutzung statt von Zeigerklicks.
- Optional jeden Button mit seinem aktuellen tabindex-Wert (0 oder -1) beschriften, um die Technik sichtbar zu machen, und einen Zähler der Tab-Stopps zeigen.

Erwähne aria-activedescendant als Alternative für Fälle, in denen der DOM-Fokus auf einem Container bleiben muss, und weise darauf hin, dass es ids und ein manuelles Styling des aktiven Elements braucht. Teste mit Tastatur und Screenreader.`
}

export { documentation, implementation, prompt }
