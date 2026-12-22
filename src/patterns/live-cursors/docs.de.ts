import type { DocsTranslation } from '@/registry/localize'
import type { LiveCursorsConfig } from './index'

const documentation: DocsTranslation<LiveCursorsConfig>['documentation'] = {
  overview: {
    whatItIs:
      'Live Cursors (auch Multiplayer-Zeiger genannt) zeigen, wohin die anderen Personen auf einer gemeinsamen Arbeitsfläche gerade zeigen. Jede mitwirkende Person erhält einen farbigen Zeiger mit Namensbeschriftung, meist zusammen mit Präsenz-Avataren oben und einer Umrandung um das, was sie ausgewählt hat.',
    howItWorks:
      'Jeder Client sendet seine Zeigerposition einige Male pro Sekunde an einen Echtzeitkanal, normalisiert auf die Arbeitsfläche (0 – 1 auf beiden Achsen), sodass die Position auf jeder Bildschirmgröße dasselbe bedeutet. Empfänger zeichnen die rohen Messwerte nicht: Sie behandeln jede Nachricht als neues Ziel und bewegen den Zeiger mit einer Feder oder exponentieller Glättung darauf zu, was die Lücken zwischen den Nachrichten verbirgt. Sendet eine Person nichts mehr, blendet ihr Zeiger nach kurzer Inaktivität aus. Auswahlen kommen als eigene Präsenzdaten an und werden als Umrandung in der Farbe der Person gezeichnet.',
    trigger: 'Zeigerbewegung einer anderen Person, als Präsenz-Updates in Echtzeit übertragen; Änderungen der Auswahl; eine Person tritt bei oder wird inaktiv.',
    whyUseful:
      'Zu sehen, wohin andere schauen und zeigen, macht gemeinsame Arbeit unmittelbar: Personen vermeiden es, dasselbe zu bearbeiten, können sich auf „dieses hier“ beziehen und verstehen ohne Chatnachricht, wer aktiv ist.',
    userExperience:
      'Die Zeiger anderer Personen bewegen sich über das Board, wie es ihre eigenen Zeiger täten, beschriftet und eingefärbt, sodass jeder Person leicht zu folgen ist, und verschwinden unauffällig, wenn sie sich nicht mehr bewegen.',
    commonlyUsed: ['Whiteboards und Design-Tools', 'Kollaborative Dokumente und Tabellenkalkulationen', 'Gemeinsame Prototypen und Review-Sitzungen', 'Multiplayer-Editoren und Arbeitsflächen'],
  },
  technical: {
    animationProperties: ['transform: translate3d()', 'opacity (Erscheinen und Ausblenden bei Inaktivität)', 'outline-color (Auswahl)'],
    implementationTechniques: [
      'Normalisierte Koordinaten senden (x / Breite, y / Höhe), auf ein festes Intervall gedrosselt, und nichts senden, solange der Zeiger stillsteht',
      'Empfangene Positionen als Ziele behandeln und mit einer kritisch gedämpften Feder oder exponentieller Glättung darauf zu interpolieren',
      'Die Animations-Frame-Schleife nur laufen lassen, solange sich ein Zeiger noch bewegt; sie anhalten, sobald alle Zeiger zur Ruhe gekommen sind',
      'Springen statt animieren, wenn ein Zeiger zum ersten Mal erscheint oder aus der Inaktivität zurückkehrt, damit er nicht quer über die Arbeitsfläche fliegt',
      'Einen Zeiger nach kurzer Zeit ohne Updates ausblenden und ihn entfernen, wenn die Person geht',
      'Auswahlen als Umrandungen in der Farbe der Person zeichnen, beschriftet mit ihrem Namen',
    ],
    suggestedTiming: 'Updates alle 50 – 150 ms senden; Zeitkonstante der Glättung etwa gleich einem Update-Intervall (etwa 80 – 150 ms); Ausblenden bei Inaktivität nach 1 – 3 s mit einem opacity-Übergang von 150 – 300 ms.',
    suggestedEasing: 'Eine kritisch gedämpfte Feder oder exponentielle Glättung (kein Überschwingen); Überschwingen lässt einen entfernten Zeiger aussehen, als würde er federn.',
    performance: [
      'Das Senden drosseln: Pointer-Events feuern weit häufiger, als ein Kanal übertragen sollte.',
      'Zeiger per transform auf dem Compositor bewegen; keine Animation von left/top.',
      'Transforms direkt in die Elemente schreiben, statt die Komponente bei jeder Nachricht neu zu rendern.',
      'Die Frame-Schleife ruhen lassen, wenn sich nichts bewegt.',
    ],
    accessibility: [
      'Zeiger sind ein zusätzlicher Hinweis auf die Anwesenheit anderer: sie vor assistiven Technologien verbergen (aria-hidden) und die wichtigen Fakten, etwa wer anwesend ist und wer was ausgewählt hat, als Text bereitstellen.',
      'Nicht jede Zeigerbewegung oder Auswahl über eine Live-Region ansagen; nur bedeutsame Ereignisse ansagen, etwa wenn jemand beitritt, und dabei polite verwenden.',
      'Personen über Name und Form ebenso wie über Farbe erkennbar machen; die Namensbeschriftung und die Beschriftung der Umrandung tragen dieselbe Information wie die Farbe.',
      'Entfernte Zeiger dürfen den Zeiger der lokalen Person nie blockieren: pointer-events: none verwenden.',
      'Bei prefers-reduced-motion: reduce die Positionsupdates beibehalten (sie sind Information), aber die Glättung verkürzen und für Erscheinen und Ausblenden nur opacity-Übergänge verwenden.',
    ],
  },
  bestPractices: {
    whenToUse: ['Gemeinsame Arbeitsflächen, auf denen die Position zählt (Whiteboards, Design-Dateien, Karten)', 'Reviews und gemeinsame Bearbeitung in Echtzeit', 'Jede Fläche, auf der es Personen hilft, den Fokus der anderen zu sehen'],
    whenNotToUse: ['Einzelnutzer-Tools oder asynchrone Zusammenarbeit', 'Dichte Texteditoren, in denen ein Zeiger pro Person Inhalte verdecken würde (stattdessen eine Einfügemarke mit Namensfähnchen erwägen)', 'Kontexte, in denen Anwesenheit privat oder sensibel ist'],
    recommendedBehavior: [
      'Koordinaten normalisieren, damit Zeiger über Fenstergrößen und Zoomstufen hinweg übereinstimmen (oder Koordinaten im Raum der Arbeitsfläche senden und umrechnen).',
      'Zwischen Nachrichten glätten und die Latenz in eigenen Tests mit gedrosselter Verbindung sichtbar halten.',
      'Jeder Person eine gleichbleibende Farbe und eine kurze Namensbeschriftung geben.',
      'Inaktive Zeiger ausblenden und gegangene Personen zügig entfernen.',
      'Mit Avataren zeigen, wer anwesend ist, damit ein ausgeblendeter Zeiger nicht wie eine fehlende Person wirkt.',
    ],
    commonMistakes: [
      'Rohe Messwerte zeichnen, wodurch entfernte Zeiger springen und ruckeln',
      'Jedes pointermove-Event senden',
      'Absolute Pixelkoordinaten verwenden, die sich zwischen Bildschirmen unterscheiden',
      'Einen veralteten Zeiger auf dem Bildschirm lassen, nachdem die Person aufgehört hat oder gegangen ist',
      'Zeiger Pointer-Events abfangen lassen',
      'Zeigeraktivität fortlaufend für Screenreader-Nutzer ansagen',
    ],
    mobile: ['Touch hat keinen schwebenden Zeiger: einen Zeiger nur zeigen, solange ein Finger aufliegt, oder in Apps, die es brauchen, stattdessen den Bereich zeigen, den jemand gerade ansieht. Beschriftungen klein und aus dem Weg des Daumens halten.'],
    reducedMotion: 'Positionen weiter aktualisieren (sie tragen Information), aber eine kürzere Glättungszeit und kein Nachfedern verwenden und Zeiger nur mit einer kurzen opacity-Änderung ein- und ausblenden.',
  },
  useCases: [
    { context: 'Whiteboard', example: 'Teammitglieder verschieben Notizen und zeigen beim Sprechen auf Ideen.' },
    { context: 'Design-Review', example: 'Der Zeiger einer prüfenden Person zeigt, auf welche Ebene sich ein Kommentar bezieht.' },
    { context: 'Dokumenteditor', example: 'Fähnchen der Mitwirkenden zeigen, wer wo schreibt.' },
  ],
  interpretationNote:
    '„Live Cursors“ ist die gängige Produktbezeichnung; viele Tools nennen dasselbe „Multiplayer Cursors“ oder „Presence Cursors“. Das Pattern ist die Kombination aus normalisierten Positionen, Interpolation, Beschriftungen und dem Umgang mit Inaktivität, keine bestimmte Bibliothek.',
}

