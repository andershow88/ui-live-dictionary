import type { DocsTranslation } from '@/registry/localize'
import type { BulkSelectionConfig } from './index'

const documentation: DocsTranslation<BulkSelectionConfig>['documentation'] = {
  overview: {
    whatItIs:
      'Mit einer Mehrfachauswahl wählen Menschen mehrere Einträge einer Liste aus und wenden eine Aktion auf alle an. Eine Checkbox in der Kopfzeile wählt die Seite aus, Umschalt + Klick wählt einen Bereich aus, und eine kontextbezogene Aktionsleiste zeigt die Anzahl und die verfügbaren Aktionen.',
    howItWorks:
      'Jede Zeile hat eine Checkbox. Die Checkbox in der Kopfzeile ist angehakt, wenn jede Zeile der Seite ausgewählt ist, und im Zustand „indeterminate“ (teilweise ausgewählt), wenn nur einige ausgewählt sind; ein Klick im Zustand „indeterminate“ wählt den Rest der Seite aus, so wie eine native Checkbox angehakt wird, und ein Klick im angehakten Zustand hebt die Auswahl der Seite auf. Sobald etwas ausgewählt ist, gleitet eine kontextbezogene Aktionsleiste herein und ersetzt den Listentitel; sie zeigt die Anzahl und Aktionen wie Archivieren, Label und Löschen sowie Leeren. Ist die ganze Seite ausgewählt, bietet ein Banner an, die Auswahl auf jeden passenden Eintrag zu erweitern, nicht nur auf die geladene Seite. Umschalt + Klick und Umschalt + Pfeiltaste erweitern die Auswahl von einem Anker aus, und Esc hebt sie auf.',
    trigger: 'Klicken oder Drücken der Leertaste auf einer Checkbox; Umschalt + Klick oder Umschalt + Pfeiltaste für Bereiche; die Checkbox in der Kopfzeile für die ganze Seite.',
    whyUseful:
      'Wiederholte Aktionen pro Eintrag werden zu einer einzigen Aktion. Eine sichtbare Anzahl und ein klarer Ausweg lassen Menschen die Kontrolle darüber behalten, was eine unumkehrbare Aktion betrifft.',
    userExperience:
      'Die Auswahl wirkt unmittelbar: Die Zeile färbt sich ein, die Symbolleiste erscheint mit der Anzahl, und ein Klick wendet die Aktion auf alles Ausgewählte an.',
    commonlyUsed: ['E-Mail-Programme und Posteingänge', 'Issue-Tracker und Ticket-Warteschlangen', 'Dateimanager', 'Verwaltungstabellen und CRM-Listen'],
  },
  technical: {
    animationProperties: [
      'transform: translateY() und opacity (Aktionsleiste)',
      'height (Banner „Alle auswählen“)',
      'transform (FLIP, wenn Zeilen entfernt werden)',
      'background-color (Einfärbung der Zeile)',
    ],
    implementationTechniques: [
      'Ein Set der ausgewählten IDs plus ein Anker-Index für die Bereichsauswahl',
      'Eine Kopf-Checkbox mit drei Zuständen: angehakt, nicht angehakt oder die DOM-Eigenschaft indeterminate',
      'Bereichsauswahl per Umschalt + Klick und Umschalt + Pfeiltaste zwischen dem Anker und der aktuellen Zeile',
      'Eine kontextbezogene Symbolleiste, die den Titel ersetzt und mit inert verborgen ist, solange sie nicht angezeigt wird',
      'Ein Banner „Alle auswählen“, das „diese Seite“ ausdrücklich von „alles“ trennt',
      'Roving Tabindex über die Checkboxen der Zeilen, sodass die Liste ein einziger Tab-Stopp ist',
      'Eine Live-Region mit aria-live="polite", die Anzahlen ansagt',
    ],
    suggestedTiming: '150 – 220 ms für Aktionsleiste und Banner.',
    suggestedEasing: 'Ease-out (zum Beispiel cubic-bezier(0.22, 1, 0.36, 1)).',
    performance: [
      'Die Auswahl in einem Set halten, damit das Umschalten O(1) ist.',
      'Kann die Auswahl Einträge umfassen, die nicht geladen sind, ein Flag plus Ausnahmen speichern statt IDs.',
    ],
    accessibility: [
      'Native Checkboxen mit Namen, die den Eintrag enthalten („Unterhaltung auswählen: Q1-Roadmap-Review“).',
      'Die Kopf-Checkbox nutzt den Zustand indeterminate, den assistive Technologien als „gemischt“ melden.',
      'Änderungen der Auswahl („3 Unterhaltungen ausgewählt“) in einer Live-Region mit aria-live="polite" ansagen.',
      'Sich nie allein auf Farbe verlassen: Checkbox, Anzahl und Einfärbung zeigen die Auswahl gemeinsam.',
      'Esc und ein sichtbarer Button zum Leeren bieten einen Ausweg; destruktive Aktionen auf einer Auswahl brauchen eine Bestätigung oder Rückgängig.',
    ],
  },
  bestPractices: {
    whenToUse: ['Listen, in denen Menschen dieselbe Aktion auf viele Einträge anwenden', 'Verwaltungs-, Posteingangs- und Dateiansichten mit Aktionen wie Archivieren, Verschieben, Label oder Löschen'],
    whenNotToUse: ['Listen mit einer einzigen, seltenen Aktion pro Eintrag', 'Touch-first-Ansichten ohne gute Alternative wie eine Auswahl per langem Drücken'],
    recommendedBehavior: [
      'Die Anzahl zeigen und worauf eine Aktion angewendet wird',
      'Den Zustand der Kopf-Checkbox mit der Seite synchron halten',
      '„Alle passenden Einträge“ zu einem ausdrücklichen zweiten Schritt machen (das Banner)',
      'Für destruktive Aktionen Rückgängig anbieten',
      'Die Auswahl beim Scrollen behalten und aufheben, wenn sich der Filter ändert',
    ],
    commonMistakes: [
      'Stillschweigend alle Einträge auswählen, wenn die sichtbare Seite ausgewählt wird',
      'Eine Kopf-Checkbox, die nicht angehakt erscheint, obwohl einige Zeilen ausgewählt sind',
      'Die Aktionsleiste hinter Hover verstecken',
      'Winzige Klickziele für Checkboxen',
      'Veraltete Auswahlen behalten, nachdem sich die Liste geändert hat',
    ],
    mobile: [
      'Den Auswahlmodus per langem Drücken starten und Checkboxen mit Touch-Zielen von mindestens 44 px versehen. Die Symbolleiste durch eine Aktionsleiste am unteren Rand ersetzen, die erreichbar bleibt.',
    ],
    reducedMotion:
      'Bei reduzierter Bewegung erscheinen Aktionsleiste und Banner mit einer kurzen Opacity-Änderung von etwa 100 ms und ohne zu gleiten, und entfernte Zeilen verschwinden ohne die FLIP-Bewegung. Anzahl, Einfärbung und Ansagen bleiben unverändert.',
  },
  useCases: [
    { context: 'E-Mail', example: 'Mehrere Unterhaltungen auf einmal archivieren oder mit einem Label versehen.' },
    { context: 'Issue-Tracking', example: 'Einer ausgewählten Gruppe von Issues einen Meilenstein zuweisen.' },
    { context: 'Dateiverwaltung', example: 'Mehrere Dateien verschieben oder löschen.' },
  ],
}

