import type { DocsTranslation } from '@/registry/localize'
import type { AiDiffReviewConfig } from './index'

const documentation: DocsTranslation<AiDiffReviewConfig>['documentation'] = {
  overview: {
    whatItIs:
      'Bei der Prüfung von KI-Änderungen werden generierte Änderungen an bestehendem Text als Inline-Diff gezeigt, die sich einzeln annehmen oder ablehnen lassen, statt den Text stillschweigend zu ersetzen. Entfernte und eingefügte Wörter sind im Text selbst markiert, und sobald über jede Änderung entschieden ist, wird das Dokument wieder zu sauberem Fließtext.',
    howItWorks:
      'Der Assistent liefert Änderungen als Liste (Position, entfernter Text, eingefügter Text). Der Editor zeigt den ursprünglichen Text, jede Änderung als Löschung gefolgt von einer Einfügung. Es ist jeweils eine Änderung aktiv; wird sie angenommen, bleibt der eingefügte Text, wird sie abgelehnt, bleibt der ursprüngliche. Buttons und Tastenkürzel wechseln zwischen den Änderungen und entscheiden über sie einzeln oder alle auf einmal. Ist keine Änderung mehr offen, verblassen die Markierungen, und ein Bedienelement zum Rückgängigmachen stellt den ursprünglichen Text wieder her.',
    trigger: 'Die Person bittet den Assistenten, eine Auswahl zu verbessern oder umzuschreiben; das Ergebnis kommt als vorgeschlagene Änderungen an.',
    whyUseful:
      'Menschen behalten die Kontrolle über ihren eigenen Text. Ein kleiner, präziser Diff ist schneller geprüft, als einen umgeschriebenen Absatz noch einmal zu lesen; ein falscher Vorschlag wird abgelehnt, ohne die guten zu verlieren, und nichts ändert sich ohne Entscheidung.',
    userExperience:
      'In einem Absatz leuchtet eine Handvoll markierter Änderungen auf. Man geht sie durch, behält die meisten, lehnt eine ab und hat am Ende einen sauberen Absatz und einen Weg zurück.',
    commonlyUsed: ['Schreibassistenten in Dokumenten und E-Mails', 'Vorschläge in Code-Reviews und Refactoring-Werkzeugen', 'Übersetzung und Anpassung des Tonfalls', 'Grammatik- und Stilprüfungen'],
  },
  technical: {
    animationProperties: [
      'background-color (Markierungen verblassen, wenn über eine Änderung entschieden ist)',
      'box-shadow (Umriss der aktiven Änderung)',
      'opacity',
    ],
    implementationTechniques: [
      'Das Ergebnis als Segmente darstellen: unveränderter Text und Änderungen mit { removed, inserted }. Sie mit einem Diff auf Wortebene zwischen ursprünglichem und neuem Text berechnen oder vom Modell als strukturierte Änderungen erhalten.',
      'Jede Änderung als <del> gefolgt von <ins> rendern; beide mit einem Hintergrund und einer Textdekoration gestalten und visuell verborgenen Text „gelöscht:“ und „eingefügt:“ ergänzen, damit die Bedeutung nicht von Farbe abhängt.',
      'Pro Änderung eine Entscheidung speichern (offen, angenommen, abgelehnt). Der angezeigte Text wird aus den Entscheidungen abgeleitet, sodass jeder Zustand stimmig ist und Rückgängig einfach den ursprünglichen Text wiederherstellt.',
      'Eine aktive Änderung verfolgen. Nach einer Entscheidung zur nächsten offenen Änderung wechseln; am Ende wieder von vorn beginnen.',
      'Tasten auf dem fokussierbaren Prüfbereich behandeln (Pfeiltasten zum Wechseln, Enter zum Annehmen, Entf oder Rücktaste zum Ablehnen) und sie mit sichtbaren Buttons spiegeln.',
      'Ist keine Änderung mehr offen, die Markierungen entfernen, das Ergebnis einmal ansagen und den Fokus auf ein sinnvolles Bedienelement wie Rückgängig setzen.',
    ],
    suggestedTiming: 'Die Markierungen einer entschiedenen Änderung in etwa 200 – 300 ms ausblenden. Den Zustand „Wird verbessert…“ kurz halten und zeigen, sobald die Anfrage gesendet ist.',
    suggestedEasing: 'ease-out für das Ausblenden der Markierungen.',
    performance: [
      'Einen Absatz zu diffen ist günstig; lange Dokumente in einem Worker oder absatzweise diffen.',
      'Bei einer Entscheidung müssen nur die geänderten Segmente neu gerendert werden.',
    ],
    accessibility: [
      'Änderungen nie nur durch Farbe kennzeichnen: Durchstreichen für Entferntes, Unterstreichen für Eingefügtes und den sr-only-Text „gelöscht“/„eingefügt“ verwenden.',
      'Fortschritt knapp und mit aria-live="polite" ansagen („Angenommen. Noch 4.“) und das Endergebnis einmal, über eine role="status"-Region.',
      'Dem Prüfbereich einen zugänglichen Namen und ein Tastaturmodell geben, das auch in sichtbarem Text beschrieben ist; auf ihm und auf der aktiven Änderung einen sichtbaren Fokusindikator zeigen.',
      'Jedes Bedienelement hat eine Textbeschriftung oder ein aria-label („Vorherige Änderung“, „Nächste Änderung“); Zielflächen mindestens 24 × 24 px groß halten.',
      'Aktionen für alle Änderungen sollten umkehrbar sein; Rückgängig anbieten und nach der Prüfung fokussierbar halten.',
    ],
    compatibility: [
      '<ins> und <del> sind Standard-HTML-Elemente; ihre Standarddarstellung (Unterstreichung und Durchstreichung) ist eine sinnvolle Grundlage und lässt sich mit CSS verfeinern.',
    ],
  },
  bestPractices: {
    whenToUse: ['Änderungen an Text, der der Person gehört', 'Änderungen, die teils gut und teils falsch sein können', 'Jede Aktion eines Assistenten, die bestehenden Inhalt umschreibt'],
    whenNotToUse: [
      'Komplett neu generierter Text, bei dem es nichts zu vergleichen gibt',
      'Sehr umfangreiche Umformulierungen, bei denen ein Diff unlesbar wird (stattdessen eine Gegenüberstellung oder eine Zusammenfassung zeigen)',
    ],
    recommendedBehavior: [
      'Jede Änderung zeigen, bevor etwas angewendet wird; nie stillschweigend ersetzen.',
      'Annehmen/Ablehnen pro Änderung und für alle Änderungen anbieten.',
      'Eine Ersetzung als eine Änderung gruppieren (entfernter Text neben eingefügtem Text).',
      'Rückgängig auch nach der Prüfung verfügbar halten, nicht nur währenddessen.',
      'Scrollposition und Auswahl beibehalten, während man die Änderungen durchgeht.',
    ],
    commonMistakes: [
      'Den ganzen Absatz ersetzen, ohne zu zeigen, was sich geändert hat',
      'Diffs nur mit Farbe, die farbenblinde Menschen und Screenreader nicht erfassen können',
      'Ein so feinkörniger Diff, dass jedes Wort eine eigene Änderung ist',
      '„Alle annehmen“ als einzige Option',
      'Den ursprünglichen Text verlieren, sobald Änderungen angenommen sind',
    ],
    mobile: ['Größere Zielflächen für Annehmen und Ablehnen verwenden, die Symbolleiste oberhalb der Tastatur halten und das Auswählen einer Änderung per Tippen erlauben.'],
    reducedMotion:
      'Markierungen verschwinden sofort, wenn über eine Änderung entschieden ist, und der Spinner von „Wird verbessert…“ wird durch ein statisches Icon ersetzt. Der Diff selbst, das Tastaturmodell und die Ansagen bleiben unverändert.',
  },
  useCases: [
    { context: 'Dokumenteditor', example: '„Text verbessern“ für einen Absatz in Versionshinweisen mit sieben vorgeschlagenen Änderungen.' },
    { context: 'Code-Review', example: 'Ein vorgeschlagenes Refactoring als entfernte und eingefügte Zeilen, die sich einzeln anwenden lassen.' },
    { context: 'E-Mail', example: 'Eine Anpassung des Tonfalls, bei der einige Änderungen behalten und andere abgelehnt werden.' },
  ],
  interpretationNote:
    '„AI Edit Review“ ist ein beschreibender Name. Dieselbe Interaktion heißt in verschiedenen Produkten vorgeschlagene Änderungen, nachverfolgte Änderungen oder Inline-Diff-Prüfung; keiner dieser Namen ist ein Standard.',
}

