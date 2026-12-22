import type { DocsTranslation } from '@/registry/localize'
import type { MentionAutocompleteConfig } from './index'

const documentation: DocsTranslation<MentionAutocompleteConfig>['documentation'] = {
  overview: {
    whatItIs:
      'Mention Autocomplete macht aus „@“ und ein paar Buchstaben in einem Texteingabefeld eine Liste passender Personen. Die Auswahl fügt ein einzelnes, atomares Erwähnungs-Token ein, das die Person benachrichtigen kann und das der Editor beim Bewegen der Schreibmarke und beim Löschen als eine Einheit behandelt.',
    howItWorks:
      'Bei jeder Änderung sucht das Eingabefeld von der Schreibmarke rückwärts nach einem „@“, das ein Wort beginnt. Der Text danach ist der Suchbegriff; Teammitglieder, deren Name für jedes Wort des Suchbegriffs ein Wort mit diesem Anfang enthält, erscheinen unter der aktuellen Zeile. ArrowUp und ArrowDown verschieben die Markierung, Enter oder Tab fügt die Erwähnung ein, Esc schließt die Liste. Eingefügte Erwähnungen werden als Bereiche (start, end, id) neben dem Text gespeichert. Die Rücktaste neben einem Bereich löscht den ganzen Bereich, Pfeiltasten springen darüber hinweg, und Änderungen werden auf die Bereiche übertragen, damit sie ausgerichtet bleiben. Die Demo zeichnet das Token als eingefärbten, abgerundeten Hintergrund hinter einer echten Textarea; gesendete Kommentare stellen dieselben Bereiche als Pills dar.',
    trigger: '„@“ am Wortanfang tippen, dann Buchstaben, Pfeiltasten und Enter oder Tab.',
    whyUseful:
      'Einen Namen zu tippen ist schneller, als die Tastatur zu verlassen, um eine Person zu suchen, und ein strukturiertes Token (eine ID, nicht nur Text) lässt das Produkt die richtige Person benachrichtigen, auch wenn Namen mehrdeutig sind.',
    userExperience:
      'Die Liste erscheint an der Schreibmarke, wird beim Tippen kürzer, und der gewählte Name fügt sich als eine eingefärbte Einheit in den Satz ein. Die Rücktaste entfernt ihn in einem Schritt.',
    commonlyUsed: ['Kommentare und Review-Threads', 'Eingabefelder in Chat und Messaging', 'Issue-Tracker und Projektwerkzeuge', 'Zusammenarbeit an Dokumenten'],
  },
  technical: {
    animationProperties: ['opacity für das Einblenden der Liste'],
    implementationTechniques: [
      'Den Auslöser erkennen, indem von der Schreibmarke rückwärts nach einem „@“ gesucht wird, das ein Wort beginnt',
      'Abgleich von Wortanfängen mit hervorgehobenen Treffern (jedes Wort des Suchbegriffs muss ein Wort im Namen beginnen)',
      'Erwähnungen als Bereiche {id, start, end} gespeichert und bei jeder Änderung durch einen Vergleich von altem und neuem Text neu zugeordnet',
      'Atomares Verhalten: Rücktaste, Entf und Pfeiltasten behandeln einen Bereich wie ein Zeichen; eine Schreibmarke innerhalb eines Bereichs springt an dessen Rand',
      'Ein Spiegelelement mit identischer Typografie hinter einer transparenten Textarea, um den Hintergrund des Tokens zu zeichnen',
      'Die Liste an der Zeile des „@“ verankern, indem ein unsichtbarer Marker im Spiegelelement gemessen wird',
      'aria-activedescendant für die markierte Option sowie eine höfliche Live-Region für die Anzahl der Ergebnisse',
    ],
    suggestedTiming: 'Die Liste zeigen, sobald „@“ getippt ist; sie bei jedem Tastendruck ohne Verzögerung aktualisieren. Ein Einblenden von 120 – 180 ms genügt.',
    suggestedEasing: 'ease-out für das Einblenden; kein Easing beim Filtern.',
    performance: [
      'Eine lokale Liste synchron filtern; bei Suchen auf dem Server etwa 150 – 250 ms entprellen und während des Ladens das letzte Ergebnis zeigen.',
      'Die Position der Schreibmarke einmal pro Änderung messen, nicht bei jedem Pointer-Event.',
      'Die Bereiche der Erwähnungen in einem kleinen Array halten und sie über einen Vergleich von Präfix und Suffix zuordnen, statt den Text neu zu parsen.',
    ],
    accessibility: [
      'Das Popup ist eine role="listbox" mit Zeilen mit role="option"; den DOM-Fokus im Feld lassen und die markierte Option über aria-activedescendant bereitstellen.',
      'Bei einem einzeiligen Input role="combobox" mit aria-expanded verwenden; aria-expanded ist an einer mehrzeiligen Textarea nicht zulässig, daher Vorschläge stattdessen über eine höfliche Live-Region ansagen.',
      'Die Anzahl der Ergebnisse („2 Teammitglieder gefunden“), die eingefügte und eine entfernte Erwähnung ansagen.',
      'Esc schließt die Liste, ohne das Getippte zu löschen; Tab außerhalb der offenen Liste nicht abfangen.',
      'Eine Erwähnung nicht allein über Farbe kennzeichnen: das „@“ und den vollständigen Namen im Text behalten.',
    ],
    compatibility: [
      'Eine transparente Textarea über einem Spiegelelement erhält das native Tippen, IME-Eingabe, Rechtschreibprüfung und Rückgängig für normalen Text. Werden Zeichen programmatisch ersetzt (wie beim atomaren Löschen mit der Rücktaste), umgeht das den Rückgängig-Verlauf des Browsers, daher nutzen Editoren in der Produktion für Erwähnungsknoten oft ein Rich-Text-Framework.',
    ],
  },
  bestPractices: {
    whenToUse: ['Personen sollen aus freiem Text heraus benachrichtigt oder verlinkt werden', 'Namen lassen sich leichter tippen als aus einem Menü auswählen', 'Mehrere Personen können ähnliche Namen haben, und eine ID muss gespeichert werden'],
    whenNotToUse: ['Einfache Notizen, bei denen niemand benachrichtigt wird', 'Sehr große Verzeichnisse ohne Such-Backend', 'Felder, in denen „@“ ein normales Zeichen ist, etwa Eingabefelder für E-Mail-Adressen'],
    recommendedBehavior: [
      'Nur öffnen, wenn „@“ ein Wort beginnt, damit E-Mail-Adressen die Liste nicht auslösen',
      'Neben jedem Namen Rolle oder Team zeigen, um Verwechslungen zu vermeiden',
      'Wortanfänge abgleichen und den Treffer hervorheben',
      'Bei Esc und bei einem Leerzeichen ohne Treffer schließen',
      'Den eingefügten Namen beim Löschen und beim Bewegen der Schreibmarke als eine Einheit behandeln',
    ],
    commonMistakes: [
      'Reinen Text einfügen, der später mehrdeutig wird, ohne eine ID zu speichern',
      'Die Schreibmarke in einem Token stehen lassen, sodass er zu einem kaputten Namen bearbeitet werden kann',
      'Die Liste bei jedem „@“ mitten in einem Wort öffnen',
      'Die Liste beim Blur schließen, den ein Klick auf eine Option auslöst',
      'Bereiche verlieren, wenn Text davor bearbeitet wird',
    ],
    mobile: ['Die Liste oberhalb der Bildschirmtastatur halten und Zeilen mindestens 44 px hoch machen.', 'Neben dem Eingabefeld einen @-Button anbieten, da die @-Taste auf manchen Tastaturen versteckt ist.'],
    reducedMotion: 'Die Liste erscheint ohne Einblenden. Erwähnungs-Token, Liste und Anzahl der Ergebnisse werden über Form, Text und eine Live-Region vermittelt, sodass nichts von Bewegung abhängt.',
  },
  useCases: [
    { context: 'Kollaborationswerkzeuge', example: 'Eine Reviewerin in einem Kommentar-Thread zu einem Design erwähnen.' },
    { context: 'Issue-Tracker', example: 'Ein Teammitglied aus einem Ticket-Kommentar heraus auf etwas aufmerksam machen.' },
    { context: 'Team-Chat', example: 'Mit @ und ein paar Buchstaben jemanden in ein Gespräch holen.' },
  ],
}

