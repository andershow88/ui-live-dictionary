import type { DocsTranslation } from '@/registry/localize'
import type { ModalDialogConfig } from './index'

const documentation: DocsTranslation<ModalDialogConfig>['documentation'] = {
  overview: {
    whatItIs:
      'Ein modaler Dialog ist ein Fenster über der Seite, das erledigt werden muss, bevor der Nutzer weitermachen kann. Solange er offen ist, ist der Inhalt dahinter abgedunkelt und weder per Zeiger noch per Tastatur oder assistiver Technologie erreichbar. Er ist der richtige Container für eine kurze, fokussierte Aufgabe: eine destruktive Aktion bestätigen, ein paar Felder abfragen oder um eine Entscheidung bitten.',
    howItWorks:
      'Das Öffnen des Dialogs bewirkt vier Dinge gleichzeitig: Ein Scrim dunkelt die Seite ab, die Seite wird inert, sodass sie weder Fokus noch Klicks annimmt, der Tastaturfokus wandert in den Dialog (auf das erste Feld oder auf den am wenigsten destruktiven Button, wenn der Dialog etwas Unumkehrbares bestätigt), und der Dialog wird mit role="dialog", aria-modal="true" sowie einem zugänglichen Namen und einer Beschreibung bereitgestellt. Tab und Umschalt+Tab laufen innerhalb des Dialogs im Kreis. Esc, der Schließen-Button und, wenn es gefahrlos ist, ein Klick auf den Scrim schließen ihn, und der Fokus kehrt zu dem Bedienelement zurück, das ihn geöffnet hat.',
    trigger: 'Aktivieren eines Buttons oder Links; derselbe Dialog öffnet sich per Tastatur mit Enter oder Leertaste.',
    whyUseful:
      'Ein Modal entfernt jede konkurrierende Wahlmöglichkeit, sodass der Nutzer eine Entscheidung abschließt oder abbricht, bevor er weitermacht. Erst die Fokusverwaltung macht das sicher: Ohne sie interagieren Tastatur- oder Screenreader-Nutzer weiter mit einer Seite, die sie nicht sehen können.',
    userExperience:
      'Der Dialog wird über einer abgedunkelten Seite eingeblendet und vergrößert, und der Cursor steht bereits in seinem ersten Feld. Die Tastatur kann ihn nicht versehentlich verlassen, und nach dem Schließen ist der Nutzer genau dort, wo er war.',
    commonlyUsed: [
      'Bestätigung destruktiver Aktionen (Projekt löschen, Mitglied entfernen)',
      'Kurze Formulare zum Anlegen wie „Teammitglieder einladen“ oder „Neuer Ordner“',
      'Rückfragen bei ungespeicherten Änderungen',
      'Anfragen zu Berechtigungen und Einwilligungen',
    ],
  },
  technical: {
    animationProperties: [
      'opacity (Dialog und Scrim)',
      'transform: scale() und wenige Pixel translateY am Dialog',
      'visibility (nach dem Schließübergang umgeschaltet, damit der geschlossene Dialog die Tab-Reihenfolge verlässt)',
    ],
    implementationTechniques: [
      'Das native <dialog>-Element bevorzugen und mit showModal() öffnen: Es liefert den Top Layer, ein ::backdrop, einen inerten Rest des Dokuments, die Behandlung von Esc und die Fokuswiederherstellung ohne zusätzlichen Code.',
      'Wo das native Element nicht verwendet werden kann, role="dialog", aria-modal="true", aria-labelledby und aria-describedby setzen und die Seite hinter dem Dialog mit dem inert-Attribut inert machen.',
      'Beim Öffnen den Fokus verschieben (erstes Feld oder bei unumkehrbaren Bestätigungen die am wenigsten destruktive Aktion) und ihn beim Schließen an den Auslöser zurückgeben, nachdem die Seite nicht mehr inert ist.',
      'Tab und Umschalt+Tab zwischen dem ersten und dem letzten fokussierbaren Bedienelement umlaufen lassen, wenn man sich nicht auf inert oder showModal() verlassen kann.',
      'Mit Esc und dem Schließen-Button schließen; per Klick auf den Scrim nur schließen, wenn dabei nichts verloren geht.',
    ],
    suggestedTiming: 'Öffnen 150 – 250 ms, Schließen etwas schneller. Der Fokus wandert sofort; nie auf das Ende der Animation warten.',
    suggestedEasing: 'Eine abbremsende Kurve wie cubic-bezier(0.22, 1, 0.36, 1) für das Skalieren, linear für das Überblenden.',
    performance: [
      'Nur opacity und transform werden animiert, sodass die Arbeit beim Compositor bleibt.',
      'backdrop-filter: blur() erzwingt zusätzliches Zeichnen von allem hinter dem Scrim; sparsam und nur über kleinen Flächen einsetzen.',
      'Den Dialog nur dann eingebunden, aber verborgen (visibility) halten, wenn sein Inhalt günstig ist; andernfalls beim Öffnen einbinden.',
    ],
    accessibility: [
      'Der Dialog braucht einen zugänglichen Namen (aria-labelledby, das auf seine Überschrift verweist) und bei kurzem erklärendem Text eine Beschreibung (aria-describedby).',
      'Der Fokus muss im Dialog beginnen, darin bleiben, solange er offen ist, und beim Schließen zum Auslöser zurückkehren.',
      'Alles hinter dem Dialog muss unerreichbar sein: Das inert-Attribut entfernt es aus der Tab-Reihenfolge und aus dem Accessibility Tree; aria-modal allein ist ein Hinweis, keine Garantie für alle assistiven Technologien.',
      'Esc schließt den Dialog. Einen sichtbaren Button zum Schließen oder Abbrechen anbieten; den Scrim nicht als einzigen Ausweg vorsehen.',
      'Schließen-Buttons und Aktionen brauchen Zielflächen von mindestens 24 × 24 px und einen sichtbaren Fokusindikator.',
      'Ergebnisse der Dialog-Aktion (zum Beispiel „Einladung gesendet“) über eine höfliche Live-Region außerhalb des inerten Bereichs ansagen.',
    ],
    compatibility: [
      'Das <dialog>-Element, showModal() und das inert-Attribut sind Teil des HTML-Standards. Per Feature-Erkennung prüfen (typeof HTMLDialogElement.prototype.showModal === "function", "inert" in HTMLElement.prototype) und auf die manuelle Fokusbehandlung aus dem React-Beispiel zurückfallen.',
    ],
  },
  bestPractices: {
    whenToUse: [
      'Eine Aufgabe oder Entscheidung, die abgeschlossen oder abgebrochen werden muss, bevor der Nutzer weitermacht',
      'Bestätigungen destruktiver oder unumkehrbarer Aktionen',
      'Kurze Formulare, die keine eigene Seite verdienen',
    ],
    whenNotToUse: [
      'Inhalte, die der Nutzer mit der Seite dahinter vergleichen möchte (ein nicht modales Panel oder Popover verwenden)',
      'Lange oder mehrstufige Abläufe (eine Seite oder einen Stepper verwenden)',
      'Passive Meldungen, die keine Entscheidung brauchen (einen Toast oder eine Inline-Meldung verwenden)',
      'Ein Modal über einem anderen stapeln',
    ],
    recommendedBehavior: [
      'Dem Dialog einen klaren Zweck, einen konkreten Titel („Projekt löschen?“) und mit Verben beschriftete Buttons geben',
      'Die am wenigsten destruktive Aktion fokussieren, wenn der Dialog etwas Unumkehrbares bestätigt',
      'Den Fokus an das Bedienelement zurückgeben, das den Dialog geöffnet hat',
      'Den Dialog so kurz halten, dass er ohne Scrollen passt; wenn nicht, den Inhaltsbereich scrollen, nicht den ganzen Dialog',
    ],
    commonMistakes: [
      'Den Fokus auf dem Auslöser lassen, sodass Tastaturnutzer weiter in die Seite hinter dem Dialog tippen',
      'Ein Scrim, der die Seite abdunkelt, aber den Tastaturzugriff darauf nicht blockiert',
      'Per Klick auf den Scrim schließen, während der Nutzer ungespeicherte Eingaben hat',
      'Keine Behandlung von Esc, oder Esc schließt, ohne den Fokus zurückzugeben',
      'Unbenannte Dialoge: role="dialog" ohne Beschriftung',
      'Den Schließen-Button auf kleinen Bildschirmen ausblenden',
    ],
    mobile: ['Auf schmalen Bildschirmen ein Bottom Sheet oder einen Vollbilddialog erwägen, Zielflächen mindestens 44 px groß halten und die Hauptaktion in Reichweite des Daumens platzieren.'],
    reducedMotion: 'Bei reduzierter Bewegung entfallen Skalieren und Verschieben, und der Dialog wird nur 120 ms lang eingeblendet. Fokusbehandlung, Scrim und inerte Seite sind identisch.',
  },
  useCases: [
    { context: 'Teamverwaltung', example: 'Teammitglieder per E-Mail einladen, wie in dieser Demo.' },
    { context: 'Projektmanagement', example: '„Projekt löschen?“ mit zuerst fokussiertem „Abbrechen“ und einem klar beschrifteten destruktiven Button.' },
    { context: 'Editoren und Formulare', example: 'Rückfrage bei ungespeicherten Änderungen mit Speichern, Verwerfen und Abbrechen.' },
  ],
  interpretationNote:
    'Diese Demo baut das Modal aus gewöhnlichen Elementen und hält alles innerhalb ihrer Vorschau: kein Top Layer und kein <dialog>.showModal(), weil beides den Demo-Bereich verlassen würde. In einem echten Produkt ist <dialog> mit showModal() vorzuziehen, das dasselbe Verhalten nativ bereitstellt.',
}

