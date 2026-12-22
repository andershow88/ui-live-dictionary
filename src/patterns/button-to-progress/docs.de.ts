import type { DocsTranslation } from '@/registry/localize'
import type { ButtonToProgressConfig } from './index'

const documentation: DocsTranslation<ButtonToProgressConfig>['documentation'] = {
  overview: {
    whatItIs:
      'Ein Button-to-Progress-Übergang macht den Button, der eine asynchrone Aktion gestartet hat, zu seiner eigenen Statusanzeige: Er zieht sich zusammen, zeigt eine Lade- oder Fortschrittsanzeige und endet schließlich in einem Erfolgs- oder Fehlerzustand, bevor er in den Ruhezustand zurückkehrt.',
    howItWorks:
      'Der Button ist ein kleiner Zustandsautomat mit den Zuständen idle, loading, progress, success und error. Das Aktivieren wechselt zu loading: Die Breite animiert von einem Pill-Button zu einem Kreis, die Beschriftung blendet aus, ein Spinner erscheint, und der Button wird deaktiviert. Sobald sich der Fortschritt messen lässt, ersetzt ein Ring den Spinner, dessen stroke-dashoffset dem Fortschrittswert folgt. Wenn die Anfrage endet, weitet sich der Button wieder zu einem Pill-Button mit Bestätigung oder Fehler und kehrt nach kurzer Haltezeit in den Ruhezustand zurück. Eine Live-Region mit demselben Text (der Fortschritt in Viertelschritten) lässt assistive Technologien dieselbe Information erhalten.',
    trigger: 'Klicken, Tippen oder Enter/Leertaste auf einem Button, der eine asynchrone Aktion startet (Absenden, Speichern, Exportieren, Hochladen).',
    whyUseful:
      'Nutzer bekommen sofort die Bestätigung, dass die Aktion angekommen ist, sehen, dass gearbeitet wird, und erfahren das Ergebnis dort, wo sie ohnehin hinschauen. Das Deaktivieren des Buttons während der Arbeit verhindert doppeltes Absenden.',
    userExperience:
      'Der Druck wird sofort bestätigt. Der Button schrumpft zu einem Ring, der sich füllt, öffnet sich dann zu einem grünen Häkchen (oder einem roten Kreuz) und kehrt schließlich zu seiner ursprünglichen Form zurück.',
    commonlyUsed: ['Buttons zum Absenden und Speichern von Formularen', 'Aktionen zum Exportieren und Hochladen von Dateien', 'Bezahl- und Checkout-Buttons', 'Aktionen zum Installieren, Deployen und Synchronisieren'],
  },
  technical: {
    animationProperties: [
      'width (Pill-Button zu Kreis)',
      'opacity (überblendende Inhaltsebenen)',
      'stroke-dashoffset (bestimmter Ring)',
      'Rotation (Spinner)',
      'background-color (Zustandsfarbe)',
      'transform: translateX() für das Wackeln bei Fehlern',
    ],
    implementationTechniques: [
      'Ein endlicher Zustandsautomat (idle, loading, progress, success, error) statt unabhängiger Booleans, damit unmögliche Kombinationen nicht auftreten können.',
      'Im Button übereinandergelegte Inhaltsebenen mit Übergängen der opacity, damit Beschriftungen während der Breitenänderung nie neu umbrechen.',
      'Ein bestimmter Ring aus einem SVG-Kreis mit stroke-dasharray und stroke-dashoffset; ein unbestimmter Spinner aus einem rotierenden Bogen.',
      'aria-busy und eine höfliche Live-Region (role="status") für assistive Technologien; der Button behält seinen zugänglichen Namen oder sagt den Fortschritt an.',
      'Eine feste Breite pro Zustand: CSS kann keinen Übergang zu auto-Breiten animieren.',
    ],
    suggestedTiming: 'Morphing 200 – 400 ms; einen Spinner nur so lange zeigen, bis der Fortschritt bekannt ist; Erfolg oder Fehler etwa ein bis zwei Sekunden sichtbar lassen, bevor zurückgesetzt wird.',
    suggestedEasing: 'Ein kräftiges ease-out für das Morphing, linear oder ease-in-out für den Fortschrittsring; ein kurzes Wackeln mit ease-in-out bei Fehlern.',
    performance: [
      'Das Animieren der Breite löst Layout aus, was für einen einzelnen Button akzeptabel ist; bei vielen Buttons transform auf einem inneren Element verwenden.',
      'Änderungen an stroke-dashoffset und opacity sind günstig. Die Spinner-Animation anhalten, wenn der Spinner nicht angezeigt wird.',
    ],
    accessibility: [
      'Während der Arbeit aria-busy setzen und den Button fokussierbar lassen, oder aria-disabled verwenden, damit der Fokus nicht verloren geht, wenn er beschäftigt ist.',
      'Den Status in einer Live-Region ansagen (role="status" / aria-live="polite"): „Wird exportiert… 50 %“ (in Schritten von 25 %, nicht bei jedem Prozent), „In Downloads gespeichert“, „Export fehlgeschlagen. Versuche es erneut.“',
      'Nie allein auf Farbe setzen: Erfolg und Fehler ändern auch Icon und Text.',
      'prefers-reduced-motion respektieren: den Zustand ohne Breitenanimation und Wackeln wechseln.',
    ],
  },
  bestPractices: {
    whenToUse: ['Aktionen, die länger als etwa eine Sekunde dauern', 'Aktionen mit einem klaren Ergebnis aus Erfolg oder Fehlschlag', 'Stellen, an denen ein eigener Fortschrittsbalken oder ein Modal unverhältnismäßig wäre'],
    whenNotToUse: [
      'Aktionen, die sofort fertig sind; das Ergebnis direkt zeigen',
      'Lang laufende Hintergrundaufgaben, die nach dem Verlassen der Seite weiterlaufen; stattdessen eine dauerhafte Benachrichtigung oder Aufgabenliste verwenden',
      'Fortschritt, der nicht messbar ist und mehrere Minuten dauert',
    ],
    recommendedBehavior: [
      'Das Aktivieren während der Arbeit verhindern',
      'Einen Spinner für unbekannte Dauer verwenden und einen Ring oder Balken nur, wenn der Fortschritt messbar ist',
      'Einen ausdrücklichen Fehler mit einer Möglichkeit zum erneuten Versuch zeigen',
      'Den Button danach in seinen ursprünglichen Zustand zurückversetzen',
    ],
    commonMistakes: [
      'Den Button klickbar lassen, was doppelte Anfragen erzeugt',
      'Einen vorgetäuschten Fortschrittswert zeigen, der nichts mit der tatsächlichen Arbeit zu tun hat',
      'Fehler verbergen, indem stillschweigend zurückgesetzt wird',
      'Die Breite des Buttons ändern, ohne Platz zu reservieren, was Layoutverschiebungen im umgebenden Formular verursacht',
    ],
    mobile: ['In jedem Zustand ein Touch-Ziel von mindestens 44 × 44 px beibehalten, auch im zusammengezogenen Kreis.'],
    reducedMotion:
      'Zustände ohne Morphing und Wackeln wechseln; Spinner oder Fortschrittstext beibehalten, damit der Status sichtbar bleibt. Diese Demo ändert die Breite sofort, wenn reduzierte Bewegung angefordert ist.',
  },
  useCases: [
    { context: 'Berichte', example: 'Der Export von Monthly Report.pdf zeigt den Fortschritt und bestätigt mit „In Downloads gespeichert“.' },
    { context: 'Formulare', example: 'Ein Button „Änderungen speichern“ zeigt einen Spinner und dann ein Häkchen.' },
    { context: 'Deployment-Tools', example: 'Ein Deploy-Button meldet den Fortschritt und einen klaren Fehlerzustand.' },
  ],
  interpretationNote:
    'Für dieses Pattern gibt es keinen Standardnamen. Es wird auch Lade-Button, Fortschritts-Button oder morphender Absende-Button genannt. „Button-to-Progress Transition“ beschreibt die Abfolge, die dieser Eintrag zeigt: Ruhezustand, gedrückt, Laden, Fortschritt, Erfolg oder Fehler und Zurücksetzen.',
}

