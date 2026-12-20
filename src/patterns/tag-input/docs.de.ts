import type { DocsTranslation } from '@/registry/localize'
import type { TagInputConfig } from './index'

const documentation: DocsTranslation<TagInputConfig>['documentation'] = {
  overview: {
    whatItIs:
      'Eine Tag-Eingabe (auch Token-Feld oder Chip-Eingabe genannt) lässt mehrere kurze Werte in einem Feld eingeben. Jeder bestätigte Wert wird zu einem Chip, der einzeln entfernt werden kann, sodass Labels, Empfänger oder Schlüsselwörter immer als einzelne Elemente erscheinen.',
    howItWorks:
      'Die Chips und ein echtes Textfeld liegen zusammen in einem umbrechenden Container, der wie ein einziges Feld aussieht. Enter oder Komma machen aus dem getippten Text einen Chip. Die Rücktaste in einem leeren Feld wählt zuerst den letzten Chip aus und entfernt ihn beim zweiten Drücken. Duplikate werden nicht hinzugefügt; stattdessen wird der vorhandene Chip hervorgehoben. Eingefügter Text mit Kommas oder Zeilenumbrüchen erzeugt einen Chip pro Wert.',
    trigger: 'Enter oder Komma beim Tippen; Rücktaste in einem leeren Feld; Einfügen einer Liste; Betätigen des Buttons zum Entfernen eines Chips.',
    whyUseful:
      'Die Werte bleiben strukturiert, während die Eingabe schnell und tastaturfreundlich bleibt. Man sieht alles, was bereits ausgewählt ist, und kann einen einzelnen Wert korrigieren, ohne den Rest neu zu tippen.',
    userExperience:
      'Chips erscheinen mit einer Animation, sobald sie entstehen, das Feld bricht bei Bedarf in eine zweite Zeile um, und jede Änderung wird für assistive Technologien als Text bestätigt. Fehler wie Duplikate werden erklärt, statt stillschweigend ignoriert zu werden.',
    commonlyUsed: ['Labels und Kategorien von Tickets', 'E-Mail-Empfänger', 'Schlüsselwörter und Themen', 'Filterwerte', 'Fähigkeiten in einem Profil'],
  },
  technical: {
    animationProperties: ['transform: scale (Erscheinen eines Chips, Hervorhebung eines Duplikats)', 'opacity', 'box-shadow (ausgewählter Chip)'],
    implementationTechniques: [
      'Ein Container mit flex-wrap, in dem auf die Chips ein einziges flexibles Eingabefeld folgt',
      'Bei Enter und bei Komma übernehmen (Komma auch im input-Event behandeln, damit mobile Tastaturen funktionieren)',
      'Rücktaste in zwei Schritten: den letzten Chip vormerken, dann entfernen',
      'Werte normalisieren und ohne Unterscheidung von Groß- und Kleinschreibung vergleichen, um Duplikate zu erkennen',
      'Eingefügten Text an Kommas und Zeilenumbrüchen aufteilen',
      'Eine Live-Region (polite) für hinzugefügte, entfernte und abgelehnte Werte',
    ],
    suggestedTiming: 'Erscheinen eines Chips 150 – 200 ms; Hervorhebung eines Duplikats etwa 900 ms.',
    suggestedEasing: 'ease-out für das Hineinskalieren der Chips.',
    performance: ['Chips sind kleine Listenelemente mit key; der Wert des Eingabefelds ist der einzige Zustand, der sich pro Tastendruck ändert.'],
    accessibility: [
      'Jeder Button zum Entfernen braucht einen zugänglichen Namen, der den Wert enthält („design entfernen“), und eine Zielfläche von mindestens 24 × 24 px.',
      'Ein echtes, beschriftetes <input> als einzigen Einstiegspunkt für Text behalten; ein Klick auf den Container leitet nur den Fokus dorthin weiter.',
      'Hinzufügungen, Entfernungen, abgelehnte Duplikate und erreichte Limits über eine Live-Region (polite) ansagen.',
      'Die Tastaturhinweise als sichtbaren Text zeigen (Enter oder Komma fügt hinzu, die Rücktaste entfernt).',
      'Der hervorgehobene Chip muss ohne Farbe allein unterscheidbar sein (Ring und Stärke).',
      'Werden Vorschläge angeboten, ein vollständiges Listbox- oder Combobox-Pattern in Betracht ziehen; siehe die ARIA Authoring Practices.',
    ],
  },
  bestPractices: {
    whenToUse: ['Es wird eine Handvoll kurzer Werte eingegeben.', 'Die Werte sind Freitext oder stammen aus einer großen Menge.', 'Werte sollen einzeln entfernbar sein.'],
    whenNotToUse: [
      'Eine kleine, feste Menge von Optionen (Checkboxen oder eine Mehrfachauswahl sind klarer).',
      'Langer Text pro Wert, der in Chips schlecht umbricht.',
      'Werte, die nur aus einer Liste gewählt werden dürfen; dafür eine Combobox mit Vorschlägen verwenden.',
    ],
    recommendedBehavior: [
      'Chips bei Enter und Komma erzeugen, und beim Verlassen des Feldes, wenn der Text vollständig ist.',
      'Das zweistufige Verhalten der Rücktaste sichtbar machen: vor dem Löschen hervorheben.',
      'Duplikate ablehnen und den Grund erklären; den vorhandenen Chip hervorheben.',
      'Das Einfügen einer getrennten Liste unterstützen.',
      'Die Anzahl und das Limit zeigen, wenn es eines gibt.',
    ],
    commonMistakes: [
      'Chips, die sich nicht per Tastatur entfernen lassen.',
      'Einen Chip beim ersten Drücken der Rücktaste ohne sichtbare Warnung löschen.',
      'Winzige Icons zum Entfernen, die schwer zu treffen sind.',
      'Duplikate oder Einträge über dem Limit stillschweigend verwerfen.',
      'Bei jeder Änderung die ganze Liste ansagen.',
    ],
    mobile: [
      'Sowohl im input-Event als auch bei keydown übernehmen, da manche mobilen Tastaturen Tasten als Unidentified melden.',
      'Die Buttons zum Entfernen groß genug zum Antippen halten.',
    ],
    reducedMotion:
      'Chips werden eingeblendet (150 ms), statt hineinzuskalieren, und die Hervorhebung eines Duplikats ist ein Wechsel von Farbe und Ring ohne Skalierung. Jede Änderung wird außerdem angesagt und ist als Text sichtbar.',
  },
  useCases: [
    { context: 'Issue-Tracker', example: 'Einem Ticket Labels wie design, frontend oder accessibility hinzufügen.' },
    { context: 'E-Mail-Programm', example: 'Mehrere Empfänger eingeben und einen davon entfernen.' },
    { context: 'Content-Management', example: 'Einem Artikel Themen als Schlüsselwörter hinzufügen.' },
  ],
}

