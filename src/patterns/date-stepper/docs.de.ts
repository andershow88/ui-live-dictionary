import type { DocsTranslation } from '@/registry/localize'
import type { DateStepperConfig } from './index'

const documentation: DocsTranslation<DateStepperConfig>['documentation'] = {
  overview: {
    whatItIs:
      'Ein Date Stepper ist die Symbolleiste einer Tagesansicht: ein Feld mit dem aktuellen Datum, auf jeder Seite ein Pfeil, der einen Tag zurück oder vor blättert, und ein Button „Heute“. Er bewegt eine Terminübersicht, eine Zeiterfassung oder einen Tagesbericht Tag für Tag (oder Woche für Woche) durch die Zeit.',
    howItWorks:
      'Die Ansicht hält ein Datum als ganzzahlige Tagesnummer. Die Pfeile ziehen einen Tag ab oder zählen einen dazu (in der Wochenansicht sieben), „Heute“ setzt es zurück. Das Feld nennt das Datum relativ zu heute („Heute“, „Gestern“, „Morgen“, sonst den Wochentag) und darunter das volle Datum. Der Inhalt wird für das neue Datum neu gerendert und gleitet von der Seite herein, auf der das Datum liegt: vorwärts von rechts, zurück von links. Hältst du einen Pfeil gedrückt, wiederholt er den Schritt nach einer kurzen Pause, nach einigen Schritten schneller. Das Feld selbst ist ein Button und öffnet einen kompakten Monatskalender für den Sprung zu einem fernen Datum. Solange der Fokus in der Symbolleiste liegt, blättern Pfeil links und Pfeil rechts, T führt zurück zu heute, und eine Live-Region mit aria-live="polite" sagt das neue Datum und seinen Inhalt an.',
    trigger: 'Klicken oder Halten eines Pfeils, Klicken auf „Heute“ oder das Datumsfeld, oder Pfeil links, Pfeil rechts und T, solange der Fokus in der Symbolleiste liegt.',
    whyUseful:
      'In einer Tagesansicht geht es meist zum Nachbartag oder zurück zu heute. Ein Klick pro Schritt ist schneller, als jedes Mal eine Datumsauswahl zu öffnen; der relative Name beantwortet „Welchen Tag sehe ich gerade?“ auf einen Blick, und die Richtung des Gleitens bestätigt, in welche Richtung sich die Ansicht bewegt hat.',
    userExperience:
      'Das Datum bleibt stehen, während sich der Inhalt darunter bewegt. Ein Schritt zurück schiebt den Tag nach rechts hinaus und den früheren von links herein; „Heute“ bringt die Ansicht sofort zurück und ruht danach still, bis die Ansicht heute wieder verlässt.',
    commonlyUsed: ['Tages- und Wochenansichten in Kalendern', 'Zeiterfassung und Stundenzettel', 'Tagesberichte und Analytics-Dashboards', 'Aktivitäts- und Gesundheits-Tracker', 'Buchungs- und Schichtpläne'],
  },
  technical: {
    animationProperties: ['transform: translateX() und opacity des hereinkommenden und des hinausgehenden Inhalts', 'bei reduzierter Bewegung nur opacity'],
    implementationTechniques: [
      'Daten als ganzzahlige Tagesnummern (Tage seit dem 1. Januar 1970): Ein Schritt ist eine einfache Addition und landet rund um eine Sommerzeitumstellung nie auf dem falschen Tag',
      'Relative Namen aus Intl.RelativeTimeFormat mit numeric: "auto" („gestern“, „heute“, „morgen“), das volle Datum aus Intl.DateTimeFormat und das Datum in <time datetime>',
      'Gleiten in Blätterrichtung mit Element.animate(): Der neue Inhalt kommt von der Seite der Bewegung herein, der alte geht zur anderen Seite hinaus; der nächste Schritt bricht ein laufendes Gleiten ab',
      'Wiederholen beim Halten ab pointerdown: ein Schritt sofort, Wiederholungen nach etwa 400 ms, nach einigen schneller; pointerup, pointerleave, pointercancel oder die Grenze beenden sie',
      'aria-disabled statt disabled für „Heute“, solange heute gezeigt wird, und für den Pfeil nach vorn an der Grenze, damit der Tastaturfokus nie aus der Symbolleiste fällt',
      'Tastaturbehandlung an einer role="group" um die Bedienelemente: Pfeil links, Pfeil rechts und T wirken nur, solange der Fokus darin liegt',
      'Eine Live-Region mit aria-live="polite", die „Donnerstag, 17. Dezember 2026, gestern. 4 Einträge, 4 h 15 min“ ansagt; ein gehaltener Pfeil oder eine wiederholende Taste sagt nur an, wo sie stehen bleibt',
    ],
    suggestedTiming: 'Ein Gleiten von etwa 200 – 300 ms für einen einzelnen Schritt und ein kürzeres (etwa 160 ms), solange ein Pfeil gehalten wird; Wiederholungen nach etwa 400 ms, dann alle 160 ms, dann alle 80 ms.',
    suggestedEasing: 'Eine ease-out-Kurve wie cubic-bezier(0.22, 1, 0.36, 1) für den hereinkommenden Inhalt; der hinausgehende Inhalt blendet in kürzerer Zeit aus.',
    performance: [
      'Nur den gezeigten Zeitraum rendern und seinen Inhalt aus dem Datum ableiten, statt mehrere Tage eingehängt zu halten.',
      'Ein laufendes Gleiten abbrechen, wenn der nächste Schritt beginnt, statt beim Halten eines Pfeils Animationen anzustauen.',
      'Nur transform und opacity animieren; der Inhaltsbereich behält seine Größe, sodass drumherum nichts neu umbricht.',
      'Die Daten eines Tages bei Bedarf laden und die Nachbartage vorab holen, damit sich ein Schritt sofort anfühlt.',
    ],
    accessibility: [
      'Die Pfeile mit ihrer Einheit benennen („Vorheriger Tag“, „Nächster Tag“); das Datumsfeld behält seinen sichtbaren Text im zugänglichen Namen und ergänzt „Datum wählen“.',
      'Eine beschriftete role="group" verwenden, nicht role="toolbar": Das Toolbar-Pattern des APG bewegt mit Pfeil links und Pfeil rechts den Fokus zwischen den Bedienelementen, hier ändern sie das Datum. Tab wechselt zwischen den Bedienelementen.',
      'Nicht verfügbare Bedienelemente mit aria-disabled="true" fokussierbar halten („Heute“, solange heute gezeigt wird, der Pfeil nach vorn an der Grenze) und ansagen, warum ein Schritt gesperrt ist.',
      'Das neue Datum in einer Live-Region mit aria-live="polite" ansagen; solange ein Pfeil gehalten wird oder eine Taste wiederholt, nur das Datum ansagen, auf dem sie stehen bleiben.',
      'T und die Pfeiltasten nie zu globalen Tastenkürzeln machen: Sie wirken nur, solange der Fokus in der Symbolleiste liegt.',
      'Der Kalender folgt dem Raster des Date Pickers im APG: ein Tab-Stopp, Pfeiltasten um einen Tag oder eine Woche, Bild auf und Bild ab um einen Monat (mit Umschalt um ein Jahr), Enter oder Leertaste wählen, Esc schließt und gibt den Fokus an das Datumsfeld zurück.',
    ],
    compatibility: [
      'HTMLInputElement.showPicker(), mit der das Beispiel die native Datumsauswahl aus dem Datumsfeld öffnet, ist Baseline weitgehend verfügbar. Sie braucht eine Nutzeraktion und wirft in einem iframe von einem anderen Ursprung eine Ausnahme; halte deshalb eine Ausweichlösung bereit.',
    ],
  },
  bestPractices: {
    whenToUse: [
      'Eine Ansicht zeigt jeweils einen Tag oder eine Woche, und meist geht es zu benachbarten Tagen',
      'Die Rückkehr zu heute ist eine häufige Aktion',
      'Das Datum ist der Kontext des Inhalts, kein Wert, der in ein Formular eingetragen wird',
    ],
    whenNotToUse: [
      'Ein Datum in einem Formular eingeben, etwa ein Geburts- oder Lieferdatum: Dafür ein Datumsfeld oder eine Datumsauswahl verwenden',
      'Einen Zeitraum mit Beginn und Ende wählen: Dafür eine Zeitraumauswahl verwenden',
      'Einträge, die über lange Zeiträume verstreut sind: Eine Liste oder eine Monatsübersicht findet sie schneller als Blättern',
    ],
    recommendedBehavior: [
      'Dem Datumsfeld eine feste Breite geben, damit die Pfeile nie unter dem Zeiger wandern, wenn die Beschriftung länger oder kürzer wird',
      'Den Tag relativ zu heute benennen (Heute, Gestern, Morgen) und zusätzlich das volle Datum zeigen',
      'Den Inhalt in Blätterrichtung gleiten lassen und die Symbolleiste stillhalten',
      '„Heute“ zurücknehmen, solange heute gezeigt wird, aber fokussierbar lassen',
      'Einen gehaltenen Pfeil wiederholen lassen und an einer Grenze anhalten, statt über sie hinauszuspringen',
      'Den Sprung zu einem fernen Datum direkt im Datumsfeld anbieten',
    ],
    commonMistakes: [
      'Zum Blättern 24 Stunden auf ein Date in Ortszeit addieren, was rund um eine Sommerzeitumstellung auf dem falschen Tag landet',
      'Das Attribut disabled an „Heute“ oder am Pfeil nach vorn verwenden, sodass der Tastaturfokus verloren geht, sobald sie nicht mehr verfügbar sind',
      'Pfeil links, Pfeil rechts oder T auf der ganzen Seite binden, wo sie Textfelder und andere Tastaturbedienung stören',
      'Jeden Zwischentag ansagen, während ein Pfeil gehalten wird',
      'Die Symbolleiste mit dem Inhalt gleiten lassen, sodass sich das Datum von den Pfeilen entfernt',
      'Nur einen Wochentag ohne Datum zeigen, der eine Woche später mehrdeutig wird',
    ],
    mobile: [
      'Den Pfeilen Touch-Flächen von etwa 44 px geben und das Kontextmenü beim langen Drücken verhindern, damit Halten wiederholt.',
      'Auf Touchscreens kommt oft ein waagerechtes Wischen über den Inhalt hinzu; die Pfeile bleiben der sichtbare und barrierefreie Weg.',
    ],
    reducedMotion:
      'Der Inhalt wechselt mit einer kurzen Überblendung von etwa 140 ms ohne seitliche Bewegung, und der Kalender blendet ein, ohne herabzugleiten. Das Datumsfeld und die Ansage zeigen das neue Datum trotzdem, sodass der Wechsel nie von Bewegung abhängt.',
  },
  useCases: [
    { context: 'Zeiterfassung', example: 'Durch die Einträge der letzten Tage blättern und zurück zu heute springen.' },
    { context: 'Kalender', example: 'Eine Tages- oder Wochenansicht mit Terminen, Pfeilen für vor und zurück und einem Button „Heute“.' },
    { context: 'Berichte', example: 'Ein täglicher Umsatzbericht, der nicht über heute hinausgeht.' },
  ],
  interpretationNote:
    'Für dieses Bedienelement gibt es keinen festen Namen. „Date Stepper“ beschreibt es; Produkte nennen es auch Datumsnavigation, Tageswechsler oder einfach Buttons für den vorherigen und nächsten Tag. Es ist kein Stepper im Sinne eines mehrstufigen Formulars und kein Zahlenfeld mit Pfeilen.',
}

