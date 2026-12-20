import type { DocsTranslation } from '@/registry/localize'
import type { ReasoningDisclosureConfig } from './index'

const documentation: DocsTranslation<ReasoningDisclosureConfig>['documentation'] = {
  overview: {
    whatItIs:
      'Eine Reasoning Disclosure zeigt, was ein Assistent tut, während er arbeitet, und hält danach einen Nachweis darüber bereit. Während der Arbeit nennt eine kompakte Statuszeile den aktuellen Schritt; sobald die Antwort fertig ist, klappt die Zeile zu einer einzeiligen Zusammenfassung wie „Hat 5 s gearbeitet“ zusammen, und ein Aufklapp-Button zeigt die Zeitleiste der Schritte mit ihrer Dauer.',
    howItWorks:
      'Der Assistent meldet seine Schritte (Suchen, Lesen, Vergleichen, Entwerfen). Die Oberfläche zeigt den aktuellen Schritt in einer einzigen Zeile mit einem dezenten Schimmern, das nur läuft, solange gearbeitet wird, und sagt Schrittwechsel höflich (polite) an. Ist die Arbeit abgeschlossen, endet das Schimmern, und die Zeile wird zu einem Aufklapp-Button (aria-expanded), der sich zu einer vertikalen Zeitleiste öffnet, die jeden Schritt mit einem kurzen Detail und seiner Dauer auflistet.',
    trigger: 'Die Person sendet eine Anfrage, die mehr als einen Moment dauert; der Status erscheint sofort, und die Zusammenfassung ersetzt ihn, wenn die Antwort fertig ist.',
    whyUseful:
      'Ein unbestimmter Spinner sagt nur, dass etwas passiert. Wird der Schritt benannt, fühlt sich das Warten zielgerichtet an, und man bemerkt, wenn ein Schritt falsch aussieht; die eingeklappte Zusammenfassung hält die Unterhaltung zugleich übersichtlich für alle, die nicht wissen wollen, wie die Antwort entstanden ist.',
    userExperience: 'Eine ruhige Zeile sagt, was gerade passiert. Danach schrumpft sie zu „Hat 5 s gearbeitet“; ein Klick zeigt, wie die Antwort zustande kam.',
    commonlyUsed: ['KI-Assistenten und Agenten', 'Such- und Recherchewerkzeuge', 'Build- und Deployment-Pipelines', 'Import-, Export- und Synchronisierungsjobs'],
  },
  technical: {
    animationProperties: [
      'background-position (Schimmern, nur während der Arbeit)',
      'grid-template-rows (Auf- und Zuklappen)',
      'transform: rotate (Chevron)',
      'opacity',
    ],
    implementationTechniques: [
      'Die Schritte als Daten halten (Beschriftung während der Arbeit, Beschriftung danach, Detail, Dauer) und Statuszeile wie Zeitleiste daraus ableiten.',
      'Schimmern: ein auf den Text zugeschnittener Verlauf, dessen background-position animiert wird. Die Animation nur im Zustand „arbeitet“ erzeugen und danach abbrechen, damit im Ruhezustand nichts in Schleife läuft.',
      'Mit einem Aufklapp-Button mit aria-expanded und aria-controls zuklappen. Die Höhe mit grid-template-rows von 0fr auf 1fr animieren und den eingeklappten Inhalt aus dem Accessibility-Baum und der Tab-Reihenfolge entfernen (visibility: hidden, hidden oder inert).',
      'Die Zeit ehrlich messen: Beim Arbeitsbeginn eine Uhr starten und die tatsächlich vergangene Zeit für die Zusammenfassung und jeden Schritt verwenden.',
      'Jeden Schrittwechsel und das Endergebnis über eine Live-Region (polite) ansagen; die Meldungen kurz halten.',
    ],
    suggestedTiming: 'Schrittwechsel, sobald sie passieren; Auf- und Zuklappen 200 – 300 ms; ein Schimmerzyklus 1,5 – 2 s; die Zusammenfassung bis zur nächsten Anfrage sichtbar lassen.',
    suggestedEasing: 'ease-out für Auf- und Zuklappen; linear für das Schimmern.',
    performance: [
      'Ein animierter Verlauf auf einem Textelement ist günstig; nicht viele Elemente schimmern lassen.',
      'Die Zeitleiste ist eine kurze Liste; sie immer (verborgen) oder nur im geöffneten Zustand rendern, je nachdem, was für die eigenen Daten einfacher ist.',
    ],
    accessibility: [
      'Für den Aufklappbereich einen echten <button> mit aria-expanded und aria-controls verwenden (WAI-ARIA Disclosure Pattern).',
      'Schritte höflich (polite), aber sparsam ansagen; keine Ansagen für jede verstrichene Sekunde.',
      'Eingeklappter Inhalt darf nicht erreichbar sein: visibility: hidden, hidden oder inert verwenden, nicht nur eine Höhe von null.',
      'Das Schimmern ist Dekoration. Es nicht als einziges Signal verwenden: Der Schritttext und „Schritt n von m“ tragen die Information.',
      'prefers-reduced-motion respektieren, indem Schimmern und Spinner stoppen und das Aufklappen ohne Animation wechselt.',
    ],
  },
  bestPractices: {
    whenToUse: [
      'Vorgänge, die mehrere Sekunden dauern und aus unterscheidbaren Schritten bestehen',
      'Assistenten, die vor der Antwort Quellen lesen oder Werkzeuge aufrufen',
      'Überall dort, wo man nachvollziehen möchte, wie ein Ergebnis entstanden ist',
    ],
    whenNotToUse: [
      'Sofortige Antworten',
      'Schritte, die interne Details ohne Bedeutung für die Person sind',
      'Fälle, in denen das Offenlegen von Zwischenschritten in die Irre führen oder Informationen preisgeben könnte',
    ],
    recommendedBehavior: [
      'Schritte in den Begriffen der Person beschreiben („Lese 3 Quellen…“), nicht mit internen Funktionsnamen.',
      'In der kompakten Zeile jeweils einen Schritt zeigen.',
      'Echte Dauern melden; nie Fortschritt erfinden.',
      'Nach Abschluss standardmäßig einklappen und die Zusammenfassung verfügbar halten.',
      'Die Position der Antwort stabil halten, wenn die Zeile einklappt.',
    ],
    commonMistakes: [
      'Ein unbestimmter Spinner ohne Beschreibung',
      'Schimmern oder Spinner, die weiterlaufen, nachdem die Arbeit beendet ist',
      'Jede verstrichene Sekunde für Screenreader ansagen',
      'Eine eingeklappte Zeitleiste, die mit Tab noch erreichbar ist',
      'Layoutsprünge, wenn die Statuszeile durch die Zusammenfassung ersetzt wird',
    ],
    mobile: ['Die Zeile einzeilig halten, lange Schrittnamen kürzen und die ganze Zusammenfassungszeile zur Tippfläche machen.'],
    reducedMotion:
      'Schimmern und Spinner werden durch statischen Text und ein statisches Icon ersetzt, und die Zeitleiste öffnet und schließt sofort. Schrittnamen, „Schritt n von m“, die Zusammenfassung und die Ansagen tragen die Information.',
  },
  useCases: [
    { context: 'Richtlinien-Assistent', example: 'Dokumente durchsuchen, drei Quellen lesen, Regeln vergleichen und eine Antwort entwerfen.' },
    { context: 'Datenwerkzeuge', example: 'Ein Import, der Datensätze prüft, Duplikate entfernt und schreibt und die Arbeit danach zusammenfasst.' },
    { context: 'Deployments', example: 'Eine Pipeline-Zeile, die die aktuelle Phase nennt und nach Abschluss zu einer Zusammenfassung zusammenklappt.' },
  ],
  interpretationNote:
    '„Reasoning Disclosure“ ist ein beschreibender Name. Produkte nennen das Denkanzeige, Fortschrittsschritte oder Aktivitätszeitleiste. Die Schritte in der Demo sind per Skript vorgegeben; das Pattern zeigt, was der Assistent getan hat, keine privaten Interna des Modells.',
}