function implementation(config: BulkSelectionConfig): ReturnType<DocsTranslation<BulkSelectionConfig>['implementation']> {
  const { selectAllBanner } = config
  return {
    react: {
      explanation: `Auswahlzustand mit einem Set, ein Anker für Bereiche per Umschalt und eine Kopf-Checkbox mit dem Zustand indeterminate${selectAllBanner ? ', dazu ein ausdrücklicher Schritt „alle passenden auswählen“' : ''}.`,
    },
    css: {
      label: 'CSS (Aktionsleiste)',
      explanation: 'Die Aktionsleiste wird immer gerendert und ist mit inert verborgen, solange nichts ausgewählt ist; sie gleitet per transform und opacity.',
    },
  }
}

function prompt(config: BulkSelectionConfig): string {
  return `Baue eine Posteingangsliste mit Mehrfachauswahl („Bulk Selection“) in React und TypeScript.

Inhalt: eine Liste von Unterhaltungen (Betreff, Absender, Vorschau, Uhrzeit) mit einer Checkbox pro Zeile und einer Checkbox in der Kopfzeile.

Verhalten
- Ein Klick auf die Checkbox einer Zeile schaltet sie um; Umschalt + Klick wählt den Bereich ab der zuletzt umgeschalteten Zeile aus. Die Kopf-Checkbox zeigt den Zustand indeterminate, wenn nur einige Zeilen ausgewählt sind; ein Klick darauf wählt die ganze Seite aus (auch aus dem Zustand indeterminate), und ein Klick bei ausgewählter Seite hebt die Auswahl auf.
- Sobald etwas ausgewählt ist, gleitet eine kontextbezogene Aktionsleiste herein (translateY und opacity, 200 ms ease-out) und ersetzt den Titel; sie zeigt „N ausgewählt“ und die Aktionen Archivieren, Label, Löschen und Leeren. Entfernte Zeilen rücken mit einer FLIP-Animation nach.
${config.selectAllBanner ? '- Ist jede Zeile der Seite ausgewählt, ein Banner zeigen: „Alle N Unterhaltungen auf dieser Seite sind ausgewählt. Alle 248 Unterhaltungen auswählen“. Wird es gewählt, wechselt es zu „Alle 248 Unterhaltungen sind ausgewählt“ mit einem Button „Auswahl aufheben“.\n' : ''}- Esc hebt die Auswahl auf. Tastatur: Tab führt einmal in die Liste (Roving Tabindex über die Checkboxen der Zeilen), ArrowUp/ArrowDown wechseln zwischen den Zeilen, die Leertaste schaltet um, Umschalt + Pfeiltaste erweitert die Auswahl.

Barrierefreiheit
- Native Checkboxen mit Namen, die den Betreff enthalten, eine Kopf-Checkbox mit drei Zuständen (Eigenschaft indeterminate), die Rolle toolbar für die Aktionsleiste und eine Live-Region mit aria-live="polite", die „3 Unterhaltungen ausgewählt“ und die Ergebnisse von Aktionen ansagt.
- Sichtbarer Fokus für jedes Bedienelement, Klickziele von mindestens 24 × 24 px, Einfärbung plus Häkchen (nicht nur Farbe).
- Bei prefers-reduced-motion: reduce werden Leiste und Banner nur eingeblendet (etwa 100 ms).`
}

export { documentation, implementation, prompt }
