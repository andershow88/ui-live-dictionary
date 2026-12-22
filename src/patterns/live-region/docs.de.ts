import type { DocsTranslation } from '@/registry/localize'
import type { LiveRegionConfig } from './index'

const documentation: DocsTranslation<LiveRegionConfig>['documentation'] = {
  overview: {
    whatItIs:
      'Eine Live-Region ist ein Element, dessen Textänderungen von assistiven Technologien angesagt werden, ohne dass sich der Fokus bewegt. So erfahren Screenreader-Nutzer, dass ein Artikel in den Warenkorb gelegt wurde, dass eine Liste jetzt zwölf Ergebnisse hat oder dass das Speichern fehlgeschlagen ist.',
    howItWorks:
      'Das Element wird mit aria-live (polite oder assertive) markiert oder mit einer Rolle, die das impliziert: role="status" ist höflich (polite), role="alert" dringlich (assertive). Die Region sollte im DOM existieren, bevor sich ihr Inhalt ändert; das Skript schreibt dann neuen Text hinein. Höfliche Änderungen warten auf eine Pause in der Sprachausgabe; dringliche unterbrechen. Bei schnellen Änderungen wie dem Filtern während der Eingabe wird einmal angesagt, nachdem die Eingabe pausiert (Entprellung, englisch Debounce), statt bei jedem Tastendruck. Die Demo koppelt jede sichtbare Änderung mit einer echten Live-Region und spiegelt in einem deutlich als Simulation gekennzeichneten Protokoll, was die Regionen ansagen würden; die tatsächliche Sprachausgabe unterscheidet sich je nach Screenreader, Browser und Einstellungen.',
    trigger: 'Eine Änderung des Anwendungszustands, die nicht mit einem Fokuswechsel einhergeht: in den Warenkorb legen, Ergebnisse aktualisiert, Speichern fehlgeschlagen.',
    whyUseful:
      'Visuelles Feedback wie ein Badge, ein Zähler oder ein Banner ist für Menschen unsichtbar, die es nicht sehen können. Eine Live-Region liefert dieselbe Information in der Form, die ihre Werkzeuge ausgeben können.',
    userExperience:
      'Routinemäßige Änderungen kommen als kurze, unaufdringliche Meldungen an. Fehler unterbrechen. Schnelle Änderungen werden einmal zusammengefasst, statt Zeichen für Zeichen vorgelesen zu werden.',
    commonlyUsed: [
      'Änderungen an Warenkorb und Menge',
      'Ergebniszahlen von Suche und Filter',
      'Erfolgs- und Fehlermeldungen beim Absenden von Formularen',
      'Status von Hintergrundsynchronisierung und Uploads',
      'Chat- und Benachrichtigungs-Feeds',
    ],
  },
  technical: {
    animationProperties: ['Keine. Das visuelle Gegenstück (Badge, Banner) darf animiert sein; die Ansage selbst nicht.'],
    implementationTechniques: [
      'role="status" (implizit aria-live="polite", aria-atomic="true") für routinemäßige Statusmeldungen',
      'role="alert" (implizit aria-live="assertive") für Fehler und zeitkritische Meldungen',
      'Die Region rendern, bevor sie Inhalt hat, und dann ihren Text aktualisieren; eine Region, die zusammen mit ihrem Inhalt eingefügt wird, wird uneinheitlich angesagt',
      'Ansagen bei schnellen Änderungen (Tippen, Ziehen, Polling) entprellen und den endgültigen Wert ansagen',
      'Die Region mit einem sr-only-Stil visuell verbergen (abgeschnitten, nicht display: none, was sie aus dem Accessibility Tree entfernt)',
      'aria-atomic, wenn die ganze Meldung vorgelesen werden soll statt nur des geänderten Teils',
    ],
    suggestedTiming: 'Schnelle Änderungen um etwa 400 – 1000 ms entprellen. Jede Meldung kurz halten; ein Gedanke pro Ansage.',
    suggestedEasing: 'Nicht zutreffend.',
    performance: ['Eine Live-Region ist eine einzige Änderung eines Textknotens.', 'Regionen vermeiden, die sich mehrmals pro Sekunde ändern; sie überfluten die Warteschlange der Sprachausgabe.'],
    accessibility: [
      'Höflich bevorzugen. Dringlich nur für Fehler und dringende Informationen verwenden, da es Nutzer unterbricht.',
      'Den Fokus nicht verschieben, nur um eine Meldung anzusagen; der Fokus ist für die Interaktion da.',
      'Keine ganzen Inhaltsbereiche in eine Live-Region legen; stattdessen eine kurze Zusammenfassung ansagen.',
      'Denselben Text nicht zweimal hintereinander ansagen; manche Screenreader ignorieren einen unveränderten Wert, daher leeren und neu schreiben, wenn eine Wiederholung nötig ist.',
      'Erfolgs- und Fehlermeldungen nach einer Nutzeraktion sind im Sinne der WCAG Statusmeldungen und sollten ohne Fokus programmatisch ermittelbar sein.',
      'Das Verhalten unterscheidet sich zwischen Screenreadern und Browsern. Mit den Kombinationen testen, die die eigenen Nutzer verwenden; das Simulationsprotokoll in der Demo ist eine Illustration, keine Aufzeichnung.',
      'Sich nicht auf aria-live an Elementen verlassen, die bei der Änderung display: none haben oder verborgen sind.',
    ],
    compatibility: ['aria-live, role="status" und role="alert" werden von aktuellen Browsern und Screenreadern unterstützt, aber Timing, Warteschlangen und Ausführlichkeit unterscheiden sich. Mit echten assistiven Technologien testen.'],
  },
  bestPractices: {
    whenToUse: ['Rückmeldungen, die erscheinen, ohne dass sich der Fokus bewegt', 'Ergebniszahlen und Fortschritt asynchroner Vorgänge', 'Fehler, die eine Aufgabe blockieren'],
    whenNotToUse: [
      'Meldungen, die bereits mit einem Fokuswechsel ankommen (ein Dialog, eine Überschrift, auf die der Fokus verschoben wird)',
      'Hochfrequente Daten wie Fortschritt pro Frame oder Live-Ticker ohne Drosselung',
      'Dekorative oder redundante Informationen',
    ],
    recommendedBehavior: [
      'Pro Ansicht eine dauerhafte höfliche Region und eine Alert-Region vorhalten',
      'Kurze, für sich verständliche Meldungen schreiben („2 Ergebnisse“, „In den Warenkorb gelegt. 3 Artikel.“)',
      'Schnelle Eingaben entprellen',
      'Jede Ansage mit einer sichtbaren Entsprechung koppeln',
    ],
    commonMistakes: [
      'Jede Region dringlich machen',
      'Region und Meldung im selben Render erzeugen, sodass nichts angesagt wird',
      'Die Region mit display: none oder visibility: hidden verbergen',
      'Jeden Tastendruck ansagen, während der Nutzer tippt',
      'Nur visuell ansagen und glauben, ein Toast sei barrierefrei',
    ],
    mobile: ['Auch mobile Screenreader lesen Live-Regionen vor. Meldungen kurz halten, da Sprechen langsamer ist als Lesen.'],
    reducedMotion:
      'Live-Regionen nutzen keine Bewegung. Die einzige Bewegung in der Demo ist der Spinner beim Speichern, der bei reduzierter Bewegung durch die statische Beschriftung „Wird gespeichert…“ ersetzt wird.',
  },
  useCases: [
    { context: 'E-Commerce', example: '„Ceramic Pour-Over Set in den Warenkorb gelegt. 1 Artikel im Warenkorb.“' },
    { context: 'Suche', example: '„12 Ergebnisse“, sobald das Tippen aufhört.' },
    { context: 'Formulare', example: '„Speichern fehlgeschlagen. Prüfe deine Verbindung.“ als Alert.' },
  ],
}

