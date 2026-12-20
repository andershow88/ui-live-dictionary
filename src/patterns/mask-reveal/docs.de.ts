import type { DocsTranslation } from '@/registry/localize'
import type { MaskRevealConfig } from './index'

const documentation: DocsTranslation<MaskRevealConfig>['documentation'] = {
  overview: {
    whatItIs:
      'Ein Mask Reveal lässt Inhalt erscheinen, indem er durch einen wandernden Beschneidungsbereich oder eine Maske aufgedeckt wird, statt eingeblendet zu werden. Übliche Formen sind horizontale und vertikale Wischblenden, Kreise, diagonale Wische und das zeilenweise Aufdecken von Text.',
    howItWorks:
      'Das Element liegt immer in seiner endgültigen Größe im Layout; nur der sichtbare Bereich ändert sich. Bei einer harten Kante legt clip-path (inset(), circle(), polygon()) den sichtbaren Bereich fest und wird von leer bis voll animiert. Bei einer weichen Kante zeichnet ein mask-image-Verlauf, dessen Übergangsband über das Element wandert, den Rand weich. Beim Aufdecken von Text sitzt jede Zeile in einem eigenen Container mit overflow: hidden und schiebt sich, eine Zeile nach der anderen, nach oben ins Bild.',
    trigger: 'Inhalt erscheint: beim Laden der Seite, beim Hineinscrollen in den sichtbaren Bereich, nach einem Klick oder einem Routenwechsel.',
    whyUseful:
      'Eine Maske gibt dem Aufdecken eine Richtung und eine Geometrie; das lenkt die Aufmerksamkeit und deutet an, woher der Inhalt kommt. Anders als bei opacity ist nichts halbtransparent, sodass der aufgedeckte Teil sofort scharf und lesbar ist.',
    userExperience:
      'Der Inhalt wird hereingezogen wie ein sich öffnender Vorhang oder ein wachsender Lichtkegel. Überschriften erscheinen, als stiegen die Zeilen hinter einer Kante hervor.',
    commonlyUsed: ['Hero-Bereiche und Feature-Banner', 'Aufdecken von Bildern und Karten beim Scrollen', 'Animierte Überschriften', 'Übergänge zwischen Ansichten'],
  },
  technical: {
    animationProperties: ['clip-path: inset() | circle() | polygon()', 'mask-image: linear-gradient() | radial-gradient()', 'transform: translateY() für Textzeilen'],
    implementationTechniques: [
      'clip-path-Formen für harte Kanten; die Formfunktion muss dieselbe Anzahl an Eckpunkten behalten, damit sie interpolieren kann.',
      'mask-image-Verläufe mit animierter Stopp-Position für weiche Kanten.',
      'Container pro Zeile mit overflow: hidden und einem translateY am inneren Element für das Aufdecken von Text, mit einer Verzögerung pro Zeile.',
      'Element.animate() oder CSS-Übergänge zwischen zwei clip-path-Werten für einfache Fälle; eine zeitbasierte Funktion, wenn sich das Aufdecken vor- und zurückspulen lassen muss.',
    ],
    suggestedTiming: '500 – 1000 ms für ein Banner oder Bild; 600 – 800 ms pro Textzeile mit 80 – 150 ms zwischen den Zeilen.',
    suggestedEasing: 'Ein kräftiges Ease-out (zum Beispiel cubic-bezier(0.22, 1, 0.36, 1)), damit der größte Teil der Fläche früh sichtbar ist und das Ende sanft ausklingt.',
    performance: [
      'Eine clip-path-Animation beeinflusst das Layout nicht, löst aber Repaints des beschnittenen Inhalts aus; große, komplexe Teilbäume werden langsamer neu gezeichnet.',
      'mask-image-Verläufe sind beim Neuzeichnen teurer als clip-path; clip-path bevorzugen, sofern es nicht auf eine weiche Kante ankommt.',
      'will-change sparsam und nur während des Aufdeckens einsetzen.',
    ],
    accessibility: [
      'Beschnittener Inhalt bleibt im Accessibility Tree und per Tastatur erreichbar; Masken nicht verwenden, um Inhalt zu verbergen, der nicht verfügbar sein soll.',
      'Wichtige Informationen nicht durch lange, aufeinanderfolgende Aufdeck-Animationen verzögern.',
      'prefers-reduced-motion respektieren: den Inhalt sofort oder mit einer kurzen Überblendung zeigen.',
    ],
    compatibility: [
      'clip-path mit Grundformen wird breit unterstützt. mask-image ohne Präfix wird in aktuellen Browsern unterstützt; -webkit-mask-image ergänzen, wo ältere Versionen WebKit-basierter Browser unterstützt werden müssen.',
    ],
  },
  bestPractices: {
    whenToUse: [
      'Ein prominentes Inhaltselement einführen, etwa einen Hero-Bereich oder ein Feature-Bild',
      'Überschriften, die mit handwerklichem Anspruch erscheinen sollen',
      'Wenn die Richtung des Aufdeckens das Layout oder den Auslöser aufgreifen kann',
    ],
    whenNotToUse: ['Dichter Inhalt, den Nutzer sofort überfliegen wollen', 'Wiederholtes Aufdecken bei jedem Listeneintrag', 'Alles, was Nutzer lesen müssen, bevor das Aufdecken abgeschlossen sein kann'],
    recommendedBehavior: [
      'Auf einer Seite eine einheitliche Richtung des Aufdeckens verwenden',
      'Eine Form wählen, die zum Inhalt passt: Wischblenden für Panels, Kreise für Avatare und Medien',
      'Die Gesamtdauer bei Panels unter einer Sekunde halten',
      'Einmal auslösen, nicht bei jedem Scrollen',
    ],
    commonMistakes: [
      'Zwischen Formen mit unterschiedlicher Anzahl an Eckpunkten animieren, wodurch clip-path springt',
      'Text nur mit opacity aufdecken, sodass die Buchstaben nie sauber angeschnitten werden',
      'Viele verzögerte Aufdeck-Animationen verketten, sodass Inhalt Sekunden zum Erscheinen braucht',
      'Vergessen, dass die Layout-Box bestehen bleibt: Die Fläche ist reserviert, auch wenn sie unsichtbar ist',
    ],
    mobile: ['Kurzes Aufdecken bevorzugen und weiche Maskenverläufe auf sehr großen Elementen vermeiden, da sie auf schwächeren Geräten aufwendig sein können.'],
    reducedMotion: 'Den Inhalt sofort zeigen (oder mit einer sehr kurzen opacity-Überblendung). Diese Demo zeigt bei reduzierter Bewegung sofort den Endzustand.',
  },
  useCases: [
    { context: 'Produktmarketing', example: 'Ein Feature-Banner wischt von links herein, sobald es in den sichtbaren Bereich kommt.' },
    { context: 'Editorial Design', example: 'Überschriften steigen Zeile für Zeile aus ihren Masken auf.' },
    { context: 'Medien', example: 'Ein Bild wächst aus einem Kreis an der Stelle, an der getippt wurde.' },
  ],
  interpretationNote:
    '„Reveal with masks“ ist eine beschreibende Formulierung. In CSS heißen die Techniken Clipping (clip-path) und Masking (mask-image); in Design-Tools wird das Ergebnis oft Wipe oder Reveal genannt. Dieser Eintrag deckt beides ab: clip-path-Formen und Maskenverläufe, dazu die zeilenweise Textvariante.',
}

