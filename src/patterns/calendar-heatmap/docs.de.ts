import type { DocsTranslation } from '@/registry/localize'
import type { CalendarHeatmapConfig } from './index'

const documentation: DocsTranslation<CalendarHeatmapConfig>['documentation'] = {
  overview: {
    whatItIs:
      'Eine Kalender-Heatmap zeigt einen Wert pro Tag als Raster kleiner Zellen: Spalten sind Wochen, Zeilen sind Wochentage, und jede Zelle ist in wenigen Stufen nach ihrem Wert eingefärbt. Bekannt ist sie vor allem als Beitragsgrafik auf Profilen von Code-Hosting-Diensten; sie passt zu jeder Anzahl, die an Tagen anfällt: Commits, Trainings, Bestellungen, Support-Tickets.',
    howItWorks:
      'Der Zeitraum (zum Beispiel die letzten sechs Monate bis heute) wird in Wochenspalten aufgeteilt, die am gewählten Wochentag beginnen; die erste und die letzte Spalte sind daher nur teilweise gefüllt. Jeder Wert wird einer Stufe zugeordnet: Tage ohne Aktivität erhalten den leeren Farbton, und die aktiven Tage werden in gleich große Intervalle bis zum größten Wert des Zeitraums aufgeteilt. Die Farbtöne mischen eine Token-Farbe mit der Fläche, sodass sich die Stufen im hellen und im dunklen Erscheinungsbild in der Helligkeit unterscheiden. Monatsnamen stehen über den Wochen, die sie überwiegend abdecken, Wochentage neben den Zeilen, und eine Legende reicht von weniger zu mehr. Hovern über einer Zelle oder ihr Fokus zeigt einen Tooltip mit genauem Wert und Datum; die Wahl einer Zelle filtert die Liste darunter.',
    trigger: 'Zeigerbewegung über den Zellen, die Pfeiltasten, solange das Raster den Fokus hat, und ein Klick oder Enter, um einen Tag zu wählen.',
    whyUseful:
      'Hunderte Tage passen auf wenig Fläche, und Muster, die eine Liste von Summen oder ein Liniendiagramm verbirgt, werden sichtbar: der Wochenrhythmus, Serien, Urlaube und ungewöhnliche Spitzen. Die genauen Zahlen bleiben nur ein Hovern oder einen Tastendruck entfernt.',
    userExperience:
      'Auf den ersten Blick wirkt das Raster wie eine Textur: volle Wochen sind dicht, Wochenenden und Urlaube blass. Wer darüberfährt, sieht Anzahl und Datum jedes Tages, ohne die Ansicht zu verlassen. Mit der Tastatur führen die Pfeiltasten durch Tage und Wochen, ein Fokusring und der Tooltip folgen, und ein Screenreader liest den Namen des aktiven Tages vor.',
    commonlyUsed: ['Beitragsgrafiken auf Profilen von Code-Hosting-Diensten', 'Habit- und Fitness-Tracker', 'Dashboards für Support und Störungen', 'Bestellungen oder Anmeldungen pro Tag in Analytics'],
  },
  technical: {
    animationProperties: ['opacity für die gestaffelte Einblendung, Woche für Woche', 'transform für Tooltip und Fokusring, die von Zelle zu Zelle wandern'],
    implementationTechniques: [
      'Tage als ganzzahlige Tagesnummern in UTC (Date.UTC() geteilt durch 86 400 000), damit sich Wochen und Monate nie mit Zeitzonen oder Sommerzeit verschieben',
      'Eine <table role="grid">: eine Zeile pro Wochentag mit Zeilenkopf, Monatsnamen als Spaltenköpfe über ihren Wochen, eine gridcell pro Tag',
      'aria-activedescendant am fokussierten Raster zeigt auf die aktive Zelle, sodass das Raster ein einziger Tab-Stopp ist und die Zellen keinen tabindex brauchen',
      'Stufen aus gleich großen Intervallen über den Zeitraum: Stufe = ceil(Wert × Stufen ÷ Maximum), die Null bleibt eine eigene Stufe',
      'Farbtöne aus einer Token-Farbe mit color-mix(in oklab, …) in Richtung der Fläche und für die kräftigsten Stufen in Richtung der Vordergrundfarbe',
      'Ein Tooltip und wenige Ring-Ebenen, die an der aktiven Zelle ausgerichtet werden, sodass Hover und Fokus die Zellen nie neu rendern',
    ],
    suggestedTiming:
      'Tooltip und Hover-Umriss sofort zeigen; den Tooltip zwischen benachbarten Zellen in etwa 90 ms gleiten lassen. Eine gestaffelte Einblendung kurz halten: etwa 20 – 25 ms pro Woche und 260 ms pro Zelle, insgesamt höchstens etwa eine Sekunde.',
    suggestedEasing: 'ease-out für das Einblenden und das Gleiten des Tooltips; kein Easing für den Hover-Umriss.',
    performance: [
      'Ein Jahr sind etwa 370 Zellen: Sie einmal pro Änderung der Daten oder der Konfiguration rendern und den Hover-Zustand außerhalb der Zellkomponenten halten.',
      'Die Stufe einer Zelle beim Rendern ableiten, statt sie zu speichern.',
      'Ein einziges Tooltip-Element für das ganze Raster verwenden statt eines pro Zelle.',
    ],
    accessibility: [
      'Jeder Zelle einen zugänglichen Namen mit Wert und Datum geben („4 Commits am Freitag, 18. Dezember 2026“), damit die Farbe nie der einzige Träger des Werts ist.',
      'Das Raster mit aria-activedescendant (wie hier) oder einem Roving Tabindex zu einem einzigen Tab-Stopp machen. Pfeil nach oben und unten springen um einen Tag, nach links und rechts um eine Woche, Pos1 und Ende zum ersten und letzten Tag der Woche, Bild auf und Bild ab um vier Wochen, Strg + Pos1 und Strg + Ende zum ersten und letzten Tag des Zeitraums.',
      'Einen sichtbaren Fokusring an der aktiven Zelle zeichnen, solange das Raster den Tastaturfokus hat, und dort auch den Tooltip zeigen.',
      'Esc blendet den Tooltip aus, ohne Zeiger oder Fokus zu bewegen, wie es WCAG 1.4.13 Content on Hover or Focus für Inhalte verlangt, die bei Hover oder Fokus erscheinen.',
      'Farbtöne wählen, deren Helligkeit sich von Stufe zu Stufe in beiden Erscheinungsbildern deutlich unterscheidet, und jeder Stufe der Legende eine Textentsprechung geben („4–7 Commits“).',
      'Wenn die Wahl eines Tages Inhalte an anderer Stelle ändert, dies in einer Live-Region mit aria-live="polite" ansagen.',
    ],
  },
  bestPractices: {
    whenToUse: [
      'Eine Anzahl pro Tag über Wochen oder Monate, bei der der Rhythmus wichtiger ist als einzelne genaue Werte',
      'Beständigkeit, Serien oder Lücken auf einen Blick zeigen',
      'Dashboards und Profile mit wenig Platz für eine lange Zeitreihe',
    ],
    whenNotToUse: [
      'Genaue Vergleiche zwischen Tagen (dafür ein Balkendiagramm oder eine Tabelle verwenden)',
      'Daten mit positiven und negativen Werten, die eine divergierende Skala statt Stufen einer Farbe brauchen',
      'Ein Zeitraum von nur wenigen Tagen, bei dem eine Liste klarer ist',
    ],
    recommendedBehavior: [
      'Die Daten als das kennzeichnen, was sie sind, und die Summe neben dem Raster zeigen',
      'Die Woche an dem Wochentag beginnen lassen, den die Nutzer erwarten',
      'Den leeren Farbton deutlich von der hellsten Stufe unterscheiden',
      'Die Legende von weniger zu mehr neben das Raster setzen',
      'Ist das Raster breiter als sein Container, zu Beginn an das Ende mit den neuesten Wochen scrollen',
    ],
    commonMistakes: [
      'Den Wert nur über Farbe vermitteln, ohne zugängliche Namen, Tooltip oder Liste',
      'Zu viele Stufen, die einander gleichen, besonders im dunklen Erscheinungsbild',
      'Date-Arithmetik in Ortszeit, die Tage rund um Sommerzeitumstellungen in andere Wochen verschiebt',
      'Jede Zelle zu einem Tab-Stopp machen, sodass Tastaturnutzer Hunderte Male Tab drücken müssen',
      'Die Stufen an einem Ausreißer ausrichten, sodass fast jeder Tag in den hellsten Farbton fällt',
    ],
    mobile: [
      'Das Raster waagerecht scrollen lassen und bei der neuesten Woche beginnen, statt die Zellen unter eine lesbare Größe zu verkleinern.',
      'Zellen sind kleine Ziele: Einen Tag per Tippen wählen und seine Details unter dem Raster zeigen, wo Platz für genaue Werte ist.',
    ],
    reducedMotion:
      'Die Zellen erscheinen sofort, statt Woche für Woche eingeblendet zu werden, und Tooltip und Fokusring springen ohne Gleiten von Zelle zu Zelle. Die Werte, der Tooltip und der Fokusring selbst bleiben unverändert.',
  },
  useCases: [
    { context: 'Entwicklerwerkzeuge', example: 'Commits oder Deployments pro Tag auf der Seite eines Repositorys.' },
    { context: 'Gesundheit und Gewohnheiten', example: 'Trainings oder erledigte Gewohnheiten pro Tag über ein Jahr.' },
    { context: 'Betrieb', example: 'Support-Tickets oder Störungen pro Tag, mit ruhigen Phasen und Spitzen auf einen Blick.' },
  ],
}