function implementation(config: LiveRegionConfig): ReturnType<DocsTranslation<LiveRegionConfig>['implementation']> {
  const { debounceMs, errorMode } = config
  const alert = errorMode === 'alert'
  return {
    html: { explanation: `Eine höfliche Statusregion und ${alert ? 'eine Alert-Region' : 'eine zweite Statusregion'} für Fehler, beide beim Laden leer.` },
    css: { explanation: 'Visuell verborgen, aber weiterhin für assistive Technologien zugänglich.' },
    typescript: { explanation: debounceMs > 0 ? `Hilfsfunktionen für Ansagen, mit ${debounceMs} ms Entprellung für schnelle Änderungen.` : 'Hilfsfunktionen für Ansagen. Schnelle Änderungen werden in dieser Konfiguration nicht entprellt.' },
    react: { explanation: 'Ein Hook, der eine announce-Funktion und das Region-Element zurückgibt, das einmal gerendert wird.' },
  }
}

function prompt(config: LiveRegionConfig): string {
  return `Ergänze Ansagen über Live-Regionen auf einer kleinen Shopseite, die pro Produkt einen Button „Hinzufügen“, ein Eingabefeld „Produkte filtern“ mit Ergebniszahl und einen Button „Änderungen speichern“ hat, der fehlschlagen kann.

Regionen
- Ein dauerhaftes, visuell verborgenes Element mit role="status" (höflich, atomar) für routinemäßige Meldungen, beim Laden leer gerendert und per Skript aktualisiert.
- Ein dauerhaftes Element mit ${config.errorMode === 'alert' ? 'role="alert" (dringlich)' : 'role="status" (höflich)'} für Fehler, beim Laden leer gerendert; das sichtbare Fehlerbanner ist sein Inhalt.
- Für den verborgenen Zustand nie display: none oder visibility: hidden verwenden.

Meldungen
- In den Warenkorb: „<Produkt> in den Warenkorb gelegt. N Artikel im Warenkorb.“ (höflich). Gleichzeitig das sichtbare Warenkorb-Badge aktualisieren.
- Filtern: die Liste bei jedem Tastendruck aktualisieren, aber „N Ergebnisse“ (oder „Keine Ergebnisse“) nur ${config.debounceMs > 0 ? `einmal ansagen, ${config.debounceMs} ms nachdem das Tippen aufhört` : 'ansagen, wenn sich die Zahl geändert hat'}.
- Fehler beim Speichern: „Speichern fehlgeschlagen. Prüfe deine Verbindung.“ als ${config.errorMode === 'alert' ? 'dringlicher Alert' : 'höfliche Statusmeldung'}.
- Meldungen sind kurz, für sich verständlich und mit einer sichtbaren Entsprechung gekoppelt. Den Fokus nicht verschieben, um etwas anzusagen.

Qualität
- Mit mindestens einer Kombination aus Screenreader und Browser testen; das Verhalten variiert.
- Für die Entwicklung die Ansagen in einem Protokoll spiegeln, das als Simulation gekennzeichnet ist.
- Spinner bei prefers-reduced-motion durch statischen Text ersetzen.`
}

export { documentation, implementation, prompt }
