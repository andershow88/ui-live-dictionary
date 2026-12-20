import type { DocsTranslation } from '@/registry/localize'
import type { ExpandableSearchConfig } from './index'

const documentation: DocsTranslation<ExpandableSearchConfig>['documentation'] = {
  overview: {
    whatItIs:
      'Ein aufklappbares Suchfeld ist ein kompakter Icon-Button, der zu einem vollständigen Sucheingabefeld wächst. Es hält Symbolleisten aufgeräumt, während die Suche trotzdem nur einen Klick entfernt bleibt, und klappt wieder zusammen, sobald die Nutzer fertig sind.',
    howItWorks:
      'Der Icon-Button sitzt in einem Slot fester Größe. Wird er aktiviert, wechselt der Zustand auf „aufgeklappt“: Ein absolut positioniertes Feld wächst aus dem Icon (hier durch Animieren seiner Breite, nach links), sein Eingabefeld wird eingeblendet, und der Fokus wandert hinein. Tippen filtert bei jeder Änderung einen Datenbestand und listet die Treffer mit hervorgehobenem passendem Text auf. Ein Button zum Leeren setzt die Suche zurück, ohne den Fokus zu verlieren. Esc leert eine nicht leere Suche oder klappt das Feld ein, wenn es bereits leer ist; auch das Verlassen eines leeren Felds klappt es ein. Die Wahl eines Ergebnisses klappt das Feld ein und gibt den Fokus an das Icon zurück.',
    trigger: 'Aktivieren des Suchsymbols (Klick, Tippen, Enter oder Leertaste); Eingaben im Feld.',
    whyUseful:
      'Suchen ist eine häufige, aber keine ständige Aufgabe. Ein eingeklapptes Feld spart Platz für Navigation und Titel, und die wachsende Bewegung erklärt, woher das Eingabefeld kommt.',
    userExperience:
      'Das Icon öffnet sich zu einem Feld, in dem der Cursor schon steht; die Ergebnisse aktualisieren sich beim Tippen, und das Feld räumt sich weg, sobald man fertig ist.',
    commonlyUsed: ['Symbolleisten und Kopfleisten von Apps', 'Kopfzeilen von Tabellen und Listen', 'Obere Leisten mobiler Apps', 'Dokumentations-Websites'],
  },
  technical: {
    animationProperties: ['width an einem absolut positionierten Element (kein Reflow der Geschwisterelemente)', 'opacity für Eingabefeld und Ergebnisse', 'translateY am Ergebnispanel'],
    implementationTechniques: [
      'Ein Slot fester Größe reserviert den Platz des eingeklappten Zustands, sodass sich die übrigen Elemente der Symbolleiste nie bewegen',
      'Programmatischer Fokus, nachdem der aufgeklappte Zustand gerendert wurde (Layout-Effekt)',
      'Live-Filterung beim input-Ereignis, wobei jedes Wort der Suche als Teilzeichenkette ohne Beachtung der Groß- und Kleinschreibung passen muss',
      'Hervorheben der Treffer, indem der Name an den zusammengeführten Trefferbereichen geteilt und diese in <mark> eingeschlossen werden',
      'Combobox-Semantik: role="combobox" am Eingabefeld, Ergebnisse mit role="listbox" und role="option", aria-activedescendant für die hervorgehobene Option',
      'Blur-Behandlung, die Fokuswechsel zwischen Bedienelementen innerhalb der Komponente ignoriert; mousedown auf dem Button zum Leeren und auf den Optionen wird abgebrochen, damit das Eingabefeld den Fokus behält',
      'Alternativen für das Aufklappen selbst sind clip-path auf einem Feld voller Breite oder eine FLIP-Transformation; ein Breitenübergang ist am einfachsten und akzeptabel, wenn das animierte Element klein und isoliert ist',
    ],
    suggestedTiming: 'Aufklappen 250 – 400 ms; Einklappen gleich schnell oder etwas schneller. Die Ergebnisse erscheinen nach etwa 100 – 150 ms.',
    suggestedEasing: 'Eine abbremsende Kurve wie cubic-bezier(0.22, 1, 0.36, 1) für das Aufklappen.',
    performance: [
      'Nur ein kleines Element animiert seine Breite; das Ergebnispanel animiert opacity und transform.',
      'Ein paar Dutzend Einträge pro Tastendruck zu filtern ist trivial. Anfragen an einen Server entprellen (Debouncing) und für große Ergebnismengen virtualisierte Listen in Betracht ziehen.',
      'Das Layout nicht bei jedem Tastendruck neu messen.',
    ],
    accessibility: [
      'Der eingeklappte Auslöser ist ein echter Button mit zugänglichem Namen und aria-expanded.',
      'Beim Aufklappen den Fokus ins Eingabefeld setzen; beim Einklappen mit Esc oder nach der Wahl eines Ergebnisses den Fokus an den Button zurückgeben.',
      'Für die Ergebnisse das Combobox/Listbox-Pattern verwenden, die hervorgehobene Option in aria-activedescendant führen und die Anzahl der Ergebnisse über eine Live-Region im Modus „polite“ ansagen.',
      'Die Hervorhebung darf nicht die einzige Information sein: Der Text jedes Ergebnisses bleibt vollständig.',
      'Das Einklappen beim Verlassen darf eine nicht leere Suche nicht unerwartet verwerfen; diese Demo klappt nur leere Felder ein.',
    ],
  },
  bestPractices: {
    whenToUse: ['Symbolleisten mit wenig Platz, in denen die Suche zweitrangig ist', 'Mobile oder kompakte Kopfzeilen', 'Seiten, auf denen gelegentlich gesucht wird'],
    whenNotToUse: [
      'Anwendungen, in denen die Suche die Hauptaufgabe ist – dort ein dauerhaft sichtbares Feld verwenden',
      'Websites mit vielen Erstbesuchern, die ein reines Icon-Bedienelement womöglich nicht erkennen',
      'Kontexte mit erweiterten Filtern, die mehr Platz brauchen',
    ],
    recommendedBehavior: [
      'Das Eingabefeld beim Aufklappen sofort fokussieren',
      'Bei leerer Suche zuletzt verwendete oder vorgeschlagene Einträge zeigen',
      'Den leeren Zustand und den Zustand ohne Ergebnisse ausdrücklich zeigen',
      'Esc schrittweise zurückgehen lassen: zuerst leeren, dann einklappen',
      'Das Icon im aufgeklappten Zustand an derselben Position lassen',
    ],
    commonMistakes: [
      'Aufklappen, ohne den Fokus zu verschieben, sodass erneut geklickt werden muss',
      'Einklappen, während getippt oder ein Ergebnis angeklickt wird (Blur durch mousedown)',
      'Benachbarte Elemente der Symbolleiste während der Animation neu umbrechen',
      'Die Beschriftung vor assistiven Technologien verbergen',
      'Bei jedem Tastendruck eine ungedrosselte Netzwerkanfrage senden',
    ],
    mobile: [
      'Dem Icon eine Touch-Fläche von mindestens etwa 44 × 44 px geben (Trefferfläche, nicht unbedingt die sichtbare Größe). Auf schmalen Bildschirmen in Betracht ziehen, das Feld auf die volle Breite der Symbolleiste aufzuklappen und die Ergebnisse in einer Vollbildansicht zu zeigen.',
    ],
    reducedMotion: 'Bei reduzierter Bewegung das Icon ohne Breitenanimation gegen das Feld tauschen; das gesamte Verhalten bleibt identisch.',
  },
  useCases: [
    { context: 'Datei- und Dokument-Apps', example: 'Eine Suche in der Symbolleiste, die Dateien nach Namen findet, wie in dieser Demo.' },
    { context: 'Admin-Dashboards', example: 'Eine Tabellenkopfzeile, die ein Suchfeld über ihren Titelbereich aufklappt.' },
    { context: 'Mobile Apps und PWAs', example: 'Eine obere Leiste, deren Suchsymbol sich auf die ganze Leiste aufklappt.' },
  ],
  interpretationNote:
    '„Search expand“ ist ein informeller Name. Er wird hier als Icon-Button verstanden, der sich zu einem voll funktionsfähigen Suchfeld aufklappt, weil die Spezifikation Fokusverwaltung, Tippen, Leeren, Ergebnisse und Einklappverhalten verlangt. Verwandte Begriffe sind „expanding search bar“ und „collapsible search“.',
}

