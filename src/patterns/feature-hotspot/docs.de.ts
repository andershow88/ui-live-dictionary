import type { DocsTranslation } from '@/registry/localize'
import type { FeatureHotspotConfig } from './index'

const documentation: DocsTranslation<FeatureHotspotConfig>['documentation'] = {
  overview: {
    whatItIs:
      'Ein Feature Hotspot (auch Beacon oder pulsierender Hotspot genannt) ist eine kleine Markierung an einem neuen oder geänderten Bedienelement. Er pulsiert einige Male, um den Blick anzuziehen, und bleibt dann als ruhiger Punkt stehen. Sein Aktivieren öffnet ein kurzes Popover, das die Funktion erklärt, und eine Bestätigung („Verstanden“) entfernt die Markierung endgültig.',
    howItWorks:
      'Der Signalpunkt ist ein echter Button, der über der Ecke des Ziels positioniert ist. Ein Ring hinter dem Punkt vergrößert sich und blendet aus, mit einer Keyframe-Animation, die eine begrenzte Anzahl von Wiederholungen hat; danach bleibt nur der Punkt. Das Aktivieren des Signalpunkts oder des eigenen Buttons der Funktion öffnet ein am Button verankertes Popover mit einem Titel, ein oder zwei Sätzen und einer einzigen Hauptaktion. Der Fokus wandert zu dieser Aktion; „Verstanden“ speichert, dass der Hotspot gesehen wurde, entfernt den Signalpunkt und gibt den Fokus an den Button der Funktion zurück. Esc schließt das Popover, behält aber den Punkt. Es ist immer nur ein Hotspot aktiv: Weitere Hotspots warten in einer Warteschlange.',
    trigger: 'Aktivieren des Signalpunkts oder des Buttons der Funktion per Zeiger, Touch oder Tastatur; „Verstanden“ und Esc schließen das Popover.',
    whyUseful:
      'Er stellt eine Sache nach der anderen vor, genau dort, wo sie sich befindet, ohne Tour oder Modal. Der Nutzer entscheidet, wann er mehr erfahren will, und die Oberfläche bleibt ruhig, sobald die Funktion gesehen wurde.',
    userExperience:
      'Ein kleiner, sanft pulsierender Punkt lädt zum Klicken ein. Die Erklärung erscheint neben dem Bedienelement und verschwindet nach einer einzigen Bestätigung endgültig.',
    commonlyUsed: [
      'Ankündigung neuer Funktionen in Symbolleisten und Menüs',
      'Einstellungen und Navigationseinträge, die mit einem Release hinzukommen',
      'Kontextbezogenes Onboarding für ein einzelnes Bedienelement',
      'Ersatz für ein langes Modal „Was ist neu“',
    ],
  },
  technical: {
    animationProperties: ['transform: scale() des Pulsrings', 'opacity des Pulsrings'],
    implementationTechniques: [
      'Ein Button, absolut an der Ecke des Ziels positioniert, mit einer größeren Trefferfläche als der sichtbare Punkt',
      'Ein Pulsring, animiert mit einer Keyframe-Animation (CSS-Animation oder Element.animate()) mit begrenzter iteration-count, danach ein statischer Punkt',
      'Ein Popover mit role="dialog" (nicht modal), zugänglichem Namen und Beschreibung, verankert am Button der Funktion',
      'Das Gesehen-Flag pro Nutzer speichern, damit der Signalpunkt nie zurückkehrt',
      'Eine Warteschlange, damit immer nur ein Hotspot sichtbar ist',
      'Fokusverwaltung: beim Öffnen des Popovers den Fokus auf die Hauptaktion setzen und beim Schließen zurück auf den Button der Funktion',
      'Für Popover in der Produktion die native Popover API mit CSS Anchor Positioning in Betracht ziehen, wo verfügbar; diese Demo hält das Popover innerhalb ihrer eigenen Fläche',
    ],
    suggestedTiming: 'Puls 1,2 – 1,6 s pro Zyklus, zwei bis vier Zyklen; Erscheinen des Popovers 150 – 200 ms.',
    suggestedEasing: 'Ease-out für den sich ausdehnenden Ring, damit er schnell startet und sanft ausblendet.',
    performance: [
      'Nur transform und opacity animieren.',
      'Eine begrenzte Anzahl von Wiederholungen verwenden; ein endloses Pulsieren animiert weiter, solange die Seite offen ist.',
      'Nur einen einzigen Signalpunkt auf dem Bildschirm zeigen.',
    ],
    accessibility: [
      'Der Signalpunkt ist ein echter Button mit einem zugänglichen Namen (er hat keinen sichtbaren Text), zum Beispiel „Neue Funktion: Auto-Ausrichten“.',
      'Einen zweiten Zugang bieten: Das Aktivieren des eigenen Buttons der Funktion öffnet dieselbe Erklärung.',
      'Die Zielfläche des Signalpunkts mindestens 24 × 24 px groß machen, auch wenn der Punkt kleiner ist, und sie nicht die Zielfläche der Funktion selbst verdecken lassen.',
      'Dem Popover einen Namen und eine Beschreibung geben; Esc schließt es, und der Fokus kehrt zu einem sinnvollen Element zurück.',
      'Sich nicht auf Bewegung verlassen: Ein statischer Ring oder Punkt muss die Funktion trotzdem markieren. Bei prefers-reduced-motion: reduce einen statischen Ring und kein Pulsieren zeigen.',
      'Den Signalpunkt nicht für wichtige Informationen verwenden: Er kann übersehen oder ausgeblendet werden.',
    ],
  },
  bestPractices: {
    whenToUse: [
      'Vorstellung eines einzelnen neuen oder verschobenen Bedienelements',
      'Kontextbezogene Hilfe, die Nutzer ignorieren können, bis sie bereit sind',
      'Funktionen, die auffindbar sind, aber leicht übersehen werden',
    ],
    whenNotToUse: [
      'Wichtige Änderungen, die alle sehen müssen (einen Hinweis verwenden)',
      'Viele Funktionen auf einmal (eine Tour oder eine Checkliste verwenden)',
      'Bildschirme, auf denen mehrere Signalpunkte um Aufmerksamkeit konkurrieren würden',
    ],
    recommendedBehavior: [
      'Höchstens einen Hotspot gleichzeitig zeigen und die übrigen in eine Warteschlange stellen.',
      'Nur einige Male pulsieren; danach den Punkt ruhen lassen.',
      'Den Nutzen in ein oder zwei Sätzen erklären und eine einzige Aktion anbieten.',
      'Sich merken, dass der Nutzer ihn gesehen hat, und ihn nie wieder zeigen.',
      'Dieselbe Erklärung über den eigenen Button der Funktion öffnen.',
    ],
    commonMistakes: [
      'Signalpunkte, die endlos pulsieren',
      'Mehrere pulsierende Hotspots gleichzeitig',
      'Eine sichtbare Markierung ohne zugänglichen Namen',
      'Hotspots, die nach dem Ausblenden zurückkehren',
      'Ein Popover, das sich nicht per Tastatur schließen lässt',
      'Das Bedienelement verdecken, das der Hotspot vorstellen soll',
    ],
    mobile: ['Die Touch-Zielfläche des Signalpunkts mindestens 44 px groß machen, das Popover dort platzieren, wo der Daumen es nicht verdeckt, und Auslöser vermeiden, die nur auf Hover reagieren.'],
    reducedMotion: 'Das Pulsieren durch einen statischen Ring um den Punkt ersetzen, das Popover ohne Bewegung erscheinen lassen und alle Bedienelemente und das Fokusverhalten unverändert lassen.',
  },
  useCases: [
    { context: 'Design-Editor', example: 'Ein Signalpunkt an einem neuen Werkzeug „Auto-Ausrichten“ öffnet eine kurze Erklärung.' },
    { context: 'Dashboard-Navigation', example: 'Ein Punkt markiert den neuen Eintrag „Berichte“, bis er geöffnet wurde.' },
    { context: 'Einstellungen', example: 'Ein Hotspot stellt eine verschobene Einstellung vor.' },
  ],
  interpretationNote:
    '„Hotspot“ und „Beacon“ werden beide für diese Markierung verwendet; manche Produkte nennen das Ganze „Feature Spotlight“ oder „Pulsing Hotspot“. Das Pattern hier ist die Markierung plus ein kurzes Popover, immer nur eines gleichzeitig.',
}

