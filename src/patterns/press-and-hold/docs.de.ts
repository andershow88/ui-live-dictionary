import type { DocsTranslation } from '@/registry/localize'
import type { PressAndHoldConfig } from './index'

/** Decimal comma for numbers in German running text (never inside code). */
const num = (value: number | string) => String(value).replace('.', ',')

const documentation: DocsTranslation<PressAndHoldConfig>['documentation'] = {
  overview: {
    whatItIs:
      'Gedrückt halten zum Bestätigen ist eine Absicherung für folgenreiche Aktionen: Statt eines Klicks mit anschließendem Dialog hält man einen Button gedrückt, bis eine Fortschrittsanzeige vollständig ist. Frühes Loslassen bricht die Aktion ab.',
    howItWorks:
      'Beginnt das Drücken, wächst der Fortschritt mit der Zeit (verstrichene Zeit / Haltedauer) und wird als Füllung, Ring oder Balken dargestellt. Loslassen, das Verlassen des Buttons oder der Verlust des Zeigers vor 100 % bricht das Halten ab und lässt den Fortschritt auf null zurücklaufen. Erreicht er 100 %, läuft die Aktion, das Bedienelement wechselt in einen Erfolgszustand und setzt sich nach kurzer Verzögerung zurück. Dieselbe Zustandsmaschine wird von Zeiger, Touch und Tastatur (gedrückt gehaltene Leertaste / Enter) angetrieben.',
    trigger: 'Drücken mit Zeiger, Touch oder Tastatur, das über die eingestellte Dauer gehalten wird.',
    whyUseful:
      'Es fügt Reibung hinzu, die dem Risiko der Aktion entspricht, hält den Kontext (kein Modal) und gibt fortlaufend Feedback: Wer die Aktion bewusst ausführt, wird kaum gebremst, ein versehentliches Tippen bewirkt nichts.',
    userExperience: 'Der Button „lädt“ sich sichtbar auf, solange er gedrückt wird. Frühes Loslassen fühlt sich wie ein Rückzieher an; das Halten bis zum Ende wirkt beabsichtigt und endgültig.',
    commonlyUsed: [
      'Löschen von Projekten, Konten oder Repositorys',
      'Senden unumkehrbarer Zahlungen oder Überweisungen',
      'Notfall- oder Sicherheitsbedienelemente',
      'Mobile Apps und Spiele für Bestätigungen',
    ],
  },
  technical: {
    animationProperties: ['clip-path: inset()', 'stroke-dashoffset', 'transform: scale()', 'background-color'],
    implementationTechniques: [
      'Fortschritt aus der verstrichenen Drückdauer, fortgeschrieben von einer Frame-Schleife, die nur beim Drücken oder Zurückspulen läuft',
      'Eine doppelte, invertierte Beschriftungsebene, die per clip-path freigelegt wird, damit der Textkontrast unter der Füllung stimmt',
      'Pointer Events (down / up / leave / cancel) plus keydown / keyup mit Unterdrückung der Tastenwiederholung',
      'Statustext in aria-live, der Änderungen des Fortschrittszustands ansagt',
    ],
    suggestedTiming: 'Etwa 0,8 – 1,5 s für umkehrbare Aktionen oder Aktionen mit geringem Risiko und 1,5 – 3 s für destruktive; Zurückspulen in 200 – 600 ms.',
    suggestedEasing: 'Linearer Fortschritt beim Halten (damit die verbleibende Zeit vorhersehbar ist); ease-out oder linear für das Zurückspulen.',
    performance: [
      'clip-path oder stroke-dashoffset an einem kleinen Element animieren; width nicht animieren.',
      'Die Frame-Schleife nur in den Phasen Halten und Zurückspulen laufen lassen.',
    ],
    accessibility: [
      'Haltegesten sind für manche Menschen schwierig oder unmöglich (motorische Einschränkungen, Schaltergeräte). Immer eine barrierefreie Alternative anbieten, etwa einen Bestätigungsdialog oder eine Einstellung, wenn das Halten der einzige Weg zur Aktion ist (WCAG 2.5.1 Pointer Gestures und 2.5.7 Dragging Movements behandeln verwandte Anliegen).',
      'Tastatur unterstützen: Das Halten von Leertaste oder Enter soll sich wie das Halten des Zeigers verhalten.',
      'Den Status als Text zeigen („Weiter halten…“, „Zu früh losgelassen“), nicht nur über Farbe und Bewegung, und ihn höflich (polite) ansagen.',
      'Die Dauer nicht zur harten zeitlichen Voraussetzung für das Erledigen einer Aufgabe machen, sofern sie nicht unerlässlich ist; wo möglich, sollte sie sich anpassen lassen.',
    ],
  },
  bestPractices: {
    whenToUse: [
      'Unumkehrbare oder kostspielige Aktionen, bei denen ein Modal schwerfällig wirken würde',
      'Touch-Oberflächen, auf denen versehentliches Tippen häufig ist',
      'Aktionen, die selten genug vorkommen, dass die Verzögerung annehmbar ist',
    ],
    whenNotToUse: [
      'Häufige oder routinemäßige Aktionen',
      'Aktionen, die sich rückgängig machen lassen – dafür besser einen Toast mit „Rückgängig“',
      'Der einzige Weg zu einer wichtigen Aufgabe ohne barrierefreie Alternative',
    ],
    recommendedBehavior: [
      'Vor dem Start mitteilen, wie lange gehalten werden muss',
      'Beim Abbruch zurückspulen statt abrupt zurückzusetzen',
      'Einen klaren Erfolgszustand zeigen und dann zurücksetzen',
    ],
    commonMistakes: [
      'So lange Haltezeiten, dass Nutzer aufgeben',
      'Kein Feedback bis zum Ende des Haltens',
      'Stillschweigend abbrechen, sodass niemand weiß, warum nichts passiert ist',
      'Tastaturnutzer ignorieren',
    ],
    mobile: [
      'Das Kontextmenü des Browsers und die Textauswahl auf dem Button unterdrücken (touch-action, user-select, contextmenu-Handler).',
      'Das Ziel groß genug halten, dass ein Daumen es abdeckt, ohne es während des Haltens zu verlassen.',
    ],
    reducedMotion: 'Die Fortschrittsanzeige beibehalten (sie vermittelt den Zustand), aber das Verkleinern beim Drücken entfernen und das Zurückspulen sofort ausführen.',
  },
  useCases: [
    { context: 'Projektmanagement', example: 'Halten, um ein Projekt oder einen Workspace zu löschen.' },
    { context: 'Finanzen', example: 'Halten, um eine Überweisung zu bestätigen.' },
    { context: 'Entwicklerwerkzeuge', example: 'Halten, um einen Force-Push auszuführen, eine Datenbank zurückzusetzen oder einen Schlüssel zu widerrufen.' },
  ],
  interpretationNote:
    '„Hold to confirm“ ist ein Branchenname für eine Bestätigung durch langes Drücken. Dieser Eintrag zeigt die gängige Variante, bei der der Fortschritt sichtbar ist und die Aktion automatisch ausgeführt wird, sobald das Halten abgeschlossen ist.',
}

