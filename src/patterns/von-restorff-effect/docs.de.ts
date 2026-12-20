import type { DocsTranslation } from '@/registry/localize'
import type { VonRestorffConfig } from './index'

const documentation: DocsTranslation<VonRestorffConfig>['documentation'] = {
  overview: {
    whatItIs:
      'Der Von-Restorff-Effekt, auch Isolationseffekt genannt, sagt voraus, dass von mehreren ähnlichen Objekten dasjenige am ehesten im Gedächtnis bleibt, das sich von den übrigen unterscheidet (so formuliert es Laws of UX). Designer nutzen ihn, um ein wichtiges Element oder eine wichtige Aktion visuell hervorzuheben.',
    howItWorks:
      'Von drei sonst identischen Tarifkarten wird eine anders gestaltet: ein getönter Hintergrund, ein kräftiger Rahmen und ein Badge. Du kannst wählen, welcher Tarif hervorsticht, die Hervorhebung ausschalten, jeden Tarif hervorheben, um die Merkmale miteinander konkurrieren zu sehen, und das Ergebnis in Graustufen ansehen. Die Demo veranschaulicht, wie „unterscheidet sich von den übrigen“ aussehen kann. Sie misst weder das Gedächtnis, noch zeigt sie, dass der Effekt bei dir auftritt.',
    trigger: 'Ändern, welches Element hervorgehoben ist und welche Art von Merkmal es trägt, oder Ein- und Ausschalten der Hervorhebung.',
    whyUseful:
      'Er erinnert daran, zu entscheiden, was auf einer Seite wirklich am wichtigsten ist, und genau das hervorzuheben, statt allem dasselbe Gewicht zu geben oder alles hervorzuheben.',
    userExperience:
      'Mit einem abweichenden Element hat das Auge einen klaren Einstiegspunkt. Ohne eines wirken die Elemente austauschbar; sind alle hervorgehoben, konkurrieren die Merkmale miteinander.',
    commonlyUsed: ['Empfohlener Tarif in einer Preistabelle', 'Primäre Aktion zwischen sekundären Aktionen', 'Aktueller Schritt in einem Stepper', 'Wichtiger Hinweis zwischen Routinemeldungen'],
  },
  technical: {
    animationProperties: ['background-color', 'border-color', 'box-shadow (kurzer Übergang von 200 ms)'],
    implementationTechniques: [
      'Identische Grundstile für alle Elemente, mit einem einzigen Modifikator (Data-Attribut oder Klasse) für das abweichende',
      'Zwei unabhängige Merkmale für das abweichende Element: Farbe (Tönung, Rahmen) und ein Merkmal ohne Farbe (Badge-Text, Rahmenstärke, Form)',
      'Hervorhebung über den Zustand gesteuert, sodass sie sich ausschalten und verschieben lässt',
      'Ein CSS-Filter grayscale() auf der Liste, um zu prüfen, dass die Merkmale auch ohne Farbe bestehen',
    ],
    suggestedTiming: 'Wechsel der Hervorhebung in 150 – 200 ms; keine Schleife und kein Pulsieren nötig.',
    suggestedEasing: 'ease-out',
    performance: ['Nur Farben und Schatten von drei Karten ändern sich; in Ruhe läuft keine Animation.'],
    accessibility: [
      'Das abweichende Element nicht allein über Farbe kennzeichnen (darauf weist auch Laws of UX hin); das behandelt WCAG 2.2 SC 1.4.1 Use of Color. Hier tragen der Badge-Text und die Rahmenstärke die Bedeutung.',
      'Auch Screenreader-Nutzer sollten erfahren, welches Element empfohlen ist: die Information als Text angeben („Empfohlen“), nicht nur über die Gestaltung.',
      'An Menschen mit Bewegungsempfindlichkeit denken, falls Bewegung als Merkmal dient; diese Demo verwendet keine.',
      'Die Demo gibt keine Garantie für Konformität.',
    ],
  },
  bestPractices: {
    whenToUse: [
      'Ein Element ist wirklich die wichtigste Wahl',
      'Die Standard- oder empfohlene Option soll leicht zu finden sein',
      'Eine kritische Warnung darf zwischen Routinemeldungen nicht untergehen',
    ],
    whenNotToUse: [
      'Alles ist gleich wichtig',
      'Die Hervorhebung würde eine Option begünstigen, die nicht im Interesse der Nutzer liegt',
      'Die Seite hat bereits mehrere hervorgehobene Elemente',
    ],
    recommendedBehavior: [
      'Wichtige Informationen oder zentrale Aktionen visuell hervorheben',
      'Sparsam vorgehen, damit hervorgehobene Elemente nicht miteinander konkurrieren',
      'Farbe mit einem zweiten Merkmal kombinieren',
      'Sicherstellen, dass ein hervorgehobenes Element nicht für Werbung gehalten wird',
    ],
    commonMistakes: [
      'Mehrere Elemente hervorheben, bis keines mehr heraussticht',
      'Farbe als einziges Merkmal verwenden',
      'Die Option hervorheben, die dem Unternehmen auf Kosten der Nutzer nützt, ohne zu sagen, warum',
      'Das Prinzip als Beweis behandeln, dass ein hervorgehobenes Element in jedem Kontext im Gedächtnis bleibt',
    ],
    mobile: ['Auf schmalen Bildschirmen stapeln sich die Karten; den Badge-Text sichtbar halten und den hervorgehobenen Tarif nicht aus dem sichtbaren Bereich schieben.'],
    reducedMotion:
      'Die einzige Bewegung ist ein kurzer Übergang von Farbe und Schatten; er trägt keine Bedeutung, und die Hervorhebung ist im Ruhezustand vollständig ausgedrückt, daher ist keine zusätzliche Alternative nötig.',
  },
  useCases: [
    { context: 'Preise', example: 'Ein empfohlener Tarif mit Badge und kräftigerem Rahmen.' },
    { context: 'Formulare', example: 'Ein einzelner primärer Button neben zurückhaltenderen sekundären.' },
    { context: 'Benachrichtigungen', example: 'Eine Sicherheitswarnung, die sich visuell von Routine-Updates abhebt.' },
  ],
  interpretationNote:
    'Diese Seite stellt das Prinzip so dar, wie es die Seite von Laws of UX zum Von-Restorff-Effekt formuliert, und veranschaulicht es. Sie berichtet keine Messwerte und behauptet keine Effektstärke. Die Demo testet niemandes Gedächtnis.',
}

