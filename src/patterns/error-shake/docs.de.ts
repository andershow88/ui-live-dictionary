import type { DocsTranslation } from '@/registry/localize'
import type { ErrorShakeConfig } from './index'

const documentation: DocsTranslation<ErrorShakeConfig>['documentation'] = {
  overview: {
    whatItIs:
      'Ein Error Shake ist eine kurze, gedämpfte waagerechte Schwingung eines Formularfeldes (oder einer ganzen Karte) nach einem abgelehnten Absenden, wie ein Mensch, der den Kopf schüttelt. Dazu kommen bleibende Hinweise: ein roter Rahmen, ein Icon und eine erklärende Meldung.',
    howItWorks:
      'Lehnt der Server oder die Validierung die Eingabe ab, wird der Container des Feldes mit einer abklingenden Sinuswelle animiert: x(t) = A · e^(−k·t) · sin(2π · cycles · t). Gleichzeitig wird das Feld als ungültig markiert (Rahmen, Icon, aria-invalid), eine konkrete Meldung erscheint in einer Alert-Region, und der Fokus kehrt mit markiertem Text ins Feld zurück, sodass sofort neu getippt werden kann.',
    trigger: 'Ein fehlgeschlagenes Absenden oder eine fehlgeschlagene Validierung, etwa ein falsches Passwort.',
    whyUseful:
      'Bewegung wird im peripheren Sehen wahrgenommen und sagt schneller „Nein“ als Text. Weil sie kurz ist und abklingt, wirkt sie nicht schroff. Die bleibenden Hinweise stellen sicher, dass der Fehler auch nach dem Ende der Bewegung verstanden wird – oder wenn die Bewegung gar nicht wahrgenommen wird.',
    userExperience: 'Ein kurzes, menschliches „Nö“, gefolgt von einer klaren Meldung und einem Feld, das für den nächsten Versuch bereit ist.',
    commonlyUsed: [
      'Anmeldung und PIN-Eingabe',
      'Bestätigungscodes und Gutscheincodes',
      'Formularvalidierung beim Absenden',
      'Bestätigungsdialoge, in denen ein Name eingetippt werden muss',
    ],
  },
  technical: {
    animationProperties: ['transform: translateX()'],
    implementationTechniques: [
      'Die gedämpfte Sinuswelle in Keyframes abtasten und sie mit Element.animate() und linearem Easing abspielen; die Dichte der Keyframes sorgt für die Glätte. Etwa 8 Stützstellen pro Schwingung genügen.',
      'Alternativ eine kleine @keyframes-Regel mit festen Offsets (zum Beispiel ±A, ∓0,8A, ±0,6A …) schreiben und eine Klasse umschalten.',
      'Sicher neu auslösen: Die vorherige Animation abbrechen, bevor eine neue startet, damit wiederholte Fehlschläge immer von vorn schütteln.',
      'Die Eingabe mit aria-invalid="true" markieren und die Meldung mit aria-describedby verknüpfen; die Meldung in einem Element mit role="alert" ausgeben, das bereits im DOM ist, damit sie angesagt wird.',
      'Den Fokus zurück ins Feld setzen und seinen Inhalt markieren (input.focus({ preventScroll: true }); input.select()).',
    ],
    suggestedTiming: 'Insgesamt 350 – 600 ms mit 3 – 5 Schwingungen; die Amplitude sollte bescheiden bleiben (etwa 6 – 12 px), damit das Layout um das Feld herum nicht kaputt wirkt.',
    suggestedEasing: 'linear zwischen dicht abgetasteten Keyframes; das Abklingen steckt in den abgetasteten Werten, nicht in einer Easing-Kurve.',
    performance: ['Nur transform ändert sich, was der Compositor animieren kann.', 'Das animierte Element ist klein; es sind keine Eigenschaften beteiligt, die Layout oder aufwendiges Paint auslösen.'],
    accessibility: [
      'Bewegung ist nie der einzige Hinweis: Das Feld hat einen roten Rahmen, ein Fehler-Icon und eine konkrete Textmeldung. Auch Farbe ist nicht der einzige Hinweis, weil Icon und Text vorhanden sind.',
      'WCAG 2.3.3 (Animation from Interactions, Stufe AAA) verlangt, dass durch Interaktion ausgelöste Bewegungsanimationen abgeschaltet werden können, sofern sie nicht unerlässlich sind; prefers-reduced-motion wird berücksichtigt, indem das Schütteln entfällt.',
      'Die Meldung über eine Alert-Region ansagen und aria-invalid mit dem sichtbaren Zustand synchron halten.',
      'Den Fokus zurück ins ungültige Feld setzen und seinen Text markieren, damit Tastatur- und Screenreader-Nutzer dort landen, wo sie handeln müssen.',
      'Meldungen sollten konkret sein und sagen, wie sich der Fehler beheben lässt (Leitlinien der Nielsen Norman Group zu Formularfehlern).',
    ],
  },
  bestPractices: {
    whenToUse: ['Ein abgelehntes Absenden, bei dem ein einzelnes Feld schuld ist', 'Kurze Eingaben mit geringer Tragweite wie Passwörter oder Codes', 'Oberflächen mit freundlichem, verspieltem Ton'],
    whenNotToUse: [
      'Validierung, während noch getippt wird (das lenkt ab)',
      'Große Formulare mit vielen Fehlern (stattdessen eine Fehlerzusammenfassung verwenden)',
      'Wenn reduzierte Bewegung bevorzugt wird (nur statische Hinweise verwenden)',
    ],
    recommendedBehavior: [
      'Das Schütteln mit Rahmen, Icon und Meldung kombinieren; die Meldung direkt beim Feld platzieren.',
      'Die Schwingung kurz und abklingend halten; nicht wiederholen.',
      'Die Eingabe nicht löschen, sofern die Sicherheit es nicht verlangt; sie stattdessen markieren.',
      'Nicht die ganze Seite schütteln und das umgebende Layout nicht verschieben.',
    ],
    commonMistakes: [
      'Sich allein auf das Schütteln verlassen, um den Fehler zu vermitteln',
      'Ein Schütteln, das zu stark oder zu lang ist oder nicht abklingt',
      'Erneutes Auslösen, während das vorige Schütteln noch läuft, sodass es ruckelt',
      'Vage Meldungen wie „Fehler“ statt einer Angabe, was schiefgegangen ist',
    ],
    mobile: [
      'Die Amplitude auf schmalen Bildschirmen klein halten, damit das Feld den Viewport nicht verlässt; Feld und Meldung oberhalb der Bildschirmtastatur sichtbar halten.',
    ],
    reducedMotion:
      'Es wird kein Schütteln abgespielt. Roter Rahmen, Fehler-Icon und Meldung erscheinen trotzdem, und der Fokus kehrt weiterhin mit markiertem Text ins Feld zurück, sodass der Fehler ganz ohne Bewegung vollständig vermittelt wird.',
  },
  useCases: [
    { context: 'Authentifizierung', example: 'Ein falsches Passwort oder eine falsche PIN lässt das Feld schütteln und erklärt, wie es weitergeht.' },
    { context: 'Checkout', example: 'Ein ungültiger Gutscheincode lässt sein Feld neben einer Meldung schütteln.' },
    { context: 'Verifizierung', example: 'Ein falscher Einmalcode lässt das Code-Feld schütteln und hebt die Auswahl für einen neuen Versuch auf.' },
  ],
}

