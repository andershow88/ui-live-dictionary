import type { DocsTranslation } from '@/registry/localize'
import type { BottomSheetConfig } from './index'

const documentation: DocsTranslation<BottomSheetConfig>['documentation'] = {
  overview: {
    whatItIs:
      'Ein Bottom Sheet ist eine Fläche am unteren Bildschirmrand, die ergänzende Inhalte enthält, etwa die Ergebnisliste einer Karte. Diese Version hat Raststufen: Ruhehöhen (eingeklappt, halb und ganz offen), zwischen denen sich das Sheet ziehen lässt. Auf Smartphones ist es der vorherrschende Weg, eine Hauptfläche mit einer Liste oder mit Details zu kombinieren.',
    howItWorks:
      'Griff und Kopfzeile bilden eine Ziehzone. Solange ein Zeiger gedrückt ist, folgt die Höhe des Sheets dem Zeiger eins zu eins; jenseits der untersten und der obersten Raststufe dämpft eine Gummiband-Kurve die Bewegung. Beim Loslassen schätzt das Sheet die Geschwindigkeit aus den letzten rund 100 ms der Bewegung, rechnet die Position ein kurzes Stück voraus (ein schnelles Wischen überspringt daher eine Raststufe) und federt in die nächstgelegene Raststufe. Die Deckkraft der Abdunkelung ergibt sich aus derselben Höhe, sodass die Karte dunkler wird, während das Sheet steigt. Die innere Liste scrollt nur auf der obersten Raststufe; darunter gehört der Inhaltsbereich zur Ziehzone. Der Griff ist außerdem ein Button, der reihum durch die Raststufen wechselt, und die Pfeiltasten bewegen zwischen ihnen.',
    trigger: 'Ziehen oder schnelles Wischen an Griff und Kopfzeile; Enter, Leertaste oder die Pfeiltasten auf dem Griff-Button.',
    whyUseful:
      'Im eingeklappten Zustand bleibt die Hauptfläche (die Karte) nutzbar, während weiterer Inhalt angedeutet wird; aufgezogen bekommt die Liste Platz, ohne dass der Bildschirm verlassen wird. Direkte Manipulation lässt das Bedienelement physisch wirken, und Raststufen machen jeden Ruhezustand vorhersehbar.',
    userExperience:
      'Das Sheet klebt am Finger, kommt beim Loslassen in der nächstgelegenen angenehmen Höhe zur Ruhe, und ein schnelles Wischen trägt es bis ganz ans Ende. Wer über das obere Ende hinauszieht, dehnt es, und es kehrt mit einer weichen Feder zurück.',
    commonlyUsed: ['Karten-Apps und Ortssuche', 'Musik- oder Medienplayer mit ausklappbarer Warteschlange', 'Bestellverfolgung und Fahrtdetails', 'Teilen- und Aktions-Sheets auf Touch-Geräten'],
  },
  technical: {
    animationProperties: ['transform: translate3d(0, y, 0) (Sheet)', 'opacity (Abdunkelung, abgeleitet aus der Höhe des Sheets)'],
    implementationTechniques: [
      'Ein Element mit fester voller Höhe, per translateY verschoben; die sichtbare Höhe ist der einzige animierte Wert.',
      'Pointer Events auf Griff und Kopfzeile, mit Pointer Capture erst nach einer kleinen Bewegung (so erreicht ein Tippen weiter den Griff-Button), und touch-action: none auf der Ziehzone, damit der Browser nicht stattdessen scrollt oder zoomt.',
      'Die Geschwindigkeit beim Loslassen aus einem kurzen gleitenden Fenster von Messpunkten (etwa 100 ms), dann Position + Geschwindigkeit × Projektionszeit, um die Raststufe zu wählen.',
      'Gummiband-Effekt außerhalb des Bereichs der Raststufen, zum Beispiel limit × (1 − 1 / (extra × c / limit + 1)).',
      'Eine Feder (Steifigkeit und Dämpfung) von der losgelassenen Position zur Ziel-Raststufe, die mit der Geschwindigkeit beim Loslassen startet, damit die Bewegung nahtlos weiterläuft.',
      'Übergabe des Scrollens: Unterhalb der obersten Raststufe ist der Inhaltsbereich overflow: hidden, auf der obersten overflow-y: auto mit overscroll-behavior: contain.',
      'Ein Griff, der ein echter Button mit Beschriftung ist, und eine Ansage der neuen Höhe über eine Live-Region; Pfeiltasten wechseln zwischen den Raststufen.',
    ],
    suggestedTiming: 'Das Einschwingen dauert mit einer Feder der Steifigkeit 300 und der Dämpfung 30 etwa 250 – 400 ms. Eine Projektion der Geschwindigkeit über 150 – 250 ms ist ein gängiger Ausgangspunkt.',
    suggestedEasing: 'Eine kritisch oder leicht unterkritisch gedämpfte Feder. Ohne Feder-Bibliothek eine abbremsende Kurve wie cubic-bezier(0.22, 1, 0.36, 1) über 300 ms.',
    performance: [
      'Transform und Deckkraft der Abdunkelung während des Ziehens direkt ins DOM schreiben; die Komponente nicht bei jeder Zeigerbewegung neu rendern.',
      'Nur transform und opacity ändern sich, daher wird das Layout während der Geste nicht neu berechnet.',
      'Den Container einmal und bei Größenänderungen messen, nicht in jedem Frame.',
    ],
    accessibility: [
      'Ziehen ist nicht der einzige Weg: Der Griff ist ein Button (mindestens 24 × 24 px) mit zugänglichem Namen, der reihum durch die Raststufen wechselt, und die Pfeiltasten bewegen zwischen ihnen (WCAG: Dragging Movements).',
      'Die neue Höhe nach einer Änderung über eine Live-Region mit aria-live="polite" ansagen.',
      'Das Sheet als beschriftete Region auszeichnen (oder als Dialog, wenn es auf der obersten Raststufe modal ist) und den Fokus hineinsetzen, sobald es modal wird.',
      'Ein scrollbarer Bereich muss per Tastatur erreichbar sein: Er ist fokussierbar, solange er scrollen kann.',
      'Wichtige Bedienelemente nicht hinter dem eingeklappten Zustand verstecken: Der erste sichtbare Bereich muss bedienbar bleiben.',
    ],
    compatibility: [
      'Pointer Events und ResizeObserver sind breit implementiert; wer sehr alte Browser unterstützt, prüft ResizeObserver per Feature-Erkennung und misst ersatzweise beim resize-Ereignis.',
    ],
  },
  bestPractices: {
    whenToUse: [
      'Eine Hauptfläche (Karte, Kamera, Dokument) mit einer zugehörigen Liste oder Details',
      'Mobile Layouts, in die kein Seitenpanel passt',
      'Inhalte, die davon profitieren, angedeutet zu werden, bevor sie aufgezogen werden',
    ],
    whenNotToUse: [
      'Kritische Entscheidungen, die eine Unterbrechung brauchen (einen modalen Dialog verwenden)',
      'Desktop-Layouts mit Platz für ein Seitenpanel',
      'Inhalte, die immer nur ganz geöffnet sind (ein schlichtes modales Sheet ist einfacher)',
      'Navigation, die immer sichtbar bleiben muss',
    ],
    recommendedBehavior: [
      'Zwei oder drei Raststufen anbieten; mehr lassen sich schwer unterscheiden',
      'Im eingeklappten Zustand einen Titel und eine Andeutung des Inhalts zeigen',
      'Das Ziehen an einem sichtbaren Griff und an der Kopfzeile beginnen lassen und unterhalb der obersten Raststufe auch über den Inhalt ziehen lassen',
      'Die Geschwindigkeit beim Loslassen vorausberechnen, damit ein schnelles Wischen eine Raststufe überspringt, und mit einer Feder einrasten',
      'Dieselben Raststufen über einen Button und die Pfeiltasten anbieten',
    ],
    commonMistakes: [
      'Ein Ziehen, das springt oder dem Finger hinterherhinkt, weil das Sheet während des Ziehens mit einer Transition animiert wird',
      'Gleichzeitig den Inhalt scrollen und das Sheet ziehen',
      'Nur nach Position einrasten, sodass sich ein schnelles Wischen über wenige Pixel ignoriert anfühlt',
      'Ein harter Anschlag oben und unten statt Widerstand',
      'Ein Sheet, das sich nur ziehen lässt, ohne Alternative per Tastatur oder Button',
      'Ein Griff kleiner als 24 px oder ohne zugänglichen Namen',
    ],
    mobile: [
      'Auf der obersten Raststufe einen Streifen der Hauptfläche sichtbar lassen, damit klar ist, dass sich das Sheet schließen oder einklappen lässt. Tippziele mindestens 44 px groß halten und die wichtigsten Bedienelemente in Daumenreichweite platzieren.',
    ],
    reducedMotion:
      'Bei reduzierter Bewegung folgt das Sheet dem Zeiger während des Ziehens weiterhin (das ist direkte Manipulation), verzichtet aber auf die Feder: Beim Loslassen, bei einem Druck auf den Button und bei einem Tastendruck springt es ohne Überschwingen und ohne Schwung zur Ziel-Raststufe.',
  },
  useCases: [
    { context: 'Karten und lokale Suche', example: 'Eine Ergebnisliste, die eingeklappt über der Karte hervorschaut, wie in dieser Demo.' },
    { context: 'Medien-Apps', example: 'Ein „Läuft gerade“-Sheet, das sich zur Warteschlange aufziehen lässt.' },
    { context: 'Fahrdienste und Lieferungen', example: 'Fahrtdetails, die auf der eingeklappten Raststufe bleiben, bis man sie öffnet.' },
  ],
  interpretationNote:
    'Diese Demo ist ein gewöhnliches (nicht modales) Bottom Sheet: Auf den unteren Raststufen bleibt die Hauptfläche nutzbar. Die einfache Variante ist ein modales Sheet. Alles bleibt innerhalb des Vorschaurahmens; in einem Produkt kann ein modales Sheet <dialog> mit showModal() verwenden.',
}

