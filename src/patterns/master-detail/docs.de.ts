import type { DocsTranslation } from '@/registry/localize'
import type { MasterDetailConfig } from './index'

const documentation: DocsTranslation<MasterDetailConfig>['documentation'] = {
  overview: {
    whatItIs:
      'Ein Listen-Detail-Layout (Master-Detail) verbindet eine Liste von Einträgen mit einem Bereich, der den ausgewählten Eintrag zeigt. Ist genug Platz, sind beide nebeneinander sichtbar. Ist er es nicht, klappt das Layout in zwei Ansichten zusammen: die Liste und eine Detailansicht, die mit einem Zurück-Button darübergeschoben wird.',
    howItWorks:
      'Eine Komponente hält den ausgewählten Eintrag und im schmalen Layout die aktuelle Ansicht. Im breiten Layout ändert die Wahl eines Eintrags nur die Auswahl, und der Detailbereich aktualisiert sich an Ort und Stelle. Im schmalen Layout schiebt die Wahl eines Eintrags zusätzlich die Detailansicht herein (meist mit einer kurzen Gleitbewegung), verschiebt den Fokus hinein und zeigt einen Zurück-Button. „Zurück“ führt zur Liste, lässt die Auswahl markiert und gibt den Fokus an die Liste zurück. Welches der beiden Layouts gilt, entscheidet die Breite des eigenen Containers der Komponente, nicht die Bildschirmbreite.',
    trigger: 'Auswahl eines Listeneintrags per Klick, Tippen oder Tastatur; Drücken von „Zurück“ im schmalen Layout; Ändern der Containergröße über den Umbruchpunkt hinweg.',
    whyUseful:
      'Nebeneinander können Menschen Einträge überfliegen und vergleichen, ohne ihre Position zu verlieren. Auf schmalen Bildschirmen bleiben dieselben Inhalte nutzbar, weil jede Ansicht die volle Breite bekommt, und die erhaltene Auswahl zeigt, wo man zuletzt war.',
    userExperience:
      'Breit: durch die Nachrichten klicken und sie sofort lesen. Schmal: auf eine Nachricht tippen, sie in voller Breite lesen, auf „Zurück“ tippen und die Liste genau so vorfinden, wie man sie verlassen hat.',
    commonlyUsed: ['Posteingänge für E-Mail und Nachrichten', 'Einstellungsseiten mit Kategorien und Details', 'Datei- und Dokumentbrowser', 'Admin-Tools mit Datensatzlisten'],
  },
  technical: {
    animationProperties: ['transform: translateX() des Streifens mit beiden Bereichen im schmalen Layout', 'Keine Animation im geteilten Layout; die Details wechseln einfach'],
    implementationTechniques: [
      'Ein Auswahlzustand, den beide Layouts teilen, sodass eine Größenänderung nie die Position der Nutzer verliert',
      'Eine Messung der Containerbreite (ResizeObserver oder eine Container Query), um zwischen geteiltem und gestapeltem Layout zu wählen',
      'Ein Streifen, doppelt so breit wie der Container, mit zwei Bereichen; translateX(-50%) bringt die Details in den Blick',
      'Der inaktive Bereich wird inert gemacht, sodass er weder fokussierbar ist noch von Screenreadern vorgelesen wird',
      'Fokusmanagement: nach dem Hereinschieben den Fokus in die Details (auf den Zurück-Button) setzen, nach dem Zurückgehen auf die Liste',
      'Eine Listbox mit aria-activedescendant und Pfeil nach oben/unten, Pos1 und Ende; im gestapelten Layout öffnet Enter den markierten Eintrag',
    ],
    suggestedTiming: 'Hinein- und Herausschieben: etwa 250 – 350 ms. Navigationsübergänge der Plattformen liegen meist in diesem Bereich.',
    suggestedEasing: 'cubic-bezier(0.22, 1, 0.36, 1) (schneller Start, weiche Landung) für das Hereinschieben; dieselbe Kurve umgekehrt für „Zurück“.',
    performance: [
      'transform auf einem einzigen Streifen animieren, statt die Breite zweier Bereiche zu animieren.',
      'Beide Bereiche gemountet lassen, damit die Liste ihre Scrollposition behält und für den Übergang nichts gemountet werden muss.',
      'Nicht die ganze Liste neu rendern, wenn sich die Auswahl ändert; die Zeilenkomponenten günstig halten.',
    ],
    accessibility: [
      'Für die Liste eine Listbox (oder eine Liste von Links) verwenden; die Auswahl muss mit aria-selected oder aria-current bereitgestellt werden.',
      'Im gestapelten Layout der Detailansicht ein klares Zurück-Bedienelement mit einem zugänglichen Namen wie „Zurück zum Posteingang“ geben und beim Zurückkehren den Fokus auf die Liste zurücksetzen.',
      'Den verborgenen Bereich inert machen, damit Tastatur- und Screenreader-Nutzer nie in einer Ansicht außerhalb des sichtbaren Bereichs landen.',
      'Den Auswahlzustand nicht verbergen: Die markierte Zeile nach „Zurück“ gehört zur Orientierung der Nutzer.',
      'Der Zurück-Button des Browsers sollte dem sichtbaren „Zurück“ entsprechen, wenn die Detailansicht eine eigene URL hat; in einer echten Anwendung die History aktualisieren.',
    ],
    compatibility: [
      'Das inert-Attribut gehört zum HTML-Standard und wird in aktuellen Evergreen-Browsern unterstützt; für ältere Browser hidden oder visibility: hidden mit einer Verzögerung nach dem Übergang kombinieren.',
    ],
  },
  bestPractices: {
    whenToUse: [
      'Menschen wechseln zwischen vielen Einträgen und müssen den Kontext behalten',
      'Die Details sind eine Ansicht des ausgewählten Eintrags und keine eigene Aufgabe',
      'Dieselben Inhalte müssen auf Smartphones und Desktops funktionieren',
    ],
    whenNotToUse: [
      'Die Details sind eine lange, eigenständige Seite, die eine eigene URL und ein eigenes Layout verdient',
      'Es gibt nur eine Handvoll Einträge (Tabs oder ein Akkordeon passen dann eventuell besser)',
    ],
    recommendedBehavior: [
      'Im geteilten Layout automatisch den ersten Eintrag auswählen, damit der Detailbereich nie leer ist',
      'Die Scrollposition der Liste und den markierten Eintrag nach „Zurück“ erhalten',
      'Den Umbruchpunkt nach dem Inhalt wählen (die geringste Breite, bei der beide Bereiche lesbar bleiben)',
      'Bei einer Größenänderung des Containers in beiden Layouts denselben Eintrag sichtbar halten',
    ],
    commonMistakes: [
      'Jeden Eintrag bei jeder Größe als eigene Seite öffnen, sodass breite Bildschirme den Vergleich nebeneinander verlieren',
      'Die Liste (Scrollposition und Auswahl) beim Zurückgehen zurücksetzen',
      'Den verborgenen Bereich fokussierbar lassen, sodass Tab in Inhalte außerhalb des sichtbaren Bereichs springt',
      'Die Viewport-Breite statt der Containerbreite verwenden, was das Layout in Panels und Vorschauen zerstört',
    ],
    mobile: ['Auf Smartphones ist das gestapelte Layout der Standard. Die Zurück-Geste der Plattform unterstützen und den Zurück-Button mindestens 44 px hoch halten.'],
    reducedMotion:
      'Bei reduzierter Bewegung ersetzt die Detailansicht die Liste sofort, statt hereinzugleiten. Der Fokus wandert weiterhin in die Details und zurück, und die markierte Zeile zeigt weiterhin die Position.',
  },
  useCases: [
    { context: 'E-Mail und Nachrichten', example: 'Eine Nachrichtenliste mit der geöffneten Nachricht daneben, die auf Smartphones zur Push-Navigation zusammenklappt.' },
    { context: 'Einstellungen', example: 'Kategorien links und die Optionen der ausgewählten Kategorie rechts.' },
    { context: 'Backoffice-Tools', example: 'Eine Kundenliste mit einem Detailbereich, der in schmalen Fenstern zu einer Vollbildansicht wird.' },
  ],
  interpretationNote:
    '„Master–Detail“ ist der ältere Name; viele Plattformen sprechen heute von „List–Detail“ oder „Split View“. Alle beschreiben dieselbe Beziehung zwischen einer Liste und den Details ihres ausgewählten Eintrags.',
}