function implementation(config: ErrorShakeConfig): ReturnType<DocsTranslation<ErrorShakeConfig>['implementation']> {
  return {
    ts: {
      explanation: 'Eine gedämpfte Sinuswelle, in Keyframes abgetastet und am Container des Feldes abgespielt, zusammen mit den bleibenden Fehlerhinweisen und der Fokusbehandlung.',
      notes: ['[aria-invalid="true"] mit rotem Rahmen und Outline gestalten; das Schütteln ist nur eine Ergänzung.'],
    },
    css: {
      explanation: 'Eine Version mit festen Keyframes ohne JavaScript für die Bewegung; die Klasse beim Fehlschlag setzen und bei animationend wieder entfernen.',
      notes: [`Dieser feste Satz von Keyframes ist eine Vereinfachung der gedämpften Sinuswelle mit ${config.cycles} Schwingungen aus dem React-Beispiel.`],
    },
  }
}

function prompt(config: ErrorShakeConfig): string {
  const { amplitude, cycles, duration } = config
  return `Implementiere ein Error Shake für ein Anmeldeformular (E-Mail und Passwort) mit einem abgelehnten Passwort.

Verhalten
- Wenn das Absenden abgelehnt wird, animiere den Container des Passwortfeldes waagerecht mit einer gedämpften Sinuswelle: x(t) = ${amplitude}px · e^(−3t) · sin(2π · ${cycles} · t) über ${duration} ms, mit linearem Easing zwischen dicht abgetasteten Keyframes (Web Animations API). Brich ein laufendes Schütteln ab, bevor ein neues startet.
- Zeige gleichzeitig bleibende Hinweise: einen roten Rahmen mit weicher roter Outline, ein Fehler-Icon im Feld und darunter eine konkrete Meldung („Falsches Passwort. Prüfe die Feststelltaste oder setze dein Passwort zurück.“) in einem Element mit role="alert". Setze aria-invalid="true" und aria-describedby an der Eingabe. Das Schütteln darf nie der einzige Hinweis sein.
- Setze den Fokus zurück ins Feld und markiere seinen Text, sodass der nächste Tastendruck ihn ersetzt. Entferne den Fehlerzustand, sobald das Feld bearbeitet wird.

Barrierefreiheit und Performance
- Spiele bei prefers-reduced-motion: reduce kein Schütteln ab; Rahmen, Icon, Meldung und Fokusbehandlung bleiben.
- Animiere nur transform am Container; verschiebe nicht das umgebende Layout.
- Halte die Meldung konkret und umsetzbar; Zielflächen mindestens 24 × 24 px.

Endergebnis: ein kurzes, menschliches „Nein“, das immer von klarem, bleibendem Feedback gestützt wird.`
}

export { documentation, implementation, prompt }