function implementation(_config: AiDiffReviewConfig): ReturnType<DocsTranslation<AiDiffReviewConfig>['implementation']> {
  return {
    react: {
      explanation:
        'Segmente mit einer Entscheidung pro Änderung; der angezeigte Text wird aus den Entscheidungen abgeleitet. Die Tastaturbehandlung liegt auf dem fokussierbaren Prüfbereich.',
      notes: [
        'Segmente aus einem Diff auf Wortebene zwischen ursprünglichem und neuem Text berechnen oder strukturierte Änderungen beim Modell anfordern.',
        'Eine role="status"-Region ergänzen und „Angenommen. Noch N.“ sowie das Endergebnis ansagen.',
      ],
    },
    css: {
      explanation: 'Markierungen, die auch ohne Farbe lesbar sind, mit einer Ausblendung, wenn über eine Änderung entschieden ist.',
    },
  }
}

function prompt(config: AiDiffReviewConfig): string {
  const { thinkTime } = config
  return `Implementiere einen Ablauf zur Prüfung von KI-Änderungen an einem Absatz in React + TypeScript.

Ablauf
- Ein Button „Text verbessern“ sendet den Absatz an den Assistenten (etwa ${thinkTime} ms Latenz mit einem Zustand „Wird verbessert…“ simulieren).
- Die Antwort ist eine Liste von Änderungen. Den ursprünglichen Text rendern, jede Änderung inline als <del> (entfernt) gefolgt von <ins> (eingefügt). Reine Einfügungen und reine Löschungen sind gültige Änderungen.
- Den Absatz nie stillschweigend ersetzen. Nichts wird angewendet, bevor die Person entschieden hat.
- Es ist jeweils eine Änderung aktiv (umrandet). Buttons für vorherige/nächste Änderung, einen Fortschritt „n von m“, Annehmen und Ablehnen für die aktive Änderung sowie „Alle annehmen“ / „Alle ablehnen“ anbieten.
- Tastatur auf dem fokussierbaren Prüfbereich: Pfeil nach oben/unten wechselt zwischen Änderungen, Enter nimmt an, Entf oder Rücktaste lehnt ab. Diese Tasten in sichtbarem Text beschreiben und per aria-describedby darauf verweisen.
- Eine entschiedene Änderung verliert ihre Markierungen mit einer Hintergrund-Ausblendung von 300 ms (sofort bei prefers-reduced-motion). Ist keine Änderung mehr offen, ist der Text sauberer Fließtext, eine Statuszeile fasst das Ergebnis zusammen, und ein Button „Rückgängig“ stellt den ursprünglichen Absatz wieder her.

Barrierefreiheit
- Entferntes wird durchgestrichen, Eingefügtes unterstrichen, dazu visuell verborgener Text „gelöscht:“ und „eingefügt:“; nie nur Farbe.
- Jede Entscheidung knapp und das Endergebnis einmal über role="status" ansagen.
- Sichtbarer Fokus auf dem Bereich, der aktiven Änderung und allen Buttons; Zielflächen mindestens 24 × 24 px.

Zu vermeidende einfache Variante: Der Assistent ersetzt stillschweigend den ganzen Absatz, ohne Diff und ohne Rückgängig.`
}

export { documentation, implementation, prompt }