function implementation(_config: LiveCursorsConfig): ReturnType<DocsTranslation<LiveCursorsConfig>['implementation']> {
  return {
    typescript: {
      explanation: 'Gedrosseltes, normalisiertes Senden und ein Empfänger, der zur jeweils neuesten Position hin interpoliert. Die Frame-Schleife ruht, wenn sich nichts bewegt.',
      notes: ['`channel` steht für einen beliebigen Echtzeit-Transport (WebSocket, ein Präsenzdienst): die Deklaration durch den eigenen ersetzen.', 'An jedem Zeiger die Custom Property --person für seine Farbe setzen und sein Element samt Eintrag in der Map entfernen, wenn die Person geht.'],
    },
    css: {
      explanation: 'Zeiger, Namensbeschriftung und Umrandung der Auswahl. Pointer-Events sind deaktiviert, damit entfernte Zeiger die lokale Person nie blockieren.',
    },
    react: {
      explanation: 'Eine Darstellungskomponente, die Zeiger anhand normalisierter Präsenzdaten positioniert.',
    },
  }
}

function prompt(config: LiveCursorsConfig): string {
  const { updateInterval, interpolate, smoothing } = config
  return `Implementiere „Live Cursors“ (Multiplayer-Zeiger) für eine gemeinsame Whiteboard-Arbeitsfläche.

Verhalten
- Jede entfernte mitwirkende Person hat einen farbigen Zeiger mit Namensbeschriftung (ein kleines pillenförmiges Etikett in einer Abtönung ihrer Farbe mit einem Rahmen von 1 px) und einen passenden Avatar in einer Präsenzzeile oben am Board.
- Jeder Client sendet seine Zeigerposition höchstens alle ${updateInterval} ms, normalisiert auf die Arbeitsfläche (x / Breite, y / Höhe, jeweils 0 – 1), und sendet nichts, solange der Zeiger stillsteht.
- ${interpolate ? `Empfänger behandeln jede Nachricht als Ziel und interpolieren mit exponentieller Glättung oder einer kritisch gedämpften Feder darauf zu (Zeitkonstante etwa ${smoothing} ms, kein Überschwingen), sodass der Zeiger zwischen den Nachrichten gleitet.` : 'Empfänger zeichnen die rohen Positionen so, wie sie eintreffen (keine Interpolation), sodass der Zeiger im Takt des Netzwerks springt. Weise darauf hin, dass dies die einfache Variante ist.'}
- Ein Zeiger, der zum ersten Mal erscheint oder nach Inaktivität zurückkehrt, springt an seine Position, statt quer über das Board zu animieren.
- Hat eine mitwirkende Person etwa 1,5 s lang nichts gesendet, blendet ihr Zeiger aus (opacity, etwa 300 ms) und der Avatar wird abgedunkelt. Eine ausgewählte Notiz zeigt eine Umrandung von 2 px in der Farbe der Person mit einer kleinen Beschriftung „Auswahl: <Name>“.
- Zeiger verwenden transform auf dem Compositor, pointer-events: none und aria-hidden. Die Animations-Frame-Schleife läuft nur, solange sich ein Zeiger noch bewegt.

Barrierefreiheit
- Als Text bereitstellen, wer anwesend ist und wer was ausgewählt hat (Präsenzliste mit zugänglichen Namen); nicht jede Zeigerbewegung ansagen.
- Namensbeschriftungen und Umrandungen kennzeichnen Personen zusätzlich zur Farbe.
- Bei prefers-reduced-motion: reduce die Positionsupdates beibehalten, die Glättung verkürzen und nur mit opacity ausblenden.

Ergebnis: Entfernte Personen wirken anwesend und sind leicht zu verfolgen, ohne die lokale Person abzulenken oder zu blockieren.`
}

export { documentation, implementation, prompt }