function implementation(_config: DateStepperConfig): ReturnType<DocsTranslation<DateStepperConfig>['implementation']> {
  return {
    react: {
      explanation:
        'Der Stepper mit der aktuellen Konfiguration: Pfeile, Datumsfeld und „Heute“ in einer beschrifteten Gruppe, Tastaturbehandlung innerhalb der Gruppe, eine höfliche Ansage und der Inhalt, der am gezeigten Zeitraum hängt. Er verwendet die echte Uhr und die Sprache der Besucher.',
      notes: [
        'Die Demo lässt zusätzlich den alten Inhalt hinausgleiten, während der neue hereinkommt; dafür braucht es eine zweite Ebene für den hinausgehenden Inhalt, die nach ihrer Animation entfernt wird.',
        'Kann die Seite über Mitternacht offen bleiben, „heute“ neu bestimmen, wenn der Tab wieder sichtbar wird (visibilitychange), oder um Mitternacht.',
      ],
    },
    labels: {
      explanation: 'Tagesarithmetik mit ganzen Zahlen und die Beschriftungen des Datumsfelds aus Intl.RelativeTimeFormat und Intl.DateTimeFormat, in jeder Sprache.',
    },
  }
}

function prompt(config: DateStepperConfig): string {
  const week = config.unit === 'week'
  const unit = week ? 'Woche' : 'Tag'
  const units = week ? 'eine Woche' : 'einen Tag'
  const duration = String(config.duration)
  return `Baue einen Date Stepper in React und TypeScript: die Symbolleiste einer Tagesansicht (zum Beispiel einer Zeiterfassung), deren Inhalt darunter mit dem Datum wechselt.

Aufbau: Ein Datumsfeld in der Mitte zeigt in einer kleinen ersten Zeile das Datum relativ zu heute (${week ? '„Diese Woche“, „Letzte Woche“, „Nächste Woche“, sonst „KW 49“' : '„Heute“, „Gestern“, „Morgen“, sonst den Wochentag'}) und darunter ${week ? 'den Zeitraum („14. – 20. Dez. 2026“); Wochen beginnen wie in ISO 8601 am Montag' : 'das volle Datum („18. Dezember 2026“)'}, in <time datetime>. Ein Pfeil-Button links blättert ${units} zurück, einer rechts ${units} vor, und ein Button „Heute“ sitzt neben dem rechten Pfeil. Gib dem Feld eine feste Breite, damit die Pfeile nie wandern, wenn die Beschriftung länger oder kürzer wird.

Daten: Halte das gezeigte Datum als ganzzahlige Tagesnummer (Tage seit dem 1. Januar 1970) und blättere durch Addition von ${week ? '7' : '1'}; addiere nie 24 Stunden auf ein Date in Ortszeit. Formatiere die Beschriftungen mit Intl.DateTimeFormat und Intl.RelativeTimeFormat (numeric: "auto").

Heute: Solange ${week ? 'die aktuelle Woche' : 'heute'} gezeigt wird, ist „Heute“ zurückgenommen und hat aria-disabled="true", bleibt aber fokussierbar; überall sonst führt der Button sofort zurück.

${config.limitToToday ? 'Grenze: nichts nach heute, wie in einem Bericht. Solange heute gezeigt wird, hat der Pfeil nach vorn aria-disabled="true", spätere Tage im Kalender sind nicht wählbar, und ein gesperrter Schritt sagt „Keine Tage nach heute“ an.' : 'Keine Grenze: Die Pfeile können auch in die Zukunft blättern.'}

Bewegung: ${config.slide ? `Der Inhalt gleitet in Blätterrichtung über ${duration} ms mit cubic-bezier(0.22, 1, 0.36, 1): Vorwärts kommt ${week ? 'die neue Woche' : 'der neue Tag'} von rechts herein und ${week ? 'die alte' : 'der alte'} geht nach links hinaus, zurück umgekehrt. Animiere nur transform und opacity mit Element.animate() und brich ein laufendes Gleiten ab, wenn der nächste Schritt beginnt. Bei prefers-reduced-motion: reduce etwa 140 ms überblenden, ohne Bewegung.` : 'in dieser Konfiguration kein Gleiten: Der Inhalt wechselt sofort.'}

${config.holdToRepeat ? `Wiederholen beim Halten: Ein Druck auf einen Pfeil blättert sofort; gehalten wiederholt er nach 400 ms alle 160 ms und nach fünf Wiederholungen alle 80 ms und hört bei pointerup, pointerleave, pointercancel oder an der Grenze auf. Verhindere das Kontextmenü beim langen Drücken.${config.slide ? ' Während des Haltens kürzer gleiten (160 ms).' : ''} Sage nur ${week ? 'die letzte Woche' : 'den letzten Tag'} an.` : 'Kein Wiederholen beim Halten: Jeder Klick blättert einmal.'}

${config.calendarJump ? 'Sprung per Kalender: Das Datumsfeld ist ein Button, der einen kompakten Monatskalender (oder die native Datumsauswahl über showPicker()) für den Sprung zu einem fernen Datum öffnet. Folge dem Raster des Date Pickers im APG: ein Tab-Stopp, Pfeiltasten um einen Tag oder eine Woche, Bild auf und Bild ab um einen Monat, Enter wählt, Esc schließt und gibt den Fokus an das Datumsfeld zurück.' : 'Kein Sprung per Kalender: Das Datumsfeld zeigt nur das Datum.'}

Tastatur: Fasse Pfeile, Datumsfeld und „Heute“ in einer role="group" mit aria-label="Datumsnavigation" zusammen (nicht role="toolbar", deren Pfeiltasten den Fokus bewegen). Solange der Fokus darin liegt, blättern Pfeil links und Pfeil rechts, und T führt zurück zu heute; binde diese Tasten nie global. Bei Tastenwiederholung still blättern und erst beim Loslassen (keyup) ansagen.

Barrierefreiheit: Benenne die Pfeile „Vorherige${week ? ' Woche' : 'r Tag'}“ und „Nächste${week ? ' Woche' : 'r Tag'}“, behalte den sichtbaren Text des Datumsfelds in seinem Namen und ergänze „Datum wählen“, und gib jedem Bedienelement einen sichtbaren Fokusring. Sage ${week ? 'jede neue Woche' : 'jeden neuen Tag'} in einer Live-Region mit aria-live="polite" zusammen mit ihrem Inhalt an, zum Beispiel „Donnerstag, 17. Dezember 2026, gestern. 4 Einträge, 4 h 15 min“.

Erwartetes Ergebnis: ein Klick pro ${unit}, ein Datumsfeld, das stehen bleibt und ${week ? 'die Woche' : 'den Tag'} relativ zu heute benennt, Inhalt, der sich so bewegt wie das Datum, und „Heute“ von überall einen Klick entfernt.`
}

export { documentation, implementation, prompt }