function implementation(_config: PressAndHoldConfig): ReturnType<DocsTranslation<PressAndHoldConfig>['implementation']> {
  return {
    typescript: {
      explanation: 'Halte-Button ohne Framework: eine kleine Zustandsmaschine, die von requestAnimationFrame fortgeschrieben wird, solange gedrückt oder zurückgespult wird.',
    },
    react: {
      explanation: 'Ein wiederverwendbarer Hook, der Handler für Zeiger und Tastatur sowie einen Fortschrittswert zurückgibt.',
    },
    css: {
      explanation: 'Gestaltung der Variante mit Füllung: Die invertierte Beschriftung liegt in einer Ebene, die per clip-path freigelegt wird.',
    },
  }
}

function prompt(config: PressAndHoldConfig): string {
  const indicator =
    config.indicator === 'ring'
      ? 'einen kreisförmigen Ring um das Papierkorb-Icon (SVG stroke-dashoffset)'
      : 'eine Füllung, die von links nach rechts über den Button läuft, freigelegt mit clip-path, mit einer invertierten (weißen) Kopie der Beschriftung über der Füllung, damit der Textkontrast stimmt'
  const rewind = config.rewindDuration > 0 ? `lass den Fortschritt über ${config.rewindDuration} ms auf null zurücklaufen` : 'setze den Fortschritt sofort zurück'
  return `Implementiere einen Button, der zum Bestätigen einer destruktiven Aktion gedrückt gehalten werden muss („Halten, um Projekt zu löschen“).

Verhalten: Die Aktion läuft erst, nachdem der Button ${config.holdDuration} ms lang ununterbrochen gedrückt wurde. Zeige den Fortschritt während des Drückens als ${indicator}. Der Fortschritt verläuft linear mit der verstrichenen Drückdauer. Wenn losgelassen wird, der Zeiger den Button verlässt oder abgebrochen wird, bevor 100 % erreicht sind, brich die Aktion ab und ${rewind}; zeige den Text „Zu früh losgelassen – nichts wurde gelöscht“. Wenn der Fortschritt 100 % erreicht, führe die Aktion einmal aus, schalte den Button in einen grünen Erfolgszustand mit Häkchen-Icon und der Beschriftung „Projekt gelöscht“ und setze ihn nach etwa 2 s zurück.${config.pressScale ? ' Skaliere den Button auf 0,97, solange er gehalten wird.' : ''}

Anforderungen:
- Eine Zustandsmaschine (idle, holding, rewinding, done), angetrieben von Pointer Events (down, up, leave, cancel) und von der Tastatur: Das Halten von Leertaste oder Enter verhält sich wie das Halten des Zeigers; ignoriere automatisch wiederholte keydown-Ereignisse.
- Lass eine requestAnimationFrame-Schleife nur beim Halten oder Zurückspulen laufen; animiere clip-path oder stroke-dashoffset, niemals width.
- Statustext in einer Region mit aria-live="polite" („Zum Löschen ${num((config.holdDuration / 1000).toFixed(1))} s halten“, „Weiter halten…“, „Zu früh losgelassen…“, „Projekt gelöscht“), referenziert mit aria-describedby.
- Deaktiviere Textauswahl, Touch-Callout und Kontextmenü auf dem Button; behalte einen sichtbaren Fokusring.
- Biete eine barrierefreie Alternative für Menschen, die nicht halten können (zum Beispiel einen Bestätigungsdialog in einem Menü).
- Berücksichtige prefers-reduced-motion: kein Verkleinern beim Drücken und sofortiges Zurückspulen, aber die Fortschrittsanzeige bleibt.

Das Ergebnis soll sich bewusst und sicher anfühlen, ohne bei absichtlicher Nutzung langsam oder lästig zu sein.`
}

export { documentation, implementation, prompt }