function implementation(_config: BottomSheetConfig): ReturnType<DocsTranslation<BottomSheetConfig>['implementation']> {
  return {
    react: {
      explanation:
        'Ein Sheet ohne Abhängigkeiten. Das Ziehen schreibt den transform direkt; beim Loslassen wählen Position und vorausberechnete Geschwindigkeit eine Raststufe, und eine Animation der Web Animations API bewegt das Sheet dorthin. Für Überschwingen die Animation durch eine Feder ersetzen (siehe das Motion-Beispiel).',
      notes: [
        'paint(px(detent)) einmal nach dem Mounten und bei jeder Änderung der Rahmenhöhe aufrufen, damit das Sheet auf seiner Raststufe beginnt.',
        'Eine Live-Region mit aria-live="polite" ergänzen, die nach snapTo() die neue Höhe ansagt.',
        'Die Animation überspringen (paint direkt aufrufen), wenn prefers-reduced-motion: reduce zutrifft.',
      ],
    },
    motion: {
      explanation:
        'Motion übernimmt Pointer Capture, die Messung der Geschwindigkeit und Federn. Das Sheet ist ein auf der y-Achse ziehbares Element; beim Loslassen wählt die vorausberechnete Position die Raststufe, und eine Feder übernimmt die Geschwindigkeit beim Loslassen.',
      notes: [
        'dragElastic liefert einen eingebauten Gummiband-Effekt; nach Geschmack abstimmen.',
        'Für ein barrierefreies Sheet den Griff-Button, die Beschriftungen und die Tastaturbedienung aus dem React-Beispiel ergänzen.',
      ],
    },
    css: {
      explanation: 'Struktur und Touch-Verhalten. Transform und Deckkraft der Abdunkelung schreibt das Skript während der Geste.',
    },
  }
}

