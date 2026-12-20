import type { DocsTranslation } from '@/registry/localize'
import type { TimeSlotPickerConfig } from './index'

const documentation: DocsTranslation<TimeSlotPickerConfig>['documentation'] = {
  overview: {
    whatItIs:
      'Eine Zeitfensterauswahl bucht einen Termin in zwei Schritten: einen Tag aus einer kurzen Reihe der nächsten Tage, dann eines der Zeitfenster dieses Tags. Die Zeitfenster entstehen aus Öffnungszeiten, Termindauer und bereits belegten Zeiten, sodass nur gewählt werden kann, was tatsächlich frei ist.',
    howItWorks:
      'Jeder Tag in der Reihe zeigt, wie viele Zeitfenster noch frei sind. Die Wahl eines Tags listet seine Zeitfenster, gruppiert nach Vormittag, Nachmittag und Abend; belegte Zeitfenster bleiben sichtbar, lassen sich aber nicht wählen (oder werden ausgeblendet). Die Wahl eines freien Zeitfensters füllt eine Zusammenfassung mit Tag, Beginn und Ende und Zeitzone und aktiviert „Bestätigen“. Ein Tageswechsel behält die gewählte Uhrzeit nur, wenn dasselbe Zeitfenster am neuen Tag frei ist; sonst wird die Auswahl aufgehoben und die Änderung angesagt. Ein Tag ohne freie Zeitfenster sagt das und bietet den nächsten freien Tag an. Tage und Zeitfenster verhalten sich jeweils wie eine Radio-Gruppe: ein Tab-Stopp, Pfeiltasten bewegen und wählen aus, belegte Zeitfenster werden übersprungen.',
    trigger: 'Wahl eines Tags und einer Uhrzeit mit dem Zeiger oder den Pfeiltasten; „Bestätigen“ bucht das gewählte Zeitfenster.',
    whyUseful:
      'Menschen sehen vor der Wahl, was möglich ist, statt eine Uhrzeit zu raten und hinterher zu erfahren, dass sie belegt ist. Die Zusammenfassung räumt Zweifel an Endzeit und Zeitzone aus – den Angaben, die bei Buchungen am häufigsten falsch gelesen werden.',
    userExperience:
      'Die Tagesreihe liest sich wie ein kurzer Kalender mit der Zahl freier Zeiten unter jedem Datum. Ein Klick auf eine Uhrzeit zeigt die Buchung unten in Worten; „Bestätigen“ wechselt kurz in einen Wartezustand und dann in eine ruhige Bestätigung, die wiederholt, was gebucht wurde.',
    commonlyUsed: ['Buchungsseiten für Meetings und Demos', 'Termine in Arztpraxen, Salons und bei Dienstleistern', 'Liefer- und Abholzeitfenster', 'Terminvereinbarung für Rückrufe im Support'],
  },
  technical: {
    animationProperties: ['transform: translateX() der Tagesmarkierung', 'opacity und transform der Zeitfensterliste beim Tageswechsel', 'opacity und transform der Bestätigung'],
    implementationTechniques: [
      'Zeitfenster aus Öffnungszeiten und Termindauer; ein Zeitfenster ist frei, wenn kein belegtes Intervall es überschneidet',
      'Native Radiobuttons mit gemeinsamem name (oder role="radiogroup" mit role="radio") für die Tage und für die Zeitfenster: ein Tab-Stopp, Pfeiltasten bewegen und wählen aus',
      'Belegte Zeitfenster als deaktivierte Radiobuttons mit „nicht verfügbar“ im zugänglichen Namen, durchgestrichen und gestrichelt, damit der Zustand nicht von der Farbe abhängt',
      'Gruppierung nach Tageszeit mit je einer Überschrift (role="group" mit aria-labelledby)',
      'Die gewählte Uhrzeit beim Tageswechsel nur behalten, wenn dieses Zeitfenster am neuen Tag frei ist',
      'Uhrzeiten mit Intl.DateTimeFormat formatiert (hour12 aus der Einstellung) und die Zeitzone in der Zusammenfassung genannt',
      'Eine Live-Region mit aria-live="polite" für Änderungen, die sonst nicht wahrnehmbar sind: die Verfügbarkeit des neuen Tags, eine aufgehobene Auswahl, die Bestätigung',
    ],
    suggestedTiming: 'Die Tagesmarkierung in etwa 250 – 300 ms gleiten lassen und die Zeitfenster des neuen Tags in etwa 200 – 260 ms einblenden; die Rückmeldung bei der Wahl eines Zeitfensters kommt sofort.',
    suggestedEasing: 'ease-out, zum Beispiel cubic-bezier(0.22, 1, 0.36, 1); kein Easing für die Auswahl eines Zeitfensters selbst.',
    performance: [
      'Ein Tag hat höchstens einige Dutzend Zeitfenster; sie bei jedem Rendern zu erzeugen ist günstig, aber pro Tag und Dauer memoisieren, wenn die Verfügbarkeit aus einem großen Kalender kommt.',
      'Die Verfügbarkeit der sichtbaren Tage in einer Anfrage laden und pro Tag vorhalten, damit ein Tageswechsel keinen Netzwerkzugriff braucht.',
      'Das Zeitfenster beim Bestätigen auf dem Server erneut prüfen: Die Verfügbarkeit kann sich zwischen Laden und Buchen ändern.',
    ],
    accessibility: [
      'Radio-Semantik für die Tage und für die Zeitfenster verwenden: ein Tab-Stopp pro Gruppe, Pfeiltasten bewegen und wählen aus, die Leertaste wählt den fokussierten Radiobutton. Native Radiobuttons mit gemeinsamem name bieten das ohne Skript.',
      'Belegte Zeitfenster als deaktiviert kennzeichnen und das im zugänglichen Namen sagen („14:00, nicht verfügbar“); den Zustand nicht allein über Farbe vermitteln.',
      'Die Zeitfenstergruppe mit ihrem Tag beschriften („Uhrzeiten am Montag, 21. Dezember“) und jede Tageszeit mit einer Überschrift.',
      'In einer Live-Region mit aria-live="polite" ansagen, was sonst nicht wahrnehmbar ist: wie viele Zeiten der neue Tag hat, dass eine gewählte Uhrzeit aufgehoben wurde, und die bestätigte Buchung.',
      'Die Zusammenfassung vom Button „Bestätigen“ aus mit aria-describedby verknüpfen, damit die ganze Buchung vor dem Bestätigen vorgelesen wird; danach den Fokus auf die Überschrift der Bestätigung setzen.',
    ],
  },
  bestPractices: {
    whenToUse: [
      'Einen Termin mit fester Dauer in den nächsten Tagen oder Wochen buchen',
      'Die Verfügbarkeit ist begrenzt und vorab bekannt (Kalender, Dienstpläne, Lieferkapazität)',
      'Aus einigen Dutzend festen Uhrzeiten wählen statt aus jeder beliebigen Uhrzeit des Tags',
    ],
    whenNotToUse: [
      'Jede Uhrzeit des Tags ist gültig, etwa bei einer Erinnerung oder einem Protokolleintrag: ein Uhrzeitfeld verwenden',
      'Das Datum kann Monate entfernt liegen: mit einem vollständigen Kalender (einem Date Picker) beginnen und die Zeitfenster des gewählten Tags zeigen',
      'Die Dauer ist variabel und wird von der Person gewählt: Beginn und Ende statt fester Zeitfenster anbieten',
    ],
    recommendedBehavior: [
      'Die Zahl freier Zeitfenster unter jedem Tag zeigen, damit leere Tage sichtbar sind, bevor man sie öffnet',
      'Belegte Zeitfenster sichtbar, aber nicht wählbar lassen, wenn ihre Position bei der Orientierung hilft; bei langen Listen ausblenden',
      'Sagen, wenn ein Tag ausgebucht ist, und den nächsten freien Tag anbieten, statt eine leere Fläche zu zeigen',
      'Die gewählte Uhrzeit beim Tageswechsel nur behalten, wenn sie dort frei ist, und ansagen, wenn sie aufgehoben wird',
      'Die Zeitzone in Worten nennen und Beginn und Ende vor dem Bestätigen in der Zusammenfassung zeigen',
      'Heute bereits vergangene Zeitfenster ausblenden und eine Mindestvorlaufzeit einhalten',
    ],
    commonMistakes: [
      'Jede Uhrzeit eintippen lassen und erst nach dem Absenden melden, dass sie belegt ist',
      'Für einen ausgebuchten Tag eine leere Fläche zeigen, die wie ein Ladefehler wirkt',
      'Jedes Zeitfenster zu einem Tab-Stopp machen, sodass Tastaturnutzer durch Dutzende Buttons tabben müssen',
      'Die Auswahl beim Tageswechsel stillschweigend auf eine andere Uhrzeit verschieben',
      'Die Zeitzone weglassen oder Uhrzeiten in der Zeitzone des Unternehmens zeigen, ohne es zu sagen',
      'Belegte Zeitfenster nur in einer helleren Farbe zeigen',
    ],
    mobile: [
      'Die Tagesreihe horizontal scrollen oder wochenweise blättern lassen; die Zeitfenster in zwei oder drei Spalten mit mindestens 44 px hohen Zielen anordnen.',
      'Zusammenfassung und „Bestätigen“ in einer Leiste am unteren Rand halten, in Daumenreichweite.',
    ],
    reducedMotion:
      'Die Tagesmarkierung springt ohne Gleiten zum gewählten Tag, die Zeitfenster eines neuen Tags erscheinen mit einer kurzen Überblendung statt hineinzugleiten, und die Bestätigung blendet ohne Bewegung ein. Der Wartezustand zeigt Text ohne drehendes Symbol. Jede Änderung ist außerdem als Text sichtbar (die Zusammenfassung, die Zahl freier Zeiten, die Bestätigung).',
  },
  useCases: [
    { context: 'SaaS-Vertrieb', example: 'Eine Produktdemo bei einer Ansprechpartnerin im Vertrieb über einen Link in einer E-Mail buchen.' },
    { context: 'Gesundheitswesen', example: 'Einen Beratungstermin in einer Praxis wählen, die nur freie Zeiten zeigt.' },
    { context: 'Handel', example: 'Ein Abholzeitfenster für eine Online-Bestellung an den nächsten Werktagen wählen.' },
  ],
}

