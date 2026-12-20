import type { DocsTranslation } from '@/registry/localize'
import type { ListItemRemovalConfig } from './index'

const documentation: DocsTranslation<ListItemRemovalConfig>['documentation'] = {
  overview: {
    whatItIs:
      'Das animierte Entfernen eines Listeneintrags (oft „Delete Collapse“ genannt) ist der Übergang, wenn ein Eintrag eine Liste verlässt: Der Eintrag tritt ab, und die Einträge darunter rücken weich nach oben, um den Platz zu füllen, statt zu springen. Eine Rückgängig-Aktion stellt den Eintrag wieder her.',
    howItWorks:
      'Das Entfernen hat zwei Phasen, die sich leicht überlappen. Zuerst tritt der Inhalt des Eintrags mit opacity und einer kleinen Verschiebung oder Skalierung ab. Dann klappt der Platz zusammen, den er belegt hat: entweder, indem die Höhe der Zeile auf null animiert wird (sodass das normale Layout die folgenden Zeilen nach oben schiebt), oder, indem die Zeile sofort entfernt wird und jede verbleibende Zeile mit einem FLIP-transform von ihrer alten an ihre neue Position animiert wird. Wenn die Animation endet, wird der Eintrag aus den Daten entfernt. „Rückgängig“ fügt den Eintrag mit der umgekehrten Animation wieder ein.',
    trigger: 'Aktivieren eines Lösch-Bedienelements (Button, Menüeintrag, Wischaktion oder Tastenkürzel).',
    whyUseful:
      'Ein plötzlicher Sprung macht schwer erkennbar, was sich geändert hat, und kann Fehlklicks auf Zeilen verursachen, die sich unter dem Zeiger verschieben. Die Animation zeigt, welcher Eintrag verschwunden ist und wohin sich die anderen bewegt haben, und „Rückgängig“ macht die destruktive Aktion sicher.',
    userExperience: 'Die gelöschte Zeile verblasst, und die Liste schließt sich wie eine Schublade. Nichts springt.',
    commonlyUsed: ['Datei- und Dokumentlisten', 'Posteingänge und Benachrichtigungslisten', 'To-do-Listen', 'Warenkörbe und Einstellungslisten'],
  },
  technical: {
    animationProperties: ['opacity', 'transform: translateX() oder scale() für das Austreten', 'height (Höhen-Technik)', 'transform: translate() an den Nachbarn (FLIP-Technik)'],
    implementationTechniques: [
      'Austrittsanimation des Zeileninhalts mit der Web Animations API (fill: forwards) und Entfernen aus dem State in onfinish',
      'Zusammenklappen der Höhe: den Container der Zeile mit overflow: hidden von seiner gemessenen Höhe auf 0 animieren',
      'FLIP: Positionen messen, die Zeile entfernen, dann die Nachbarn mit transform von ihrer alten zur neuen Position animieren',
      'Das Zusammenklappen verzögern, bis das Austreten etwa zur Hälfte fertig ist, damit sich die beiden Phasen überlappen',
      'Rückgängig: den entfernten Eintrag und seinen Index einige Sekunden lang aufbewahren, ihn wieder einfügen und die umgekehrte Animation abspielen',
    ],
    suggestedTiming: 'Austreten 150 – 250 ms, Zusammenklappen 250 – 400 ms. Das gesamte Entfernen sollte unter etwa 500 ms bleiben; „Rückgängig“ bleibt rund 5 s verfügbar.',
    suggestedEasing: 'Eine Ease-out-Kurve wie cubic-bezier(0.22, 1, 0.36, 1): schneller Anfang, sanftes Ende.',
    performance: [
      'Eine Animation der Höhe erzwingt in jedem Frame Layout; bei kurzen Listen ist das in Ordnung, bei langen oder komplexen Listen ist FLIP mit transform vorzuziehen.',
      'Höhen einmal vor der Animation messen (nie in der Frame-Schleife).',
      'fill: forwards für das Austreten verwenden, damit die Zeile nicht kurz wieder aufblitzt, bevor sie entfernt wird.',
      'Eine Zeile außerhalb des sichtbaren Bereichs nicht animieren, sondern sofort entfernen.',
    ],
    accessibility: [
      'Das Ergebnis („Monthly Report.pdf gelöscht. Kann rückgängig gemacht werden.“) in einer aria-live-Region ansagen.',
      '„Rückgängig“ per Tastatur erreichbar und lange genug sichtbar halten (WCAG 2.2.1 Timing Adjustable ist für zeitlich begrenzte Aktionen relevant); für unwiderrufliches Löschen ein dauerhaftes Rückgängig oder eine Bestätigung erwägen.',
      'Den Tastaturfokus nach dem Löschen auf einen sinnvollen Nachbarn verschieben, damit er nicht an den body des Dokuments verloren geht.',
      'prefers-reduced-motion respektieren: Bewegung weglassen und sofort oder mit einer sehr kurzen Überblendung zusammenklappen.',
    ],
  },
  bestPractices: {
    whenToUse: ['Listen, aus denen Einträge entfernt werden und deren Wirkung sichtbar sein soll', 'Umkehrbares Löschen mit Rückgängig', 'Dichte Listen, in denen springende Zeilen Fehlklicks verursachen'],
    whenNotToUse: ['Massenlöschungen vieler Zeilen auf einmal (stattdessen eine Zusammenfassung animieren)', 'Sehr lange virtualisierte Listen, in denen Zeilen nicht gerendert sind'],
    recommendedBehavior: [
      'Erst austreten, dann zusammenklappen, mit leichter Überlappung',
      'Den gesamten Übergang unter etwa einer halben Sekunde halten',
      'Bei umkehrbarem Löschen „Rückgängig“ statt eines Bestätigungsdialogs anbieten',
      'Den Eintrag an seiner ursprünglichen Position mit einer passenden Eintrittsanimation wiederherstellen',
    ],
    commonMistakes: [
      'Den Eintrag aus dem DOM entfernen, bevor die Austrittsanimation endet, sodass sie nie zu sehen ist',
      'Die Höhe ohne overflow: hidden animieren, sodass Inhalt beim Zusammenklappen überläuft',
      'Den Abstand zwischen den Zeilen (margin oder gap) vergessen, sodass am Ende ein kleiner Sprung bleibt',
      'Den Tastaturfokus verlieren, wenn die fokussierte Zeile gelöscht wird',
    ],
    mobile: ['Mit einer Wischaktion kombinieren, sodass die Zeile in Richtung der Geste hinausgleitet; „Rückgängig“ in Daumenreichweite halten.'],
    reducedMotion: 'Die Bewegung und das animierte Zusammenklappen weglassen. Sofort entfernen oder kurz ausblenden und die Rückgängig-Meldung beibehalten.',
  },
  useCases: [
    { context: 'Dateimanager', example: 'Ein Dokument aus einer Projektliste löschen, mit einem kurzen Zeitfenster für „Rückgängig“.' },
    { context: 'E-Mail', example: 'Eine Nachricht nach einem Wischen archivieren; der Posteingang schließt die Lücke.' },
    { context: 'Warenkorb', example: 'Ein Produkt entfernen und die Summe aktualisieren, während die Zeilen nach oben rücken.' },
  ],
  interpretationNote:
    'Der Quellname „Delete collapase“ enthält einen Tippfehler für „Delete collapse“. Er wird als Übergang aus Austreten und Zusammenklappen eines entfernten Listeneintrags verstanden (auch bekannt als List Removal oder Austrittsanimation mit Layout-Animation), einschließlich „Rückgängig“.',
}

