import type { DocsTranslation } from '@/registry/localize'
import type { CommandPaletteConfig } from './index'

const documentation: DocsTranslation<CommandPaletteConfig>['documentation'] = {
  overview: {
    whatItIs:
      'Eine Befehlspalette ist eine durchsuchbare Liste von allem, was eine Anwendung kann. Ein Tastenkürzel (meist Cmd/Strg+K) öffnet ein kleines Overlay mit einem Textfeld; die Eingabe filtert die Befehle mit nachsichtigem Fuzzy-Abgleich, und Enter führt den hervorgehobenen aus.',
    howItWorks:
      'Das Tastenkürzel behandelt die App: Sie zeigt ein Overlay und setzt den Fokus in das Eingabefeld. Jeder Tastendruck filtert die Befehlsliste erneut mit einem Fuzzy-Matcher (ein Abgleich als Teilfolge, der zusammenhängende Zeichen und Wortanfänge belohnt) und hebt die passenden Zeichen hervor. Die Ergebnisse sind gruppiert (Zuletzt verwendet, Aktionen, Navigation). Pfeiltasten wechseln die aktive Option, während der Fokus im Feld bleibt (aria-activedescendant); Enter führt sie aus. Befehle, die eine weitere Auswahl brauchen, öffnen eine verschachtelte Seite, und die Rücktaste in einem leeren Feld führt zurück.',
    trigger: 'Ein Tastenkürzel (hier Cmd/Strg+K) oder ein Such-Button in der Kopfzeile.',
    whyUseful:
      'Sie ersetzt das Suchen in Menüs durch Erinnern: Man tippt ein paar Buchstaben dessen, was man möchte. Sie skaliert auf Hunderte von Befehlen, und die Tastenkürzel neben jedem Ergebnis bringen schnellere Wege bei, die Aktion zu wiederholen.',
    userExperience:
      'Das Tastenkürzel öffnet oben im Fenster ein fokussiertes Suchfeld. Die Eingabe „post“ zeigt sofort „Posteingang öffnen“ mit hervorgehobenen passenden Buchstaben; Enter führt den Befehl aus, und die Palette schließt sich.',
    commonlyUsed: ['Code-Editoren und Entwicklerwerkzeuge', 'Werkzeuge für Projekte, Issues und Dokumente', 'Design-Tools und Admin-Konsolen', 'Jede App mit mehr Befehlen, als in Menüs passen'],
  },
  technical: {
    animationProperties: ['transform: scale() und opacity für das Erscheinen', 'opacity für den abgedunkelten Hintergrund'],
    implementationTechniques: [
      'Tastenkürzel auf einem fokussierten Element innerhalb der App behandelt (keydown mit metaKey oder ctrlKey) und preventDefault()',
      'Fuzzy-Abgleich als Teilfolge mit einer Punktzahl und den Positionen der Treffer zum Hervorheben',
      'Combobox-Pattern: Das Eingabefeld behält den Fokus, die aktive Option wird über aria-activedescendant bereitgestellt',
      'Gruppierte Listbox (role="group" mit aria-labelledby) und eine höfliche Live-Region für die Zahl der Ergebnisse',
      'Seitenstapel für verschachtelte Befehle; die Rücktaste in einem leeren Eingabefeld nimmt die oberste Seite herunter',
    ],
    suggestedTiming: 'In etwa 120 – 160 ms erscheinen. Das Filtern muss sich sofort anfühlen: Bei einer lokalen Befehlsliste bei jedem Tastendruck neu ordnen, ohne Debouncing.',
    suggestedEasing: 'Ease-out für das Erscheinen; die Überblendung des abgedunkelten Hintergrunds kurz und linear halten.',
    performance: [
      'Ein paar Hundert Befehle pro Tastendruck zu filtern ist günstig; bei Tausenden die Titel vorab in Kleinbuchstaben umwandeln und die Zahl der gerenderten Zeilen begrenzen.',
      'Nur die geöffnete Palette ist gemountet; der geschlossene Zustand kostet nichts.',
      'Den Container der Ergebnisliste selbst scrollen, damit die aktive Option sichtbar bleibt.',
    ],
    accessibility: [
      'Das Combobox-Pattern verwenden: role="combobox" am Eingabefeld mit aria-controls, aria-expanded und aria-activedescendant sowie role="listbox"/"option" für die Ergebnisse. Der Fokus bleibt im Eingabefeld.',
      'Die Zahl der Ergebnisse (oder „Keine passenden Befehle“) in einer höflichen Live-Region ansagen.',
      'Den Fokus innerhalb der Palette halten, solange sie offen ist, und ihn beim Schließen an das zuvor fokussierte Element zurückgeben.',
      'Hervorgehobene Zeichen nicht allein über die Farbe kennzeichnen; die Demo nutzt zusätzlich Schriftstärke und eine Unterstreichung.',
      'Die Palette ist eine Ergänzung, kein Ersatz: Jeder Befehl muss weiterhin über die normalen Menüs und Bedienelemente erreichbar sein.',
    ],
    compatibility: [
      'Browser und Betriebssysteme belegen manche Tastenkürzel selbst (zum Beispiel setzt Cmd/Strg+K in manchen Browsern den Fokus in die Adressleiste). Die Taste nur innerhalb der eigenen App behandeln und Nutzern erlauben, sie neu zu belegen.',
      'In echten Produkten kann das native dialog-Element oder die Popover API die Palette im Top Layer darstellen; diese Demo hält sie in ihrem eigenen Fenster.',
    ],
  },
  bestPractices: {
    whenToUse: ['Anwendungen mit vielen Befehlen oder Zielen', 'Power-User, die vor allem mit der Tastatur arbeiten', 'Als Ergänzung zur sichtbaren Navigation, nicht als deren Ersatz'],
    whenNotToUse: [
      'Einfache Websites mit einer Handvoll Seiten',
      'Als einziger Weg zu einem Befehl',
      'Zielgruppen, die selten Tastenkürzel verwenden und sichtbare, beschriftete Bedienelemente brauchen',
    ],
    recommendedBehavior: [
      'Nach Qualität des Treffers ordnen und bei leerem Feld die zuletzt verwendeten Befehle zuerst zeigen.',
      'Das Tastenkürzel eines Befehls daneben anzeigen und verschachtelte Seiten mit einem Chip im Feld deutlich machen.',
      'Mit Esc und bei einem Klick außerhalb schließen; mit Enter den Befehl ausführen und schließen.',
      'Jedem Befehl einen klaren Titel geben, der mit dem Verb beginnt, und Stichwörter für Synonyme ergänzen (zum Beispiel „dunkel“, „Erscheinungsbild“ für den Befehl zum Design).',
    ],
    commonMistakes: [
      'Die Palette mit einem Tastenkürzel öffnen, das eine wichtige Taste des Browsers oder des Systems außer Kraft setzt',
      'Strikter Abgleich nur am Wortanfang, der naheliegende Ergebnisse verbirgt',
      'Den Fokus aus dem Feld nehmen, wenn Pfeiltasten verwendet werden',
      'Kein Leerzustand oder eine veraltete Liste, während sich die Suchanfrage ändert',
      'Befehle, die auf etwas anderes wirken, als der Nutzer erwartet (immer das Objekt zeigen, auf das sich ein Befehl bezieht)',
    ],
    mobile: [
      'Meist gibt es kein Tastenkürzel; einen sichtbaren Such-Button anbieten und Feld und Zeilen für Touch bemessen. Auf kleinen Bildschirmen ein bildschirmfüllendes Sheet erwägen.',
    ],
    reducedMotion:
      'Bei reduzierter Bewegung blendet die Palette in etwa 120 ms ohne Skalierung ein, und der Ansichtswechsel dahinter ist eine kurze Überblendung. Hervorhebung, Gruppierung und Auswahlzustand tragen die Bedeutung.',
  },
  useCases: [
    { context: 'Projektmanagement', example: 'Zu einer Ansicht springen, einen Eintrag anlegen oder den Status des geöffneten Projekts ändern, ohne die Tastatur zu verlassen.' },
    { context: 'Code-Editoren', example: 'Jeden Befehl über seinen Namen ausführen, Dateien und Symbole aus einem einzigen Feld öffnen.' },
    { context: 'Admin-Konsolen', example: 'Die Organisation wechseln, Kunden suchen und Wartungsaktionen ausführen.' },
  ],
  interpretationNote:
    'Die Demo ist ein kleines Projektwerkzeug. Die Befehle wirken nur innerhalb dieser App: Sie wechseln deren Ansicht, schalten deren eigene Klasse für Hell/Dunkel um, legen ein Projekt in der Liste an oder ändern den Projektstatus. Die Tastenkürzel neben den Befehlen sind in der Demo umgesetzt (Alt+1 bis 4, Alt+N, Alt+S, Alt+T), wenn der Fokus in der App liegt. Die Variante ohne Palette erreicht dieselben Befehle über verschachtelte Menüs.',
}

