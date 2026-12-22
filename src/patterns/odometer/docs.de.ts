import type { DocsTranslation } from '@/registry/localize'
import type { OdometerConfig } from './index'

const documentation: DocsTranslation<OdometerConfig>['documentation'] = {
  overview: {
    whatItIs:
      'Eine Odometer-Animation zeigt eine Zahlenänderung, indem jede Ziffer senkrecht zu ihrem neuen Wert rollt, wie beim mechanischen Kilometerzähler eines Autos. Jede Ziffer liegt in einer eigenen Spalte und bewegt sich unabhängig.',
    howItWorks:
      'Die formatierte Zahl wird in Ziffernspalten und statische Zeichen wie Trennzeichen zerlegt. Jede Spalte enthält einen senkrechten Streifen mit den Ziffern 0 – 9, der auf die Höhe einer Ziffer beschnitten ist. Ändert sich eine Ziffer, wird ihr Streifen zur neuen Ziffer verschoben; der Streifen ist mehrfach wiederholt, damit eine Ziffer überlaufen (9 → 0) und in derselben Richtung weiterrollen kann. Die Spalten erhalten ihren Stellenwert als Key, sodass das Hinzufügen oder Entfernen einer Ziffer die anderen Spalten nicht springen lässt. Eine kleine Verzögerung pro geänderter Ziffer (Staffelung) erzeugt die typische Welle.',
    trigger: 'Ein Zahlenwert ändert sich: Ein Zähler wird erhöht, ein Kontostand aktualisiert sich, eine Kennzahl wird aufgefrischt.',
    whyUseful:
      'Eine Zahl, die sich in einem einzigen Frame ändert, ist leicht zu übersehen, und man kann nicht erkennen, wie groß die Änderung war oder in welche Richtung sie ging. Rollende Ziffern lenken den Blick auf die Änderung, vermitteln ihre Richtung und lassen Live-Daten reaktionsschnell wirken.',
    userExperience:
      'Die betroffenen Ziffern scrollen wie ein mechanisches Zählwerk, meist endend mit der niederwertigsten Ziffer. Unveränderte Ziffern bleiben stehen.',
    commonlyUsed: ['Dashboards für Nutzung und Abrechnung', 'Live-Zähler (Besucher, Sitzungen, Anfragen)', 'Kontostände und Preise', 'Punktestände, Timer und Statistiken'],
  },
  technical: {
    animationProperties: ['transform: translateY()', 'Optional: Ausblenden per mask-image an den Spaltenrändern', 'Breite und opacity für erscheinende oder verschwindende Ziffern'],
    implementationTechniques: [
      'Eine beschnittene Spalte pro Ziffer mit einem Streifen wiederholter Ziffern, der senkrecht verschoben wird.',
      'font-variant-numeric: tabular-nums (und eine Spaltenbreite von 1ch), damit jede Ziffer gleich breit ist und die Zahl nicht zittert.',
      'Keys nach Stellenwert (Einer, Zehner, Hunderter …), nicht nach Array-Index, damit sich die Zahl der Ziffern ändern kann.',
      'Gestaffelte Verzögerungen nur für Ziffern, die sich ändern, gezählt ab der niederwertigsten.',
      'Element.animate() mit einem Startwert, der aus der aktuellen berechneten Transformation gelesen wird, damit eine neue Aktualisierung ein laufendes Rollen ohne Sprung unterbrechen kann.',
    ],
    suggestedTiming: '500 – 1000 ms pro Ziffer mit 30 – 100 ms Staffelung. Kürzer für Zähler, die sich mehrmals pro Sekunde aktualisieren.',
    suggestedEasing: 'Ein kräftiges Ease-out wie cubic-bezier(0.22, 1, 0.36, 1); leichtes Überschwingen wirkt mechanisch, braucht aber zusätzliche Streifenlänge.',
    performance: [
      'Nur transform wird animiert, was kein Layout auslöst.',
      'Einen einzigen Textknoten pro Streifen verwenden (Ziffern durch Zeilenumbrüche getrennt) statt eines Elements pro Ziffer.',
      'Sehr häufig aktualisierte Werte (mehr als ein paar Mal pro Sekunde) nicht rollen lassen; den Wert sofort anzeigen oder die Aktualisierungen drosseln.',
    ],
    accessibility: [
      'Die visuellen Spalten vor assistiven Technologien verbergen (aria-hidden) und den vollständigen formatierten Wert als Text bereitstellen, z. B. in einem visuell versteckten Element, damit Screenreader keine einzelnen Ziffern ansagen.',
      'Nicht jeden Zwischenwert ansagen. Wenn die Änderung wichtig ist, eine Live-Region mit aria-live="polite" einmal pro Änderung aktualisieren.',
      'prefers-reduced-motion respektieren: den Wert sofort aktualisieren.',
    ],
  },
  bestPractices: {
    whenToUse: [
      'Werte, die beobachtet werden und sich durch eine Aktion oder Live-Daten ändern',
      'Dashboards, in denen die Richtung der Änderung eine Bedeutung hat',
      'Zähler in Marketing-Abschnitten',
    ],
    whenNotToUse: [
      'Werte, die sich ständig ändern (mehrere Aktualisierungen pro Sekunde)',
      'Tabellen, in denen sich viele Zahlen gleichzeitig ändern',
      'Zahlen, die genau im Moment ihrer Änderung exakt gelesen werden müssen, etwa Bestätigungsbeträge bei Zahlungen',
    ],
    recommendedBehavior: [
      'Nur die Ziffern rollen lassen, die sich geändert haben',
      'Tabellarische Ziffern und Spalten mit fester Breite verwenden',
      'Bei einem Anstieg nach oben und bei einem Rückgang nach unten rollen',
      'Den Endwert sofort lesbar und die Animation kurz halten',
    ],
    commonMistakes: [
      'Die ganze Zahl neu rendern, sodass jede Ziffer rollt',
      'Proportionale Ziffern, durch die sich die Zahl waagerecht verschiebt',
      'Spalten von links indizieren, sodass sich beim Hinzufügen einer Ziffer jede Spalte ändert',
      'Jede einzelne Ziffer für Screenreader zugänglich machen',
    ],
    mobile: ['Die gesamte Animation unter etwa einer Sekunde halten und eine kleinere Staffelung verwenden; in schmalen Layouts bleibt wenig Raum, um die Welle wahrzunehmen.'],
    reducedMotion: 'Das Rollen durch eine sofortige Aktualisierung ersetzen, optional mit einer kurzen Hervorhebung des Hintergrunds. Diese Demo wechselt zu einer sofortigen Aktualisierung.',
  },
  useCases: [
    { context: 'Nutzungs-Dashboard', example: 'Der Zähler für API-Anfragen steigt, sobald ein Batch mit Aufrufen eintrifft.' },
    { context: 'Banking oder Abrechnung', example: 'Das verbleibende Guthaben rollt nach einem Kauf nach unten.' },
    { context: 'Produktanalyse', example: 'Aktive Sitzungen werden aktualisiert, während man zusieht.' },
  ],
  interpretationNote:
    '„Number odometer“ ist der vorgegebene informelle Name. „Odometer“ ist unter Frontend-Entwicklern der etablierte Name für diesen Effekt; verwandte Namen sind rolling digits, number ticker oder slot machine numbers. Kein Standard definiert den Effekt. Er unterscheidet sich von einer Count-up-Animation, bei der eine einzige Zahl durch Zwischenwerte interpoliert wird.',
}