function prompt(config: BottomSheetConfig): string {
  return `Implementiere ein barrierefreies, ziehbares Bottom Sheet mit Raststufen für einen Kartenbildschirm in Smartphone-Größe (Ergebnisliste „Cafés in der Nähe“).

Raststufen: eingeklappt ${config.peek} %, halb offen ${config.half} % und ganz offen ${config.full} % der Rahmenhöhe. Das Sheet ist ein Element mit voller Höhe plus 72 px Reservehöhe, verschoben mit translate3d; die sichtbare Höhe ist der einzige Wert, der animiert wird.

Geste: Griff und Kopfzeile (und der Inhaltsbereich, solange das Sheet unterhalb der obersten Raststufe ist) bilden die Ziehzone, mit touch-action: none. Erfasse den Zeiger erst nach mehr als 4 px Bewegung, damit ein Tippen oder Klicken auf den Griff-Button weiter funktioniert. Das Sheet folgt dem Zeiger eins zu eins. Jenseits der untersten und der obersten Raststufe einen Gummiband-Widerstand anwenden (Grenze 64 px). Beim Loslassen die Geschwindigkeit aus den Messpunkten der letzten rund 100 ms schätzen, ${config.flick} ms vorausrechnen und in die nächstgelegene Raststufe federn, mit Steifigkeit ${config.stiffness}, Dämpfung ${config.damping} und Masse 1, beginnend mit der Geschwindigkeit beim Loslassen, sodass ein schnelles Wischen eine Raststufe überspringt. Eine Abdunkelung über der Karte nimmt von 0 im eingeklappten Zustand bis ${config.scrim} % im ganz geöffneten Zustand zu. Die innere Liste scrollt nur auf der obersten Raststufe (overflow-y: auto, overscroll-behavior: contain, fokussierbar); darunter ist overflow hidden.

Barrierefreiheit: Das Sheet ist role="region" mit einer Beschriftung. Der Griff ist ein Button von mindestens 24 × 24 px, beschriftet mit „Größe des Orte-Sheets ändern“ und mit der aktuellen Höhe beschrieben; Enter und Leertaste wechseln reihum durch die Raststufen, ArrowUp und ArrowDown bewegen zwischen ihnen, und eine Live-Region mit aria-live="polite" sagt das Ergebnis an. Ziehen darf nicht der einzige Weg sein, die Höhe zu ändern.

Reduzierte Bewegung: Die direkte Manipulation beim Ziehen beibehalten, aber beim Loslassen und bei Tastendrücken ohne Feder und ohne Überschwingen zur Raststufe springen.

Erwartetes Ergebnis: Das Sheet fühlt sich an, als hinge es am Finger, rastet vorhersehbar ein und bietet Tastatur- und Screenreader-Nutzern dieselben Zustände.`
}

export { documentation, implementation, prompt }
