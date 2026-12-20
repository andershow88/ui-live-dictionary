import { definePatternTranslation } from '@/registry/localize'

export default definePatternTranslation({
  aliases: ['Datumsnavigation', 'Tagesnavigation', 'Tageswechsler', 'Datumsumschalter', 'Pfeile für vorherigen und nächsten Tag'],
  shortDescription: 'Pfeile blättern eine Tagesansicht vor oder zurück, „Heute“ führt zurück, und das Datumsfeld öffnet einen Kalender für weite Sprünge.',
  description:
    'Eine Symbolleiste für eine Tagesansicht: Das Feld in der Mitte zeigt das Datum und sagt Heute, Gestern oder Morgen, die Pfeile links und rechts blättern einen Tag (oder eine Woche) zurück oder vor, und ein Button „Heute“ führt von überall zurück. Der Inhalt darunter gleitet in die Richtung, in die geblättert wird, das neue Datum wird höflich angesagt, und das Datumsfeld öffnet einen kompakten Kalender für ein fernes Datum.',
  tags: ['Datum', 'Tagesansicht', 'vor und zurück', 'Heute-Button', 'Blättern', 'Kalender', 'Zeiterfassung', 'Terminübersicht', 'Gedrückt halten', 'Tastatur'],
  searchKeywords: [
    'Pfeile für vorherigen und nächsten Tag',
    'Button zu heute',
    'durch Tage blättern',
    'Navigation in der Tagesansicht',
    'Pfeile links und rechts vom Datum',
    'Tag mit Pfeiltasten wechseln',
    'Datum im Tagesbericht wechseln',
    'Gestern Heute Morgen Beschriftung',
  ],
  performanceNote:
    'Ein Schritt ändert eine einzige Zahl und rendert einen Tag Inhalt neu. Das Gleiten animiert opacity und transform zweier kleiner Ebenen mit der Web Animations API; ein gedrückt gehaltener Pfeil bricht das laufende Gleiten ab, statt neue Animationen anzustauen.',
  interactionLabel: 'Komponente',
  trigger: 'Klicken oder Halten der Pfeile, des Buttons „Heute“ oder des Datumsfelds, oder Pfeil links, Pfeil rechts und T in der Symbolleiste',
  techniques: ['Tagesarithmetik mit ganzen Zahlen', 'Relative Tagesnamen', 'Gleiten in Blätterrichtung', 'Wiederholen beim Halten mit Beschleunigung', 'aria-disabled für nicht verfügbare Schritte', 'Live-Region mit aria-live="polite"'],
  parameters: {
    unit: { label: 'Schrittweite', description: 'Wie weit ein Druck auf einen Pfeil blättert: einen Tag oder eine Woche.', options: { day: 'Tag', week: 'Woche' } },
    slide: { label: 'Gleiten in Blätterrichtung', description: 'Der Inhalt gleitet in die Richtung, in die geblättert wird; ausgeschaltet wechselt er ohne Animation.' },
    duration: { label: 'Dauer des Gleitens', description: 'Länge des Gleitens nach einem einzelnen Schritt; beim Halten eines Pfeils gleitet der Inhalt kürzer.' },
    holdToRepeat: { label: 'Halten wiederholt', description: 'Ein gedrückt gehaltener Pfeil blättert weiter, nach den ersten Schritten schneller.' },
    limitToToday: { label: 'Keine Zukunft', description: 'Heute ist das späteste Datum: Der Pfeil nach vorn und spätere Kalendertage sind nicht verfügbar, wie in einem Bericht.' },
    calendarJump: { label: 'Sprung per Kalender', description: 'Das Datumsfeld öffnet einen kompakten Monatskalender für den Sprung zu einem fernen Datum.' },
  },
  presets: {
    balanced: { name: 'Ausgewogen', description: 'Tageweise mit Gleiten, Wiederholen beim Halten und Sprung per Kalender.' },
    report: { name: 'Bericht', description: 'Nichts nach heute, wie in einem Bericht oder einer Zeiterfassung.' },
    weekly: { name: 'Wöchentlich', description: 'Jeder Schritt blättert eine ganze Woche.' },
    minimal: { name: 'Minimal', description: 'Nur Pfeile und „Heute“, ohne Animation.' },
  },
  comparison: {
    baselineLabel: 'Nur Datumsfeld',
    enhancedLabel: 'Date Stepper',
    description: 'Mit einem bloßen Datumsfeld muss für jeden einzelnen Tag der Kalender geöffnet und neu gewählt werden; der Stepper blättert mit einem Klick pro Tag und springt mit einem Klick zurück zu heute.',
  },
  instruction: 'Klicke oder halte die Pfeile, drücke „Heute“ oder öffne das Datumsfeld; in der Symbolleiste funktionieren auch Pfeil links, Pfeil rechts und T.',
  related: {
    'date-picker': 'Die vollständige Auswahl eines einzelnen Datums; das Datumsfeld hier öffnet eine kompakte Version ihres Kalenders.',
    'week-strip': 'Ein weiterer Weg durch die Tage: ein Streifen mit einer Woche, der zur nächsten gleitet.',
    'month-year-picker': 'Erreicht einen fernen Monat in wenigen Schritten, wo tageweises Blättern langsam wäre.',
    'date-range-picker': 'Wählt einen ganzen Zeitraum auf einmal, statt durch einzelne Tage zu blättern.',
    'live-region': 'Die höfliche Ansage jedes neuen Datums ist eine Live-Region.',
  },
})
