import type { DocsTranslation } from '@/registry/localize'
import type { AutosaveStatusConfig } from './index'

const documentation: DocsTranslation<AutosaveStatusConfig>['documentation'] = {
  overview: {
    whatItIs:
      'Eine Autosave-Statusanzeige ist das kleine Stück Text mit Icon in der Kopfzeile eines Dokuments oder Formulars, das sagt, was mit den Änderungen passiert: ungespeichert, wird gespeichert, gespeichert, fehlgeschlagen oder offline behalten. Sie ersetzt den Speichern-Button und die Unsicherheit, die mit ihm einhergeht.',
    howItWorks:
      'Jede Änderung startet einen Debounce-Timer neu. Ist die Pause lang genug, beginnt das Speichern, und der Status lautet „Wird gespeichert…“, danach „Gespeichert“. Schlägt das Speichern fehl, bietet der Status „Erneut versuchen“ an und plant automatische Wiederholungen mit exponentiellem Back-off. Ist das Gerät offline, bleiben die Änderungen im Editor (und in einem echten Produkt im lokalen Speicher), und der Status sagt das; kehrt die Verbindung zurück, werden die ausstehenden Änderungen gespeichert. Die Demo simuliert Verbindung und Serverfehler mit zwei Schaltern; sie nutzt nicht das Netzwerk.',
    trigger: 'Bearbeiten von Inhalten, ein Speichervorgang, der abgeschlossen wird oder fehlschlägt, und Änderungen der Verbindung.',
    whyUseful:
      'Niemand muss sich mehr sorgen, Arbeit zu verlieren, nie ans Speichern denken und weiß immer, ob die letzte Änderung sicher ist. Fehler- und Offline-Zustände werden erklärt, statt Änderungen stillschweigend zu verwerfen.',
    userExperience:
      'Während des Tippens blinkt nichts. Einen Moment nach dem letzten Tastendruck zeigt der Status einen dezenten Spinner und dann „Gespeichert · soeben“. Geht etwas schief, wird der Status zu einer klaren Meldung mit einem Button „Erneut versuchen“ und einem Countdown.',
    commonlyUsed: ['Dokument- und Notizeditoren', 'Design- und Whiteboard-Tools', 'Lange Formulare und Entwürfe', 'Einstellungsseiten, deren Änderungen automatisch übernommen werden'],
  },
  technical: {
    animationProperties: ['opacity (Statuswechsel)', 'transform: rotate (Spinner, nur während des Speicherns)'],
    implementationTechniques: [
      'Ein kleiner Zustandsautomat: gespeichert, geändert, wird gespeichert, Fehler, offline',
      'Speichern per Debounce und den Timer bei jeder Änderung neu starten; eine Versionsnummer mitführen, damit Änderungen während eines Speichervorgangs ein weiteres Speichern auslösen',
      'Exponentielles Back-off für automatische Wiederholungen (die Demo verdoppelt die Verzögerung bis zu einer Obergrenze) plus ein manueller Button „Erneut versuchen“',
      'Änderungen offline lokal behalten und speichern, sobald die Verbindung zurückkehrt; navigator.onLine und die Events online/offline sind Hinweise, keine Garantien, daher auch fehlgeschlagene Anfragen behandeln',
      'Eine separate höfliche Live-Region für ausgewählte Meldungen; der sichtbare Status selbst ist keine Live-Region',
    ],
    suggestedTiming: 'Debounce 500 – 1500 ms; „Wird gespeichert…“ mindestens einige hundert Millisekunden sichtbar lassen, damit es wahrgenommen wird; Wiederholverzögerungen ab einigen Sekunden.',
    suggestedEasing: 'ease-out für das Einblenden des Status.',
    performance: ['Debouncing begrenzt Anfragen auf eine pro Pause. Der Spinner ist die einzige wiederkehrende Animation und läuft nur während eines Speichervorgangs.'],
    accessibility: [
      'Ergebnisse wie gespeichert, fehlgeschlagen und offline über eine höfliche Live-Region (role="status") ansagen; weder „Wird gespeichert…“ noch jeden Tastendruck ansagen.',
      'Für jeden Zustand Text verwenden, nicht nur Icons und Farbe.',
      'Das Bedienelement „Erneut versuchen“ ist ein echter Button mit sichtbarem Fokusring.',
      'Den Fokus nicht verschieben, wenn sich der Status ändert.',
      'Nur dann sagen, was offline mit den Änderungen passiert („Änderungen bleiben auf diesem Gerät“), wenn das im eigenen Produkt stimmt.',
    ],
    compatibility: [
      'navigator.onLine und die Events online/offline melden, ob der Browser glaubt, eine Netzwerkverbindung zu haben; der Wert true beweist nicht, dass der eigene Server erreichbar ist, daher gelten fehlgeschlagene Anfragen immer als maßgeblich.',
    ],
  },
  bestPractices: {
    whenToUse: ['Bearbeitungsflächen, auf denen verlorene Arbeit schmerzen würde.', 'Entwürfe und lange Formulare.', 'Jede Oberfläche, die ohne Button speichert.'],
    whenNotToUse: ['Destruktive oder unumkehrbare Änderungen, die eine ausdrückliche Bestätigung brauchen.', 'Kurze Formulare, bei denen ein klarer Absenden-Button erwartet wird.'],
    recommendedBehavior: [
      'Per Debounce und beim Verlassen des Felds oder bei Navigation speichern, nicht bei jedem Tastendruck.',
      'Den aktuellen Zustand immer als Text zeigen, an einer festen Position ohne Layoutverschiebung.',
      '„Erneut versuchen“ anbieten und automatisch mit Back-off wiederholen.',
      'Ehrlich sein: „bleibt auf diesem Gerät“ nur behaupten, wenn die Änderungen wirklich lokal gespeichert werden.',
      'Ergebnisse höflich und sparsam ansagen.',
    ],
    commonMistakes: [
      'Automatisch speichern, ohne einen Status zu zeigen.',
      '„Gespeichert“ anzeigen, bevor der Server es bestätigt hat.',
      'Jeden Speichervorgang dem Screenreader ansagen.',
      'Änderungen offline oder bei Fehlern stillschweigend verwerfen.',
      'Ein Status, der so schnell erscheint und verschwindet, dass er nicht lesbar ist.',
    ],
    mobile: ['Den Status kurz halten; er teilt sich die Kopfzeile mit dem Titel.', 'Mobile Verbindungen brechen oft ab, daher sind Back-off und die Behandlung des Offline-Zustands wichtiger.'],
    reducedMotion:
      'Der Statustext wechselt sofort oder mit einer sehr kurzen Überblendung; der Spinner wird bei Bedarf durch eine statische Beschriftung „Wird gespeichert…“ ersetzt. Der Zustand wird immer durch Text vermittelt.',
  },
  useCases: [
    { context: 'Dokumenteditor', example: 'Gespeichert · soeben neben dem Titel, während Notizen geschrieben werden.' },
    { context: 'Design-Tool', example: 'Offline – Änderungen bleiben auf diesem Gerät, wenn die Verbindung abbricht.' },
    { context: 'Langes Formular', example: 'Entwurf automatisch gespeichert, mit „Erneut versuchen“, wenn der Server nicht erreichbar ist.' },
  ],
}

