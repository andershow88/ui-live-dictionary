import type { DocsTranslation } from '@/registry/localize'
import type { ConfirmationPulseConfig } from './index'

/** Decimal comma for numbers in German running text (never inside code). */
const num = (value: number | string) => String(value).replace('.', ',')

const TONE_NAME = { success: 'der Erfolgsfarbe', accent: 'der Akzentfarbe', neutral: 'der neutralen Farbe' } as const

const documentation: DocsTranslation<ConfirmationPulseConfig>['documentation'] = {
  overview: {
    whatItIs:
      'Ein Bestätigungspuls ist eine kurze, einmalige Animation, die eine abgeschlossene Aktion genau dort bestätigt, wo sie ausgelöst wurde: Ein oder mehrere Ringe breiten sich vom Bedienelement aus und verblassen, das Bedienelement vergrößert sich kurz ein wenig, und sein Icon wird für einen Moment zu einem Häkchen.',
    howItWorks:
      'Ist die Aktion erfolgreich, animiert jeder Ring (ein absolut positioniertes, abgerundetes Element) box-shadow von null Ausbreitung bis zur eingestellten Ausbreitung, während seine Deckkraft auf null sinkt. Weitere Ringe starten mit einer kleinen Verzögerung. Gleichzeitig vergrößert sich das Bedienelement mit einer ease-out-Kurve leicht und kehrt zurück, und sein Icon blendet zu einem Häkchen über, das nach etwa einer Sekunde zurückwechselt. Alles startet im Erfolgs-Handler, nie beim bloßen Klick, damit Fehlschläge keine Erfolgsanimation bekommen.',
    trigger: 'Erfolgreicher Abschluss einer Aktion (Speichern, Kopieren, Merken, In den Warenkorb).',
    whyUseful:
      'Er schließt die Feedback-Schleife bei Aktionen mit geringer Tragweite, ohne mit einem Toast oder Dialog zu unterbrechen, und zeigt genau auf die Stelle, an der die Aktion stattfand.',
    userExperience: 'Der Button „pingt“ einmal: Ein weicher Ring strahlt nach außen, der Button schwillt kurz an, und das Icon bestätigt mit einem Häkchen.',
    commonlyUsed: [
      'Bedienelemente für Speichern und automatisches Speichern',
      'Buttons zum Kopieren in die Zwischenablage',
      'Buttons für Lesezeichen, Favoriten und Folgen',
      'Aktionen wie „In den Warenkorb“ und „Zur Liste hinzufügen“',
    ],
  },
  technical: {
    animationProperties: ['box-shadow (Ausbreitung, Farbe)', 'opacity', 'transform: scale()'],
    implementationTechniques: [
      'Element.animate() an vorab gerenderten Ring-Elementen (kein Layout, keine Wettläufe beim Umschalten von Klassen)',
      'Gestaffelte Ringe über die Verzögerung der Animation',
      'Kurzes Vergrößern als transform-Animation mit drei Keyframes',
      'Icon-Wechsel zwischen zwei übereinanderliegenden Icons mit opacity und scale',
    ],
    suggestedTiming: 'Ringe 500 – 900 ms; Vergrößern 250 – 400 ms; Häkchen etwa 1 – 1,5 s sichtbar.',
    suggestedEasing: 'Ease-out-Kurven (zum Beispiel cubic-bezier(0.2, 0.7, 0.3, 1)), damit der Ring schnell startet und beim Verblassen abbremst.',
    performance: [
      'Der Effekt ist einmalig und winzig; wo möglich transform und opacity bevorzugen. Das Animieren von box-shadow zeichnet eine kleine Fläche neu, was für ein einzelnes Bedienelement unproblematisch ist, für Dutzende gleichzeitig aber nicht.',
      'Die Ring-Elemente vorab rendern, statt bei jedem Klick Knoten zu erzeugen und zu entfernen.',
      'Die Animation nicht abspielen, wenn die Aktion fehlschlägt.',
    ],
    accessibility: [
      'Bewegung darf für assistive Technologien nicht die einzige Bestätigung sein: Das Ergebnis in einer höflichen Live-Region ansagen (zum Beispiel „Link kopiert“) oder den zugänglichen Namen aktualisieren.',
      'prefers-reduced-motion berücksichtigen: Ringe und Vergrößern weglassen und nur den Icon-Wechsel behalten.',
      'Nicht blitzen: Ein einzelner, weicher Puls bleibt deutlich unter der Schwelle von drei Blitzen pro Sekunde aus WCAG 2.3.1.',
    ],
  },
  bestPractices: {
    whenToUse: [
      'Umkehrbare Aktionen mit geringer Tragweite, die sofort abgeschlossen sind',
      'Bedienelemente ohne andere sichtbare Zustandsänderung',
      'Dichte Oberflächen, in denen Toasts zu unruhig wären',
    ],
    whenNotToUse: [
      'Fehler oder Warnungen – sie brauchen ausdrücklichen Text',
      'Unumkehrbare oder folgenreiche Ergebnisse, die eine ausdrückliche Meldung brauchen',
      'Aktionen, die erst nach längerer Verzögerung abgeschlossen sind (stattdessen Fortschritts-Feedback verwenden)',
    ],
    recommendedBehavior: [
      'Unter einer Sekunde bleiben',
      'Den Puls am verwendeten Bedienelement verankern',
      'Ihn mit einem Wechsel von Icon oder Beschriftung kombinieren, damit der Endzustand einen Moment bestehen bleibt',
    ],
    commonMistakes: [
      'Pulsieren, bevor die Aktion tatsächlich erfolgreich war',
      'Zu große oder zu lange Ringe, die die Aufmerksamkeit von der Aufgabe abziehen',
      'Sich für die Bestätigung allein auf Farbe verlassen',
      'Keine Ansage für assistive Technologien',
    ],
    mobile: [
      'Touch kennt kein Hovern, daher ist der Puls die wichtigste Rückmeldung; wo die Plattform es anbietet, leichtes haptisches Feedback erwägen.',
      'Die Ausbreitung des Rings so klein halten, dass benachbarte Bedienelemente ihn nicht abschneiden.',
    ],
    reducedMotion: 'Ringe und Vergrößern entfernen; den Icon-Wechsel und eine Ansage für assistive Technologien beibehalten.',
  },
  useCases: [
    { context: 'Dokumente', example: 'Buttons für Speichern und „Link kopieren“ in der Symbolleiste einer Datei.' },
    { context: 'E-Commerce', example: 'Ein Button „In den Warenkorb“, der einmal pulsiert, sobald der Artikel hinzugefügt wurde.' },
    { context: 'Social- und Content-Apps', example: 'Buttons für Lesezeichen oder Folgen.' },
  ],
  interpretationNote:
    '„Pulse to confirm“ ist kein etablierter Begriff. Er wird hier als kurze, rein durch Bewegung vermittelte Bestätigung (Ring-Puls plus kurzes Vergrößern) einer erfolgreichen Interaktion verstanden, im Unterschied zu einem sich wiederholenden „Puls“, der Aufmerksamkeit erregen oder Laden anzeigen soll.',
}

