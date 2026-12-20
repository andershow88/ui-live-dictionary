import type { DocsTranslation } from '@/registry/localize'
import type { ConnectionStatusConfig } from './index'

const documentation: DocsTranslation<ConnectionStatusConfig>['documentation'] = {
  overview: {
    whatItIs:
      'Ein Verbindungsstatus-Banner teilt mit, dass die Anwendung ihren Server nicht erreicht, was das für die eigene Arbeit bedeutet und wann wieder alles normal ist. Es ersetzt stille Fehlschläge durch einen sichtbaren, ruhigen Zustand.',
    howItWorks:
      'Geht die Verbindung verloren, gleitet ein Banner herein („Du bist offline. Sync erfolgt, sobald du wieder online bist.“). Bearbeiten geht lokal weiter, und die Änderungen werden in einer Warteschlange gezählt. Aktionen, die das Netzwerk brauchen, sind mit einer Erklärung deaktiviert. Kehrt die Verbindung zurück, versucht die App es mit wachsenden Abständen erneut (exponentielles Back-off), bestätigt dann das Ergebnis („Wieder online · 3 Änderungen synchronisiert“) und blendet das Banner nach einigen Sekunden aus.',
    trigger: 'Eine Änderung der Verbindung oder eine Anfrage, die fehlschlägt, weil das Netzwerk nicht verfügbar ist.',
    whyUseful:
      'Ohne Status sieht die Oberfläche normal aus, während Speichern, Teilen und Aktualisieren fehlschlagen oder verloren gehen. Ein klarer Zustand lässt entscheiden, was zu tun ist, und schafft Vertrauen, dass die Arbeit nicht verschwindet.',
    userExperience: 'Ein einzelner, ruhiger Streifen erklärt die Lage. Man arbeitet weiter, sieht, wie viele Änderungen warten, und erfährt, wann sie synchronisiert wurden.',
    commonlyUsed: ['Notiz- und Dokumenteditoren', 'Mobile Apps und Apps für den Außendienst mit unzuverlässigen Verbindungen', 'Chat- und Kollaborationstools', 'Dashboards mit Live-Daten'],
  },
  technical: {
    animationProperties: ['grid-template-rows 0fr → 1fr (Höhe des Banners)', 'opacity', 'transform für den Verbindungsschalter in der Demo'],
    implementationTechniques: [
      'Hinweise auf die Verbindung: navigator.onLine plus die Window-Events „online“ und „offline“. Der Wert ist eine Heuristik des Browsers: false ist ein starker Hinweis, dass das Gerät offline ist, true bedeutet aber nur, dass eine Netzwerkschnittstelle verbunden zu sein scheint. Es beweist nicht, dass der eigene Server oder das Internet erreichbar ist.',
      'Echte fehlgeschlagene Anfragen als maßgeblich behandeln: Scheitert ein fetch mit einem Netzwerkfehler, in den Offline-Zustand wechseln; die Wiederherstellung durch eine erfolgreiche Anfrage bestätigen (zum Beispiel einen leichtgewichtigen Health-Check), nicht allein durch das online-Event.',
      'Änderungen lokal in eine Warteschlange stellen (im Speicher, in IndexedDB oder in einem Postausgang des Service Workers) und sie der Reihe nach erneut senden, wenn die Verbindung zurückkehrt; das erneute Senden idempotent machen.',
      'Mit exponentiellem Back-off erneut versuchen (zum Beispiel 1 s, 2 s, 4 s, 8 s mit Obergrenze und etwas Jitter), damit sich nicht viele Clients im selben Moment neu verbinden.',
      'Den Platz des Banners in einem Container reservieren, dessen Höhe animiert wird (Grid-Zeilen 0fr → 1fr), und eine Live-Region eingehängt lassen, damit Textänderungen angesagt werden.',
    ],
    suggestedTiming: 'Übergang des Banners 200 – 300 ms. Die Bestätigung „Wieder online“ etwa 2 – 4 Sekunden sichtbar lassen. Die Back-off-Schritte wachsen geometrisch.',
    suggestedEasing: 'ease-out für das Banner; kein Federn.',
    performance: [
      'Das Banner animiert einen Container; der Zähler der Warteschlange ist schlichter Text.',
      'Offline nicht aggressiv abfragen: die Abstände vergrößern und, wenn das Design es zulässt, keine Versuche unternehmen, solange der Tab verborgen ist.',
    ],
    accessibility: [
      'Die Meldung in ein Element mit role="status" (oder aria-live="polite") setzen, das existiert, bevor sich der Text ändert, damit Screenreader sie ohne Unterbrechung ansagen.',
      'Den Zustand nicht allein durch Farbe oder ein Icon vermitteln; der Text trägt die Botschaft.',
      'Beim Deaktivieren einer Aktion daneben sagen, warum (aria-describedby), statt sie stillschweigend wirkungslos zu lassen.',
      'Jedes Bedienelement, das in der Demo die Verbindung ändert, ist ein echter Button oder Schalter mit sichtbarem Fokusring.',
    ],
    compatibility: [
      'navigator.onLine und die Events online/offline sind breit verfügbar, aber MDN beschreibt den Wert als unzuverlässig: ihn für Hinweise nutzen und Funktionen nicht allein auf dieser Grundlage deaktivieren.',
    ],
  },
  bestPractices: {
    whenToUse: ['Apps, in denen Daten erstellt oder bearbeitet werden, die einen Server erreichen müssen', 'Produkte, die in unzuverlässigen Netzen genutzt werden', 'Jede Funktion, die von Live-Daten abhängt'],
    whenNotToUse: ['Statische Inhalte, die offline genauso funktionieren', 'Kurze Aussetzer, die sich erholen, bevor sie jemand bemerkt (das Banner leicht verzögern oder weglassen)'],
    recommendedBehavior: [
      'In einfacher Sprache sagen, was passiert und was als Nächstes passieren wird.',
      'Lokale Arbeit nutzbar halten und zeigen, wie viel auf die Synchronisierung wartet.',
      'Nur deaktivieren, was wirklich das Netzwerk braucht, und erklären, warum.',
      'Die Wiederherstellung mit der Zahl synchronisierter Änderungen bestätigen und dann aus dem Weg gehen.',
    ],
    commonMistakes: [
      'navigator.onLine === true als Beweis werten, dass der Server erreichbar ist',
      'Ein dauerhaftes rotes Banner, das nach der Wiederherstellung nie verschwindet',
      'Offline gemachte Änderungen stillschweigend verwerfen',
      'In festem, kurzem Abstand erneut versuchen und einen sich erholenden Server überlasten',
    ],
    mobile: ['Das Banner oben im Inhalt oder über der Tab-Leiste platzieren; den Text kurz halten und den Zähler der Warteschlange auch bei kleinen Größen lesbar.'],
    reducedMotion: 'Die Höhenänderung des Banners wird zu einer kurzen Änderung der Deckkraft (etwa 120 ms), und der Schalter bewegt sich ohne Animation; Text, Zähler der Warteschlange und Bestätigung tragen alle Informationen.',
  },
  useCases: [
    { context: 'Notizen und Dokumente', example: 'Bearbeiten geht offline weiter und wird synchronisiert, wenn die Verbindung zurückkehrt.' },
    { context: 'Außendienst', example: 'Techniker füllen in Gebieten mit schlechtem Empfang Formulare aus und sehen, was noch in der Warteschlange steht.' },
    { context: 'Kollaborationstools', example: 'Der Editor zeigt, dass die Live-Zusammenarbeit pausiert, bis er sich wieder verbinden kann.' },
  ],
}