function implementation(_config: CalendarHeatmapConfig): ReturnType<DocsTranslation<CalendarHeatmapConfig>['implementation']> {
  return {
    react: {
      explanation:
        'Eine vollständige Heatmap-Komponente: Wochenspalten aus ganzzahligen UTC-Tagesnummern, gestufte Farbtöne aus Design-Tokens, zugängliche Namen, ein einziger Tab-Stopp mit aria-activedescendant, ein Tooltip für Hover und Fokus und ein gewählter Tag, der an die Elternkomponente gemeldet wird.',
      notes: [
        'Den Container .heatmap-scroll beim Einhängen an sein Ende scrollen (scrollLeft = scrollWidth), wenn das Raster breiter ist als sein Container, damit die neuesten Wochen sichtbar sind.',
        'Die Stufenbeschriftungen der Legende durch die Wertebereiche der eigenen Daten ersetzen (zum Beispiel „4–7 Commits“), wenn diese Bereiche für Lesende aussagekräftig sind.',
      ],
    },
  }
}

function prompt(config: CalendarHeatmapConfig): string {
  const { range, levels, weekStart, weekdayLabels, cellShape, stagger } = config
  return `Baue eine Kalender-Heatmap (Beitragsgrafik) in React und TypeScript, die Commits pro Tag für die letzten ${range} Monate bis heute zeigt.

Layout: Wochen als Spalten und Wochentage als Zeilen; jede Wochenspalte beginnt am ${weekStart === 'monday' ? 'Montag' : 'Sonntag'}, daher sind die erste und die letzte Spalte nur teilweise gefüllt. ${cellShape === 'square' ? 'Quadratische Zellen mit scharfen Ecken' : 'Quadratische Zellen mit leicht abgerundeten Ecken'} und einem Abstand von etwa 3 px. Monatsnamen über den Wochen, die sie überwiegend abdecken (eine Spalte gehört zum Monat ihres mittleren Tages; blende die Beschriftung eines Monats aus, der weniger als zwei Spalten umfasst). ${weekdayLabels ? 'Wochentagsbeschriftungen Mo, Mi und Fr neben den Zeilen; die übrigen Zeilen tragen ihren vollen Namen nur für Screenreader.' : 'Keine sichtbaren Wochentagsbeschriftungen; jeder Zeilenkopf trägt trotzdem den vollen Wochentag für Screenreader.'} Über dem Raster ein Titel und eine Zusammenfassung mit der Summe („511 Commits in den letzten ${range} Monaten · 119 aktive Tage“); darunter eine Legende „Weniger ▢▢▢ Mehr“ mit einer Textentsprechung für jede Stufe. Kennzeichne Beispieldaten als Beispieldaten.

Daten und Farbe: Berechne Daten als ganzzahlige Tagesnummern in UTC (Date.UTC / 86 400 000), nie mit Arithmetik in Ortszeit. Ordne jeden Wert einer Stufe zu: 0 ist eine eigene, leere Stufe; aktive Tage erhalten ${levels} Stufen in gleich großen Intervallen bis zum größten Wert des Zeitraums (Stufe = ceil(Wert × ${levels} ÷ Maximum)). Bilde die Farbtöne aus einem Design-Token mit color-mix(in oklab, var(--chart-1) N%, var(--card)) und gehe für die kräftigste Stufe über die volle Farbe hinaus in Richtung var(--foreground), damit sich die Helligkeit benachbarter Stufen im hellen und im dunklen Erscheinungsbild deutlich unterscheidet. Die leere Stufe ist eine schwache Mischung der Vordergrundfarbe in die Fläche.

Interaktion: Ein einziger Tooltip innerhalb der Komponente zeigt zuerst den genauen Wert und dann das Datum („4 Commits“, „Fr., 18. Dez. 2026“) für die Zelle unter dem Zeiger oder für die aktive Zelle, solange das Raster den Tastaturfokus hat; er sitzt über der Zelle, klappt am oberen Rand nach unten und bleibt innerhalb der Komponente. Ein Klick auf eine Zelle oder Enter bzw. Leertaste wählen den Tag: Zeige seine Commits in einer Liste unter dem Raster und sage „Commits vom Freitag, 18. Dezember 2026 unten aufgelistet“ in einer Live-Region mit aria-live="polite" an. Esc blendet den Tooltip aus.

Barrierefreiheit: Rendere eine <table role="grid" aria-readonly="true" tabIndex={0}> mit Zeilenköpfen für die Wochentage und Spaltenköpfen für die Monate. Das Raster ist ein einziger Tab-Stopp: aria-activedescendant zeigt auf die aktive gridcell. Pfeil nach oben und unten springen um einen Tag, nach links und rechts um eine Woche (ohne den Zeitraum zu verlassen), Pos1 und Ende zum ersten und letzten Tag der Woche, Bild auf und Bild ab um bis zu vier Wochen in derselben Zeile, Strg + Pos1 und Strg + Ende zum ersten und letzten Tag. Jede Tageszelle hat ein aria-label mit Wert und Datum („4 Commits am Freitag, 18. Dezember 2026“), der gewählte Tag hat aria-selected="true", und die aktive Zelle zeigt einen 2 px breiten Fokusring in der Fokusfarbe, solange das Raster den Tastaturfokus hat.

Bewegung: ${stagger ? 'Blende die Zellen beim ersten Anzeigen Woche für Woche ein (nur opacity, etwa 260 ms pro Zelle, die ganze Einblendung unter einer Sekunde); ' : 'Keine Einblendung beim ersten Anzeigen; '}der Tooltip gleitet in etwa 90 ms zwischen benachbarten Zellen. Bei prefers-reduced-motion erscheint alles sofort, und der Tooltip springt.

Responsiv: Ist das Raster breiter als sein Container, scrolle es waagerecht in seinem eigenen Container und beginne bei der neuesten Woche, statt die Zellen unter etwa 10 px zu verkleinern.`
}

export { documentation, implementation, prompt }