function implementation(config: MaskRevealConfig): ReturnType<DocsTranslation<MaskRevealConfig>['implementation']> {
  if (config.type === 'text') {
    return {
      css: {
        explanation: 'Jede Zeile steckt in einem Element mit overflow: hidden; das innere Element steigt ins Bild. Die Verzögerung pro Zeile erzeugt die Kaskade.',
      },
      html: {
        explanation: 'Die Überschrift behält ihren echten Text; die umhüllenden spans fügen nur die Masken hinzu.',
      },
    }
  }
  return {
    css: {
      explanation:
        config.edge === 'hard'
          ? 'Ein CSS-Übergang zwischen zwei clip-path-Werten derselben Formfunktion.'
          : 'Die weiche Kante animiert die Stopp-Positionen einer Verlaufsmaske. Registrierte Custom Properties erlauben dem Browser, sie zu interpolieren.',
    },
    waapi: {
      explanation:
        config.edge === 'hard'
          ? 'Spielt das Aufdecken einmal ab, zum Beispiel wenn das Element in den sichtbaren Bereich kommt.'
          : 'Animiert die registrierte Custom Property aus dem CSS-Tab; Verläufe selbst lassen sich nicht interpolieren.',
      notes: ['Keyframes müssen dieselbe Formfunktion und dieselbe Anzahl an Punkten behalten, damit interpoliert werden kann; CSS-Eigenschaftsnamen in camelCase schreiben (aus clip-path wird clipPath).'],
    },
  }
}