function implementation(_config: ConnectionStatusConfig): ReturnType<DocsTranslation<ConnectionStatusConfig>['implementation']> {
  return {
    react: {
      explanation: 'Ein Hook, der die online/offline-Hinweise des Browsers mit echten fehlgeschlagenen Anfragen kombiniert, mit exponentiellem Back-off erneut versucht und einen Status für das Banner bereitstellt.',
      notes: [
        'Das Back-off ist der Übersicht halber unbegrenzt gezeigt; in der Produktion eine Obergrenze setzen (zum Beispiel 30 s) und Jitter ergänzen.',
        'reportFetchFailure() auch aufrufen, wenn eine echte Anfrage mit einem Netzwerkfehler scheitert.',
      ],
    },
    css: {
      label: 'CSS (Banner)',
      explanation: 'Die Höhe des Banners wird nur reserviert, solange es sichtbar ist, über eine animierbare Grid-Zeile. Die Live-Region im DOM lassen.',
      notes: ['<div class="connection-region" role="status" aria-live="polite"><div><div class="connection-banner">…</div></div></div>'],
    },
  }
}

function prompt(config: ConnectionStatusConfig): string {
  const { retryBase, failedAttempts, syncedDuration } = config
  return `Implementiere ein Verbindungsstatus-Banner für eine Notizen-App.

Verhalten
- Offline: Unter der Kopfzeile klappt ein Banner auf mit „Du bist offline. Sync erfolgt, sobald du wieder online bist.“ Bearbeiten bleibt möglich, und Änderungen werden in einem Pill „N ausstehend“ gezählt. Aktionen, die das Netzwerk brauchen (Link teilen, PDF exportieren), sind deaktiviert, und eine Erklärung („Erfordert eine Verbindung.“) ist per aria-describedby verknüpft.
- Neu verbinden: „Wird neu verbunden… Versuch N“ mit einem Spinner zeigen. Schlägt ein Versuch fehl (${failedAttempts === 0 ? 'in dieser Konfiguration schlägt keiner fehl' : `in dieser Demo schlagen die ersten ${failedAttempts} fehl`}), „Server weiterhin nicht erreichbar. Neuer Versuch in X s (Versuch N+1).“ zeigen und mit exponentiellem Back-off warten, beginnend bei ${retryBase} ms und jedes Mal verdoppelt.
- Wiederhergestellt: „Wieder online · N Änderungen synchronisiert“ im Erfolgsstil zeigen und das Banner nach ${syncedDuration} ms ausblenden.
- In der Demo wird die Verbindung mit einem Schalter simuliert; in der Produktion navigator.onLine und die Window-Events online/offline als Hinweise mit echten fehlgeschlagenen Anfragen kombinieren. navigator.onLine === true beweist keinen Internetzugang, daher die Wiederherstellung mit einer erfolgreichen Anfrage bestätigen.
- Ohne dieses Pattern scheitert die App still: Änderungen gehen verloren, und nichts erklärt, warum.

Barrierefreiheit und Performance
- Das Banner liegt in einer Region mit role="status" (aria-live="polite"), die eingehängt bleibt; die Meldung ist Text, nicht nur Farbe oder ein Icon.
- Bei prefers-reduced-motion: reduce die Höhenanimation durch eine kurze Änderung der Deckkraft ersetzen.
- Nur die Höhe der Grid-Zeile und die Deckkraft animieren; nicht aggressiv abfragen.

Erwartetes Ergebnis: ein ruhiges Banner, das die Lage erklärt, ausstehende Arbeit verfolgt und die Wiederherstellung bestätigt.`
}

export { documentation, implementation, prompt }
