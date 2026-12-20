import type { DocsTranslation } from '@/registry/localize'
import type { DropdownMenuConfig } from './index'

const documentation: DocsTranslation<DropdownMenuConfig>['documentation'] = {
  overview: {
    whatItIs:
      'Ein Dropdown-Menü – in WAI-ARIA-Begriffen ein Menü-Button mit zugehörigem Menü – ist ein Button, der eine Liste von Aktionen oder Optionen aufdeckt. Diese Version deckt das gesamte Verhalten ab: Öffnen, Schließen, Tastaturnavigation, Auswahl, Schließen per Klick außerhalb und mit Esc, Fokusverwaltung und Anpassung der Position.',
    howItWorks:
      'Der Auslöser ist ein Button mit aria-haspopup="menu" und aria-expanded. Beim Öffnen erscheint ein Element mit role="menu", das Kindelemente mit menuitem, menuitemradio und menuitemcheckbox enthält. Der Fokus wandert ins Menü und wird mit einem Roving Focus verwaltet: Pfeiltasten wechseln zwischen den Einträgen, Pos1 und Ende springen an die Enden, getippte Zeichen springen zu einer passenden Beschriftung, Enter oder Leertaste aktivieren. Esc oder ein Klick außerhalb schließen das Menü; Esc gibt den Fokus an den Auslöser zurück. Beim Öffnen wird das Menü unter dem Auslöser platziert und klappt nach oben oder zur Ausrichtung am Ende um, wenn es den verfügbaren Bereich verlassen würde.',
    trigger: 'Klick, Enter, Leertaste oder Pfeil nach unten auf dem Button (Pfeil nach oben öffnet mit dem Fokus auf dem letzten Eintrag).',
    whyUseful:
      'Es hält sekundäre Aktionen und Optionen aus dem Weg, bis sie gebraucht werden, und lässt sie dabei für Zeiger-, Touch-, Tastatur- und Screenreader-Nutzer erreichbar.',
    userExperience:
      'Das Menü öffnet sich neben seinem Button, Zeiger oder Pfeiltasten heben Einträge hervor, und eine Auswahl wirkt sofort und bringt die Nutzer dorthin zurück, wo sie waren.',
    commonlyUsed: [
      'Sortier- und Ansichtsoptionen in Dateilisten und Tabellen',
      'Konto- und Profilmenüs',
      'Überlaufmenüs („…“) mit Aktionen an Zeilen und Karten',
      'Menüs „Neu“ oder „Exportieren“ in Symbolleisten',
    ],
  },
  technical: {
    animationProperties: ['transform: scale() (gering, aus der Ecke, die dem Auslöser am nächsten liegt)', 'opacity', 'visibility (nach dem Schließübergang umgeschaltet)'],
    implementationTechniques: [
      'WAI-ARIA-Pattern Menu Button: aria-haspopup, aria-expanded, aria-controls am Button; role="menu" mit menuitem / menuitemradio / menuitemcheckbox und aria-checked',
      'Roving Focus: Die Einträge sind programmatisch fokussierbar (tabindex="-1"), und der Fokus wandert mit den Pfeiltasten',
      'Typeahead: Ein kurzlebiger Puffer getippter Zeichen wählt den nächsten Eintrag, dessen Beschriftung mit ihnen beginnt',
      'Erkennen von Klicks außerhalb mit einem pointerdown-Listener am eigenen Container der Komponente statt am ganzen Dokument',
      'Platzierung mit Kollisionserkennung aus den gemessenen Rechtecken von Auslöser und Container',
      'Wiederherstellen des Fokus: Schließen mit Esc oder durch eine Auswahl gibt den Fokus an den Auslöser zurück',
    ],
    suggestedTiming: 'Öffnen 120 – 200 ms; Schließen etwas schneller. Fokus oder Interaktion nie verzögern, bis eine Animation endet.',
    suggestedEasing: 'Eine abbremsende Kurve wie cubic-bezier(0.22, 1, 0.36, 1).',
    performance: [
      'Ein einziges Popup-Element; nur transform und opacity haben einen Übergang.',
      'Die Platzierung wird einmal beim Öffnen gemessen, nicht in jedem Frame.',
      'Listener hängen an der Komponente statt am Dokument.',
    ],
    accessibility: [
      'Echte Buttons als Auslöser verwenden und role="menu" nur für Aktionsmenüs; Navigationslisten sind als Links oder Disclosure-Widgets meist besser.',
      'Pfeil nach unten/oben, Pos1/Ende, Enter/Leertaste, Esc und Tab müssen sich wie im Menu-Button-Pattern der WAI-ARIA Authoring Practices verhalten.',
      'Den Fokus an den Auslöser zurückgeben, wenn das Menü mit Esc oder durch eine Auswahl geschlossen wird.',
      'Deaktivierte Einträge bleiben sichtbar, werden von den Pfeiltasten aber übersprungen und stellen aria-disabled bereit.',
      'Ergebnisse von Auswahlen ansagen, die an anderer Stelle Inhalte ändern (diese Demo nutzt eine Live-Region im Modus „polite“).',
      'Das Pattern nicht für die Auswahl in Formularfeldern verwenden – ein natives <select> oder eine Listbox/Combobox ist dafür besser geeignet.',
    ],
  },
  bestPractices: {
    whenToUse: [
      'Eine Gruppe verwandter Aktionen, die die Oberfläche überladen würden, wenn alle sichtbar wären',
      'Sortier-, Ansichts- oder Optionsauswahlen, die sofort wirken',
      'Überlauf weniger wichtiger Aktionen',
    ],
    whenNotToUse: [
      'Primäre Aktionen, die Nutzer jedes Mal brauchen',
      'Website-Navigation (besser eine Liste von Links, optional mit einem Disclosure-Button)',
      'Auswahl eines Werts in einem Formular (ein Select, eine Listbox oder eine Combobox verwenden)',
      'Sehr lange Listen, die eine Suche brauchen',
    ],
    recommendedBehavior: [
      'Per Klick oder Tastatur öffnen, nicht allein beim Hovern',
      'Den Eintrag unter dem Zeiger hervorheben und die Tastaturposition synchron halten',
      'Nach einer Auswahl schließen, es sei denn, der Eintrag ist ein Umschalter, den Nutzer womöglich mehrmals hintereinander betätigen',
      'Das Menü durch Umklappen oder Verschieben im sichtbaren Bereich halten',
    ],
    commonMistakes: [
      'Menüs, die sich nicht per Tastatur bedienen lassen',
      'Nur schließen, wenn erneut auf den Auslöser geklickt wird',
      'Einen globalen Klick-Listener anhängen, der nie entfernt wird',
      'Den Fokus nach dem Schließen verlieren, sodass Tastaturnutzer wieder oben auf der Seite beginnen müssen',
      'Das Menü in einem Elternelement mit overflow: hidden abschneiden, statt es neu zu positionieren',
    ],
    mobile: ['Touch-Flächen sollten mindestens etwa 44 px hoch sein. Auf schmalen Bildschirmen kommt in Betracht, dieselben Aktionen in einem Bottom Sheet anzubieten.'],
    reducedMotion: 'Bei reduzierter Bewegung das Menü ohne den Skalierungsübergang zeigen und verbergen. Platzierung und Fokusverhalten bleiben identisch.',
  },
  useCases: [
    { context: 'Dateimanager', example: 'Ein Menü „Ansichtsoptionen“ zum Sortieren und zum Anzeigen versteckter Dateien, wie in dieser Demo.' },
    { context: 'Anwendungen', example: 'Kontomenü mit Profil, Einstellungen und Abmelden.' },
    { context: 'Datentabellen', example: 'Überlaufmenü einer Zeile mit Umbenennen, Duplizieren und Löschen.' },
  ],
}

