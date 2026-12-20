import type { DocsTranslation } from '@/registry/localize'
import type { FileDropzoneConfig } from './index'

const documentation: DocsTranslation<FileDropzoneConfig>['documentation'] = {
  overview: {
    whatItIs:
      'Eine File Drop Zone ist ein Upload-Bereich, der vom Desktop hereingezogene Dateien annimmt und als Alternative einen sichtbaren Button „Dateien auswählen“ anbietet. Sie reagiert schon, während die Datei noch gezogen wird, prüft, was sie erhält, und meldet Fortschritt, Erfolg und Fehler für jede Datei einzeln.',
    howItWorks:
      'Der Bereich hört auf dragenter, dragover, dragleave und drop. dragover muss preventDefault() aufrufen, sonst erlaubt der Browser kein Ablegen. Solange eine Datei über dem Bereich ist, wechselt er in einen Stil für Annehmen oder Ablehnen; die Typen der gezogenen Elemente sind während des Ziehens lesbar, Namen und Größen erst beim Ablegen. Beim Ablegen (oder wenn sich das mit dem Label verknüpfte <input type="file"> ändert) liest der Code nur Name, Typ und Größe, prüft sie und startet für jede gültige Datei einen Upload. Jede Zeile zeigt Fortschritt mit Abbrechen, ein Häkchen bei Erfolg oder einen Fehler mit „Erneut versuchen“.',
    trigger: 'Dateien über den Bereich ziehen oder den Button „Dateien auswählen“ aktivieren.',
    whyUseful:
      'Ablegen ist der schnellste Weg, viele Dateien hinzuzufügen. Sofortige Rückmeldung beim Darüberziehen, klare Gründe für eine Ablehnung und ein behebbarer Fehlerzustand machen aus einem fehleranfälligen Schritt einen vorhersehbaren.',
    userExperience:
      'Der Bereich färbt sich blau, wenn die gezogene Datei willkommen ist, und rot, wenn nicht, und sagt, warum. Nach dem Ablegen hat jede Datei eine eigene Zeile, die vom Fortschritt zu einem Häkchen wechselt oder zu einer Meldung mit dem Button „Erneut versuchen“.',
    commonlyUsed: ['Dateien an Nachrichten und Tickets anhängen', 'Assets in eine Medienbibliothek hochladen', 'CSV- oder Tabellendaten importieren', 'Auswahl von Avatar- und Titelbildern'],
  },
  technical: {
    animationProperties: ['background-color und border-color des Bereichs', 'width der Fortschrittsfüllung', 'transform am gezogenen Element (nur in der Demo)'],
    implementationTechniques: [
      'HTML-Drag-and-Drop-Events (dragenter, dragover, dragleave, drop) am Element des Bereichs',
      'event.preventDefault() in dragover, damit Ablegen erlaubt ist',
      'Ein Zähler für dragenter/dragleave (oder eine Prüfung von relatedTarget), weil beide Events auch für Kindelemente feuern',
      'dataTransfer.items für die Typen der Elemente während des Ziehens, dataTransfer.files beim Ablegen',
      'Ein visuell verborgenes <input type="file" multiple accept="…"> mit verknüpftem <label> als per Tastatur zugängliche Alternative',
      'Validierung von Typ und Größe im Client, bevor ein Upload startet, mit derselben Regel noch einmal auf dem Server',
      'Eine höfliche Live-Region für Ergebnisse, role="progressbar" mit aria-valuenow für jeden Upload',
    ],
    suggestedTiming: 'Zustandswechsel des Bereichs sollten sofort erfolgen (unter 100 ms); Farbübergänge bei etwa 150 ms halten. Den Fortschritt zeigen, sobald ein Upload beginnt.',
    suggestedEasing: 'Linear für Fortschrittsfüllungen; ease-out für kurze Übergänge von Farbe oder transform.',
    performance: [
      'Den Fortschritt höchstens einmal pro Frame aktualisieren und nicht die ganze Liste für eine Zeile neu rendern.',
      'File.name, File.type und File.size zu lesen ist günstig; Dateiinhalte nur lesen, wenn sie gebraucht werden (für große Dateien Blob.slice() oder Streams verwenden).',
      'Mit fetch oder XMLHttpRequest und einem AbortController hochladen, damit Abbrechen die Anfrage wirklich stoppt.',
    ],
    accessibility: [
      'Ziehen ist nie der einzige Weg: Der Button zum Auswählen (ein echtes Dateifeld hinter einem Label) muss per Tastatur funktionieren und einen sichtbaren Fokusindikator haben.',
      'Annehmen oder Ablehnen nicht allein über Farbe vermitteln: Auch Überschrift und Icon ändern sich.',
      'Ergebnisse („Brand Guidelines.pdf hochgeladen“, „setup-helper.exe abgelehnt: EXE-Dateien nicht unterstützt“) in einer höflichen Live-Region ansagen.',
      'Jedem Fortschrittsbalken einen zugänglichen Namen mit dem Dateinamen geben und jedem Button für Abbrechen oder „Erneut versuchen“ eine Textbeschriftung.',
      'Auch auf dem Server validieren: Das accept-Attribut und die Prüfungen im Client sind Komfort, keine Sicherheit.',
    ],
    compatibility: [
      'HTML Drag and Drop und die File API sind in Desktop-Browsern breit verfügbar; Touch-Geräte bieten meist die Dateiauswahl an, statt Dateien hereinziehen zu lassen.',
      'Zieht man Dateien aus dem Betriebssystem auf eine Seite, die drop nicht behandelt, öffnet der Browser die Datei; das bewusst behandeln oder den Bereich groß und offensichtlich halten.',
    ],
  },
  bestPractices: {
    whenToUse: ['Nutzer fügen mehrere Dateien auf einmal hinzu', 'Dateien kommen vom Desktop oder aus einem anderen Fenster', 'Ein Upload kann fehlschlagen oder ist langsam genug, um sichtbaren Fortschritt zu brauchen'],
    whenNotToUse: ['Ein einzelner kleiner Anhang in einem Mobile-first-Formular, für den ein einfaches Dateifeld genügt', 'Abläufe, in denen die Datei vor dem Senden nicht geprüft oder als Vorschau gezeigt werden kann'],
    recommendedBehavior: [
      'Die angenommenen Typen und das Größenlimit im Bereich nennen, bevor jemand etwas zieht',
      'Den Bereich ändern, solange eine Datei darüber ist, und eine Ablehnung sofort erklären',
      'Abgelehnte Dateien mit Grund sichtbar lassen, statt sie stillschweigend zu ignorieren',
      '„Erneut versuchen“ für vorübergehende Fehler und Abbrechen für laufende Uploads anbieten',
      'Den Button „Dateien auswählen“ jederzeit sichtbar halten',
    ],
    commonMistakes: [
      'preventDefault() in dragover vergessen, sodass drop nie feuert',
      'Flackernde Hervorhebungen, weil dragleave feuert, wenn der Zeiger ein Kindelement betritt',
      'Nur einen Spinner zeigen, ohne Fortschritt pro Datei und ohne Wiederherstellung nach Fehlern',
      'Den Bereich nur per Maus bedienbar machen und die Alternative zum Auswählen verstecken',
      'Den Prüfungen von Typ und Größe im Client vertrauen',
    ],
    mobile: ['Die meisten mobilen Browser können keine Dateien aus anderen Apps hereinziehen, daher muss der Button zum Auswählen das Erlebnis tragen.', 'Den ganzen Bereich und seinen Button zu bequemen Touch-Zielen machen.'],
    reducedMotion: 'Die gezogene Karte in der Demo kippt nicht mehr und gleitet nicht zurück, und der Bereich ändert seine Farbe sofort. Annehmen und Ablehnen werden auch über Text und Icon vermittelt, und der Fortschritt ist ein schlichter Balken, sodass nichts von Bewegung abhängt.',
  },
  useCases: [
    { context: 'Projektmanagement', example: 'Spezifikationen und Screenshots an eine Aufgabe anhängen.' },
    { context: 'Cloud-Speicher', example: 'Ordner und Dokumente in ein geteiltes Laufwerk ablegen.' },
    { context: 'Datenwerkzeuge', example: 'Eine CSV-Datei importieren, mit sofortiger Prüfung von Format und Größe.' },
  ],
}

