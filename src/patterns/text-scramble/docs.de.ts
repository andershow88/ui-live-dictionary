import type { DocsTranslation } from '@/registry/localize'
import { CHARSETS } from './scramble'
import type { TextScrambleConfig } from './index'

const documentation: DocsTranslation<TextScrambleConfig>['documentation'] = {
  overview: {
    whatItIs:
      'Der Text-Scramble-Effekt (auch Text Decode oder Decrypt Text genannt) zeigt eine Nachricht als zufällige Zeichen, die nacheinander zum endgültigen, lesbaren Text einrasten.',
    howItWorks:
      'Die Animation ist eine reine Funktion der Zeit. Für jedes Zeichen wird aus seiner Position in der Reihenfolge der Auflösung (von links nach rechts, von rechts nach links, von der Mitte nach außen oder eine zufällige Reihenfolge mit Seed) ein Einrastzeitpunkt berechnet. Vor diesem Zeitpunkt zeigt das Zeichen eine Glyphe, die ein Hash mit Seed aus seinem Index und der aktuellen Frame-Nummer auswählt; danach zeigt es seinen echten Buchstaben. Weil die Glyphen aus einem Generator mit Seed statt aus Math.random() stammen, erzeugt dieselbe Eingabe immer dieselben Frames; dadurch ist der Effekt wiederholbar, testbar und lässt sich vor- und zurückspulen.',
    trigger: 'Eine Nachricht erscheint, ändert sich oder scrollt in den sichtbaren Bereich.',
    whyUseful:
      'Der Effekt gibt wichtigem Text einen kurzen Moment des Ankommens und deutet Verarbeitung, Dekodierung oder einen technischen Ton an. Ein kurzes Verwürfeln lenkt den Blick auf die Stelle, an der sich Inhalt geändert hat.',
    userExperience: 'Der Text flackert wie entschlüsselte Ausgabe an seinen Platz. Die ersten Zeichen sind bereits lesbar, während spätere noch wechseln.',
    commonlyUsed: ['Hero-Überschriften und Landingpages', 'Statusmeldungen in Entwicklerwerkzeugen', 'Spiele- und Sci-Fi-Oberflächen', 'Abschnittstitel, die beim Scrollen erscheinen'],
  },
  technical: {
    animationProperties: ['Textinhalt (Spans pro Zeichen)', 'color (nicht aufgelöste gegenüber aufgelösten Zeichen)'],
    implementationTechniques: [
      'Ein deterministischer Hash (zum Beispiel einige Ganzzahlmultiplikationen) aus Seed, Zeichenindex und Frame-Nummer wählt die Glyphe – kein Math.random().',
      'Ein Einrastzeitpunkt pro Zeichen: Rang × Staffelung + Dauer.',
      'Leerzeichen werden nie verwürfelt, damit Wortformen und Zeilenumbrüche stabil bleiben.',
      'Monospace-Glyphen (oder Zellen mit fester Breite) verhindern, dass sich das Layout verschiebt, während die Glyphen wechseln.',
      'Das Rendern als Funktion der verstrichenen Zeit macht den Effekt spulbar und unabhängig von der Bildrate.',
    ],
    suggestedTiming:
      '400 – 900 ms Verwürfeln pro Zeichen mit einer Staffelung von 20 – 60 ms. Die Gesamtzeit wächst mit der Länge des Textes, daher verwürfelten Text kurz halten (wenige Wörter).',
    suggestedEasing: 'Linear in der Zeit; das wahrgenommene Tempo entsteht durch die Staffelung und das Intervall der Glyphenwechsel (30 – 70 ms).',
    performance: [
      'Nur den Text der betroffenen Elemente aktualisieren; nicht pro Frame große Bäume neu rendern.',
      'Den Effekt auf kurze Zeichenketten beschränken; lange Absätze machen die Animation lang und schwer lesbar.',
      'Die Animationsschleife beenden, sobald das letzte Zeichen eingerastet ist.',
    ],
    accessibility: [
      'Den echten Text in aria-label (mit role="img") oder in ein visuell verstecktes Element legen und die verwürfelten Glyphen mit aria-hidden markieren, damit Screenreader nie zufällige Zeichen ansagen.',
      'Schnell wechselnde Zeichen können für Menschen mit kognitiven oder visuellen Einschränkungen schwierig sein; den Effekt kurz und optional halten.',
      'prefers-reduced-motion respektieren: den endgültigen Text sofort rendern.',
      'Keine Inhalte verwürfeln, die schnell gelesen werden müssen oder auf die schnell reagiert werden muss, etwa Fehlermeldungen oder Formularbeschriftungen.',
    ],
  },
  bestPractices: {
    whenToUse: ['Kurze Überschriften, Beschriftungen oder Statusmeldungen', 'Momente des Ankommens, die von Betonung profitieren', 'Produkte mit technischem oder verspieltem Ton'],
    whenNotToUse: [
      'Fließtext, lange Nachrichten oder kritische Informationen',
      'Inhalte, die sich häufig aktualisieren',
      'Oberflächen für Zielgruppen, die empfindlich auf Flackern oder Ablenkung reagieren',
    ],
    recommendedBehavior: [
      'Einen Zufallsgenerator mit Seed verwenden',
      'Die Gesamtdauer unter etwa zwei Sekunden halten',
      'In natürlicher Leserichtung auflösen, sofern nicht der Effekt selbst im Mittelpunkt steht',
      'Den endgültigen Text assistiven Technologien von Anfang an bereitstellen',
    ],
    commonMistakes: [
      'Eine Proportionalschrift verwenden, sodass der Text beim Verwürfeln seine Breite ändert',
      'Leerzeichen verwürfeln, wodurch Zeilen neu umbrechen',
      'In jedem Frame Math.random() aufrufen, wodurch der Effekt nicht testbar ist',
      'Die verwürfelten Glyphen im Accessibility Tree lassen',
    ],
    mobile: ['Den Text kurz halten, damit sich die ganze Nachricht schnell auflöst; lange Zeichenketten brauchen spürbar länger, weil sich die Staffelung aufsummiert.'],
    reducedMotion: 'Den endgültigen Text sofort anzeigen. Diese Demo rendert den dekodierten Text ohne Verwürfeln, wenn reduzierte Bewegung angefordert wird.',
  },
  useCases: [
    { context: 'Entwickler-Dashboard', example: 'Eine Statuszeile zum Deployment wird dekodiert, wenn ein Build abgeschlossen ist.' },
    { context: 'Marketing-Website', example: 'Die Hero-Überschrift löst sich auf, wenn die Seite lädt.' },
    { context: 'Sicherheitsprodukt', example: 'Ein Wiederherstellungsschlüssel oder eine Nachricht erscheint als entschlüsselte Ausgabe.' },
  ],
  interpretationNote:
    '„Text decode“ beschreibt den Effekt aus Sicht der Betrachtenden. Entwickler nennen ihn meist Scramble-, Shuffle- oder Decrypt-Effekt; einen Standardnamen gibt es nicht. Dieser Eintrag verwendet „Text Scramble Effect“, weil das der gängigste Begriff in Bibliotheken und Tutorials ist.',
}

