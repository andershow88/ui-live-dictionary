import type { DocsTranslation } from '@/registry/localize'
import type { ProductTourConfig } from './index'

const documentation: DocsTranslation<ProductTourConfig>['documentation'] = {
  overview: {
    whatItIs:
      'Eine Produkttour (auch geführte Tour oder Coach Marks genannt) führt neue Nutzer nacheinander durch einige zentrale Bereiche einer Oberfläche. Jeder Schritt hebt ein echtes Element mit einem Spotlight hervor, dunkelt den Rest des Bildschirms ab und zeigt ein kleines Popover, das das Element erklärt und Zurück, Weiter und Überspringen anbietet.',
    howItWorks:
      'Eine Tour ist eine Liste von Schritten, jeder mit einem Ziel-Selektor, einem Titel, einem Text und einer bevorzugten Platzierung. Für den aktuellen Schritt misst der Code das Rechteck des Ziels relativ zum Container, verschiebt ein Aussparungselement dorthin (ein Kasten mit sehr großem box-shadow-Spread dunkelt alles außerhalb ab, oder eine SVG-Maske leistet dasselbe) und platziert daneben ein Popover, das auf eine andere Seite wechselt oder begrenzt wird, damit es innerhalb des Containers bleibt. Ein Schrittwechsel ändert nur das Ziel; Aussparung und Popover gehen fließend an die neue Position über. Beim Öffnen eines Schritts wandert der Fokus in das Popover, Esc überspringt die Tour, und an ihrem Ende kehrt der Fokus zu dem Bedienelement zurück, das sie gestartet hat.',
    trigger: 'Ein sichtbares Bedienelement „Tour starten“ oder ein erster Besuch; Weiter, Zurück, Überspringen und Esc bewegen sich durch die Tour.',
    whyUseful:
      'Eine Tour zeigt Funktionen nacheinander in dem Kontext, in dem sie sich befinden, statt vorab alles zu beschreiben. Nutzer sehen die echte Oberfläche, während sie sie kennenlernen, und können jederzeit aussteigen.',
    userExperience:
      'Der Bildschirm wird bis auf eine Funktion abgedunkelt; eine kompakte Karte erklärt sie. Der Wechsel zum nächsten Schritt wirkt wie ein geführtes Gleiten von einem Ort zum nächsten.',
    commonlyUsed: [
      'Onboarding beim ersten Start von Web-Apps',
      'Vorstellung einer neuen Funktion oder eines Redesigns',
      'Admin-Dashboards und komplexe Werkzeuge',
      'Erneutes Öffnen der Hilfe über einen Eintrag „Tour starten“',
    ],
  },
  technical: {
    animationProperties: [
      'transform: translate3d() (Spotlight und Popover)',
      'Breite und Höhe der Aussparung (ein kleines Element)',
      'opacity (Überblendung des Inhalts zwischen den Schritten)',
      'box-shadow-Spread für die abdunkelnde Ebene',
    ],
    implementationTechniques: [
      'Eine Schrittliste mit Selektoren und bevorzugten Platzierungen; das Ziel wird beim Öffnen des Schritts gesucht',
      'Eine Aussparung aus einem absolut positionierten Element mit box-shadow: 0 0 0 9999px rgb(0 0 0 / .5) oder eine SVG-Maske mit einem Loch in Form eines abgerundeten Rechtecks',
      'Messen mit getBoundingClientRect() relativ zum Container und erneutes Messen, wenn sich die Größe des Containers ändert (ResizeObserver)',
      'Das Popover auf der bevorzugten Seite platzieren, auf eine andere Seite ausweichen, wenn es nicht passt, und es dann in den Container einpassen',
      'Die Seite hinter der Tour inert machen (das inert-Attribut), damit Fokus und Klicks in der Tour bleiben',
      'Fokusverwaltung: beim Öffnen eines Schritts die Hauptaktion des Popovers fokussieren und am Ende der Tour den Fokus an den Auslöser zurückgeben',
      'In einem echten Produkt kann das Popover die native Popover API oder CSS Anchor Positioning nutzen, wo verfügbar; diese Demo hält alles innerhalb ihrer eigenen Fläche',
    ],
    suggestedTiming: 'Spotlight und Popover bewegen sich 300 – 450 ms; Überblendung des Inhalts 150 – 250 ms.',
    suggestedEasing: 'Ease-out (cubic-bezier(0.22, 1, 0.36, 1)), damit das Spotlight entschlossen ankommt und zur Ruhe kommt.',
    performance: [
      'Einmal pro Schritt und bei Größenänderungen messen, nicht in jedem Frame.',
      'Popover und Spotlight per transform bewegen; Breite und Höhe der Aussparung ändern sich an einem einzigen kleinen Element.',
      'Die Tour aus dem DOM heraushalten, solange sie nicht läuft.',
    ],
    accessibility: [
      'Dem Popover role="dialog" mit einem zugänglichen Namen (seinem Titel) und einer Beschreibung geben; beim Öffnen eines Schritts den Fokus hineinverschieben.',
      'Esc muss die Tour überspringen, und der Button „Überspringen“ muss immer vorhanden sein; niemanden in einer Tour gefangen halten.',
      'Den Inhalt hinter der Tour inert machen, solange sie läuft, und an ihrem Ende den Fokus an das Bedienelement zurückgeben, das sie gestartet hat.',
      'Sich nicht allein auf die Abdunkelung verlassen: Der Text des Popovers benennt die Funktion, und die Position („2 von 4“) ist echter Text.',
      'Ziele und Buttons mindestens 24 × 24 px groß halten und sicherstellen, dass das Popover nie sein eigenes Ziel verdeckt.',
      'Bei prefers-reduced-motion: reduce ohne Gleiten zwischen den Zielen springen und den Inhalt nur mit einer kurzen Änderung der opacity überblenden.',
    ],
    compatibility: [
      'Das inert-Attribut und die Popover API sind in aktuellen Browsern breit verfügbar, aber vergleichsweise neu; per Feature-Erkennung prüfen und auf aria-hidden bzw. absolut positionierte Popover zurückfallen, wenn ältere Browser unterstützt werden müssen.',
    ],
  },
  bestPractices: {
    whenToUse: [
      'Oberflächen mit mehreren unterschiedlichen Bereichen, die neue Nutzer kennen sollten',
      'Vorstellung einer neuen Funktion für bestehende Nutzer, beschränkt auf ein bis drei Schritte',
      'Komplexe Werkzeuge, bei denen der Kontext mehr zählt als ein Handbuch',
    ],
    whenNotToUse: [
      'Einfache Oberflächen, die sich selbst erklären',
      'Als Ersatz für klare Beschriftungen und leere Zustände',
      'Lange Touren mit mehr als fünf Schritten; sie aufteilen oder stattdessen eine Checkliste verwenden',
    ],
    recommendedBehavior: [
      'Die Tour anbieten; Nutzer sollen sie starten, überspringen und neu starten können.',
      'Kurz halten: drei bis fünf Schritte, jeweils ein Gedanke.',
      'Die Position in der Tour zeigen und immer „Überspringen“ anbieten.',
      'Echte, sichtbare Ziele hervorheben und die Erklärung auf ein, zwei Sätze beschränken.',
      'Am Ende der Tour den Fokus dorthin zurückgeben, wo der Nutzer war.',
    ],
    commonMistakes: [
      'Eine lange Tour automatisch starten, ohne Ausweg',
      'Alles in einem großen Modal erklären (siehe Vergleich)',
      'Popover, die ihr eigenes Ziel verdecken oder über den Bildschirmrand hinausragen',
      'Die Seite dahinter bedienbar lassen, sodass Klicks und Fokus aus der Tour entkommen',
      'Vergessen, den Fokus zu verschieben oder zurückzugeben',
      'Touren, die auf Elemente zeigen, die auf dem aktuellen Bildschirm nicht sichtbar sind',
    ],
    mobile: [
      'Das Popover über oder unter dem Ziel platzieren und es bei Platzmangel am unteren Bildschirmrand in voller Breite zeigen; Buttons mindestens 44 px hoch halten und Ziele vermeiden, die von der Bildschirmtastatur verdeckt werden.',
    ],
    reducedMotion:
      'Spotlight und Popover springen sofort zum nächsten Ziel, der Text wird in höchstens 150 ms eingeblendet, und alle Bedienelemente und das Fokusverhalten bleiben unverändert.',
  },
  useCases: [
    { context: 'Erster Start', example: 'Eine Tour in drei Schritten durch Seitenleiste, Suche und den Button zum Erstellen.' },
    { context: 'Funktions-Release', example: 'Eine einzelne Coach Mark stellt eine neue Exportoption vor.' },
    { context: 'Hilfemenü', example: 'Ein Eintrag „Tour starten“ lässt Nutzer die Einführung später wiederholen.' },
  ],
  interpretationNote:
    '„Product Tour“ ist der gängige Name; dasselbe Pattern heißt auch Guided Tour, Walkthrough oder Coach Marks. Kennzeichnend sind das Spotlight auf einem echten Element, das Schritt-Popover und die Abfolge.',
}