function implementation(config: AutosaveStatusConfig): ReturnType<DocsTranslation<AutosaveStatusConfig>['implementation']> {
  return {
    react: {
      explanation: `Ein Hook, der das Speichern per Debounce verzögert (${config.debounce} ms), mit exponentiellem Back-off ab ${config.retryDelay} ms wiederholt und einen von fünf Zuständen meldet.`,
      notes: [
        'Ungespeicherte Änderungen lokal sichern (zum Beispiel in IndexedDB), wenn versprochen wird, dass sie auf dem Gerät bleiben.',
        'Den sichtbaren Status getrennt von der Live-Region rendern, damit Tastendrücke nie angesagt werden.',
      ],
    },
  }
}

function prompt(config: AutosaveStatusConfig): string {
  return `Baue eine Autosave-Statusanzeige für die Kopfzeile eines Dokumenteditors in React + TypeScript.

Verhalten: Änderungen werden automatisch gespeichert, nachdem ${config.debounce} ms lang nicht getippt wurde (den Timer bei jeder Änderung neu starten; Änderungen während eines Speichervorgangs lösen ein weiteres Speichern aus). Der Status zeigt einen dieser Zustände: „Ungespeicherte Änderungen“ (kleiner Punkt), „Wird gespeichert…“ (Spinner nur während des Speicherns; das simulierte Speichern dauert etwa ${config.saveDuration} ms), „Gespeichert · soeben“ (Häkchen), „Speichern fehlgeschlagen“ mit einem Button „Erneut versuchen“ und einem Countdown „in N s“ (automatische Wiederholungen mit exponentiellem Back-off ab ${String(config.retryDelay / 1000).replace('.', ',')} s, jeweils verdoppelt, höchstens 30 s) und „Offline – Änderungen bleiben lokal“ (Änderungen werden offline in eine Warteschlange gestellt und gespeichert, wenn die Verbindung zurückkehrt).

Die Demo enthält zwei Schalter, „Offline“ und „Serverfehler“, die diese Bedingungen lokal simulieren; nie echte Netzwerknutzung behaupten und das in der Beschriftung der Oberfläche sagen.

Barrierefreiheit: Der sichtbare Status ist schlichter Text mit Icon (nicht nur Farbe); eine separate, visuell verborgene höfliche Live-Region (role="status") sagt nur Ergebnisse an – gespeichert, fehlgeschlagen, offline, wieder online –, nie „Wird gespeichert…“ und nie Tastendrücke. „Erneut versuchen“ ist ein echter Button mit sichtbarem Fokusring. Den Fokus nicht verschieben, wenn sich der Status ändert. Statuswechsel werden über etwa 150 ms eingeblendet; bei prefers-reduced-motion sofort übernehmen.`
}

export { documentation, implementation, prompt }