function implementation(config: TimeSlotPickerConfig): ReturnType<DocsTranslation<TimeSlotPickerConfig>['implementation']> {
  return {
    react: {
      explanation:
        'Eine Buchungskomponente auf Basis nativer Radiobuttons: Der Browser liefert den einzigen Tab-Stopp, die Pfeiltasten und das Überspringen deaktivierter (belegter) Zeitfenster. Die Zeitfenster entstehen aus Öffnungszeiten und belegten Intervallen; bereits vergangene Zeitfenster von heute werden anhand der echten Uhr weggelassen.',
      notes: [
        'Native Radiobuttons mit gemeinsamem name bilden eine Gruppe über die Container der Tageszeiten hinweg: Tab führt zum ausgewählten Radiobutton, die Pfeiltasten bewegen und wählen aus, deaktivierte Radiobuttons werden übersprungen.',
        'Den Server die belegten Intervalle (oder fertige Zeitfenster) der sichtbaren Tage in einer Anfrage liefern lassen und das Zeitfenster beim Buchen erneut prüfen: Es kann inzwischen vergeben sein.',
        `Die Uhrzeiten in der Zeitzone der Person zeigen, wenn sie von der des Unternehmens abweicht, und die Zeitzone in der Zusammenfassung immer nennen.${config.showTaken ? '' : ' Belegte Zeitfenster werden hier weggelassen; die Zahl freier Zeiten unter jedem Tag beibehalten, damit ein fast voller Tag erkennbar bleibt.'}`,
      ],
    },
    css: {
      explanation:
        'Styles für die Komponente: Die Radio-Eingabefelder liegen unsichtbar über ihren Beschriftungen, bleiben also klickbar und fokussierbar, und die Beschriftungen werden nach dem Zustand ihres Eingabefelds gestaltet.',
    },
  }
}