function implementation(_config: ReasoningDisclosureConfig): ReturnType<DocsTranslation<ReasoningDisclosureConfig>['implementation']> {
  return {
    react: {
      explanation:
        'Eine Statuszeile während der Arbeit und danach ein Aufklapp-Button mit einer Zeitleiste. Die Schimmer-Animation existiert nur, solange der Zustand „arbeitet“ ist.',
      notes: ['Das Endergebnis einmal aus einer separaten role="status"-Region ansagen.'],
    },
    css: {
      explanation: 'Schimmernder Text und ein Höhenübergang, der den eingeklappten Inhalt auch aus dem Accessibility-Baum entfernt.',
    },
  }
}

function prompt(config: ReasoningDisclosureConfig): string {
  const { stepTime } = config
  return `Implementiere eine Reasoning Disclosure für einen KI-Assistenten in React + TypeScript.

Während der Arbeit
- Eine kompakte Statuszeile mit dem aktuellen Schritt zeigen („Durchsuche Dokumente…“, „Lese 3 Quellen…“, „Vergleiche Regelungen…“, „Entwerfe Antwort…“) und „Schritt n von 4“. In der Demo wechseln die Schritte etwa alle ${stepTime} ms; in der Produktion die echten Schritt-Events verwenden.
- Dem Text ein dezentes Schimmern geben (auf den Text zugeschnittener Verlauf, linearer Zyklus von 1,8 s), das nur existiert, solange der Assistent arbeitet, und beim Abschluss abgebrochen wird. Schrittwechsel über eine Live-Region (polite) ansagen.

Nach Abschluss
- Die Zeile durch einen einzeiligen Zusammenfassungs-Button „Hat N s gearbeitet“ (tatsächlich vergangene Zeit) mit aria-expanded und aria-controls ersetzen. Die Antwort erscheint darunter, ohne das Layout zu verschieben.
- Ein Klick auf den Button klappt eine Zeitleiste der Schritte auf, jeder mit einem kurzen Detail und seiner Dauer. grid-template-rows über 250 ms von 0fr auf 1fr animieren und den eingeklappten Inhalt aus dem Accessibility-Baum und der Tab-Reihenfolge entfernen.

Barrierefreiheit und Bewegung
- Der Aufklappbereich ist ein echter <button> nach dem WAI-ARIA Disclosure Pattern, mit sichtbarem Fokus.
- Bei prefers-reduced-motion: reduce Schimmern und Spinner durch statischen Text und ein statisches Icon ersetzen und sofort aufklappen.

Zu vermeidende einfache Variante: ein unbestimmter Spinner ohne Information und ohne Nachweis der Arbeit danach.`
}

export { documentation, implementation, prompt }
