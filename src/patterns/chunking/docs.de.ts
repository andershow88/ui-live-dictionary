import type { DocsTranslation } from '@/registry/localize'
import type { ChunkingConfig } from './index'

/** The group sizes of each example string (as in docs.ts). */
const GROUPS: Record<string, string> = { licence: '4-4-4-4-4', phone: '3-3-4', reference: '4-4-4' }

const documentation: DocsTranslation<ChunkingConfig>['documentation'] = {
  overview: {
    whatItIs:
      'Chunking ist ein Prozess, bei dem einzelne Teile einer Informationsmenge zerlegt und dann zu einem sinnvollen Ganzen gruppiert werden (so die Definition von Laws of UX). In Oberflächen bedeutet es, Inhalte in visuell klar getrennte Gruppen mit einer deutlichen Hierarchie zu gliedern, damit man sie überfliegen kann.',
    howItWorks:
      'Drei Veranschaulichungen. Erstens lange Zeichenketten (ein Lizenzschlüssel, eine Telefonnummer, eine Kontoreferenz; alle Werte sind erfunden), am Stück und gruppiert. Zweitens ein Eingabefeld, das sich beim Tippen in Gruppen umformatiert: Es zählt, wie viele signifikante Zeichen vor der Einfügemarke stehen, formatiert neu und setzt die Einfügemarke hinter dieselbe Anzahl von Zeichen, sodass sie beim Bearbeiten in der Mitte nicht ans Ende springt. Beim Kopieren einer Auswahl landen nur die signifikanten Zeichen in der Zwischenablage. Drittens dieselben Fakten als ein Absatz und als Abschnitte mit Überschriften und Aufzählungen. Die Demo veranschaulicht das Prinzip; sie misst nichts.',
    trigger: 'In das Feld tippen oder einfügen, eine Auswahl kopieren und die Inhaltsansicht umschalten.',
    whyUseful:
      'Gruppierung macht aus einer langen Folge von Zeichen oder Text Teile, die sich leichter lesen, vergleichen, vorlesen und überfliegen lassen. Laws of UX nennt das Überfliegen von Inhalten und das Verstehen von Zusammenhängen als Vorteile.',
    userExperience:
      'Ein Schlüssel, der als vier Vierergruppen angezeigt wird, lässt sich leicht vorlesen und prüfen, und eine Überschrift mit kurzen Listen lässt Menschen direkt zu dem springen, weswegen sie gekommen sind.',
    commonlyUsed: ['Lizenzschlüssel und Codes', 'Telefon- und kartenähnliche Nummern', 'Konto- und Referenznummern', 'Lange Hilfetexte', 'Einstellungen und Dashboards'],
  },
  technical: {
    animationProperties: ['Keine: Die Struktur ist statisch'],
    implementationTechniques: [
      'Formatieren als reine Funktion: die Eingabe auf signifikante Zeichen bereinigen und dann mit einem Trennzeichen in Gruppen teilen',
      'Erhalt der Einfügemarke: die signifikanten Zeichen vor der Einfügemarke im geänderten Wert zählen, neu formatieren und nach dem Rendern setSelectionRange() aufrufen',
      'Rücktaste über einem Trennzeichen: inputType "deleteContentBackward" bei unverändertem signifikantem Wert erkennen und das Zeichen vor dem Trennzeichen entfernen',
      'Handler für Kopieren und Ausschneiden: clipboardData.setData("text/plain", unformatierte Auswahl) mit preventDefault()',
      'Für Inhaltsabschnitte echte Überschriften und Listen verwenden, keine gestalteten Absätze',
      'Eine Monospace-Schrift oder Tabellenziffern halten die Gruppen bündig',
    ],
    suggestedTiming: 'Nicht anwendbar: Das Formatieren geschieht synchron bei jedem Input-Event.',
    suggestedEasing: 'Nicht anwendbar.',
    performance: ['Eine kurze Zeichenkette pro Tastenanschlag neu zu formatieren ist vernachlässigbar. Die Einfügemarke einmal pro Änderung wiederherstellen, nach dem Rendern.'],
    accessibility: [
      'Die Beschriftung und einen Hinweis beibehalten, der die Gruppierung beschreibt; Nutzer nicht die Trennzeichen eintippen lassen.',
      'Trennzeichen dienen nur der Anzeige: eingefügte Werte mit und ohne sie akzeptieren.',
      'Ein formatiertes Eingabefeld kann Screenreader verwirren, wenn es jedes Trennzeichen ansagt; mit assistiven Technologien testen und den sichtbaren und den tatsächlichen Wert vorhersehbar halten.',
      'Echte Überschriften und Listen verwenden, damit die Struktur auch assistiven Technologien zur Verfügung steht und nicht nur sichtbar ist.',
      'Die Demo gibt keine Garantie für Konformität.',
    ],
    compatibility: [
      'setSelectionRange() funktioniert bei Texteingaben; bei type="number" oder type="email" greift es nicht, daher für formatierte Werte type="text" mit inputmode verwenden. clipboardData in Copy-Events wird für text/plain unterstützt; für Kopieren per Button die asynchrone Clipboard API per Feature-Erkennung prüfen.',
    ],
  },
  bestPractices: {
    whenToUse: ['Kennungen und Codes, die Menschen lesen, vergleichen oder diktieren müssen', 'Lange Texte, die mehrere Themen mischen', 'Dichte Oberflächen, die sichtbare Struktur brauchen'],
    whenNotToUse: [
      'Werte, deren Gruppierung je nach Land oder Herausgeber abweicht und sich nicht zuverlässig erkennen lässt',
      'Inhalte, die wirklich durchgehender Fließtext sind',
      'Wo eine starre Maske gültige Eingaben blockieren würde',
    ],
    recommendedBehavior: [
      'So gruppieren, wie Menschen den Wert ohnehin lesen (zum Beispiel vier Zeichen)',
      'Die Einfügemarke erhalten und Bearbeiten an jeder Stelle erlauben',
      'Eingefügte Werte mit und ohne Trennzeichen akzeptieren',
      'Den unformatierten Wert kopieren und absenden, sofern das Format keine Bedeutung trägt',
      'Inhaltsabschnitten Überschriften und Hierarchie geben',
    ],
    commonMistakes: [
      'Die Einfügemarke bei jedem Tastenanschlag ans Ende setzen',
      'Nutzer zwingen, das Trennzeichen einzutippen',
      'Formatierte Werte absenden, die das Backend nicht erwartet',
      'Die „magische Zahl Sieben“ als Rechtfertigung für willkürliche Grenzen nutzen; Laws of UX weist darauf hin, dass die Gedächtniskapazität zwischen Menschen und Kontexten variiert',
    ],
    mobile: ['inputmode="numeric" für reine Ziffernwerte verwenden, damit die passende Tastatur erscheint, und prüfen, dass der Formatierer mit Autofill und Einfügen zusammenarbeitet.'],
    reducedMotion: 'Diese Demo enthält keine Bewegung, daher ist keine Alternative für reduzierte Bewegung nötig.',
  },
  useCases: [
    { context: 'Softwarelizenzen', example: 'Ein Lizenzschlüssel, eingegeben als fünf Gruppen zu je vier Zeichen.' },
    { context: 'Kontaktformulare', example: 'Eine Telefonnummer, die beim Tippen in Gruppen formatiert wird.' },
    { context: 'Hilfe-Center', example: 'Richtlinien, aufgeteilt in Abschnitte mit Überschriften und kurzen Listen.' },
  ],
  interpretationNote:
    'Chunking und Miller’s Law sind auf Laws of UX miteinander verknüpft: Der Begriff „Chunking“ stammt aus George A. Millers Aufsatz von 1956, und die Seite zu Miller’s Law beschreibt, dass das Arbeitsgedächtnis etwa sieben (plus oder minus zwei) Elemente hält, warnt aber davor, mit dieser Zahl Grenzen in der Gestaltung zu rechtfertigen. Diese Seite stützt sich auf keine bestimmte Zahl; alle gezeigten Werte sind illustrativ und erfunden.',
}

