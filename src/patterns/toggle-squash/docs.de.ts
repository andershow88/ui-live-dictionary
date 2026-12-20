import type { DocsTranslation } from '@/registry/localize'
import type { ToggleSquashConfig } from './index'

/** Decimal comma for numbers in German running text (never inside code). */
const num = (value: number) => String(value).replace('.', ',')

const documentation: DocsTranslation<ToggleSquashConfig>['documentation'] = {
  overview: {
    whatItIs:
      'Ein Squash-and-Stretch-Schalter ist ein Schalter-Bedienelement, dessen Knopf sich bei der Bewegung verformt: Er verlängert sich in Bewegungsrichtung, solange er schnell ist, und flacht kurz ab, wenn er das Ende der Bahn erreicht. Die Bewegung treibt eine Feder an statt einer Easing-Kurve mit fester Dauer.',
    howItWorks:
      'Die Position des Knopfes ist ein Federwert. In jedem Frame wird die aktuelle Geschwindigkeit auf eine horizontale Streckung abgebildet (scaleX wächst mit der Geschwindigkeit), und die vertikale Skalierung wird als 1 / √scaleX abgeleitet, sodass die Form ihre Fläche ungefähr beibehält. Erreicht der Knopf zum ersten Mal sein Ziel, erhält eine zweite, schnellere Feder einen Impuls proportional zur Ankunftsgeschwindigkeit und erzeugt ein kurzes Stauchen (scaleX schrumpft, scaleY wächst), bevor sie zur Ruhe kommt. Das Bedienelement bleibt ein echter Button mit role="switch" und aria-checked.',
    trigger: 'Klick, Tippen oder Leertaste / Enter, während der Schalter den Fokus hat.',
    whyUseful:
      'Ein Zustandswechsel, der mit einer kleinen, physisch wirkenden Reaktion endet, bestätigt, dass die Eingabe angekommen ist, und lässt das Bedienelement greifbar wirken. Weil die Feder neue Ziele annehmen kann, entsteht auch bei schnellem Umschalten nie ein Sprung.',
    userExperience: 'Der Knopf schnellt über die Bahn, streckt sich unterwegs, stößt an das Ende und kommt mit einem winzigen Wackeln zur Ruhe.',
    commonlyUsed: ['Einstellungsseiten', 'Bereiche für Präferenzen', 'Systemeinstellungen auf Mobilgeräten und Desktop', 'Feature-Flags in Admin-Tools'],
  },
  technical: {
    animationProperties: ['transform: translate3d()', 'transform: scale(x, y)', 'background-color (Bahn)'],
    implementationTechniques: [
      'Federphysik für die Position (Steifigkeit, Dämpfung, Masse)',
      'Geschwindigkeitsabhängige Streckung mit flächenerhaltendem scaleY = 1 / √scaleX',
      'Eine zweite Feder, die beim Ankommen angeregt wird, für das Stauchen',
      'Semantisches role="switch" mit aria-checked und Behandlung von Leertaste / Enter',
    ],
    suggestedTiming: 'Eine Steifigkeit von 350 – 500 mit einer Dämpfung von 14 – 24 kommt in etwa 350 – 600 ms zur Ruhe; die Farbe der Bahn wechselt in etwa 200 ms.',
    suggestedEasing:
      'Federphysik für den Knopf; ease-out für die Farbe der Bahn. Die gesamte Verformung unter etwa ±40 % halten, damit der Knopf erkennbar bleibt.',
    performance: [
      'Nur transform und background-color ändern sich; es wird kein Layout ausgelöst.',
      'Die Frame-Schleife läuft nur, solange sich eine Feder bewegt.',
      'Transforms direkt in das Element schreiben, statt die Komponente in jedem Frame neu zu rendern.',
    ],
    accessibility: [
      'Einen echten <button role="switch" aria-checked> (oder <input type="checkbox" role="switch">) verwenden; die Beschriftung benennt die Einstellung, nicht den Zustand.',
      'Die Leertaste schaltet den Schalter um; Enter wird üblicherweise ebenfalls unterstützt. Einen sichtbaren Fokusring beibehalten.',
      'Den Zustand bei geringem Kontrast nicht allein über die Position oder Farbe des Knopfes vermitteln; die Farben für An und Aus müssen unterscheidbar bleiben.',
      'Bei prefers-reduced-motion: reduce die Feder und die Verformung durch ein kurzes, lineares Gleiten oder einen sofortigen Wechsel ersetzen.',
    ],
  },
  bestPractices: {
    whenToUse: ['Einstellungen, die sofort wirken', 'Verspielte oder an Endkunden gerichtete Produkte', 'Oberflächen, die auch anderswo Federbewegungen verwenden'],
    whenNotToUse: [
      'Dichte Admin-Tabellen mit vielen gleichzeitig sichtbaren Schaltern',
      'Einstellungen, die einen ausdrücklichen Speichern-Schritt brauchen (eine Checkbox verwenden)',
      'Oberflächen, die streng neutral oder förmlich wirken müssen',
    ],
    recommendedBehavior: [
      'Strecken und Stauchen dezent halten',
      'Die Fläche des Knopfes beim Verformen erhalten',
      'Die Feder ein neues Ziel annehmen lassen, wenn mitten in der Bewegung erneut umgeschaltet wird',
    ],
    commonMistakes: [
      'Die ganze Bahn statt des Knopfes verformen',
      'Animationen mit fester Dauer, die bei einem schnellen zweiten Klick von vorn beginnen',
      'Den Fokusstil oder die Semantik von role="switch" entfernen',
    ],
    mobile: [
      'Die Trefferfläche mindestens 44 × 44 px groß halten (der sichtbare Schalter darf kleiner sein; die Trefferfläche mit Innenabstand vergrößern).',
      'Touch kennt kein Hovern, daher ist der gedrückte Zustand das einzige Feedback vor der Aktivierung.',
    ],
    reducedMotion: 'Auf ein lineares Gleiten des Knopfes (oder gar keine Bewegung) ausweichen und den Farbwechsel beibehalten; kein Strecken, Stauchen oder Überschwingen abspielen.',
  },
  useCases: [
    { context: 'Mobile Einstellungen', example: 'Schalter für Synchronisierung über Mobilfunk, Hintergrundaktualisierung und Datensparmodus.' },
    { context: 'Einstellungsbereiche', example: 'Schalter für Benachrichtigungen und Datenschutz in einer Desktop-App.' },
    { context: 'Entwicklerwerkzeuge', example: 'Feature-Flags, die sofort wirken.' },
  ],
  interpretationNote:
    '„Squash and Stretch“ ist eines der zwölf Animationsprinzipien, die im Buch „The Illusion of Life“ von Frank Thomas und Ollie Johnston (Disney Productions, 1981) beschrieben werden. „Toggle squash“ ist kein etablierter UI-Begriff; dieser Eintrag versteht darunter einen Schalter, dessen Knopf dieses Prinzip anwendet.',
}

