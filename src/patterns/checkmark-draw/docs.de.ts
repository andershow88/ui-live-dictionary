import type { DocsTranslation } from '@/registry/localize'
import type { CheckmarkDrawConfig } from './index'

const documentation: DocsTranslation<CheckmarkDrawConfig>['documentation'] = {
  overview: {
    whatItIs:
      'Ein animierter Häkchen-Strich zeichnet ein Erfolgssymbol nach und nach: zuerst den Umriss eines Kreises, dann das Häkchen darin, als würde es mit einem Stift nachgezogen. Meist folgt eine kurze schriftliche Bestätigung wie „Zahlung abgeschlossen“.',
    howItWorks:
      'Jede Form ist ein SVG-Pfad (oder Kreis) mit einer Kontur, einem Strichmuster, dessen Strich und Lücke beide so lang sind wie der Pfad (stroke-dasharray), und einem Versatz (stroke-dashoffset) in voller Länge, der die Kontur verbirgt. Wird der Versatz auf null animiert, erscheint die Kontur von ihrem Anfang bis zu ihrem Ende. pathLength="1" am Element normalisiert die Länge auf 1, sodass die Strichwerte nicht von der tatsächlichen Geometrie abhängen. Der Kreis beginnt zuerst, und das Häkchen startet, wenn der Kreis zu etwa drei Vierteln fertig ist; danach wird der Text eingeblendet.',
    trigger: 'Ein Vorgang wird erfolgreich abgeschlossen (eine Zahlung, ein Export, das Absenden eines Formulars).',
    whyUseful:
      'Die Zeichenrichtung führt den Blick zum Ergebnis und lässt den Abschluss verdient wirken. Ein statisches Häkchen würde ebenfalls verstanden, aber ein gezeichnetes erzeugt einen klaren „Moment des Erfolgs“, der auch ohne Lesen leicht zu bemerken ist.',
    userExperience: 'Ein Ring wird nachgezogen, ein Häkchen hineingeschrieben, und darunter erscheint die Meldung – ruhig und eindeutig.',
    commonlyUsed: ['Bestätigungen von Zahlung und Checkout', 'Abschluss von Export, Upload und Speichern', 'Onboarding-Schritte', 'Erfolgszustände von Formularen'],
  },
  technical: {
    animationProperties: ['stroke-dashoffset', 'stroke-dasharray', 'transform: scale() (optionaler Pop zum Abschluss)', 'opacity / fill-opacity (Tönung, Text)'],
    implementationTechniques: [
      'pathLength="1", damit sich dasharray und dashoffset als 1 → 0 ausdrücken lassen',
      'stroke-linecap: round, wobei die Kontur bei Versatz 1 verborgen ist (runde Linienenden hinterlassen sonst einen Punkt)',
      'Den Kreis mit einer Drehung um −90° bei 12 Uhr beginnen lassen',
      'Kreis und Häkchen überlappen lassen, damit das Zeichnen durchgehend wirkt',
      'Alle Werte aus einem einzigen Fortschrittswert ableiten, damit sich die Abfolge spulen und wiederholen lässt',
    ],
    suggestedTiming: 'Kreis 400 – 700 ms, Häkchen 250 – 450 ms (Start bei etwa 75 % des Kreises), Text 200 – 350 ms, nachdem das Häkchen fertig ist.',
    suggestedEasing: 'Ease-in-out für den Kreis; Ease-out für das Häkchen. Überschwingende Kurven bei Konturversätzen vermeiden – ein Versatz unter null lässt das Strichmuster umlaufen.',
    performance: ['Zwei winzige Pfade, einmal animiert; die Kosten sind vernachlässigbar.', 'CSS-Animationen auf stroke-dashoffset reichen aus; JavaScript ist nur nötig, um mehrere Zustände nacheinander abzuspielen.'],
    accessibility: [
      'Nicht allein auf die Zeichnung verlassen: Das Ergebnis in Text und in einer Live-Region (role="status") bereitstellen, damit assistive Technologien es ansagen.',
      'Das SVG dekorativ halten (aria-hidden) und die sichtbare Meldung die Bedeutung tragen lassen.',
      'Bei prefers-reduced-motion: reduce das fertige Häkchen sofort zeigen.',
    ],
  },
  bestPractices: {
    whenToUse: ['Ein bedeutender Erfolg, der einen Moment der Anerkennung verdient', 'Bestätigungen über das ganze Panel oder in einem Modal', 'Onboarding oder mehrstufige Abläufe'],
    whenNotToUse: [
      'Häufige Aktionen (stattdessen einen dezenten Puls oder einen Icon-Wechsel verwenden)',
      'Inline-Aktionen auf Zeilenebene in dichten Listen',
      'Fehler oder Warnungen – sie brauchen ein anderes Symbol und einen anderen Ton',
    ],
    recommendedBehavior: ['Die gesamte Abfolge unter etwa 1,5 s halten', 'Das Ergebnis neben dem Zeichen in Worten zeigen', 'Weiterarbeiten erlauben, ohne auf das Ende der Animation zu warten'],
    commonMistakes: [
      'Die Animation abspielen, bevor der Vorgang wirklich abgeschlossen ist',
      'Die nächste Aktion blockieren, bis die Animation endet',
      'Artefakte runder Linienenden bei Versatz null übersehen',
      'Keine Textalternative',
    ],
    mobile: ['Das SVG über die CSS-Größe skalieren statt über pixelbasierte Strichstärken; vector-effect oder eine auf die viewBox bezogene Strichstärke verwenden, damit die Linienstärke gleich bleibt.'],
    reducedMotion: 'Das fertige Zeichen sofort rendern (kein Zeichnen, kein Pop) und den Text beibehalten.',
  },
  useCases: [
    { context: 'Checkout', example: '„Zahlung abgeschlossen“ nach dem Bezahlen eines Abos.' },
    { context: 'Datei-Tools', example: '„Export abgeschlossen“ nach dem Erstellen eines Berichts.' },
    { context: 'Onboarding', example: 'Bestätigen, dass ein Konto oder eine Integration verbunden ist.' },
  ],
  interpretationNote:
    '„Checkmark draw“ ist ein beschreibender Name für das Zeichnen eines Häkchens als Linie mit SVG-Konturanimation. Dieser Eintrag zeigt die verbreitete Variante „erst Kreis, dann Häkchen“ in einer realistischen Zahlungsbestätigung.',
}