function implementation(_config: ExpandableSearchConfig): ReturnType<DocsTranslation<ExpandableSearchConfig>['implementation']> {
  return {
    react: {
      explanation:
        'Icon-Button in einem festen Slot, ein absolut positioniertes Feld, das daraus wächst, Fokusverwaltung, Live-Filterung und eine Ergebnisliste. Das Styling steht im CSS-Tab.',
      notes: [
        'Das Emoji durch eine Icon-Komponente ersetzen und eine Live-Region im Modus „polite“ ergänzen, die die Anzahl der Ergebnisse ansagt.',
        'Bei serverseitiger Suche die Eingabe entprellen und veraltete Anfragen abbrechen.',
      ],
    },
    css: {
      explanation: 'Der Slot hält den Platz des eingeklappten Zustands; das Feld ist an seiner rechten Kante verankert und wächst nach links.',
    },
  }
}

function prompt(config: ExpandableSearchConfig): string {
  return `Implementiere ein aufklappbares Suchfeld für eine Symbolleiste.

Eingeklappt: ein ${36} px großer Such-Icon-Button (aria-label „Suche öffnen“, aria-expanded="false") in einem Slot fester Größe, sodass sich benachbarte Elemente der Symbolleiste nie bewegen. Aufgeklappt: Ein absolut positioniertes, pillenförmiges Feld, verankert an der rechten Kante des Slots, wächst über ${config.duration} ms mit ${config.easing} nach links auf ${config.expandedWidth} px; Hintergrund und Rahmen werden gleichzeitig eingeblendet, das Eingabefeld etwas später. Nur dieses eine Element animiert seine Breite.

Fokus und Verhalten: Das Aufklappen setzt den Fokus sofort ins Eingabefeld. Tippen filtert bei jedem input-Ereignis eine Liste von Dateien (ohne Beachtung der Groß- und Kleinschreibung; jedes Wort der Suche muss im Dateinamen enthalten sein; höchstens ${config.maxResults} Ergebnisse)${config.highlightMatches ? ' und hebt den passenden Text mit <mark> hervor' : ''}. Eine leere Suche zeigt zuletzt verwendete Dateien. Ein Button zum Leeren erscheint, wenn die Suche nicht leer ist; er leert die Suche und lässt den Fokus im Eingabefeld (mousedown abbrechen, damit das Eingabefeld keinen Blur auslöst). Die Ergebnisse nutzen das Combobox-Pattern: Eingabefeld mit role="combobox", aria-controls und aria-activedescendant, Ergebnisse mit role="listbox" und role="option", eine Live-Region im Modus „polite“ mit der Anzahl der Ergebnisse sowie Pfeil nach oben/unten, um durch die Ergebnisse zu wandern, und Enter, um das aktive (oder erste) Ergebnis zu öffnen. Esc leert eine nicht leere Suche; bei leerer Suche klappt Esc das Feld ein und gibt den Fokus an das Icon zurück. ${config.collapseOnBlur ? 'Verlässt der Fokus das Feld bei leerer Suche, klappt das Feld ein.' : 'Das Feld bleibt aufgeklappt, wenn der Fokus es verlässt.'} Die Wahl eines Ergebnisses öffnet es, klappt das Feld ein und gibt den Fokus an das Icon zurück.

Barrierefreiheit und Bewegung: echte Buttons und ein echtes Eingabefeld mit zugänglichen Namen; sichtbare Fokusringe; den Fokus nie unerwartet entfernen. Bei prefers-reduced-motion ohne Breitenanimation wechseln.

Ergebnis: ein kompaktes Icon, das sich zu einer ausgefeilten, vollständig per Tastatur bedienbaren Suche mit hervorgehobenen Live-Ergebnissen öffnet, passend zu den Design-Tokens der Anwendung.`
}

export { documentation, implementation, prompt }