function implementation(config: ChunkingConfig): ReturnType<DocsTranslation<ChunkingConfig>['implementation']> {
  const sep = config.separator === 'space' ? ' ' : '-'
  const groups = GROUPS[config.format] ?? GROUPS.licence
  return {
    ts: {
      explanation: `Reine Hilfsfunktionen für die Formatierung und die Einfügemarke, für die Gruppen ${groups}, verbunden durch „${sep}“.`,
    },
    react: {
      explanation: 'Ein Eingabefeld, das beim Umformatieren die Einfügemarke behält und beim Kopieren und Ausschneiden die Trennzeichen weglässt.',
      notes: ['clean(value) absenden, nicht die formatierte Zeichenkette, sofern das Format nicht Teil der Daten ist.'],
    },
  }
}

function prompt(config: ChunkingConfig): string {
  const sep = config.separator === 'space' ? 'ein Leerzeichen' : 'einen Bindestrich'
  return `Baue eine Veranschaulichung von Chunking in React und TypeScript, so wie Laws of UX es beschreibt: Informationen in Teile zerlegen und zu einem sinnvollen Ganzen gruppieren.

Teil 1: ein langer illustrativer Wert (${config.format}, gruppiert als ${GROUPS[config.format] ?? GROUPS.licence}, getrennt durch ${sep}; verwende offensichtlich erfundene Werte, niemals echte Kontonummern), am Stück und gruppiert in Monospace-Schrift angezeigt, mit einer Formatauswahl (Lizenzschlüssel, Telefon, Referenz).

Teil 2: ein Texteingabefeld mit sichtbarer Beschriftung und einem Hinweis, das sich beim Tippen in Gruppen formatiert. Erhalte die Einfügemarke: Zähle die signifikanten Zeichen vor der Einfügemarke, formatiere neu und stelle sie nach dem Rendern mit setSelectionRange() wieder her, damit die Einfügemarke beim Bearbeiten in der Mitte nicht springt. Die Rücktaste über einem Trennzeichen entfernt das vorherige Zeichen. Eingefügte Werte werden mit und ohne Trennzeichen akzeptiert. Beim Kopieren einer Auswahl landet nur der unformatierte Wert in der Zwischenablage (Copy-Handler mit clipboardData.setData), und ein Button „Wert kopieren“ zeigt, was kopiert wurde.

Teil 3: eine Versand- und Rückgaberichtlinie als ein Textblock und als Abschnitte mit Überschriften und kurzen Aufzählungen (dieselben Fakten), umschaltbar, anfangs ${config.content === 'wall' ? 'als ein Block' : 'gegliedert'}.

Behaupte keine Prozentwerte oder Studienergebnisse; erwähne wie Laws of UX, dass der Begriff aus George A. Millers Aufsatz von 1956 stammt, und kennzeichne die Seite als Veranschaulichung, nicht als Messung. Verwende echte Überschriften und Listen, sichtbaren Fokus, Design-Tokens und keine Animation.`
}

export { documentation, implementation, prompt }