function implementation(_config: MentionAutocompleteConfig): ReturnType<DocsTranslation<MentionAutocompleteConfig>['implementation']> {
  return {
    react: {
      explanation: 'Die Kernlogik: Erkennen des Auslösers, Abgleich, atomare Bereiche für Erwähnungen und Tastaturbehandlung. Die Liste unter der Zeile des „@“ und die Bereiche als Tokens rendern.',
      notes: ['Wenn du den Text vor dem Speichern trimmst, verschiebe die Bereiche um die Zahl der Zeichen, die am Anfang abgeschnitten wurden: Sie sind Positionen im ungetrimmten Text.', 'Ein Popup mit role="listbox" und aria-activedescendant am Feld verwenden sowie eine höfliche Live-Region für „2 Personen gefunden“.', 'Die IDs der Erwähnungen zusammen mit dem Text an den Server senden; Namen nie aus dem String zurückparsen.'],
    },
  }
}

function prompt(config: MentionAutocompleteConfig): string {
  return `Baue ein Kommentarfeld mit Autovervollständigung für @-Erwähnungen in React und TypeScript.

Das Eingabefeld ist eine Textarea. Tippt jemand "@" am Anfang eines Worts, zeige direkt unter der aktuellen Zeile eine Listbox mit passenden Teammitgliedern (verankert, indem ein unsichtbarer Marker in einem Spiegelelement mit derselben Typografie wie die Textarea gemessen wird). Die Teammitglieder sind fiktiv, und jede Zeile zeigt einen Avatar mit Initialen, den Namen und die Rolle. Abgeglichen wird nach Wortanfang: Jedes Wort des Suchbegriffs muss ein Wort des Namens beginnen. ${config.highlightMatches ? 'Den passenden Anfang in jedem Namen hervorheben.' : 'Die passenden Zeichen nicht hervorheben.'} Höchstens ${config.maxResults} Vorschläge zeigen, mit einem Zustand „Kein Teammitglied passt“, wenn es keine gibt.

Tastatur: ArrowDown und ArrowUp verschieben die Markierung (mit Umlauf), Enter oder Tab fügt die Erwähnung ein, Esc schließt die Liste und behält den getippten Text. Ein Leerzeichen, nach dem nichts mehr passt, schließt die Liste. Den DOM-Fokus in der Textarea lassen und die markierte Option über aria-activedescendant bereitstellen (aria-expanded ist an einer Textarea nicht zulässig, daher Vorschläge über eine höfliche Live-Region ansagen: „2 Teammitglieder gefunden“, „Marcus Oyelaran erwähnt“).

Erwähnungen sind atomare Tokens: Sie als Bereiche {id, start, end} neben dem Text speichern${config.trailingSpace ? ' und nach dem Namen ein Leerzeichen einfügen' : ''}. Die Rücktaste neben einem Token entfernt das ganze Token, ArrowLeft und ArrowRight springen darüber hinweg, eine Schreibmarke innerhalb eines Tokens springt an dessen Rand, und Änderungen am Text verschieben oder entfernen Bereiche korrekt. Das Token im Eingabefeld als eingefärbten, abgerundeten Hintergrund darstellen und in gesendeten Kommentaren als Pill (@Name).

Gestaltung: ein ruhiges Eingabefeld als Karte mit dünnem Rahmen und sichtbarem Fokusring, ein Popover mit abgerundeten Ecken und weichem Schatten, 44 px hohe Zeilen und ein Button zum Senden des Kommentars. Design-Tokens verwenden, den Kontrast bei 4,5:1 oder besser halten und die Liste über 150 ms einblenden (bei prefers-reduced-motion ohne Animation).`
}

export { documentation, implementation, prompt }