function implementation(_config: OdometerConfig): ReturnType<DocsTranslation<OdometerConfig>['implementation']> {
  return {
    react: {
      explanation:
        'Ein Odometer mit wenig Framework-Abhängigkeit. Jede Ziffernspalte verwaltet ihre eigene Animation; die Spalten erhalten ihren Stellenwert als Key, sodass sich die Zahl der Ziffern ändern kann.',
      notes: [
        'Keys nach Position von rechts sind eine Vereinfachung: Sie funktionieren für ganze Zahlen mit Trennzeichen. Bei Dezimalzahlen Ganzzahl- und Nachkommateil getrennt mit Keys versehen.',
        'Ziffern, die erscheinen oder verschwinden (zum Beispiel 999 → 1.000), können zusätzlich Breite und opacity animieren.',
      ],
    },
    css: {
      explanation: 'Geometrie der Spalten: eine Ziffer hoch, beschnitten, mit einem langen Streifen darin. Tabellarische Ziffern halten die Ziffern in einer Linie.',
    },
    'motion-react': {
      explanation: 'Motion animiert den Streifen mit einem Tween; die Staffelung ist eine Verzögerung pro Ziffer.',
      notes: [
        'Diese kompakte Variante rollt beim Überlauf einer Ziffer (9 → 0) rückwärts durch die Zwischenziffern; für einen Überlauf in nur einer Richtung die Version React + TypeScript verwenden.',
      ],
    },
  }
}

