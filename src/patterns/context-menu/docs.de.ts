import type { DocsTranslation } from '@/registry/localize'
import type { ContextMenuConfig } from './index'

const documentation: DocsTranslation<ContextMenuConfig>['documentation'] = {
  overview: {
    whatItIs:
      'Ein Kontextmenü ist ein kurzes Aktionsmenü, das für das Objekt unter dem Zeiger gilt. Geöffnet wird es per Sekundärklick, per Tastatur (Umschalt+F10 oder die Menütaste) oder durch langes Drücken auf Touch-Geräten, und es erscheint an genau dieser Stelle statt in einer weit entfernten Symbolleiste.',
    howItWorks:
      'Das Element lauscht auf das contextmenu-Ereignis, ruft preventDefault() auf, damit das Menü des Browsers nicht erscheint, und zeigt sein eigenes Menü an den Zeigerkoordinaten. Das Menü wird gemessen, umgeklappt, wenn es den verfügbaren Bereich verlassen würde, und erhält den Fokus. Darin gilt das Tastaturmodell für Menüs: Pfeiltasten wechseln zwischen den Einträgen, Enter aktiviert, ArrowRight öffnet ein Untermenü, Esc schließt und gibt den Fokus an das Objekt zurück.',
    trigger: 'Sekundärklick, Umschalt+F10 / die Menütaste auf dem fokussierten Objekt oder langes Drücken auf Touch-Geräten.',
    whyUseful:
      'Die Aktionen erscheinen neben dem Objekt, auf das sie wirken, sodass niemand erst ein Objekt auswählen, zur Symbolleiste wandern und den richtigen Button suchen muss. Häufige Befehle zeigen außerdem Tastenkürzel, die schnellere Arbeitsweisen vermitteln.',
    userExperience:
      'Ein Rechtsklick auf eine Datei öffnet ein kompaktes Menü genau dort, wo der Zeiger ist. Trennlinien gruppieren die Einträge, der destruktive Eintrag steht abgesetzt ganz unten, und die Wahl eines Eintrags schließt das Menü und wendet ihn auf diese Datei an.',
    commonlyUsed: ['Dateimanager und Cloud-Speicher', 'Texteditoren und Design-Tools', 'Tabellen, Listen und Posteingänge mit Aktionen pro Zeile', 'Browserähnliche Arbeitsflächen wie Karten und Diagramme'],
  },
  technical: {
    animationProperties: ['transform: scale() mit transform-origin am Zeiger', 'opacity'],
    implementationTechniques: [
      'contextmenu-Ereignis mit preventDefault(), beschränkt auf die interaktive Fläche',
      'Zeigerkoordinaten, umgerechnet in das Koordinatensystem des Containers',
      'Kollisionsbehandlung: nach links/oben umklappen, wenn das Menü einen Rand überschreiten würde, dann begrenzen',
      'Roving Focus und das Tastaturmodell für Menüs nach WAI-ARIA, mit einem Untermenü, das ArrowRight öffnet',
      'Timer für langes Drücken bei pointerdown (Touch), den Bewegung oder Loslassen abbrechen',
    ],
    suggestedTiming: 'In etwa 120 – 160 ms öffnen; ein Untermenü öffnet sich nach einer kurzen Hover-Verzögerung (etwa 150 ms) und bleibt offen, während der Zeiger zu ihm wandert.',
    suggestedEasing: 'Ease-out für den Auftritt (zum Beispiel cubic-bezier(0.22, 1, 0.36, 1)) mit transform-origin am Zeiger, damit das Menü aus dem Klick heraus zu wachsen scheint.',
    performance: [
      'Ein absolut positioniertes Element, nur mit transform und opacity animiert.',
      'Das Menü einmal beim Öffnen messen statt bei jeder Zeigerbewegung.',
      'Das Menü erst bei Bedarf erzeugen oder gemountet, aber verborgen halten; bei wenigen Einträgen ist beides günstig.',
    ],
    accessibility: [
      'Für jedes Kontextmenü einen Weg per Tastatur anbieten: Umschalt+F10 oder die Menütaste muss es für das fokussierte Objekt öffnen. Ein Kontextmenü, das nur auf die Maus reagiert, schließt Tastaturnutzer aus.',
      'role="menu" mit menuitem-Kindern verwenden, aria-haspopup="menu" und aria-expanded an Einträgen mit Untermenü und role="separator" zwischen Gruppen.',
      'Beim Öffnen den Fokus ins Menü setzen und ihn bei Esc oder nach einer Auswahl an das auslösende Objekt zurückgeben.',
      'Ein Kontextmenü nie zum einzigen Weg zu einer Aktion machen; dieselben Befehle auch an sichtbarer Stelle anbieten.',
      'preventDefault() bei contextmenu nur innerhalb der Fläche aufrufen, die ein eigenes Menü hat, damit das Browsermenü (Rechtschreibprüfung, Untersuchen, Kopieren) überall sonst verfügbar bleibt.',
    ],
    compatibility: [
      'Das contextmenu-Ereignis ist breit verfügbar. Browser unterscheiden sich darin, ob sie es bei langem Drücken auf Touchscreens auslösen; daher einen ausdrücklichen Fallback für langes Drücken umsetzen und sich bei Touch nicht auf das native Ereignis verlassen.',
      'Per Tastatur ausgelöste contextmenu-Ereignisse tragen keine aussagekräftigen Zeigerkoordinaten; das Menü stattdessen relativ zum fokussierten Element positionieren.',
    ],
  },
  bestPractices: {
    whenToUse: [
      'Dichte Flächen mit vielen Objekten (Dateien, Zeilen, Ebenen, Nachrichten)',
      'Sekundäre oder seltenere Aktionen, die die Oberfläche überladen würden',
      'Anwendungen auf Desktop-Niveau, in denen ein Sekundärklick erwartet wird',
    ],
    whenNotToUse: [
      'Als einziger Weg zu einer wichtigen Aktion',
      'Einfache Seiten, auf denen Textauswahl und das Menü des Browsers nützlicher sind',
      'Touch-first-Oberflächen, in denen ein sichtbarer Überlauf-Button oder eine Wischaktion leichter zu entdecken ist',
    ],
    recommendedBehavior: [
      'Das Menü kurz halten und zusammengehörige Einträge mit Trennlinien gruppieren; destruktive Einträge ans Ende setzen und deutlich anders gestalten.',
      'Tastenkürzel als sekundären Text zeigen, am Ende jeder Zeile ausgerichtet.',
      'Zuerst das Objekt unter dem Zeiger auswählen, damit klar ist, worauf das Menü wirkt.',
      'Bei Esc, bei einem Drücken außerhalb und nach der Wahl eines Eintrags schließen; ein Menü nie offen lassen, wenn das Objekt verschwindet.',
    ],
    commonMistakes: [
      'Das Menü des Browsers auf der ganzen Seite blockieren',
      'Das Menü so unter dem Zeiger öffnen, dass das Loslassen der Maustaste den ersten Eintrag aktiviert',
      'Keine Alternative für Tastatur oder Touch',
      'Menüs, die nahe einem Rand aus dem Bildschirm laufen',
      'Untermenüs, die sich schließen, während der Zeiger diagonal auf sie zufährt',
    ],
    mobile: [
      'Langes Drücken verwenden, während des Timers einen deutlichen Gedrückt-Zustand zeigen und ihn abbrechen, wenn sich der Finger bewegt. Für große Touch-Ziele ein Bottom Sheet statt eines schwebenden Menüs erwägen.',
      'Das eigene Langdruck-Menü des Browsers auf dem drückbaren Element unterdrücken (zum Beispiel mit -webkit-touch-callout: none, wo unterstützt), damit sich die beiden nicht in die Quere kommen.',
    ],
    reducedMotion:
      'Bei reduzierter Bewegung erscheint das Menü sofort ohne Skalierung; der hervorgehobene Eintrag, der Fokus und der Auswahlzustand tragen die ganze Bedeutung, daher geht nichts verloren.',
  },
  useCases: [
    { context: 'Dateimanager', example: 'Öffnen, duplizieren, in einen Ordner verschieben, einen Link kopieren oder in den Papierkorb legen – für die Datei unter dem Zeiger.' },
    { context: 'E-Mail- oder Aufgabenliste', example: 'Die per Rechtsklick gewählte Zeile archivieren, zurückstellen, mit einem Label versehen oder löschen.' },
    { context: 'Design-Arbeitsfläche', example: 'Eine Ebene direkt an der Ebene selbst gruppieren, sperren oder nach vorn holen.' },
  ],
  interpretationNote:
    'Die Demo ist ein Dateibrowser: Ein Rechtsklick, Umschalt+F10 oder die Menütaste oder langes Drücken öffnet das Menü für die betreffende Datei. Die einfache Variante („Nur Symbolleiste“) zeigt dieselben Aktionen nur in einer Symbolleiste, die funktioniert, nachdem eine Datei ausgewählt wurde. Die Statuszeile meldet nur, was die Demo getan hat; keine Dateien werden verändert.',
}