function implementation(_config: CommandPaletteConfig): ReturnType<DocsTranslation<CommandPaletteConfig>['implementation']> {
  return {
    fuzzy: {
      label: 'Fuzzy-Matcher (TypeScript)',
      explanation: 'Ein kleiner Matcher ohne Abhängigkeiten, der eine Punktzahl und die Positionen der Treffer zum Hervorheben zurückgibt.',
      notes: ['Nach Punktzahl ordnen und bei Gleichstand die ursprüngliche Reihenfolge beibehalten. Bei sehr großen Listen die Titel vorab in Kleinbuchstaben umwandeln.'],
    },
    react: {
      explanation:
        'Die Palette: Cmd/Strg+K öffnet sie, der Fokus bleibt im Eingabefeld, aria-activedescendant folgt der aktiven Option, und die Rücktaste in einem leeren Feld nimmt eine verschachtelte Seite vom Stapel.',
      notes: [
        'Die Demo behandelt das Tastenkürzel auf einem fokussierten Element in ihrem eigenen Fenster statt am Dokument. In einem Produkt ist ein Listener auf Dokumentebene (oder ein natives dialog-Element) üblich; Ereignisse aus Eingabefeldern ignorieren, die Cmd/Strg+K selbst brauchen.',
        'Gruppierung (role="group" mit aria-labelledby), hervorgehobene Zeichen und einen Leerzustand ergänzen, wie in der Demo gezeigt.',
      ],
    },
    css: {
      explanation: 'Animation des Erscheinens und der Stil der aktiven Option.',
    },
  }
}

