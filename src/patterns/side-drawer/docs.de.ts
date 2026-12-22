import type { DocsTranslation } from '@/registry/localize'
import type { SideDrawerConfig } from './index'

const documentation: DocsTranslation<SideDrawerConfig>['documentation'] = {
  overview: {
    whatItIs:
      'Ein Side Drawer (auch Slide-over oder Off-Canvas-Panel genannt) ist ein Panel, das vom linken oder rechten Bildschirmrand hereinkommt und über der Seite liegt. Es enthält Inhalte, die gegenüber der Seite sekundär sind, aber Platz brauchen: Filter, die Details eines ausgewählten Datensatzes, Einstellungen oder die Navigation eines Layouts für kleine Bildschirme.',
    howItWorks:
      'Das Aktivieren des Auslösers lässt das Panel per transform hereingleiten und blendet dahinter einen Scrim ein. Der Fokus wandert in das Panel, die Seite dahinter wird inert, sodass Tastatur und assistive Technologien im Panel bleiben, und der Inhaltsbereich des Panels scrollt eigenständig zwischen einer festen Kopf- und Fußzeile. Der Schließen-Button, Esc und ein Klick auf den Scrim schließen es, und der Fokus kehrt zum Auslöser zurück. Ein modaler Drawer wird wie ein Dialog bereitgestellt: role="dialog", aria-modal="true" und ein zugänglicher Name.',
    trigger: 'Aktivieren eines Buttons in der Symbolleiste per Klick oder Tastatur oder Auswählen einer Zeile, um ihre Details zu sehen.',
    whyUseful:
      'Er schafft Platz für eine Aufgabe, ohne die Seite zu verlassen oder sie ganz zu verdecken: Der Nutzer behält seine Position in der Liste, trifft eine Auswahl und kehrt zurück. Da das Panel die Seite überlagert, statt sie neu umzubrechen, springt darunter nichts.',
    userExperience:
      'Das Panel gleitet vom Rand herein, die Liste dahinter wird abgedunkelt, bleibt aber, wo sie war, und das Schließen bringt den Nutzer zurück zu dem Button, von dem er ausgegangen ist.',
    commonlyUsed: [
      'Filter und Sortieroptionen für Listen und Tabellen',
      'Datensatzdetails neben einer Datentabelle',
      'Panels für Einstellungen und Benachrichtigungen',
      'Navigation auf schmalen Bildschirmen',
    ],
  },
  technical: {
    animationProperties: ['transform: translateX() (Panel)', 'opacity (Scrim)', 'visibility (nach dem Schließübergang umgeschaltet)'],
    implementationTechniques: [
      'Ein positioniertes Panel, das im geschlossenen Zustand über den Rand hinaus verschoben ist und im geöffneten auf null zurückkehrt; das geschlossene Panel hat visibility: hidden, damit es die Tab-Reihenfolge verlässt.',
      'Ein Scrim-Element hinter dem Panel, das es per Klick schließt.',
      'Der Fokus wandert beim Öffnen in das Panel und beim Schließen zurück zum Auslöser; die Seite dahinter wird inert, solange der Drawer modal ist.',
      'Kopf- und Fußzeile bleiben fest, während der Inhaltsbereich overflow-y: auto und overscroll-behavior: contain nutzt, sodass das Scrollen im Panel nie die Seite scrollt.',
      'In echten Produkten kann das native <dialog>-Element mit showModal() den Drawer aufnehmen: Es wird als am Rand verankertes Panel gestaltet und behält das Fokus- und Esc-Verhalten der Plattform.',
    ],
    suggestedTiming: 'Öffnen 200 – 300 ms, Schließen etwas schneller. Längeres Gleiten wirkt träge, weil das Panel eine große Strecke zurücklegt.',
    suggestedEasing: 'Eine abbremsende Kurve wie cubic-bezier(0.22, 1, 0.36, 1) beim Hereinkommen.',
    performance: [
      'Nur transform und opacity ändern sich, sodass das Layout der Seite darunter nicht neu berechnet wird.',
      'Nicht die Breite des Panels animieren: Das bricht den Inhalt darin in jedem Frame neu um.',
      'Den Inhaltsbereich des Panels schlank halten; sehr lange Listen darin sollten virtualisiert werden.',
    ],
    accessibility: [
      'Dem Panel mit aria-labelledby einen zugänglichen Namen geben und, wenn es modal ist, role="dialog" mit aria-modal="true".',
      'Beim Öffnen den Fokus in das Panel verschieben und ihn beim Schließen an den Auslöser zurückgeben; Tab im Panel halten, solange es modal ist.',
      'Die Seite dahinter inert machen, damit sie nicht erreichbar ist, solange der Scrim sichtbar ist.',
      'Esc schließt das Panel; der Schließen-Button ist ein echter Button mit zugänglichem Namen und einer Zielfläche von mindestens 24 × 24 px.',
      'Ein scrollbarer Bereich sollte fokussierbare Inhalte enthalten oder selbst fokussierbar sein, damit Tastaturnutzer ihn scrollen können.',
      'Das Ergebnis des Panels (zum Beispiel, wie viele Treffer die Filter ergeben haben) über eine höfliche Live-Region mitteilen.',
    ],
    compatibility: ['Das inert-Attribut und das <dialog>-Element sind Teil des HTML-Standards; per Feature-Erkennung prüfen und auf manuelle Fokusbehandlung zurückfallen.'],
  },
  bestPractices: {
    whenToUse: [
      'Sekundäre Inhalte, die mehr Platz brauchen als ein Popover',
      'Aufgaben, bei denen der Nutzer seine Position auf der Seite nicht verlieren soll',
      'Details oder Filter für eine Liste oder Tabelle',
    ],
    whenNotToUse: [
      'Primäre Inhalte, die Nutzer ständig brauchen (eine dauerhafte Seitenleiste verwenden)',
      'Eine einzelne kleine Auswahl (ein Popover oder Menü verwenden)',
      'Kritische Entscheidungen, die den Nutzer unterbrechen müssen (einen modalen Dialog verwenden)',
    ],
    recommendedBehavior: [
      'Das Panel an dem Rand verankern, den Nutzer erwarten: am Endrand für Details und Filter, am Startrand für Navigation',
      'Eine feste Kopfzeile mit Schließen-Button und eine feste Fußzeile mit der Hauptaktion vorsehen',
      'Die Wirkung von Filtern vor dem Anwenden als Vorschau zeigen (zum Beispiel „3 Bestellungen anzeigen“)',
      'Beim Schließen des Panels den Fokus an den Auslöser zurückgeben',
    ],
    commonMistakes: [
      'Den Seiteninhalt beiseiteschieben, sodass das Layout bei jedem Öffnen und Schließen springt',
      'Kein Scrim und keine Fokusbehandlung, sodass sich das Panel wie ein unbenannter Bereich verhält',
      'Panels, die sich nur mit der Maus schließen lassen',
      'Die Seite hinter dem Panel scrollen lassen, während im Panel gescrollt wird',
      'Die Breite statt transform animieren',
    ],
    mobile: ['Auf schmalen Bildschirmen kann das Panel den größten Teil der Breite einnehmen (diese Demo begrenzt es auf 88 %), und für kurze Inhalte passt oft ein Bottom Sheet besser. Bedienelemente mindestens 44 px hoch halten.'],
    reducedMotion: 'Bei reduzierter Bewegung gleitet das Panel nicht: Es wird an Ort und Stelle 120 ms lang eingeblendet. Scrim, Fokusbehandlung und Schließen bleiben unverändert.',
  },
  useCases: [
    { context: 'Bestell- und Ticketlisten', example: 'Ein Panel „Filter“ mit Status, Zahlungsart, Zeitraum und Region, wie in dieser Demo.' },
    { context: 'Datentabellen', example: 'Ein Detail-Panel für die ausgewählte Zeile, sodass die Tabelle sichtbar bleibt.' },
    { context: 'Responsive Layouts', example: 'Die Hauptnavigation als Drawer auf kleinen Bildschirmen.' },
  ],
  interpretationNote:
    'Diese Demo hält den Drawer mit absolut positionierten Elementen und dem inert-Attribut innerhalb ihrer Vorschau. In einem echten Produkt ist für modale Drawer <dialog> mit showModal() vorzuziehen, oder ein nicht modales Panel, wenn die Seite dahinter bedienbar bleiben muss.',
}