function implementation(config: ContextMenuConfig): ReturnType<DocsTranslation<ContextMenuConfig>['implementation']> {
  return {
    react: {
      explanation:
        'Ein Kontextmenü für eine Liste von Dateien: contextmenu mit preventDefault, Öffnen per Tastatur, langes Drücken für Touch, eine Platzierung, die am Rand des Containers umklappt, und ein Untermenü, das ArrowRight öffnet.',
      notes: [
        `Die Demo öffnet ihr Untermenü nach ${config.submenuDelay} ms Hover und hält es offen, während der Zeiger darauf zuwandert (eine kurze Schließverzögerung).`,
        'Die Wiederherstellung des Fokus und die vollständige Logik zum Aktivieren der Einträge sind hier der Kürze halber weggelassen; das vollständige Verhalten beschreibt der KI-Prompt. Für die Produktion ein Headless-Menü wie das ContextMenu von Radix UI oder React Aria verwenden, die diese Details umsetzen.',
        'Die Demo hält das Menü in ihrem eigenen Container. In einer Anwendung das Menü im Top Layer rendern (ein Popover oder ein Portal), damit overflow es nicht abschneiden kann.',
      ],
    },
    css: {
      explanation: 'Auftrittsanimation: Das Menü wächst aus der Zeigerposition heraus (transform-origin auf die Ecke am Zeiger setzen).',
    },
  }
}