function prompt(config: OdometerConfig): string {
  const dir =
    config.direction === 'by-change'
      ? 'Ziffern rollen nach oben, wenn der Wert steigt, und nach unten, wenn er sinkt.'
      : config.direction === 'always-up'
        ? 'Ziffern rollen immer nach oben, unabhängig davon, ob der Wert steigt oder sinkt.'
        : 'Ziffern rollen immer nach unten, unabhängig davon, ob der Wert steigt oder sinkt.'
  return `Implementiere eine Odometer-Zahlenanimation (rollende Ziffern) für Dashboard-Kennzahlen wie API-Anfragen, aktive Sitzungen, Kontostände und belegten Speicher.

Struktur: Zerlege die formatierte Zahl (Intl.NumberFormat) in Ziffernspalten und statische Zeichen (Trennzeichen, Währungssymbol, Einheit). Jede Ziffernspalte ist genau eine Ziffer hoch, hat overflow: hidden und enthält einen senkrechten Streifen mit den Ziffern 0 – 9, mehrfach wiederholt, damit Ziffern überlaufen können (9 → 0), ohne die Richtung umzukehren. Verwende font-variant-numeric: tabular-nums und eine Spaltenbreite von 1ch, damit sich die Zahl nie waagerecht verschiebt.

Verhalten: Ändert sich der Wert, rollen nur die geänderten Ziffern mit transform: translateY() per Element.animate() an ihre neue Position. ${dir} Jedes Rollen dauert ${config.duration} ms mit dem Easing ${config.easing}. Beginne ${config.staggerFrom === 'last' ? 'mit der niederwertigsten (rechten) Ziffer' : 'mit der höchstwertigen (linken) Ziffer'} und verzögere jede folgende geänderte Ziffer um ${config.stagger} ms.${config.fadeEdges ? ' Blende Ziffern am oberen und unteren Rand jeder Spalte mit einem mask-image-Verlauf sanft aus.' : ''}

Anforderungen:
- Vergib die Keys der Ziffernspalten nach Stellenwert, gezählt vom Dezimaltrennzeichen aus, damit das Hinzufügen oder Entfernen einer Ziffer (999 → 1.000) die anderen Spalten nicht neu einhängt; neue Ziffern und Trennzeichen wachsen herein, entfernte schrumpfen weg.
- Eine neue Aktualisierung während eines laufenden Rollens setzt an der aktuellen sichtbaren Position fort, ohne zu springen.
- Barrierefreiheit: Markiere die visuellen Spalten mit aria-hidden und stelle den vollständigen formatierten Wert als Text für Screenreader bereit; sage nie Zwischenziffern an.
- Respektiere prefers-reduced-motion, indem der Wert sofort aktualisiert wird.
- Animiere nur transform; vermeide Layout-Thrashing und räume Animationen beim Unmount auf.

Das Ergebnis soll mechanisch und doch flüssig wirken, Richtung und Größe einer Änderung deutlich machen und zum visuellen Stil des bestehenden Dashboards passen.`
}

export { documentation, implementation, prompt }