function implementation(_config: TextScrambleConfig): ReturnType<DocsTranslation<TextScrambleConfig>['implementation']> {
  return {
    typescript: {
      explanation: 'Ohne Framework. Der Text ist eine reine Funktion der verstrichenen Zeit; das DOM zeigt nur das Ergebnis.',
      notes: ['scramble(heading, heading.textContent) aufrufen, wenn die Überschrift erscheint; die zurückgegebene Funktion zum Aufräumen aufbewahren.'],
    },
    react: {
      label: 'React-Hook',
      explanation: 'Ein Hook, der die vergangene Zeit für den aktuellen Text liefert; mit der Funktion frame() aus der TypeScript-Version darstellen.',
    },
    css: {
      explanation: 'Glyphen mit fester Breite halten das Layout stabil, während Zeichen wechseln.',
    },
  }
}

function prompt(config: TextScrambleConfig): string {
  const order = {
    'left-to-right': 'von links nach rechts',
    'right-to-left': 'von rechts nach links',
    'center-out': 'von der Mitte nach außen',
    random: 'in einer zufälligen Reihenfolge mit Seed',
  }[config.direction]
  return `Implementiere einen Text-Scramble-Effekt (Text Decode) für kurze Statusmeldungen und Überschriften.

Verhalten: Wenn eine Nachricht erscheint oder sich ändert, zeigt jedes Zeichen außer Leerzeichen zuerst zufällige Glyphen aus dem Zeichensatz ${JSON.stringify(CHARSETS[config.charset])} und rastet dann auf seinem echten Buchstaben ein. Jedes Zeichen wird ${config.duration} ms lang verwürfelt; die Zeichen rasten ${order} ein, mit ${config.stagger} ms zwischen aufeinanderfolgenden Zeichen. Nicht aufgelöste Zeichen wählen alle ${config.cycle} ms eine neue Glyphe und sind in der Akzentfarbe eingefärbt; aufgelöste Zeichen verwenden die normale Textfarbe. Leerzeichen werden nie verwürfelt.

Technik:
- Rendere den Text als reine Funktion der verstrichenen Zeit. Die Glyphen stammen aus einem deterministischen Ganzzahl-Hash aus (Seed ${config.seed}, Zeichenindex, Frame-Nummer) – nie aus Math.random() –, sodass jede Wiedergabe identische Frames erzeugt.
- Verwende eine Monospace-Schrift (oder Zellen mit fester Breite), damit sich das Layout nicht verschiebt, während die Glyphen wechseln.
- Treibe die Animation mit requestAnimationFrame (oder einer gleichwertigen Uhr) an und beende sie, nachdem das letzte Zeichen eingerastet ist.

Barrierefreiheit:
- Stelle den echten Text mit role="img" und aria-label (oder einem visuell versteckten Element) bereit und markiere jede verwürfelte Glyphe mit aria-hidden.
- Zeige bei prefers-reduced-motion: reduce sofort den endgültigen Text.
- Verwende den Effekt nicht für kritische Meldungen oder lange Absätze.

Das Ergebnis soll präzise und technisch wirken, sich schnell auflösen und zum visuellen Stil der Anwendung passen.`
}

export { documentation, implementation, prompt }