function implementation(_config: DropdownMenuConfig): ReturnType<DocsTranslation<DropdownMenuConfig>['implementation']> {
  return {
    react: {
      explanation:
        'Ein in sich geschlossener Menü-Button nach dem WAI-ARIA-Pattern. Klicks außerhalb werden über einen pointerdown-Listener erkannt, solange das Menü offen ist; die Platzierung ist der Kürze halber weggelassen (eine Funktion zur Platzierung zeigt das Pattern Origin-Aware Menu Transition).',
      notes: [
        'Für Optionseinträge menuitemradio / menuitemcheckbox mit aria-checked verwenden, wie in der Demo.',
        'Für den Produktionseinsatz das Menü im Top Layer oder in einem Portal rendern und eine Positionierungsbibliothek (etwa Floating UI) oder ein Headless-Menü (Radix UI, React Aria) verwenden, das dieses Verhalten bereits umsetzt. Diese Demo hält alles in ihrem eigenen Container.',
      ],
    },
    css: {
      explanation: 'Geöffneter und geschlossener Zustand des Popups; der Übergang läuft über die eingestellte Dauer.',
    },
  }
}

function prompt(config: DropdownMenuConfig): string {
  const where = {
    'top-left': 'oben links in seinem Container',
    'top-right': 'oben rechts in seinem Container',
    'bottom-right': 'unten rechts in seinem Container, sodass sich das Menü nach oben öffnen muss',
  }[config.triggerAt]
  return `Implementiere eine vollständige, barrierefreie Dropdown-Komponente (Menü-Button).

Struktur: ein <button> mit aria-haspopup="menu", aria-expanded und aria-controls, platziert ${where}. Das Popup hat role="menu" mit Kindelementen menuitem, menuitemradio und menuitemcheckbox (aria-checked für Optionen), Trennlinien und einem deaktivierten Eintrag, den die Tastaturnavigation überspringt (aria-disabled). Die Demo ist ein Menü „Ansichtsoptionen“ für eine Dateiliste: eine Radiogruppe „Sortieren nach“ (Name, Änderungsdatum, Größe, Art), ein Checkbox-Eintrag „Versteckte Dateien anzeigen“ und eine Aktion „Aktualisieren“.

Öffnen: Klick, Enter, Leertaste oder Pfeil nach unten öffnen das Menü und fokussieren den ersten Eintrag (Pfeil nach oben fokussiert den letzten); ein Klick mit dem Zeiger fokussiert den Menücontainer, sodass Pfeil nach unten beim ersten Eintrag beginnt. Hovern über einen Eintrag fokussiert ihn.

Tastatur: Pfeil nach unten/oben bewegen den Fokus${config.loopFocus ? ' und springen an den Enden zum jeweils anderen Ende' : ' und halten an den Enden an'}; Pos1/Ende springen zum ersten/letzten Eintrag; ${config.typeahead ? 'getippte Zeichen setzen den Fokus auf den nächsten Eintrag, dessen Beschriftung mit dem getippten Text beginnt (den Puffer nach etwa 700 ms zurücksetzen); ' : ''}Enter und Leertaste aktivieren; Esc schließt und gibt den Fokus an den Button zurück; Tab schließt das Menü.

Auswahl: Eine gewählte Option wirkt sofort (die Dateiliste wird mit einer FLIP-Animation neu sortiert, oder versteckte Dateien werden ein- und ausgeblendet)${config.closeOnSelect ? ', schließt das Menü und gibt den Fokus an den Button zurück' : ', und das Menü bleibt offen'}. Die Änderung über eine Live-Region im Modus „polite“ ansagen.

Schließen und Platzierung: bei einem pointerdown außerhalb (erkannt am eigenen Container der Komponente, nicht am ganzen Dokument) und bei Esc schließen. Beim Öffnen Auslöser und Container messen; das Menü unter dem Auslöser platzieren, nach oben umklappen, wenn darunter nicht genug Platz ist, an der Endkante ausrichten, wenn es überlaufen würde, und innerhalb des Containers begrenzen.

Bewegung: von 0,96 aus skalieren und über ${config.duration} ms einblenden (nur transform und opacity; transform-origin an der Ecke, die dem Auslöser am nächsten liegt), das Schließen etwas schneller. prefers-reduced-motion berücksichtigen, indem die Skalierung entfällt. Fokus oder Interaktion nie verzögern, bis die Animation endet.

Ergebnis: ein Menü, das sich für Maus, Tastatur und assistive Technologien wie ein natives Menü verhält und einheitlich zu den Design-Tokens der Anwendung passt.`
}

export { documentation, implementation, prompt }
