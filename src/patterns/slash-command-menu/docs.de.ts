import type { DocsTranslation } from '@/registry/localize'
import type { SlashCommandMenuConfig } from './index'

const documentation: DocsTranslation<SlashCommandMenuConfig>['documentation'] = {
  overview: {
    whatItIs:
      'Ein Slash Command Menu ist ein Inline-Menü, das sich öffnet, wenn man in einem Editor „/“ am Anfang eines Blocks tippt. Es listet die Blocktypen oder Aktionen auf, die sich einfügen lassen, filtert beim Weitertippen und wandelt den aktuellen Block um, sobald einer gewählt wird.',
    howItWorks:
      'Jeder Block ist ein bearbeitbares Feld. Entspricht der Text des fokussierten Blocks einem „/“ gefolgt von Zeichen ohne Leerzeichen, öffnet sich das Menü unter diesem Block, und die Zeichen nach dem Schrägstrich werden zum Filter. Der Fokus verlässt das Textfeld nie: Der markierte Befehl wird über aria-activedescendant am Feld und aria-selected an der Option bereitgestellt. ArrowDown und ArrowUp verschieben die Markierung, Enter oder Tab wählt sie, Esc schließt das Menü und behält den getippten Text. Die Auswahl ersetzt den Text „/Suchbegriff“ und ändert den Blocktyp, mit einem kurzen Übergang, damit die Änderung auffällt.',
    trigger: '„/“ am Anfang eines Blocks tippen, dann Filtertext, Pfeiltasten und Enter.',
    whyUseful:
      'Schreibende können den Typ eines Blocks ändern, ohne die Hände von der Tastatur zu nehmen oder eine Symbolleiste abzusuchen. Außerdem macht das Menü jeden Blocktyp genau in dem Moment auffindbar, in dem er gebraucht wird.',
    userExperience:
      'Ein getippter Schrägstrich öffnet direkt unter der Zeile mit der Schreibmarke eine kompakte Liste. „/übe“ lässt die Überschriften übrig, Enter macht den Block zur Überschrift, und das Schreiben geht ohne Pause weiter.',
    commonlyUsed: ['Block-Editoren und Notiz-Apps', 'Dokumentations- und Wiki-Werkzeuge', 'Eingabefelder für Chats und Kommentare mit Befehlen', 'Code-Editoren mit Einfügen von Snippets'],
  },
  technical: {
    animationProperties: ['opacity und transform: translateY() für den umgewandelten Block', 'opacity für das Einblenden des Menüs'],
    implementationTechniques: [
      'Den Auslöser erkennen, indem der Text des fokussierten Blocks mit /^\\/(\\S*)$/ abgeglichen wird',
      'Das Menü als role="listbox" mit Zeilen mit role="option"; der DOM-Fokus bleibt im Textfeld',
      'aria-activedescendant, aria-expanded und aria-controls am Feld, mit role="combobox", solange es ein Popup steuert',
      'Filtern nach Beschriftung und Schlüsselwörtern mit hervorgehobenen Treffern',
      'Das Menü per absoluter Positionierung am Block verankern und nach oben klappen, wenn darunter kein Platz ist',
      'mousedown auf dem Menü verhindern, damit eine Auswahl mit dem Zeiger das Feld nie den Fokus verlieren lässt',
      'Umwandeln des Blocks mit der Web Animations API für einen kurzen Übergang aus Deckkraft und Verschiebung',
    ],
    suggestedTiming: 'Das Menü sollte sofort erscheinen. Ein umgewandelter Block kann über 150 – 250 ms einblenden und sich setzen.',
    suggestedEasing: 'ease-out (zum Beispiel cubic-bezier(0.22, 1, 0.36, 1)) für die Umwandlung; das Filtern selbst geschieht sofort.',
    performance: [
      'Eine Handvoll Befehle zu filtern ist trivial; nur entprellen, wenn die Befehle von einem Server kommen.',
      'Das Menü einmal pro Änderung aus offsetTop und offsetHeight des Blocks positionieren, statt bei jedem Tastendruck zu messen.',
      'Nur opacity und transform animieren; die Höhe der umgebenden Blöcke nicht animieren.',
    ],
    accessibility: [
      'Den echten Fokus im Textfeld lassen und aria-activedescendant verwenden; den Fokus nicht ins Menü verschieben.',
      'Esc muss das Menü schließen, ohne den getippten Text zu löschen.',
      'Die Anzahl der verfügbaren Blöcke und das Ergebnis einer Umwandlung in einer höflichen Live-Region ansagen.',
      'Eine Alternative für die Maus anbieten (eine Symbolleiste oder einen Plus-Button) für alle, die das Slash-Kürzel nicht kennen.',
      'Sicherstellen, dass die markierte Option sichtbar ist und nicht allein über Farbe vermittelt wird (Hintergrund plus aria-selected).',
    ],
    compatibility: [
      'Rich-Text-Editoren mit contenteditable brauchen eine eigene Behandlung von Schreibmarke und Auswahl; diese Demo verwendet einfache Inputs und umgeht damit diese Unterschiede zwischen Browsern.',
    ],
  },
  bestPractices: {
    whenToUse: ['Editoren mit mehreren Blocktypen oder Befehlen', 'Schreibabläufe, die per Tastatur gesteuert werden', 'Werkzeuge, in denen die Auffindbarkeit von Blocktypen wichtig ist'],
    whenNotToUse: ['Einfache Kommentarfelder ohne Blocktypen', 'Einfache Textfelder, in denen „/“ ein normales Zeichen ist, etwa bei Pfaden oder Datumsangaben'],
    recommendedBehavior: [
      'Nur öffnen, wenn „/“ am Anfang eines Blocks (oder nach einem Leerzeichen) getippt wird, damit normaler Text nicht unterbrochen wird',
      'Standardmäßig den ersten Treffer markieren, damit Enter sofort funktioniert',
      'Bei Esc schließen, bei einem Leerzeichen ohne Treffer und wenn die Schreibmarke den Block verlässt',
      'Kurze Beschreibungen und das Markdown-Kürzel als Hinweis zeigen',
      'Dieselben Aktionen über eine Symbolleiste anbieten',
    ],
    commonMistakes: [
      'Den Fokus ins Menü ziehen, sodass das Tippen stoppt',
      'Den getippten Text bei Esc löschen',
      'Das Menü bei jedem „/“ mitten im Satz öffnen',
      'Kein leerer Zustand, wenn nichts passt',
      'Den Block ohne jeden visuellen Hinweis umwandeln',
    ],
    mobile: ['Einen sichtbaren Button anbieten, der „/“ einfügt oder dasselbe Menü öffnet, weil viele Bildschirmtastaturen den Schrägstrich hinter einer Ebene verstecken.', 'Zeilen auf Touch-Geräten mindestens 44 px hoch halten.'],
    reducedMotion: 'Der umgewandelte Block ändert sich nur mit einer kurzen Änderung der Deckkraft (ohne Bewegung), und das Menü erscheint ohne Einblenden. Der neue Blocktyp ist außerdem an seiner Gestaltung erkennbar und wird assistiven Technologien angesagt.',
  },
  useCases: [
    { context: 'Notizen', example: 'Beim Schreiben eine Zeile in eine Überschrift, ein To-do oder ein Zitat umwandeln.' },
    { context: 'Dokumentationswerkzeuge', example: 'Hinweisboxen, Tabellen und Codeblöcke per Tastatur einfügen.' },
    { context: 'Projektmanagement', example: 'Aufgaben und Erwähnungen aus einem Kommentarfeld einfügen.' },
  ],
  interpretationNote:
    '„Slash Command Menu“ (auch „Slash-Menü“ oder „Blockmenü“) ist ein verbreiteter Produktbegriff, kein Standard. Die Demo nutzt ein Tastaturmodell im Stil einer Combobox: Das Feld behält den Fokus, und das Menü ist eine Listbox, die über aria-activedescendant gesteuert wird.',
}