function implementation(config: ListItemRemovalConfig): ReturnType<DocsTranslation<ListItemRemovalConfig>['implementation']> {
  const height = config.technique === 'height'
  return {
    typescript: {
      ...(height ? { label: 'TypeScript (Zusammenklappen der Höhe)' } : {}),
      explanation: height
        ? 'Austreten und Zusammenklappen der Höhe ohne Framework, mit der Web Animations API. Die Werte stammen aus der aktuellen Konfiguration.'
        : 'Austreten ohne Framework, gefolgt von einem FLIP-Übergang für die übrigen Zeilen. Die Werte stammen aus der aktuellen Konfiguration.',
      notes: ['Die andere Technik lässt sich über „Technik zum Schließen der Lücke“ im Parameterbereich wählen.'],
    },
    'motion-react': {
      explanation: 'AnimatePresence hält das austretende Element gerendert, bis seine Austrittsanimation endet; die Prop layout animiert die Nachbarn (FLIP).',
      notes: ['Für die Höhen-Technik exit={{ height: 0, opacity: 0 }} mit overflow: hidden am Eintrag verwenden.'],
    },
    css: {
      explanation: 'Austreten und Zusammenklappen als CSS-Klassen, die per JavaScript umgeschaltet werden; der Trick mit grid-template-rows animiert ohne Messen auf die Höhe null.',
    },
  }
}

