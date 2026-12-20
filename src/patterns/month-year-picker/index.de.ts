import { definePatternTranslation } from '@/registry/localize'

export default definePatternTranslation({
  aliases: ['Monatsauswahl', 'Jahresauswahl', 'Monats- und Jahresauswahl', 'Kalender mit Jahresansicht'],
  shortDescription: 'Ein Kalender, der von Tagen auf Monate und Jahre herauszoomt, sodass ein fernes Datum nur wenige Klicks braucht.',
  description:
    'Die Überschrift der Tagesansicht öffnet ein Raster mit den zwölf Monaten, und deren Überschrift öffnet eine Seite mit Jahren. Die Wahl eines Jahres zoomt zurück in seine Monate, die Wahl eines Monats in seine Tage, sodass ein Geburtsdatum vor Jahrzehnten eine Handvoll Klicks braucht statt Hunderter Monatsschritte. Als Monatsauswahl endet sie auf der Monatsebene: Die Wahl eines Monats schließt die Auswahl ab.',
  tags: ['Monatsauswahl', 'Jahresauswahl', 'Kalender', 'Geburtsdatum', 'Zoom', 'Raster', 'Roving Tabindex', 'Live-Region', 'Tastatur'],
  searchKeywords: [
    'Jahr im Kalender schnell wählen',
    'Kalender auf Monate und Jahre herauszoomen',
    'Monat und Jahr auswählen',
    'Kalender für das Geburtsdatum',
    'zu einem fernen Jahr springen',
    'Berichtsmonat auswählen',
    'Kalenderüberschrift öffnet Jahresliste',
    'Kalender mit Jahrzehntansicht',
  ],
  performanceNote:
    'Eine Ebene hat höchstens 42 Zellen. Der Zoom animiert nur transform und opacity zweier Ebenen mit Element.animate(), was der Compositor ohne Layout ausführen kann; solange der Kalender ruht, läuft keine Animation.',
  interactionLabel: 'Komponente',
  trigger: 'Klick auf die Kalenderüberschrift zum Herauszoomen, Wahl eines Jahres oder Monats zum Hineinzoomen oder Tastatur im Raster',
  techniques: ['Kalenderebenen: Tage, Monate, Jahre', 'Zoom-Übergang mit Ursprung an der gewählten Zelle', 'Raster mit Roving Tabindex', 'Tagesarithmetik mit ganzen Zahlen in UTC', 'Live-Region mit aria-live="polite"', 'Begrenzung auf die Vergangenheit'],
  parameters: {
    granularity: {
      label: 'Auswahl von',
      description: 'Tag: Monats- und Jahresraster führen zurück zu einem Tag. Monat: Die Wahl eines Monats schließt die Auswahl ab.',
      options: { day: 'Tag', month: 'Monat' },
    },
    yearsPerPage: { label: 'Jahre pro Seite', description: 'Wie viele Jahre das Jahresraster zeigt; Bild auf und Bild ab springen um so viele weiter.' },
    limitPast: { label: 'Nur Vergangenheit', description: 'Sperrt alle Tage, Monate und Jahre nach heute, wie bei einem Geburtsdatum.' },
    zoom: { label: 'Zoom-Animation', group: 'Bewegung', description: 'Skaliert und blendet zwischen den Ebenen: heraus beim Aufsteigen, hinein beim Absteigen.' },
    duration: { label: 'Zoom-Dauer', group: 'Bewegung', description: 'Dauer des Zooms zwischen zwei Ebenen.' },
  },
  presets: {
    'date-of-birth': { name: 'Geburtsdatum', description: 'Tage, nur Vergangenheit, zwölf Jahre pro Seite.' },
    'report-month': { name: 'Berichtsmonat', description: 'Endet auf der Monatsebene; nur vergangene Monate.' },
    planning: { name: 'Planung', description: 'Zukünftige Daten erlaubt, sechzehn Jahre pro Seite.' },
    instant: { name: 'Sofort', description: 'Die Ebenen wechseln ohne Zoom.' },
  },
  comparison: {
    baselineLabel: 'Nur Monatspfeile',
    enhancedLabel: 'Zoom-Ebenen',
    description:
      'Pfeile, die jeweils einen Monat weitergehen, brauchen Hunderte Klicks bis zu einem Geburtsdatum; das Herauszoomen auf Monate und Jahre erreicht es mit einer Handvoll. Beide Seiten zählen ihre Klicks.',
  },
  instruction: 'Klicke auf die Kalenderüberschrift, um auf Monate und Jahre herauszuzoomen, und wähle dann das Zieldatum. Im Raster funktionieren Pfeiltasten, Bild auf / Bild ab, Enter und Esc.',
  related: {
    'date-picker': 'Die Auswahl eines einzelnen Datums, deren Kalender die Monats- und Jahresebenen erweitern.',
    'date-range-picker': 'Nutzt dasselbe Tagesraster und dasselbe Tastaturmodell nach APG für Start- und Enddatum.',
    'segmented-date-field': 'Tag, Monat und Jahr einzutippen ist schneller, wenn das genaue Datum bekannt ist.',
    'roving-tabindex': 'Jede Ebene ist ein Raster mit einem einzigen Tab-Stopp und Fokus per Pfeiltasten.',
    'live-region': 'Die Ebene und der sichtbare Zeitraum werden über eine Live-Region mit aria-live="polite" angesagt.',
  },
})