function implementation(_config: SlashCommandMenuConfig): ReturnType<DocsTranslation<SlashCommandMenuConfig>['implementation']> {
  return {
    react: {
      explanation: 'Ein Blockfeld, das ein Listbox-Menü öffnet, wenn sein Text ein begonnener Slash-Befehl ist. Der Fokus bleibt im Input.',
      notes: [
        'Die Demo hält ein Array von Blöcken im State; das Umwandeln eines Blocks ändert seinen Typ und leert den Slash-Text. Das Umwandeln in eine Trennlinie fügt außerdem einen leeren Absatz dahinter ein.',
        'In einem Editor mit contenteditable den Text vor der Schreibmarke lesen statt des ganzen Werts.',
      ],
    },
  }
}

function prompt(config: SlashCommandMenuConfig): string {
  return `Baue ein Slash Command Menu für einen Block-Editor in React und TypeScript.

Der Editor hat einige Blöcke (Überschrift, Absätze, To-do-Einträge), jeder mit einem Text-Input. Entspricht der Text des fokussierten Blocks einem "/" gefolgt von Zeichen ohne Leerzeichen, öffne ein Inline-Menü, das unter diesem Block verankert ist (absolut positioniert innerhalb des Editors, nach oben geklappt, wenn es nicht passen würde). Der Text nach dem Schrägstrich filtert die Befehle nach Beschriftung und Schlüsselwörtern und hebt die passenden Zeichen hervor.

Befehle (jeweils mit einem Lucide-Icon${config.showDescriptions ? ', einer kurzen Beschreibung' : ''}${config.showHints ? ' und dem Markdown-Kürzel als Hinweis' : ''}): Text, Überschrift 1, Überschrift 2, To-do-Liste, Aufzählung, Zitat, Code, Trennlinie.

Tastatur: Der Fokus bleibt im Text-Input. ArrowDown und ArrowUp verschieben den markierten Befehl (mit Umlauf), Enter oder Tab wandelt den Block um, Esc schließt das Menü und behält den getippten Text. Ein Leerzeichen nach dem Suchbegriff beendet den Befehl. Einen Zustand „Keine Ergebnisse“ zeigen, wenn nichts passt. Eine Auswahl mit dem Zeiger darf dem Input nicht den Fokus nehmen (mousedown auf dem Menü verhindern).

Barrierefreiheit: Der Input hat role="combobox" mit aria-autocomplete="list", aria-expanded, aria-controls und aria-activedescendant; das Menü ist role="listbox" mit Zeilen mit role="option" und aria-selected an der markierten Zeile. IDs mit einem Helfer für eindeutige IDs erzeugen. Die Anzahl der verfügbaren Blöcke und das Ergebnis der Umwandlung in einer höflichen Live-Region ansagen. Zusätzlich eine Symbolleiste als Alternative für Mausnutzer anbieten.

Umwandlung: den Text „/Suchbegriff“ ersetzen, den Blocktyp ändern und einen kurzen Übergang am Block abspielen (${config.transition} ms, Deckkraft von 0,35 und translateY(4px) zur Ruhelage, ease-out; bei prefers-reduced-motion nur die Deckkraft). Die Wahl von Trennlinie macht den Block zu einer horizontalen Linie und fokussiert einen neuen leeren Absatz dahinter.

Gestaltung: ein ruhiger, minimalistischer Editor auf einer Kartenfläche, große Überschriften, ein dezenter Hintergrund für den fokussierten Block, ein Popover mit abgerundeten Ecken und weichem Schatten, Icon-Kacheln von 28 – 32 px und eine deutlich markierte Zeile. Design-Tokens verwenden und den Kontrast bei 4,5:1 oder besser halten.`
}

export { documentation, implementation, prompt }