const SHAPE: Record<Exclude<MaskRevealConfig['type'], 'text'>, string> = {
  horizontal: 'horizontal',
  vertical: 'vertikal',
  circular: 'kreisförmig',
  diagonal: 'diagonal',
}

function prompt(config: MaskRevealConfig): string {
  const { type, direction, duration, easing, edge, lineStagger } = config
  const describe =
    type === 'text'
      ? `Decke eine mehrzeilige Überschrift Zeile für Zeile auf. Packe jede Zeile in ein Element mit overflow: hidden und verschiebe ein inneres Element über ${duration} ms mit dem Easing ${easing} von translateY(110%) auf 0; starte jede folgende Zeile ${lineStagger} ms nach der vorherigen.`
      : `Decke ein Feature-Banner durch ${edge === 'soft' ? `eine ${SHAPE[type]}e Maske` : `einen ${SHAPE[type]}en Beschneidungsbereich`} auf${direction === 'reverse' ? ', beginnend auf der gegenüberliegenden Seite (beim Kreis in der oberen linken Ecke)' : ''}. ${
          edge === 'soft'
            ? 'Verwende einen mask-image-Verlauf (linear-gradient oder radial-gradient) mit animierter Stopp-Position und einem weich auslaufenden Übergangsband von etwa 18 %.'
            : `Animiere clip-path (${type === 'horizontal' || type === 'vertical' ? 'inset()' : type === 'circular' ? 'circle()' : 'polygon()'}) von leer bis zum vollständigen Element.`
        } Die Animation dauert ${duration} ms mit dem Easing ${easing}.`
  return `Implementiere eine Mask-Reveal-Animation (Inhalt, der durch eine animierte Maske oder einen Beschneidungsbereich erscheint).

${describe}

Anforderungen:
- Das Element liegt von Anfang an in seiner endgültigen Größe im Layout; nur der sichtbare Bereich ändert sich.
- Einmal auslösen, wenn das Element in den sichtbaren Bereich kommt, oder bei einer Aktion der Nutzer; nicht bei jedem Scrollen wiederholen.
- Der Inhalt bleibt die ganze Zeit im Accessibility Tree und in der Tastaturreihenfolge.
- prefers-reduced-motion respektieren: den Inhalt sofort zeigen.
- Animierte Formen interpolierbar halten (gleiche Funktion, gleiche Anzahl an Punkten), clip-path gegenüber mask-image bevorzugen, wo keine weiche Kante nötig ist, und will-change nach dem Ende entfernen.

Das Ergebnis soll klar und durchdacht wirken und zum visuellen Stil der bestehenden Oberfläche passen.`
}

export { documentation, implementation, prompt }