function implementation(config: ProductTourConfig): ReturnType<DocsTranslation<ProductTourConfig>['implementation']> {
  return {
    typescript: {
      explanation: 'Eine Schrittliste, das Messen des Ziels, die Platzierung des Popovers, die Fokusverwaltung und die inerte Seite hinter der Tour.',
      notes: ['Nur die Platzierungen „bottom“, „right“ und „top“ sind skizziert; für die übrigen Seiten einen Seitenwechsel ergänzen, wie in einer Produktionsbibliothek.'],
    },
    css: {
      explanation: `Die abdunkelnde Aussparung (ein box-shadow-Spread von 9999px), das Popover und die Übergänge von ${config.moveMs} ms, mit einer Variante für reduzierte Bewegung.`,
    },
    html: {
      explanation: 'Die Seite, die Overlay-Elemente und ein Dialog mit zugänglichem Namen und Beschreibung.',
    },
  }
}

function prompt(config: ProductTourConfig): string {
  const { padding, dim, moveMs, escapeSkips } = config
  return `Implementiere eine Produkttour (geführte Tour mit Spotlight) für ein Dashboard.

Verhalten
- Ein Button „Tour starten“ startet eine Tour mit 4 Schritten (Seitenleiste, Suche, Button „Neuer Bericht“, Umsatzdiagramm). Jeder Schritt hat einen Ziel-Selektor, einen Titel, einen Text aus einem Satz und eine bevorzugte Platzierung des Popovers.
- Für den aktuellen Schritt das Ziel mit getBoundingClientRect() relativ zum Container messen und ein absolut positioniertes Aussparungselement mit ${padding} px Abstand und abgerundeten Ecken darüberlegen. Die Aussparung hat box-shadow: 0 0 0 9999px rgb(0 0 0 / ${dim}), sodass alles andere abgedunkelt wird; der Container hat overflow: hidden. Kein position: fixed verwenden.
- Ein Popover (role="dialog", benannt durch seinen Titel, beschrieben durch seinen Text) neben dem Ziel auf der bevorzugten Seite platzieren und bei Bedarf auf eine andere Seite wechseln oder begrenzen, damit es innerhalb des Containers bleibt. Es zeigt „2 von 4“, den Titel, den Text, „Tour überspringen“, „Zurück“ (im ersten Schritt ausgeblendet) und „Weiter“ (im letzten Schritt „Fertig“).
- Der Wechsel zwischen Schritten animiert die Aussparung (transform, width, height) und das Popover (transform) über ${moveMs} ms mit cubic-bezier(0.22, 1, 0.36, 1); der Text wird in etwa 220 ms überblendet. Bei Größenänderungen neu messen.
- Die Seite hinter der Tour inert machen. Beim Öffnen eines Schritts den Fokus auf den Button „Weiter“ setzen. ${escapeSkips ? 'Esc überspringt die Tour. ' : ''}Endet die Tour („Fertig“, „Überspringen“${escapeSkips ? ' oder Esc' : ''}), den Fokus an den Button zurückgeben, der sie gestartet hat. Die Tour lässt sich neu starten.

Barrierefreiheit
- Ziele und Buttons sind mindestens 24 × 24 px groß, und das Popover verdeckt nie sein Ziel.
- Bei prefers-reduced-motion: reduce ohne Übergänge zwischen den Zielen springen und den Text in höchstens 150 ms einblenden.

Ergebnis: eine ruhige, geführte Einführung, die Nutzer jederzeit verlassen können und bei der sie nie den Überblick verlieren.`
}

export { documentation, implementation, prompt }