function implementation(_config: SideDrawerConfig): ReturnType<DocsTranslation<SideDrawerConfig>['implementation']> {
  return {
    react: {
      explanation:
        'Ein modaler Drawer, der alles innerhalb seines Containers hält. Er verschiebt den Fokus hinein, lässt Tab umlaufen, schließt mit Esc oder per Klick auf den Scrim und gibt den Fokus an den Auslöser zurück. Den Seiteninhalt als inert markieren, solange der Drawer offen ist.',
      notes: [
        'Den Drawer als Geschwisterelement des Seiteninhalts rendern, der inert gemacht wird.',
        'Für Drawer über den gesamten Viewport liefert <dialog> mit showModal() in einem echten Produkt den Top Layer, den Backdrop und die Behandlung von Esc.',
      ],
    },
    css: {
      explanation: 'Panel, Scrim und unabhängig scrollender Inhaltsbereich für den eingestellten Rand, die Breite und das Timing.',
    },
  }
}

function prompt(config: SideDrawerConfig): string {
  return `Implementiere einen barrierefreien modalen Side Drawer für eine Listenseite („Bestellungen“ mit einem Button „Filter“).

Verhalten: Das Aktivieren des Buttons „Filter“ lässt ein ${config.width} px breites Panel (höchstens 88 % des Containers) über ${config.duration} ms vom ${config.side === 'right' ? 'rechten' : 'linken'} Rand hereingleiten, per transform: translateX mit cubic-bezier(0.22, 1, 0.36, 1), während ein schwarzer Scrim auf ${config.scrim} % Deckkraft einblendet. Die Liste dahinter bewegt sich nicht und wird nicht neu angeordnet. Das Panel hat eine feste Kopfzeile (Titel „Filter“ und ein Icon-Button zum Schließen), einen scrollbaren Inhaltsbereich (overflow-y: auto, overscroll-behavior: contain) mit gruppierten Checkboxen und Radiobuttons (Status, Zahlungsart, Zeitraum, Region) und eine feste Fußzeile mit „Leeren“ (zum Zurücksetzen der Filter) und einem Haupt-Button, der die Anzahl der Treffer als Vorschau zeigt und die Filter anwendet.

Fokus und Schließen: Der Fokus wandert beim Öffnen in das Panel; Tab und Umschalt+Tab laufen darin um; die Seite dahinter ist inert; Esc, der Schließen-Button und ein Klick auf den Scrim schließen das Panel und geben den Fokus an den Button „Filter“ zurück. Das Anwenden der Filter schließt das Panel und sagt die Anzahl der Treffer in einer höflichen Live-Region an.

Semantik: role="dialog", aria-modal="true", aria-labelledby auf den Titel; der Auslöser hat aria-expanded und aria-controls; jedes Bedienelement hat einen sichtbaren Fokusindikator und eine Zielfläche von mindestens 24 × 24 px.

Reduzierte Bewegung: das Gleiten durch eine 120 ms lange Überblendung an Ort und Stelle ersetzen. Das native <dialog> mit showModal() verwenden, wenn der Drawer den Top Layer nutzen darf.

Erwartetes Ergebnis: ein Drawer, der das Layout überlagert statt es zu verschieben, von assistiven Technologien nicht übersehen werden kann und den Nutzer immer zu dem Button zurückbringt, von dem er kam.`
}

export { documentation, implementation, prompt }