function implementation(_config: ToggleSquashConfig): ReturnType<DocsTranslation<ToggleSquashConfig>['implementation']> {
  return {
    typescript: {
      explanation: 'Schalter ohne Framework mit zwei kleinen Federn: eine für die Position, eine für das Stauchen beim Ankommen.',
    },
    'motion-react': {
      explanation: 'Motions useSpring treibt die Position an; useTransform leitet die Verformung aus der Geschwindigkeit der Feder ab.',
    },
    css: {
      explanation:
        'Annäherung nur mit CSS: Ein linear()-Easing erzeugt ein federähnliches Überschwingen, Keyframes ergänzen Strecken und Stauchen. Feste Dauer, kein neues Ziel während der Bewegung möglich.',
      notes: ['Auch das erste Rendern mit aria-checked="true" würde die Animation abspielen; im Produktionscode das Attribut erst nach der ersten Interaktion setzen.'],
    },
  }
}

function prompt(config: ToggleSquashConfig): string {
  return `Implementiere einen Squash-and-Stretch-Schalter.

Baue einen echten Schalter: einen <button role="switch" aria-checked> mit zugänglichem Namen, umschaltbar per Klick, Tippen, Leertaste und Enter, mit sichtbarem Fokusring. Die Bahn wechselt ihre Farbe in etwa 220 ms.

Animiere translateX des Knopfes mit einer Feder (Steifigkeit ${config.stiffness}, Dämpfung ${config.damping}, Masse 1), damit erneutes Umschalten mitten in der Bewegung flüssig ein neues Ziel ansteuert. Strecke den Knopf, während er sich bewegt, in Bewegungsrichtung: scaleX = 1 + ${num(config.stretch)} × (Geschwindigkeit / Höchstgeschwindigkeit), und setze scaleY = 1 / √scaleX, damit seine Fläche ungefähr gleich bleibt. Wenn der Knopf sein Ziel zum ersten Mal erreicht, gib einer zweiten, schnelleren Feder (Steifigkeit 520, Dämpfung 15) einen Impuls proportional zur Ankunftsgeschwindigkeit und wende ihn als Stauchen an: scaleX = 1 − ${num(config.squash)} × q, scaleY = 1 / √scaleX; lass sie dann zur Ruhe kommen.

Anforderungen:
- Animiere nur transform (translate3d und scale), niemals left oder width. Schreibe Transforms direkt in das Element; lass die Frame-Schleife nur laufen, solange sich eine Feder bewegt.
- Halte den sichtbaren Schalter bei etwa 56 × 32 px, aber mache die Trefferfläche mindestens 44 px hoch.
- Berücksichtige prefers-reduced-motion: Verwende ein kurzes lineares Gleiten oder einen sofortigen Wechsel ohne Strecken, Stauchen oder Überschwingen.
- Verwende Design-Tokens oder CSS-Variablen für die Farben; der eingeschaltete Zustand muss klar vom ausgeschalteten unterscheidbar bleiben.

Das Ergebnis soll sich greifbar, kurz und dezent anfühlen – niemals comichaft.`
}

export { documentation, implementation, prompt }