function implementation(config: MasterDetailConfig): ReturnType<DocsTranslation<MasterDetailConfig>['implementation']> {
  const { breakpoint, duration } = config
  return {
    'react-ts': {
      explanation: `Eine Auswahl, zwei Layouts. Unter ${breakpoint} px liegen die Bereiche in einem Streifen, der in ${duration} ms gleitet; darüber stehen sie nebeneinander.`,
      notes: ['Der Listbox die Behandlung von Pfeil nach oben/unten, Pos1 und Ende sowie aria-activedescendant hinzufügen und prefers-reduced-motion berücksichtigen, indem die transition auf none gesetzt wird.'],
    },
    css: {
      label: 'CSS Container Query',
      explanation: 'Lässt sich das Layout allein in CSS entscheiden, wechselt eine Container Query die Anordnung der Bereiche; JavaScript hält nur die Auswahl und die hereingeschobene Ansicht.',
    },
  }
}

function prompt(config: MasterDetailConfig): string {
  return `Baue ein responsives Listen-Detail-Layout (Master-Detail) für einen E-Mail-Posteingang in React und TypeScript.

Layout: eine Komponente mit einer Liste von Nachrichten (Absender, Betreff, Vorschau, Uhrzeit, Punkt für ungelesen) und einem Detailbereich. Entscheide zwischen den Layouts anhand der Breite des eigenen Containers der Komponente (ResizeObserver oder eine Container Query), mit einem Umbruchpunkt bei ${config.breakpoint} px.

Breit: Die Liste (etwa 40 %) und die Details stehen nebeneinander. ${config.selectFirst ? 'Anfangs ist die erste Nachricht ausgewählt.' : 'Anfangs ist nichts ausgewählt, und der Detailbereich zeigt eine Aufforderung.'} Die Auswahl einer Nachricht aktualisiert die Details an Ort und Stelle und markiert sie als gelesen. Pfeil nach oben und unten, Pos1 und Ende ändern die Auswahl.

Schmal: Die Liste füllt die Breite. Die Auswahl einer Nachricht schiebt die Details als eigene Ansicht mit einer Gleitbewegung von ${config.duration} ms (cubic-bezier(0.22, 1, 0.36, 1)) herein, zeigt einen Zurück-Button und setzt den Fokus darauf. „Zurück“ gleitet zurück, lässt die vorherige Nachricht markiert und gibt den Fokus an die Liste zurück. Pfeil nach oben und unten bewegen die Markierung, und Enter öffnet sie.

Barrierefreiheit: Die Liste ist eine Listbox mit aria-activedescendant und Optionen mit aria-selected; der verborgene Bereich ist inert; der Name des Zurück-Buttons lautet „Zurück zum Posteingang“; Zielflächen sind mindestens 24 × 24 px groß; der Fokus ist deutlich sichtbar. Bei prefers-reduced-motion wechseln die Ansichten sofort.

Verwende ein ruhiges, macOS-ähnliches Styling mit haarfeinen Trennlinien und Design-Tokens.`
}

export { documentation, implementation, prompt }