function implementation(_config: VonRestorffConfig): ReturnType<DocsTranslation<VonRestorffConfig>['implementation']> {
  return {
    react: { explanation: 'Ein abweichendes Element unter identischen, gekennzeichnet durch Farbe und ein Text-Badge.' },
    css: { explanation: 'Der abweichende Stil ist ein einziger Modifikator; die Rahmenstärke ist neben der Farbe ein zweites Merkmal.' },
  }
}

function prompt(config: VonRestorffConfig): string {
  return `Baue in React und TypeScript eine Veranschaulichung des Von-Restorff-Effekts (Isolationseffekt), wie Laws of UX ihn beschreibt: Unter ähnlichen Elementen bleibt dasjenige am ehesten im Gedächtnis, das sich von den übrigen unterscheidet.

Inhalt: eine Preiszeile mit drei fiktiven Tarifen (Starter 0 $, Pro 12 $, Team 29 $ pro Nutzer und Monat, jeweils drei Leistungen). Zu Beginn ist "${config.highlighted}" das abweichende Element mit der Merkmalsart "${config.cue}" (Farbe plus Badge, nur Farbe oder alles hervorgehoben).

Bedienelemente: ein Schalter „Hervorhebung“, eine Radiogruppe zur Wahl des hervorstechenden Tarifs, eine Radiogruppe für die Art des Merkmals (Farbe + Badge / Nur Farbe / Alles) und ein Schalter „Graustufen-Vorschau“ (CSS-Filter grayscale). Zeige kurze Hinweise: sparsam einsetzen, nicht allein auf Farbe setzen, und sage klar, dass dies eine Veranschaulichung ist, keine Messung.

Behaupte keine Prozentwerte oder Studienergebnisse. Barrierefreiheit: Das abweichende Element muss über Text (Badge) und Rahmenstärke erkennbar sein, nicht allein über Farbe; sichtbarer Fokus; nur Design-Tokens. Farbübergänge über 200 ms; keine dauerhafte Animation.`
}

export { documentation, implementation, prompt }
