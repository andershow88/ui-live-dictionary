import type { DocsTranslation } from '@/registry/localize'
import type { MultiStepFormConfig } from './index'

const documentation: DocsTranslation<MultiStepFormConfig>['documentation'] = {
  overview: {
    whatItIs:
      'Ein mehrstufiges Formular (Assistent, Wizard) teilt eine lange Aufgabe in eine kurze Folge überschaubarer Schritte. Eine Schrittanzeige zeigt, welche Schritte erledigt sind, welcher gerade aktuell ist und welche noch folgen; jeder Schritt wird geprüft, bevor es weitergeht, und beim Zurückgehen geht nie verloren, was bereits eingegeben wurde.',
    howItWorks:
      'Das Formular hält alle eingegebenen Daten an einer Stelle, sodass Schritte beliebig verlassen und wieder aufgerufen werden können. „Weiter“ prüft nur die Felder des aktuellen Schritts und zeigt Fehler direkt bei ihren Feldern; ist der Schritt gültig, gleitet der neue Schritt von der Seite herein, in deren Richtung man sich bewegt, und der Tastaturfokus springt zur Überschrift des neuen Schritts, die „Schritt 2 von 4: Workspace“ lautet. Abgeschlossene Schritte in der Schrittanzeige sind Buttons, die zurückspringen, und der letzte Schritt fasst alles mit „Bearbeiten“-Links zusammen.',
    trigger: 'Buttons „Weiter“ und „Zurück“ oder ein Klick auf einen abgeschlossenen Schritt in der Schrittanzeige.',
    whyUseful:
      'Kurze Schritte verringern den Aufwand jeder einzelnen Entscheidung, zeigen den Fortschritt und machen Fehler leichter auffindbar und behebbar, weil sie auf eine kleine Gruppe von Feldern beschränkt sind. Eine Prüfung vor dem Absenden verhindert Fehler.',
    userExperience:
      'Man weiß jederzeit, wo man steht („Schritt 2 von 4“) und was noch fehlt, und kann jederzeit zurückgehen. Der Inhalt gleitet in Laufrichtung herein, sodass sich Vor und Zurück wie eine Bewegung entlang einer Linie anfühlen.',
    commonlyUsed: ['Onboarding für Konten und Workspaces', 'Checkout- und Buchungsabläufe', 'Bewerbungen und Anmeldungen', 'Konfigurations- und Import-Assistenten'],
  },
  technical: {
    animationProperties: ['transform: translateX() mit opacity für das Panel des Schritts', 'Hintergrund- und Rahmenfarbe für die Schrittanzeige'],
    implementationTechniques: [
      'Ein Zustandsobjekt für alle Felder; der Index des Schritts ist ein eigener Zustand',
      'Eine reine Validierungsfunktion pro Schritt, ausgeführt bei „Weiter“ und wenn sich ein Feld mit Fehler ändert',
      'Übergang in Laufrichtung: translateX(±distance) zu 0 mit opacity, über die Web Animations API',
      'Fokus wird nach jedem Schrittwechsel auf die Überschrift des Schritts gesetzt',
      'Schrittanzeige als geordnete Liste; aktueller Schritt mit aria-current="step", abgeschlossene Schritte als Buttons',
      'Eine Live-Region (polite), die den Schritt und die Zahl der Felder ansagt, die Aufmerksamkeit brauchen',
    ],
    suggestedTiming: '220 – 320 ms für das Gleiten bei einem Weg von etwa 24 – 32 px; der Farbwechsel der Schrittanzeige dauert etwa 200 ms.',
    suggestedEasing: 'Ease-out wie cubic-bezier(0.22, 1, 0.36, 1), damit das Panel sanft zur Ruhe kommt.',
    performance: [
      'transform und opacity eines einzigen Panels animieren; nicht die Höhe animieren.',
      'Nur den aktuellen Schritt rendern; die Daten liegen im Zustand, nicht im DOM, sodass ausgehängte Schritte nichts verlieren.',
      'Lokale Regeln synchron prüfen; Prüfungen auf dem Server per Debounce oder verzögert ausführen.',
    ],
    accessibility: [
      'Nummer und Gesamtzahl der Schritte in den Text der Überschrift aufnehmen („Schritt 2 von 4: Workspace“) und den Fokus nach jedem Wechsel auf diese Überschrift mit tabindex="-1" setzen, damit Screenreader-Nutzer am Anfang des neuen Schritts landen.',
      'Den aktuellen Schritt in der Schrittanzeige mit aria-current="step" kennzeichnen und „abgeschlossen“ als Text bereitstellen, nicht nur als Farbe oder Häkchen-Icon.',
      'Jeden Fehler mit aria-invalid und aria-describedby seinem Feld zuordnen, den Fokus auf das erste ungültige Feld setzen und das Problem in einer Live-Region (polite) zusammenfassen.',
      'Beschriftete Bedienelemente verwenden: sichtbare label-Elemente, eine radiogroup mit Navigation per Pfeiltasten und einen Hinweis auf optionale Felder im Text der Beschriftung.',
      'Sich nicht auf das Gleiten verlassen, um Fortschritt zu zeigen; bei reduzierter Bewegung eine kurze Überblendung verwenden.',
    ],
    compatibility: [
      'Die Web Animations API (Element.animate) ist in aktuellen Browsern breit verfügbar; ohne sie eine CSS-Klasse mit einer Keyframe-Animation setzen oder die Animation weglassen.',
    ],
  },
  bestPractices: {
    whenToUse: ['Lange Formulare mit Gruppen zusammengehöriger Fragen', 'Aufgaben mit Abhängigkeiten zwischen Gruppen, bei denen spätere Schritte frühere Antworten brauchen', 'Abläufe, in denen ein Prüfschritt vor dem Absenden Fehler verhindert'],
    whenNotToUse: ['Kurze Formulare mit wenigen Feldern', 'Formulare, in denen viele Felder gleichzeitig verglichen oder bearbeitet werden müssen', 'Erfahrene Nutzer, die die Aufgabe oft wiederholen und eine einzige dichte Seite bevorzugen'],
    recommendedBehavior: [
      'Die Zahl der Schritte gering halten (hier vier) und jeden benennen.',
      'Jeden Wert beim Zurückgehen und beim Springen zwischen Schritten erhalten.',
      'Den aktuellen Schritt prüfen, bevor es weitergeht, aber Zurückgehen ohne Prüfung erlauben.',
      'Mit einem Prüfschritt enden, der zu jedem Abschnitt zurückverlinkt, und eine klare Bestätigung zeigen.',
    ],
    commonMistakes: [
      'Daten beim Zurückgehen löschen',
      'Springen zu noch nicht erreichten Schritten ohne Prüfung erlauben',
      'Zum nächsten Schritt wechseln, obwohl noch Fehler offen sind',
      'Den Fokus beim Schrittwechsel nicht verschieben, sodass Tastatur- und Screenreader-Nutzer an der alten Stelle bleiben',
      'Den Fortschritt verbergen, sodass man nicht erkennt, wie viel noch fehlt',
    ],
    mobile: [
      'Die Schrittanzeige kompakt halten (nur Nummern, Beschriftung des aktuellen Schritts) und den Button „Weiter“ mit dem Daumen erreichbar machen. Eingabetypen und autocomplete-Werte verwenden, die die passende Tastatur und das automatische Ausfüllen aufrufen.',
    ],
    reducedMotion:
      'Bei reduzierter Bewegung wechselt das Panel mit einer kurzen Überblendung (etwa 120 ms) ohne seitliche Bewegung; Text der Überschrift, Zustände der Schrittanzeige und Fokus machen den Wechsel weiterhin deutlich.',
  },
  useCases: [
    { context: 'SaaS-Onboarding', example: 'Konto, Workspace, Teammitglieder einladen und Prüfen, bevor ein Workspace erstellt wird.' },
    { context: 'Checkout', example: 'Versand, Lieferung, Zahlung und Prüfen für eine Bestellung.' },
    { context: 'Bewerbungen', example: 'Persönliche Angaben, Erfahrung, Dokumente und Absenden für eine Stellen- oder Förderbewerbung.' },
  ],
  interpretationNote:
    'Die Demo ist eine Einrichtung in vier Schritten für einen neuen Workspace. Die einfache Variante stellt dieselben Fragen auf einer langen Seite mit Validierung erst beim Absenden. Keine Daten verlassen die Demo; der letzte Button zeigt nur eine Bestätigung.',
}