function implementation(_config: ModalDialogConfig): ReturnType<DocsTranslation<ModalDialogConfig>['implementation']> {
  return {
    native: {
      label: 'Natives <dialog>',
      explanation:
        'Der empfohlene Ansatz für echte Produkte. showModal() legt den Dialog in den Top Layer, macht den Rest des Dokuments inert, schließt mit Esc und gibt den Fokus an den Auslöser zurück. Den Anfangsfokus mit dem autofocus-Attribut festlegen.',
      notes: [
        'Die Übergänge für overlay und display nutzen neuere CSS-Funktionen; per Feature-Erkennung prüfen oder in Browsern ohne sie ein sofortiges Öffnen in Kauf nehmen.',
        'Ein Klick auf ::backdrop wird mit dem dialog-Element als Ziel gemeldet; ein Dialog mit Innenabstand braucht daher ein inneres Wrapper-Element, um beides zu unterscheiden.',
      ],
    },
    react: {
      explanation:
        'Ein von Hand gebautes Modal für Fälle, in denen showModal() nicht verwendet werden kann (zum Beispiel, wenn der Dialog innerhalb eines Containers bleiben muss). Es erledigt von Hand, was das native Element tut: inerte Seite, Fokus hinein, Fokusfalle, Esc, Fokusrückgabe.',
      notes: [
        'Den Dialog als Geschwisterelement des Inhalts rendern, der inert gemacht wird; inert an einem Vorfahren würde auch den Dialog deaktivieren.',
        'Den Fokus erst zurückgeben, nachdem inert entfernt wurde, sonst hat focus() keine Wirkung.',
      ],
    },
    css: {
      explanation: 'Zustände von Scrim und Dialog für die von Hand gebaute Version.',
    },
  }
}