function implementation(_config: ConfirmationPulseConfig): ReturnType<DocsTranslation<ConfirmationPulseConfig>['implementation']> {
  return {
    typescript: {
      explanation: 'pulse(button) im Erfolgs-Handler der Aktion aufrufen. Die Ring-Elemente sind im Button vorab gerendert.',
    },
    react: {
      explanation: 'Eine Button-Komponente, die den Puls abspielt, wenn ihre asynchrone Aktion erfolgreich abgeschlossen ist.',
    },
    css: {
      explanation: 'Version nur mit CSS: Nach dem Erfolg die Klasse .is-confirmed hinzufügen (und nach der Animation wieder entfernen). Soll die Animation bei einem zweiten Klick erneut laufen, die Klasse entfernen, button.offsetWidth lesen (erzwingt ein Reflow) und die Klasse wieder hinzufügen.',
    },
  }
}

function prompt(config: ConfirmationPulseConfig): string {
  const rings = `${config.rings} ${config.rings > 1 ? 'Ringe' : 'Ring'}`
  const bumpDuration = Math.max(260, Math.round(config.duration * 0.6))
  return `Implementiere eine Mikrointeraktion „Bestätigungspuls“ für Icon-Buttons wie Speichern, Link kopieren und Merken.

Wenn die Aktion erfolgreich ist (nicht beim bloßen Klick und nie bei einem Fehlschlag), spiele am Button eine einmalige Bestätigung ab: Sende ${rings} aus (absolut positioniert, mit demselben Eckenradius wie der Button), die sich um ${config.spread} px ausbreiten, animiert über die Ausbreitung von box-shadow von 60 % ${TONE_NAME[config.tone]} bis vollständig transparent, während die Deckkraft über ${config.duration} ms mit einer ease-out-Kurve von 1 auf 0 sinkt${config.rings > 1 ? '; jeder Ring startet 120 ms nach dem vorherigen' : ''}. Skaliere gleichzeitig den Körper des Buttons von 1 auf ${num((1 + config.bump).toFixed(2))} und zurück (Höhepunkt bei etwa 28 % von ${bumpDuration} ms). Blende das Icon zu einem Häkchen-Icon über und wechsle nach etwa ${num((Math.max(1300, config.duration * 1.5) / 1000).toFixed(1))} s zurück.

Anforderungen:
- Verwende Element.animate() (oder CSS-Keyframes) an vorab gerenderten Elementen; keine Timer für die Animation selbst.
- Erneutes Auslösen während der Wiedergabe muss sauber neu starten, ohne dass sich Störungen überlagern.
- Sage das Ergebnis assistiven Technologien in einer höflichen Live-Region an (z. B. „Link kopiert“).
- Berücksichtige prefers-reduced-motion: Lass Ringe und Vergrößern weg und behalte nur den Icon-Wechsel.
- Halte den gesamten Effekt unter einer Sekunde, dezent und ohne Blitzen.

Der Effekt soll sich wie eine sanfte Bestätigung anfühlen, nicht wie eine Feier.`
}

export { documentation, implementation, prompt }