function implementation(_config: ButtonToProgressConfig): ReturnType<DocsTranslation<ButtonToProgressConfig>['implementation']> {
  return {
    react: {
      explanation: 'Ein Button als Zustandsautomat. onAction gibt ein Promise zurück und kann Fortschritt melden; die Darstellung folgt dem Zustand.',
      notes: [
        'Das Timeout beim Unmount aufräumen und useReducer oder eine Bibliothek für Zustandsautomaten verwenden, wenn der Ablauf wächst.',
        'Das minimale Touch-Ziel auch im zusammengezogenen Zustand bei 44 × 44 px halten.',
      ],
    },
    css: { explanation: 'Die Zustände werden über ein data-phase-Attribut ausgedrückt; jeder Zustand hat eine feste Breite, damit die Breite einen Übergang haben kann.' },
  }
}

function prompt(config: ButtonToProgressConfig): string {
  return `Implementiere einen Button-to-Progress-Übergang für eine asynchrone Aktion wie „Bericht exportieren“.

Zustände: idle, pressed, loading, progress, success, error, reset. Modelliere sie als endlichen Zustandsautomaten.
- Idle: ein Pill-Button mit Icon und Beschriftung. Hover dunkelt die Fläche ab und hebt den Schatten an; Drücken skaliert ihn auf 0,97.
- Beim Aktivieren: die Breite über ${config.morphDuration} ms mit dem Easing ${config.easing} vom Pill-Button zu einem Kreis (so groß wie die Höhe des Buttons) animieren; die Beschriftung ausblenden; weiteres Aktivieren verhindern und aria-busy setzen.
- Loading: ${config.loadingDuration} ms lang (oder bis der Fortschritt messbar ist) einen unbestimmten Spinner zeigen.
- Progress: den Spinner durch einen bestimmten Ring (SVG stroke-dashoffset) ersetzen, der sich über etwa ${config.progressDuration} ms füllt; ein Text darunter meldet „Wird exportiert… 42 %“ (eine Live-Region sagt es in Schritten von 25 % an, nicht bei jedem Prozent).
- Ergebnis: Die Anfrage ${config.outcome === 'success' ? 'gelingt: zu einem grünen Pill-Button mit Häkchen und „Fertig“ weiten' : 'schlägt bei etwa zwei Dritteln fehl: zu einem roten Pill-Button mit Kreuz und „Fehlgeschlagen“ weiten und etwa 380 ms lang horizontal wackeln lassen'}, und ein Text darunter nennt das Ergebnis.
- Reset: nach ${config.resetDelay} ms mit demselben Morphing zum Aussehen im Ruhezustand zurückkehren.

Anforderungen:
- Eine feste Breite pro Zustand verwenden, damit die Breite einen Übergang haben kann, und Inhaltsebenen mit Übergängen der opacity übereinanderlegen, damit Beschriftungen nie neu umbrechen.
- Den Status über eine höfliche Live-Region (role="status") ansagen; nie allein auf Farbe setzen.
- Klicks während der Arbeit ignorieren; der Button muss fokussierbar und per Tastatur bedienbar bleiben.
- prefers-reduced-motion respektieren: den Zustand ohne Breitenanimation und Wackeln wechseln.
- Timer und Animationen beim Unmount aufräumen.

Das Ergebnis soll sich reaktionsschnell, aufgeräumt und vertrauenswürdig anfühlen und zum bestehenden Designsystem passen.`
}

export { documentation, implementation, prompt }