function implementation(config: FeatureHotspotConfig): ReturnType<DocsTranslation<FeatureHotspotConfig>['implementation']> {
  return {
    css: {
      explanation: `Der Signalpunkt mit begrenztem Pulsieren (${config.pulses} × ${config.pulseMs} ms) und einem statischen Ring für reduzierte Bewegung.`,
    },
    html: {
      explanation: 'Der Button der Funktion, ein Signalpunkt-Button mit zugänglichem Namen und ein nicht modaler Dialog.',
    },
    typescript: {
      explanation: 'Öffnen, Schließen, Merken, dass der Hotspot gesehen wurde, und Verschieben des Fokus.',
    },
  }
}

function prompt(config: FeatureHotspotConfig): string {
  const { pulses, pulseMs, beaconSize } = config
  return `Implementiere einen Feature Hotspot (Beacon) für einen neuen Button in einer Symbolleiste.

Verhalten
- Ein Button „Auto-Ausrichten“ in der Symbolleiste eines Editors hat an seiner oberen rechten Ecke einen kleinen Signalpunkt: einen ${beaconSize} px großen, blau gefüllten Punkt mit einem 2 px breiten Rand in der Farbe der Oberfläche, in einem transparenten Button von 24 × 24 px mit dem zugänglichen Namen „Neue Funktion: Auto-Ausrichten“ (aria-haspopup="dialog").
- Ein Ring hinter dem Punkt skaliert von 1 auf 2,6, während seine Deckkraft von 0,55 auf 0 sinkt, ${pulseMs} ms pro Puls, genau ${pulses === 1 ? 'ein Puls' : `${pulses} Pulse`} (begrenzte Anzahl von Wiederholungen); danach bleibt nur der Punkt. Nie eine endlose Animation verwenden.
- Das Aktivieren des Signalpunkts oder des Buttons „Auto-Ausrichten“ selbst öffnet ein kleines Popover (role="dialog", benannt durch seinen Titel, beschrieben durch seinen Text), unter dem Button verankert: ein Chip „Neu“, der Titel „Auto-Ausrichten“, zwei Sätze Erklärung und ein Button „Verstanden“. Der Fokus wandert zu „Verstanden“.
- „Verstanden“ schließt das Popover, entfernt den Signalpunkt dauerhaft (pro Nutzer speichern) und gibt den Fokus an den Button „Auto-Ausrichten“ zurück. Esc schließt das Popover, behält den Punkt und gibt den Fokus an den Signalpunkt zurück.
- Es ist immer nur ein Hotspot sichtbar; andere warten in einer Warteschlange. Das Popover ist innerhalb seines Containers absolut positioniert (kein Portal, kein position: fixed).

Barrierefreiheit
- Der Signalpunkt ist ein echter Button; das Popover ist per Tastatur erreichbar und schließbar; die Trefferfläche ist mindestens 24 × 24 px groß.
- Bei prefers-reduced-motion: reduce das Pulsieren durch einen statischen Ring um den Punkt ersetzen.

Ergebnis: eine ruhige, einmalige Vorstellung einer Funktion, die nie nervt.`
}

export { documentation, implementation, prompt }
