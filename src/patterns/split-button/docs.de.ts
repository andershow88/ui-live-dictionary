import type { DocsTranslation } from '@/registry/localize'
import type { SplitButtonConfig } from './index'

const LABELS: Record<string, string> = { merge: 'Pull Request mergen', squash: 'Squashen und mergen', rebase: 'Rebasen und mergen' }

const documentation: DocsTranslation<SplitButtonConfig>['documentation'] = {
  overview: {
    whatItIs:
      'Ein Split Button verbindet zwei Bedienelemente zu einer visuellen Einheit: einen Haupt-Button, der die wahrscheinlichste Aktion sofort ausführt, und einen angrenzenden Pfeil-Button, der ein Menü verwandter Alternativen öffnet. Material Design 3 beschreibt die Komponente unter dem Namen „split button“; der Menüteil folgt dem Menu Button Pattern der WAI-ARIA.',
    howItWorks:
      'Der Hauptteil ist ein gewöhnlicher Button mit sichtbarer Beschriftung. Der Pfeilteil ist ein zweiter, eigenständiger Button mit aria-haspopup="menu", aria-expanded und einem eigenen zugänglichen Namen (hier „Weitere Merge-Optionen“). Wird er aktiviert, öffnet sich ein Menü mit den Alternativen. Eine gewählte Alternative wird ausgeführt und in dieser Demo zum gemerkten Standard, sodass der nächste Klick auf den Hauptteil sie wiederholt.',
    trigger: 'Klick auf den Hauptteil führt die Standardaktion aus; Klick auf den Pfeil oder Enter, Leertaste, Pfeil nach unten bzw. Pfeil nach oben darauf öffnet die Alternativen.',
    whyUseful:
      'Die häufige Aktion bleibt einen Klick entfernt, während selten benötigte Varianten auffindbar bleiben. Ein reiner Menü-Button erzwingt bei jeder Nutzung zwei Klicks, und zwei unabhängige Buttons vermitteln nicht, dass der zweite zum ersten gehört.',
    userExperience:
      'Meist wird mit der Standardaktion gemergt, ohne das Menü je zu öffnen. Wird eine andere Strategie gebraucht, öffnet man den Pfeil, wählt sie einmal aus, und der Button passt sich dieser Wahl an.',
    commonlyUsed: ['Mergen, Speichern und Veröffentlichen mit Varianten', 'Senden mit „Später senden“ oder „Planen“', 'Herunterladen als / Exportieren als', 'Erstellen mit Auswahl einer Vorlage'],
  },
  technical: {
    animationProperties: ['opacity', 'transform (Verschiebung des Menüs um 4 px)', 'transform: rotate (Chevron)'],
    implementationTechniques: [
      'Zwei benachbarte <button>-Elemente in einem gemeinsamen abgerundeten Container; der Trenner ist ein 1 px breites Element, kein Rahmen an einem Bedienelement',
      'Menu Button Pattern am Pfeil: aria-haspopup="menu", aria-expanded, aria-controls',
      'Roving Focus innerhalb von role="menu" mit Kindelementen mit role="menuitem"; Pfeil nach oben/unten springen am Ende um, Pos1/Ende, Typeahead',
      'Esc schließt und gibt den Fokus an den Pfeil zurück; Tab schließt; Pointer-Down außerhalb schließt (auf den Wurzelknoten der Demo begrenzt)',
      'Der gemerkte Standard liegt im State (in einem echten Produkt in localStorage oder den Nutzereinstellungen speichern)',
      'Eine höfliche Live-Region (polite) sagt an, was ausgeführt wurde und welche Aktion jetzt der Standard ist',
    ],
    suggestedTiming: 'Überblendung des Menüs 120 – 160 ms; Drehung des Chevrons mit derselben Dauer.',
    suggestedEasing: 'ease-out beim Öffnen; kein Überschwingen bei kleinen Menüs.',
    performance: ['Ein kleines Popup mit Übergängen für opacity und transform; keine Layout-Abfragen außer einer Messung beim Öffnen, um zu entscheiden, ob es nach oben klappt.'],
    accessibility: [
      'Zwei echte Buttons, jeder mit sichtbarem Fokusindikator und einer Zielfläche von mindestens 24 × 24 CSS-px; hier sind beide Teile 40 px hoch und der Pfeil ist 40 px breit.',
      'Der Pfeil hat keinen sichtbaren Text und braucht daher einen zugänglichen Namen, der sagt, was er öffnet („Weitere Merge-Optionen“). Der Haupt-Button behält seine sichtbare Beschriftung als Namen.',
      'Dem Tastaturmodell für Menu Buttons aus den WAI-ARIA Authoring Practices folgen und mit einem Screenreader testen; die Demo garantiert keine Konformität.',
      'Ändert sich der Standard, wird die geänderte Beschriftung über eine Live-Region angesagt, und sie ist nie das einzige Signal: Das Menü kennzeichnet den Standard mit Text.',
    ],
    compatibility: [
      'Das Menü der Demo wird innerhalb seines Containers positioniert. In einem Produkt können die Popover API und CSS Anchor Positioning es in den Top Layer legen; die Unterstützung per Feature Detection prüfen und auf absolute Positionierung zurückfallen.',
    ],
  },
  bestPractices: {
    whenToUse: [
      'Eine Aktion ist eindeutig die häufigste, und es gibt einige Varianten derselben Aktion',
      'Die Alternativen sind dieselbe Art von Aktion, keine unabhängigen Befehle',
      'Das Merken der letzten Wahl entspricht der Arbeitsweise',
    ],
    whenNotToUse: [
      'Es gibt keine dominante Aktion: einen einfachen Menü-Button verwenden',
      'Die Alternativen haben nichts mit der Hauptaktion zu tun: getrennte Buttons verwenden',
      'Es gibt viele Alternativen oder sie brauchen Erklärung: einen Dialog oder eine Einstellungsseite verwenden',
    ],
    recommendedBehavior: [
      'Die beiden Teile verbunden aussehen lassen, aber als getrennte Zielflächen erhalten',
      'Den Pfeil danach benennen, was er öffnet, nicht nach seinem Symbol',
      'Den gemerkten Standard in der Beschriftung zeigen, damit das Ergebnis eines Klicks vorhersehbar ist',
      'Nach Esc den Fokus an den Pfeil zurückgeben',
    ],
    commonMistakes: [
      'Ein einziger Button, bei dem Pfeil und Beschriftung dasselbe tun, sodass die häufige Aktion zwei Klicks braucht',
      'Ein Pfeil-Button ohne zugänglichen Namen',
      'Den Standard stillschweigend ändern, sodass ein späterer Klick etwas Unerwartetes tut',
      'Eine winzige Zielfläche für den Pfeil neben einem großen Haupt-Button',
    ],
    mobile: ['Den Pfeil mindestens so breit wie die minimale Zielgröße halten und auf kleinen Bildschirmen ein Bottom Sheet für die Alternativen erwägen.'],
    reducedMotion:
      'Bei reduzierter Bewegung blendet das Menü nur über 120 ms ein, und das Chevron dreht sich nicht; der geöffnete Zustand bleibt über aria-expanded und das sichtbare Menü erkennbar.',
  },
  useCases: [
    { context: 'Code-Review', example: 'Pull Request mergen, mit Squash oder Rebase als Alternativen.' },
    { context: 'E-Mail', example: 'Senden, mit geplantem Senden im Menü.' },
    { context: 'Exporte', example: 'Als PDF herunterladen, mit CSV und Excel im Menü.' },
  ],
}