function prompt(config: ListItemRemovalConfig): string {
  const technique =
    config.technique === 'height'
      ? 'die Höhe der entfernten Zeile von ihrem gemessenen Wert auf 0 animieren (overflow: hidden an der Zeile), beginnend, wenn das Austreten zu etwa 55 % abgeschlossen ist, sodass die Zeilen darunter mit dem normalen Layout nach oben rücken'
      : 'die Zeile entfernen, nachdem das Austreten beendet ist, und jede verbleibende Zeile mit einem FLIP-transform (translateY) von ihrer vorherigen an ihre neue Position animieren, sodass nur transforms animiert werden'
  return `Implementiere ein animiertes Entfernen von Listeneinträgen („Delete Collapse“) mit Rückgängig.

Wenn der Lösch-Button einer Zeile aktiviert wird:
1. Austreten: Der Inhalt der Zeile animiert ${config.exitStyle === 'fade' ? 'opacity von 1 auf 0' : config.exitStyle === 'slide' ? 'opacity von 1 auf 0 und verschiebt sich dabei um 36 px nach rechts' : 'opacity von 1 auf 0 und skaliert dabei auf 0.9'} über ${config.exitDuration} ms mit ${config.easing} und bleibt in seinem Endzustand (fill: forwards).
2. Zusammenklappen: ${technique}. Das Zusammenklappen dauert ${config.collapseDuration} ms mit demselben Easing.
3. Den Eintrag erst aus den Daten entfernen, wenn die Animation abgeschlossen ist.

Etwa 5 Sekunden lang eine Meldung „Gelöscht: <Name>“ mit einem Rückgängig-Button zeigen. „Rückgängig“ fügt den Eintrag an seinem ursprünglichen Index mit der umgekehrten Animation wieder ein (der Platz öffnet sich, der Inhalt tritt ein). Mehrere Löschungen kurz hintereinander müssen flüssig bleiben.

Anforderungen:
- Die Web Animations API oder CSS-Übergänge verwenden; wo immer möglich opacity und transform animieren.
- Das Löschen und das Wiederherstellen in einer aria-live-Region ansagen; „Rückgängig“ muss per Tastatur bedienbar sein; den Fokus nach dem Löschen auf einem sinnvollen Nachbarn halten.
- prefers-reduced-motion respektieren: Bewegung weglassen und sofort oder mit einer kurzen Überblendung zusammenklappen; die Rückgängig-Meldung beibehalten.
- Zeilen dürfen am Ende der Animation nicht springen (Abstände oder Rahmen zwischen den Zeilen berücksichtigen).

Das Ergebnis soll ruhig und präzise wirken und zum Designsystem der Anwendung passen.`
}

export { documentation, implementation, prompt }