function prompt(config: TimeSlotPickerConfig): string {
  const length = Number(config.slotLength) || 30
  const clockText = config.clock === '12h' ? 'im 12-Stunden-Format (2:00 PM)' : 'im 24-Stunden-Format (14:00)'
  return `Baue eine Zeitfensterauswahl zum Buchen eines Termins von ${length} Minuten in React und TypeScript.

Aufbau: eine kurze Reihe der nächsten fünf Werktage, jeder mit Wochentag, Tag des Monats und der Zahl freier Zeitfenster („8 frei“ oder „Voll“). Darunter die Zeitfenster des gewählten Tags in ${config.columns} Spalten${config.groupByPart ? ', gruppiert unter den Überschriften Vormittag, Nachmittag und Abend' : ' als eine Liste ohne Überschriften'}. Unten eine Zusammenfassung und ein Button „Bestätigen“.

Zeitfenster: Erzeuge sie aus den Öffnungszeiten (9:00 – 12:00 und 13:00 – 19:00) in Schritten von ${length} Minuten; ein Zeitfenster ist frei, wenn kein belegtes Intervall es überschneidet. Zeige Uhrzeiten ${clockText} mit Intl.DateTimeFormat. ${config.showTaken ? 'Belegte Zeitfenster bleiben sichtbar, aber nicht wählbar: deaktiviert, gestrichelt und durchgestrichen, mit „nicht verfügbar“ im zugänglichen Namen.' : 'Belegte Zeitfenster werden ausgeblendet; nur freie Zeiten erscheinen.'} Lass heute bereits vergangene Zeitfenster weg.

Verhalten: Die Wahl eines freien Zeitfensters füllt die Zusammenfassung mit Tag, Beginn und Ende und der Zeitzone in Worten („Montag, 21. Dezember · 10:00 – 10:30, Mitteleuropäische Zeit“) und aktiviert „Bestätigen“. Ein Tageswechsel behält die gewählte Uhrzeit nur, wenn dasselbe Zeitfenster am neuen Tag frei ist; sonst hebe die Auswahl auf und sage das. Ein ausgebuchter Tag zeigt eine Meldung und einen Button „Nächster freier Tag“ statt einer leeren Fläche. „Bestätigen“ zeigt kurz einen Wartezustand, dann eine ruhige Bestätigung, die die Buchung wiederholt und den Fokus erhält; meldet der Server das Zeitfenster als vergeben, kehre mit einer klaren Meldung zur Auswahl zurück.

Tastatur und Barrierefreiheit: Die Tage und die Zeitfenster sind jeweils eine Radio-Gruppe (native Radiobuttons mit gemeinsamem name oder role="radiogroup" mit role="radio"): ein Tab-Stopp, Pfeiltasten bewegen und wählen aus, belegte Zeitfenster werden übersprungen. Beschrifte die Zeitfenstergruppe mit dem Tag („Uhrzeiten am Montag, 21. Dezember“). Sage in einer Live-Region mit aria-live="polite" die Zahl freier Zeiten des neuen Tags, eine aufgehobene Auswahl und die Bestätigung an. „Bestätigen“ verweist mit aria-describedby auf die Zusammenfassung. Sichtbare Fokusringe an jedem Bedienelement; vermittle Verfügbarkeit nie allein über Farbe.

Bewegung: Lass die Markierung des gewählten Tags in etwa 300 ms gleiten und blende die Zeitfenster des neuen Tags über etwa 250 ms mit ease-out ein; bei prefers-reduced-motion ändere beides sofort oder mit einer kurzen Überblendung und lass das drehende Symbol weg.`
}

export { documentation, implementation, prompt }