function implementation(_config: CheckmarkDrawConfig): ReturnType<DocsTranslation<CheckmarkDrawConfig>['implementation']> {
  return {
    css: {
      explanation: 'Reines CSS: Die Klasse .is-success an den Wrapper hängen, wenn der Vorgang abgeschlossen ist. pathLength="1" normalisiert die Strichwerte.',
      notes: ['pathLength="1" verwenden, statt getTotalLength() zu berechnen; die Strichwerte funktionieren dann für jede Geometrie.'],
    },
    react: {
      explanation: 'Eine SuccessMark-Komponente, die beim Mounten über die Web Animations API abspielt.',
    },
  }
}

function prompt(config: CheckmarkDrawConfig): string {
  return `Implementiere einen animierten Häkchen-Erfolgszustand für ein Panel zur Zahlungsbestätigung.

Zeichne ein SVG-Erfolgszeichen (viewBox 52 × 52): einen Kreis (r = 23, Start bei 12 Uhr) und einen Häkchen-Pfad (M15.5 27.5 L23 35 L37 19), beide mit pathLength="1", stroke-dasharray "1 1", runden Linienenden und einer Strichstärke von etwa ${config.strokeWidth} px bei 88 px Darstellungsgröße. Animiere stroke-dashoffset von 1 auf 0: den Kreis über ${config.drawDuration} ms mit dem Easing ${config.easing}, dann das Häkchen über ${Math.round(config.drawDuration * 0.7)} ms ab ${Math.round(config.drawDuration * 0.75)} ms (überlappend mit dem Ende des Kreises). Halte stroke-opacity auf 0, bis der jeweilige Strich beginnt, damit runde Linienenden keinen Punkt hinterlassen.${config.tint ? ' Blende hinter dem Kreis, während er sich schließt, eine sanfte Scheibe in Erfolgsfarbe (13 % Deckkraft) ein.' : ''}${config.pop ? ' Wenn das Häkchen fertig ist, vergrößere das Zeichen über etwa 320 ms kurz auf 1,09 und wieder zurück.' : ''} Sobald das Zeichen vollständig ist, blende den Text „Zahlung abgeschlossen“ mit „48,00 $ an Northwind Studio bezahlt · Beleg Nr. 20418“ über etwa 350 ms ein und hebe ihn dabei um 6 px an.

Anforderungen:
- Starte die Abfolge erst, wenn die Zahlung tatsächlich erfolgreich war; zeige den Button vorher im Zustand „Wird verarbeitet…“.
- Die Abfolge muss eine reine Funktion der Zeit sein oder eine einzige Animations-Zeitleiste verwenden, damit sie sich wiederholen oder spulen lässt.
- Verwende für stroke-dashoffset keine Easing-Kurven, die über 1 hinausschwingen.
- Markiere das SVG mit aria-hidden und sage das Ergebnis über eine Live-Region mit role="status" an.
- Respektiere prefers-reduced-motion: Zeige das fertige Zeichen sofort.
- Verwende nur transform, opacity und Kontur-Eigenschaften; die Animation darf das Layout nicht verschieben.

Das Ergebnis soll ruhig, präzise und beruhigend wirken.`
}

export { documentation, implementation, prompt }