function implementation(_config: SplitButtonConfig): ReturnType<DocsTranslation<SplitButtonConfig>['implementation']> {
  return {
    react: {
      explanation: 'Ein Split Button mit eigenständigem Pfeil-Button, Menu-Button-Semantik und einem gemerkten Standard.',
      notes: ['Den gemerkten Standard pro Person speichern, wenn er ein Neuladen überstehen soll.'],
    },
    css: {
      explanation: 'Verbundenes Aussehen mit getrennten Zielflächen.',
    },
  }
}

function prompt(config: SplitButtonConfig): string {
  return `Baue einen Split Button in React und TypeScript für eine Merge-Box eines Pull Requests.

Struktur: zwei getrennte <button>-Elemente, visuell verbunden (gemeinsame abgerundete Ecken, 1 px breiter Trenner, beide mindestens 24 px und hier 40 px hoch). Der Hauptteil hat die sichtbare Beschriftung „${LABELS[config.defaultAction] ?? LABELS.merge}“ und führt die Standardaktion mit einem Klick aus. Der Pfeilteil hat aria-haspopup="menu", aria-expanded, aria-controls und den zugänglichen Namen „Weitere Merge-Optionen“.

Menü: role="menu" mit den Einträgen „Pull Request mergen“, „Squashen und mergen“, „Rebasen und mergen“, jeweils mit einer einzeiligen Beschreibung. Dem Tastaturmodell für Menu Buttons der WAI-ARIA folgen: Enter, Leertaste oder Pfeil nach unten auf dem Pfeil öffnet das Menü und fokussiert den ersten Eintrag, Pfeil nach oben fokussiert den letzten, die Pfeiltasten springen am Ende um, Pos1/Ende, Typeahead, Esc schließt und gibt den Fokus an den Pfeil zurück, Tab schließt, ein Klick außerhalb schließt. Ein gewählter Eintrag wird ausgeführt${config.rememberChoice ? ' und zum gemerkten Standard: Die Beschriftung des Haupt-Buttons wechselt zu ihm, und das Menü kennzeichnet ihn als „Standard“' : ', ohne den Haupt-Button zu ändern (der Standard ist fest)'}.

Bewegung: Das Menü blendet über ${config.duration} ms mit ease-out ein und bewegt sich dabei um 4 px; bei prefers-reduced-motion nur eine Überblendung von 120 ms und keine Drehung des Chevrons. In einer höflichen Live-Region (polite) ansagen, was ausgeführt wurde (und den neuen Standard). Design-Tokens und sichtbare Fokusindikatoren verwenden, in der Demo keine feste Positionierung, und das Menü nach oben klappen, wenn unten kein Platz ist.`
}

export { documentation, implementation, prompt }