function prompt(config: ContextMenuConfig): string {
  return `Baue ein barrierefreies Kontextmenü für einen Dateibrowser.

Fläche: ein Raster aus Dateikacheln (role="listbox" mit Kacheln mit role="option" und einem Roving Tabindex). Das Menü wirkt auf die Datei, die per Rechtsklick, Fokus oder langem Drücken gewählt wurde; diese Datei zuerst auswählen.

Öffnen: Das contextmenu-Ereignis nur auf den Kacheln behandeln, dort preventDefault() aufrufen (nie auf der ganzen Seite) und das Menü an der Zeigerposition öffnen, umgerechnet in das Koordinatensystem des Containers. Umschalt+F10 und die Taste ContextMenu öffnen es für die fokussierte Kachel (relativ zur Kachel positionieren und den ersten Eintrag fokussieren). Auf Touch-Geräten öffnet es ein langes Drücken von ${config.longPressMs} ms: bei pointerdown (nur Touch) einen Timer starten, ihn bei pointerup, pointercancel oder nach etwa 10 px Bewegung abbrechen und währenddessen einen kleinen Gedrückt-Zustand (scale 0.97) zeigen.

Platzierung: Das Menü innerhalb des Containers mit position: absolute rendern, einmal messen und ${config.flipToFit ? 'links vom und über den Zeiger umklappen, wenn es den rechten oder unteren Rand überschreiten würde, dann innerhalb des Containers begrenzen' : 'genau am Zeiger platzieren, ohne Kollisionsbehandlung (das ist der Vergleichsfall: Es kann an einem Rand abgeschnitten werden)'}.

Inhalt: Einträge mit Icons und Hinweisen auf Tastenkürzel (Öffnen ↵, Schnellansicht Space, Duplizieren ⌘D, Link kopieren ⌘⇧C), Trennlinien, ein Untermenü „Verschieben nach ›“ (Archiv, Project Assets, Mit dem Team geteilt) und ganz unten ein destruktiver Eintrag „In den Papierkorb“ in der Farbe für destruktive Aktionen.

Tastatur (Menü-Pattern nach WAI-ARIA): ArrowDown/ArrowUp bewegen mit Umlauf, Home/End springen, Enter oder Leertaste aktivieren, ArrowRight auf „Verschieben nach“ öffnet das Untermenü und fokussiert dessen ersten Eintrag, ArrowLeft oder Esc schließt das Untermenü, Esc schließt das Menü und gibt den Fokus an die Kachel zurück, Tab schließt es. Zeiger: Die Bewegung über einen Eintrag fokussiert ihn; Hover auf „Verschieben nach“ öffnet das Untermenü nach ${config.submenuDelay} ms; der Wechsel zu einem anderen Eintrag schließt es nach einer kurzen Verzögerung, damit diagonale Zeigerwege es trotzdem erreichen.

Semantik: role="menu" / "menuitem" / "separator"; der Eintrag mit Untermenü hat aria-haspopup="menu", aria-expanded und aria-controls. Ergebnisse („Monthly Report.pdf nach ‚Archiv‘ verschoben“) über eine Live-Region mit aria-live="polite" ansagen.

Bewegung: über ${config.duration} ms von 0,96 aus skalieren und einblenden, mit transform-origin an der Ecke am Zeiger; bei prefers-reduced-motion die Skalierung weglassen. Design-Tokens verwenden, keine Portale in der Demo (in Kommentaren festhalten, dass ein Menü in der Produktion den Top Layer verwenden sollte).

Ergebnis: ein Kontextmenü, das mit Maus, Tastatur und Touch funktioniert, den Fokus nie einsperrt und das eigene Menü des Browsers außerhalb des Dateibereichs unangetastet lässt.`
}

export { documentation, implementation, prompt }