function prompt(config: ModalDialogConfig): string {
  return `Implementiere einen barrierefreien modalen Dialog („Team einladen“: ein E-Mail-Feld, eine Checkbox „Willkommensnachricht senden“, die Buttons „Abbrechen“ und „Einladen“ sowie ein Icon-Button zum Schließen).

Verhalten: Das Öffnen (Klick, Enter oder Leertaste auf dem Auslöser) blendet den Dialog über ${config.duration} ms ein und skaliert ihn dabei (von 0,95 aus, nur transform und opacity), über einem Scrim mit ${config.scrim} % schwarzer Deckkraft${config.blur ? ' und 2 px Weichzeichnung des Hintergrunds' : ''}. Die Seite hinter dem Dialog wird inert (inert-Attribut, oder <dialog>.showModal() verwenden). Der Fokus wandert sofort in den Dialog: ${config.initialFocus === 'safe' ? 'auf den Button „Abbrechen“, die am wenigsten destruktive Aktion' : 'auf das erste Feld, das E-Mail-Eingabefeld'}. Tab und Umschalt+Tab laufen zwischen dem ersten und dem letzten fokussierbaren Bedienelement um. Esc schließt den Dialog; ${config.closeOnScrim ? 'ein Klick auf den Scrim schließt ihn ebenfalls' : 'ein Klick auf den Scrim schließt ihn nicht'}. Beim Schließen kehrt der Fokus zum Auslöser zurück, und eine höfliche Live-Region sagt das Ergebnis an.

Semantik: role="dialog", aria-modal="true", aria-labelledby auf die Überschrift, aria-describedby auf den erklärenden Text; ein Schließen-Button mit aria-label; jedes Bedienelement mindestens 24 × 24 px groß und mit sichtbarem Fokusindikator.

Das native <dialog>-Element mit showModal() bevorzugen, wenn der Dialog den Top Layer nutzen darf; andernfalls die Fokusbehandlung von Hand umsetzen. prefers-reduced-motion respektieren: das Skalieren entfernen und etwa 120 ms lang überblenden.

Erwartetes Ergebnis: Tastaturnutzer erreichen nie die Seite hinter dem Dialog, wissen immer, wo der Fokus ist, und landen danach wieder auf dem Auslöser.`
}

export { documentation, implementation, prompt }