function prompt(config: CommandPaletteConfig): string {
  return `Implementiere eine Befehlspalette (Cmd/Strg+K) für eine Anwendung.

Öffnen: Ein Tastenkürzel (Cmd+K unter macOS, sonst Strg+K) und ein sichtbarer Button „Suchen oder Befehl ausführen“ öffnen ein Overlay mit einem Textfeld. Behandle das Tastenkürzel, rufe preventDefault auf, merke dir das zuvor fokussierte Element und gib ihm beim Schließen den Fokus zurück. Das Overlay hat einen abgedunkelten Hintergrund, erscheint mit einer Skalierung (0,97 bis 1) und Einblendung über ${config.duration} ms und schließt mit Esc oder einem Klick auf den Hintergrund.

Semantik: Das Feld ist role="combobox" mit aria-expanded, aria-controls und aria-activedescendant; die Ergebnisse sind role="listbox" mit Abschnitten als role="group" (beschriftet durch ihre Überschrift) und Zeilen als role="option" mit aria-selected. Halte den DOM-Fokus im Eingabefeld. Sage die Zahl der Ergebnisse oder „Keine passenden Befehle“ in einer höflichen Live-Region an. Zeige einen klaren Leerzustand.

Suche: Fuzzy-Abgleich als Teilfolge über die Befehlstitel (und versteckte Stichwörter wie „dunkel“ oder „Erscheinungsbild“), wobei exakte Teilzeichenketten und Treffer am Wortanfang vorn stehen; hebe die passenden Zeichen hervor (Schriftstärke und Unterstreichung, nicht nur Farbe). Bei leerer Suchanfrage zeige „Zuletzt verwendet“ (die zuletzt genutzten Befehle), dann „Aktionen“, dann „Navigation“. Jedes Ergebnis hat ein Icon und, wo vorhanden, sein Tastenkürzel als Tastenkappen.

Tastatur: ArrowDown/ArrowUp wechseln die aktive Option mit Umlauf, Enter führt sie aus, Esc schließt, Tab verlässt das Feld nicht. Befehle wie „Status ändern …“ öffnen eine verschachtelte Seite (ein Chip mit dem Seitennamen erscheint im Feld, und die Liste zeigt die Unteroptionen); die Rücktaste in einem leeren Feld führt eine Seite zurück.

Wirkung: Das Ausführen eines Befehls muss in der Anwendung hinter der Palette etwas sichtbar verändern, zum Beispiel die Ansicht wechseln, die eigene Hell/Dunkel-Klasse der Anwendung umschalten (nie das Design der Seite) oder einen Status-Pill-Button aktualisieren, und es in einer Statuszeile melden.

Bewegung: nur transform und opacity; bei prefers-reduced-motion eine kurze Überblendung ohne Skalierung. Scrolle die Ergebnisliste selbst, damit die aktive Option sichtbar bleibt. Verwende die Design-Tokens der Anwendung.

Ergebnis: eine schnelle, tastaturorientierte Palette, zu der es für jeden Befehl immer einen sichtbaren, beschrifteten alternativen Weg gibt.`
}

export { documentation, implementation, prompt }