function implementation(_config: TagInputConfig): ReturnType<DocsTranslation<TagInputConfig>['implementation']> {
  return {
    react: {
      explanation: 'Chips und ein echtes Eingabefeld teilen sich einen umbrechenden Container; die Regeln für Tastatur, Einfügen und Duplikate sind einfache Zustandslogik.',
      notes: ['[data-armed] und [data-flash] mit einem Ring und einer kurzen Skalierung gestalten.', 'Der sichtbare Hinweis unter dem Feld sollte das Tastaturverhalten nennen.'],
    },
  }
}

function prompt(config: TagInputConfig): string {
  return `Baue eine Tag-Eingabe (Token-Feld / Chip-Eingabe) zum Hinzufügen von Ticket-Labels in React + TypeScript.

Struktur: ein umbrechender Container, der wie ein Feld aussieht, mit Chips, gefolgt von EINEM echten Textfeld (sichtbare Beschriftung „Labels“); ein Klick auf den Container fokussiert das Feld. Chips sind Listenelemente mit dem Text und einem Button zum Entfernen (aria-label „<Label> entfernen“, mindestens 24 × 24 px, sichtbarer Fokusring).

Verhalten: Enter oder Komma machen aus dem Text einen Chip (Komma auch im input-Event behandeln, für mobile Tastaturen). ${config.confirmBackspace ? 'Die Rücktaste in einem leeren Feld hebt zuerst den letzten Chip mit einem Ring hervor, eine zweite Rücktaste entfernt ihn.' : 'Die Rücktaste in einem leeren Feld entfernt den letzten Chip.'} Duplikate (ohne Unterscheidung von Groß- und Kleinschreibung) werden nicht hinzugefügt; der vorhandene Chip wird etwa 900 ms lang hervorgehoben, und eine Meldung sagt das. Eingefügter Text mit Kommas oder Zeilenumbrüchen erzeugt einen Chip pro Wert. Limit: ${config.maxTags} Labels, mit einer Meldung und einer Anzahl („3 von ${config.maxTags}“), wenn es erreicht ist. ${config.addOnBlur ? 'Ausstehender Text wird zu einem Chip, wenn das Feld den Fokus verliert.' : 'Ausstehender Text bleibt beim Verlassen im Feld.'}

Bewegung: Chips skalieren über etwa 180 ms hinein (ease-out); bei prefers-reduced-motion nur eine Überblendung von 150 ms und keine Skalierung bei der Hervorhebung eines Duplikats.

Barrierefreiheit: Hinzufügungen, Entfernungen, Duplikate und das Limit über eine Live-Region (polite, role="status") ansagen; den Tastaturhinweis als sichtbaren Text zeigen; beim hervorgehobenen Chip nie allein auf Farbe setzen.`
}

export { documentation, implementation, prompt }