function implementation(config: FileDropzoneConfig): ReturnType<DocsTranslation<FileDropzoneConfig>['implementation']> {
  const { speed, simulateError } = config
  return {
    react: {
      explanation: 'Ein Ablagebereich mit Validierung, einem per Tastatur zugänglichen Button zum Auswählen und einem Status für jede Datei. Den simulierten Upload durch eine echte Anfrage ersetzen.',
      notes: [
        `Die Demo simuliert Uploads lokal mit etwa ${speed} MB/s${simulateError ? ' und lässt eine Datei einmal fehlschlagen, damit „Erneut versuchen“ gezeigt werden kann' : ''}. Nichts wird irgendwohin gesendet.`,
        'Typ, Größe und Inhalt immer auch auf dem Server prüfen.',
      ],
    },
    css: {
      explanation: 'Die Zustände des Bereichs werden über ein data-Attribut gesteuert, sodass sie sich ohne zusätzliche Klassen gestalten lassen.',
    },
  }
}

function prompt(config: FileDropzoneConfig): string {
  return `Baue einen Ablagebereich (File Drop Zone) für Uploads in React und TypeScript.

Nimm PDF-, PNG- und JPG-Dateien bis ${config.maxSizeMb} MB an. Zeige diese Regel im Bereich, bevor jemand etwas zieht.

Drag and Drop: dragenter, dragover, dragleave und drop am Element des Bereichs behandeln. In dragenter und dragover preventDefault() aufrufen (sonst feuert drop nie) und Ziehvorgänge ignorieren, die keine Dateien enthalten. Einen Zähler verwenden, damit dragleave-Events von Kindelementen den Zustand nicht flackern lassen. Solange eine Datei über dem Bereich ist, in einen Zustand für Annehmen (blaue Tönung, „Zum Hochladen loslassen“) oder Ablehnen (rote Tönung, ein anderes Icon und der Grund) wechseln – die Typen der gezogenen Elemente sind während des Ziehens lesbar, Namen und Größen erst beim Ablegen. Beim Ablegen von jeder Datei nur Name, Typ und Größe lesen.

Alternativer Weg: immer einen Button „Dateien auswählen“ zeigen, umgesetzt als <label> für ein visuell verborgenes <input type="file" multiple accept=".pdf,.png,.jpg,.jpeg"> mit sichtbarem Fokusring, sodass der ganze Ablauf per Tastatur und auf Touch-Geräten funktioniert.

Wenn Dateien ankommen, jede einzeln prüfen. Abgelehnte Dateien bleiben mit einem kurzen Grund und einem Button zum Entfernen in der Liste. Gültige Dateien starten einen Upload (in der Demo mit etwa ${config.speed} MB/s simuliert; in der Produktion fetch oder XMLHttpRequest mit einem AbortController verwenden). Jede Zeile zeigt einen Fortschrittsbalken (role="progressbar" mit aria-valuenow und einem Namen, der den Dateinamen enthält), einen Button „Abbrechen“ während des Uploads, ein Häkchen nach Abschluss und ${config.simulateError ? 'eine Fehlermeldung samt Button „Erneut versuchen“, wenn der Upload unterbrochen wird (die Demo lässt eine Datei einmal fehlschlagen)' : 'eine Fehlermeldung samt Button „Erneut versuchen“, wenn der Upload fehlschlägt'}.

Barrierefreiheit: Ergebnisse in einer höflichen Live-Region ansagen, sich nie allein auf Farbe verlassen, jedem Button eine Textbeschriftung geben und Ziele mindestens 24 × 24 px groß halten. prefers-reduced-motion respektieren, indem Bewegung entfällt und Farbwechsel sofort erfolgen. Typ und Größe auch auf dem Server prüfen.

Design: ein gestrichelter, abgerundeter Bereich, ruhige neutrale Farben aus den Design-Tokens, kompakte Zeilen mit Datei-Icon, Name, Größe und Status.`
}

export { documentation, implementation, prompt }