function implementation(_config: MultiStepFormConfig): ReturnType<DocsTranslation<MultiStepFormConfig>['implementation']> {
  return {
    react: {
      explanation:
        'Ein Assistent mit Validierung pro Schritt, Übergang in Laufrichtung, Fokus-Management und anklickbarer Schrittanzeige. Das Markup der Felder durch eigene Komponenten ersetzen.',
      notes: [
        'Den Schritt und die Zahl der ungültigen Felder in einer Live-Region (polite) ansagen und den Fokus auf das erste ungültige Feld setzen, wenn „Weiter“ blockiert ist.',
        'In einem echten Produkt die Daten speichern (zum Beispiel im Session Storage), damit ein Neuladen sie nicht verliert.',
      ],
    },
    css: {
      explanation: 'Das Gleiten als CSS-Keyframe-Animation, mit einer Ausnahme für reduzierte Bewegung. --direction am Panel auf 1 (vorwärts) oder -1 (zurück) setzen.',
    },
  }
}

function prompt(config: MultiStepFormConfig): string {
  return `Baue einen Einrichtungsassistenten in vier Schritten (Konto, Workspace, Einladen, Prüfen) zum Erstellen eines Workspace.

Schrittanzeige: eine geordnete Liste mit aria-label="Fortschritt", die abgeschlossene (Häkchen-Icon), aktuelle (aria-current="step") und kommende Schritte zeigt. Abgeschlossene Schritte sind Buttons, die zurückspringen; kommende Schritte sind nicht interaktiv. Jeder Eintrag stellt seinen Status für Screenreader als Text bereit.

Schritte und Validierung: Konto (vollständiger Name, geschäftliche E-Mail), Workspace (Name des Workspace mit mindestens 3 Zeichen, Teamgröße als radiogroup mit Unterstützung für Pfeiltasten), Einladen (optionale E-Mail-Adressen von Teammitgliedern, durch Kommas getrennt, jede wird geprüft, falls vorhanden), Prüfen (eine Zusammenfassung mit einem Button „Bearbeiten“ für jeden Abschnitt und einem Button „Workspace erstellen“). „Weiter“ prüft nur den aktuellen Schritt${config.validateOnBlur ? '; Felder werden außerdem geprüft, wenn sie den Fokus verlieren' : ''}. Fehler erscheinen bei ihrem Feld (aria-invalid, aria-describedby), der Fokus springt zum ersten ungültigen Feld, und eine Live-Region (aria-live="polite") sagt an, wie viele Felder Aufmerksamkeit brauchen. Eine Eingabe in ein Feld mit Fehler prüft es erneut, sodass die Meldung verschwindet, sobald der Fehler behoben ist. Zurückgehen prüft nie und verliert nie Daten: alle Werte in einem einzigen Zustandsobjekt halten.

Übergang: Das Panel des Schritts gleitet aus der Laufrichtung herein: vorwärts von translateX(${config.distance}px) zu 0 und zurück von translateX(-${config.distance}px) zu 0, mit opacity, über ${config.duration} ms (cubic-bezier(0.22, 1, 0.36, 1)), mit der Web Animations API. Nach jedem Wechsel den Fokus auf die Überschrift des Schritts setzen, deren Text „Schritt N von 4: <Name>“ lautet (tabindex="-1"). Bei bevorzugter reduzierter Bewegung nur eine Überblendung von 120 ms verwenden.

Abschluss: Das Absenden zeigt ein Bestätigungs-Panel („Workspace erstellt“), markiert jeden Schritt als abgeschlossen und setzt den Fokus auf dessen Überschrift. Nichts wird irgendwohin gesendet.

Einfache Variante zum Vergleich: dieselben Felder in einem langen, scrollenden Formular mit einem einzigen Absenden-Button und Validierung erst beim Absenden.

Verwende Design-Tokens, sichtbare Fokusringe, Zielflächen von mindestens 24 px und in schmalen Containern eine kompakte Schrittanzeige (nur Nummern).

Ergebnis: ein kurzer Ablauf mit guter Orientierung, in dem man jederzeit weiß, wo man steht, und zurückgehen kann, ohne Arbeit zu verlieren.`
}

export { documentation, implementation, prompt }
