import type { GlossaryTranslations } from '../types'

/** German texts of ../interaction.ts. */
export default {
  affordance: {
    term: 'Affordanz',
    aliases: ['Affordanzen'],
    short: 'Eine mögliche Handlung, die ein Objekt einer Person anbietet, bestimmt durch seine Eigenschaften und die Fähigkeiten der Person.',
    detail:
      'Der Begriff stammt aus der Wahrnehmungspsychologie und wurde von Don Norman ins Design gebracht. Ein Button bietet das Drücken an, ein Schieberegler das Ziehen, ein Textfeld das Tippen. Affordanzen existieren unabhängig davon, ob sie sichtbar sind.\n\nWas die Oberfläche ergänzen muss, ist ein wahrnehmbarer Hinweis darauf; dieser Hinweis ist der Signifier. Ein flaches Element, das wie reiner Text aussieht, mag einen Klick ermöglichen, vermittelt aber nichts.',
    example: 'Eine Karte, die sich beim Hovern anhebt und einen Greif-Cursor zeigt, signalisiert, dass sie sich ziehen lässt.',
  },
  signifier: {
    short: 'Ein wahrnehmbarer Hinweis, der zeigt, wo und wie eine Handlung ausgeführt werden kann.',
    detail:
      'Signifier machen Affordanzen auffindbar: die Form und Beschriftung eines Buttons, die Griffpunkte eines Ziehgriffs, ein Chevron an einer einklappbaren Zeile, der Schieber einer Scrollleiste. Sie können visuell, akustisch oder haptisch sein.\n\nWenn Nutzer eine Interaktion übersehen, liegt das meist an einem fehlenden Signifier, nicht an einer fehlenden Funktion.',
    example: 'Drei Griffpunkte an einem Listeneintrag signalisieren „zum Umsortieren ziehen“.',
  },
  feedback: {
    short: 'Die sichtbare Reaktion des Systems, die zeigt, dass eine Aktion angekommen ist und was passiert ist.',
    detail:
      'Gutes Feedback ist unmittelbar, angemessen und konkret: ein gedrückter Zustand innerhalb von 100 ms, eine Fortschrittsanzeige bei längerem Warten, danach eine Bestätigung oder Fehlermeldung. Ohne Feedback wiederholen Menschen Aktionen oder halten die Oberfläche für kaputt.\n\nFeedback kann visuelle Veränderung, Bewegung, Ton und Haptik kombinieren, sollte sich aber nie auf einen einzigen Kanal verlassen, insbesondere nicht allein auf Farbe.',
    example: 'Ein Button zeigt beim Klick einen Spinner und ein Häkchen, wenn die Anfrage erfolgreich war.',
  },
  feedforward: {
    short: 'Informationen vor einer Aktion, die zeigen, was sie bewirken wird.',
    detail:
      'Während Feedback meldet, was passiert ist, zeigt Feedforward vorab, was passieren wird: eine Beschriftung, die das Ergebnis benennt, eine Hover-Vorschau, ein Drag-Ghost, der die Ablageposition zeigt, ein deaktivierter Zustand mit Begründung.\n\nEs verringert Fehler, weil Menschen das Ergebnis vorhersehen können, bevor sie sich festlegen.',
    example: 'Beim Ziehen einer Datei wird der Zielordner hervorgehoben, und eine Beschriftung lautet „Nach Projekte verschieben“.',
  },
  discoverability: {
    short: 'Wie leicht Menschen herausfinden, dass eine Funktion oder Interaktion existiert und wie sie funktioniert.',
    detail:
      'Versteckte Gesten wie langes Drücken, Wischen oder Tastenkürzel sind für Erfahrene effizient, für Neue aber unsichtbar. Discoverability hängt von Signifiern, konsistenten Konventionen, Onboarding-Hinweisen und einer sichtbaren Alternative für jede versteckte Interaktion ab.\n\nDas übliche Gegenmittel ist, versteckte Aktionen zusätzlich in einem Menü oder Button anzubieten, damit sie gefunden und dann gelernt werden können.',
    example: 'Wisch-Aktionen auf einer Zeile sind auch über einen sichtbaren „…“-Button erreichbar.',
  },
  'progressive-disclosure': {
    short: 'Zuerst nur die wichtigsten Optionen zeigen und weitere Details bei Bedarf einblenden.',
    detail:
      'Oberflächen bleiben einfach, wenn fortgeschrittene oder selten benötigte Inhalte hinter einem ausdrücklichen Schritt liegen: einem Akkordeon, einem Link „Weitere Optionen“, einem Detailbereich. Das verringert die kognitive Belastung und hält trotzdem alle Möglichkeiten bereit.\n\nAufgeklappte Inhalte müssen auffindbar und per Tastatur erreichbar bleiben. Disclosure-Widgets sollten ihren aufgeklappten Zustand an assistive Technologien melden.',
    example: 'Ein Formular zeigt die vier üblichen Felder und einen Abschnitt „Erweiterte Einstellungen“, der sich per Klick aufklappt.',
  },
  'visual-hierarchy': {
    term: 'Visuelle Hierarchie',
    short: 'Die Anordnung von Elementen über Größe, Farbe, Kontrast, Abstand und Position, sodass ihre Wichtigkeit auf einen Blick erfasst wird.',
    detail:
      'Hierarchie zeigt Menschen, wohin sie zuerst schauen sollen, was zusammengehört und was zweitrangig ist. Größere, kontrastreichere und besser freigestellte Elemente ziehen die Aufmerksamkeit früher auf sich; Gruppierung und Ausrichtung zeigen Beziehungen.\n\nAuch Bewegung ist ein starkes Hierarchiesignal: Was sich bewegt, zieht den Blick an. Deshalb sollte animiert werden, was wichtig ist, und der Rest ruhig bleiben.',
    example: 'Eine Seite hat einen auffälligen primären Button; sekundäre Aktionen sind umrandet oder reiner Text.',
  },
  'cognitive-load': {
    term: 'Kognitive Belastung',
    aliases: ['kognitive Last'],
    short: 'Der geistige Aufwand, der nötig ist, um eine Oberfläche zu verstehen und zu benutzen.',
    detail:
      'Das Arbeitsgedächtnis ist begrenzt, deshalb kostet jede zusätzliche Wahl, jeder unbekannte Begriff und jede konkurrierende Bewegung Aufmerksamkeit. Die Belastung zu senken heißt, Unnötiges zu entfernen, den Rest zu gruppieren und vertraute Konventionen zu nutzen.\n\nAnimation kann die Belastung senken, wenn sie eine Veränderung erklärt (wo ist der Eintrag hin?), und sie erhöhen, wenn sie überflüssig ist oder vom Lesen ablenkt.',
    example: 'Ein langes Formular in Schritte mit sichtbarer Fortschrittsanzeige aufzuteilen, senkt die Belastung jedes einzelnen Bildschirms.',
  },
  'spatial-continuity': {
    term: 'Räumliche Kontinuität',
    short: 'Elemente über Zustände hinweg an nachvollziehbaren Positionen halten, damit Menschen verfolgen können, woher etwas kommt und wohin es geht.',
    detail:
      'Bewegt sich ein Element zwischen Bildschirmen oder Zuständen, lässt eine animierte Bahn statt eines Austauschs Menschen das Element verfolgen und ein räumliches mentales Modell der Oberfläche aufbauen. Menüs, die aus ihrem Auslöser wachsen, und Karten, die sich zu Detailansichten erweitern, sind Beispiele dafür.\n\nKontinuität bedeutet auch eine einheitliche Richtung: Vorwärtsnavigation gleitet von einer Seite herein, Zurück geht in die andere Richtung.',
    example: 'Ein Vorschaubild erweitert sich von seiner eigenen Position aus zum vollständigen Bild, sodass klar ist, was geöffnet wurde.',
  },
  'direct-manipulation': {
    term: 'Direkte Manipulation',
    short: 'Direkt mit Objekten auf dem Bildschirm interagieren, mit sofortigen, umkehrbaren und sichtbaren Ergebnissen.',
    detail:
      'Statt Befehle zu erteilen, handeln Menschen an den Objekten selbst: eine Karte ziehen, per Pinch zoomen, einen Schieberegler verschieben. Das Objekt folgt der Eingabe fortlaufend, sodass Ursache und Wirkung offensichtlich sind.\n\nDamit es sich direkt anfühlt, muss die Reaktion dem Zeiger ohne spürbare Verzögerung folgen und am Ende der Geste deren Geschwindigkeit berücksichtigen.',
    example: 'Das Ziehen an der Kante eines Panels ändert dessen Größe in Echtzeit unter dem Zeiger.',
  },
  'perceived-performance': {
    term: 'Wahrgenommene Performance',
    aliases: ['gefühlte Geschwindigkeit'],
    short: 'Wie schnell sich eine Oberfläche für Menschen anfühlt, was von ihrer messbaren Geschwindigkeit abweichen kann.',
    detail:
      'Warten fühlt sich kürzer an, wenn es sofortiges Feedback gibt, Fortschritt sichtbar ist, Inhalte nach und nach erscheinen und Arbeit im Hintergrund geschieht. Zu den Techniken gehören Skeleton Screens, optimistische Updates und Prefetching.\n\nDie Wahrnehmung wird von einer Reaktion innerhalb von etwa einer Zehntelsekunde bei direktem Feedback geprägt und vom Ausbleiben von Überraschungen wie Layout Shifts. Auch die echten Zeiten sollten gemessen werden: Wahrgenommene und tatsächliche Geschwindigkeit müssen gemeinsam verbessert werden.',
    example: 'Eine Seite zeigt sofort das Layout mit Platzhaltern und füllt die Daten ein, sobald sie eintreffen.',
  },
  'optimistic-ui': {
    aliases: ['optimistisches Update', 'optimistische Updates'],
    short: 'Die Oberfläche sofort so aktualisieren, als wäre eine Aktion erfolgreich gewesen, und abgleichen, sobald der Server antwortet.',
    detail:
      'Die Oberfläche zeigt sofort das erwartete Ergebnis, eventuell in einem Ausstehend-Stil, und macht es mit einer Erklärung rückgängig, falls die Anfrage scheitert. Das funktioniert am besten bei Aktionen, die selten scheitern und leicht rückgängig zu machen sind, etwa Likes, Umsortierungen oder Schalter.\n\nEs braucht einen klaren Weg zum Zurückrollen; sonst sehen Menschen Änderungen, die auf dem Server nie passiert sind.',
    example: 'Ein Klick auf „Like“ erhöht den Zähler sofort und synchronisiert still im Hintergrund.',
  },
  'skeleton-screen': {
    aliases: ['Skeleton-Loader'],
    short: 'Ein grober Platzhalter, der die Form von Inhalten zeigt, während sie laden.',
    detail:
      'Ein Skeleton bildet das Layout der echten Inhalte mit neutralen Blöcken nach, sodass die Seitenstruktur sofort erscheint und sich nicht verschiebt, wenn die Daten eintreffen. Ein dezenter Schimmer kann Aktivität anzeigen, sollte aber bei der Einstellung für reduzierte Bewegung stoppen.\n\nSkeletons eignen sich für Inhalte mit vorhersehbarer Struktur und Ladezeiten über einigen hundert Millisekunden. Bei sehr kurzen Wartezeiten flackern sie nur.',
    example: 'Ein Feed zeigt graue Balken für Avatar, Titel und zwei Textzeilen und blendet dann in die geladene Karte über.',
  },
  'empty-state': {
    aliases: ['Leerzustand'],
    short: 'Was eine Oberfläche zeigt, wenn es noch keine Inhalte gibt.',
    detail:
      'Empty States entstehen bei der ersten Nutzung, nach dem Leeren von Einträgen oder wenn eine Suche nichts findet. Ein hilfreicher Empty State erklärt, warum nichts da ist, und bietet den nächsten Schritt an: eine klare Nachricht, eine Illustration oder ein Icon, wenn es hilft, und eine primäre Aktion.\n\nSie gehören zum Design und sind kein Nachgedanke: Oft sind sie der erste Bildschirm, den neue Nutzer sehen.',
    example: 'Ein leerer Posteingang zeigt „Noch keine Nachrichten“ und einen Button, um die erste zu verfassen.',
  },
  'interaction-cost': {
    term: 'Interaktionskosten',
    short: 'Der gesamte geistige und körperliche Aufwand, etwa Klicks, Bewegungen, Lesen und Entscheidungen, der nötig ist, um ein Ziel zu erreichen.',
    detail:
      'Jeder zusätzliche Schritt hat einen Preis: Zeigerwege, Scrollen, Warten, sich erinnern, wo etwas ist, zwischen Optionen entscheiden. Die Kosten zu senken heißt, Wege zu verkürzen, zusammengehörige Aktionen zu gruppieren, häufige Aktionen groß und nah zu machen und Entscheidungen zu merken.\n\nGesetze wie Fitts’ Gesetz und das Hick-Hyman-Gesetz quantifizieren zwei Teile davon: Bewegungszeit und Entscheidungszeit.',
    example: '„Speichern“ neben das bearbeitete Feld zu verschieben, erspart einen langen Zeigerweg und eine Entscheidung.',
  },
  'target-acquisition': {
    short: 'Das Bewegen eines Zeigers oder Fingers zu einem Ziel, dessen Geschwindigkeit und Genauigkeit von Entfernung und Zielgröße abhängen.',
    detail:
      'Fitts’ Gesetz sagt voraus, dass die Zeit bis zum Erreichen eines Ziels mit der Entfernung wächst und mit der Breite des Ziels sinkt. Praktische Folgen: häufig genutzte Bedienelemente groß machen, zusammengehörige Ziele nah beieinander platzieren und Bildschirmränder nutzen, die für eine Maus wie unendlich tiefe Ziele wirken.\n\nWCAG 2.2 legt eine Mindestgröße für Ziele von Zeigereingaben fest. Trefferflächen können größer sein als das sichtbare Icon, etwa durch Padding.',
    example: 'Ein Icon-Button von 16 px erhält durch Padding eine Trefferfläche von 40 px, damit er sich auf Touchscreens leicht treffen lässt.',
  },
  'mental-model': {
    term: 'Mentales Modell',
    aliases: ['mentale Modelle'],
    short: 'Das innere Verständnis einer Person davon, wie ein System funktioniert, aufgebaut aus Erfahrungen und Erwartungen.',
    detail:
      'Menschen sagen aus früheren Erfahrungen mit ähnlichen Produkten und der physischen Welt voraus, was eine Oberfläche tun wird. Passt das System zu diesem Modell, wirkt es intuitiv; passt es nicht, folgen Fehler und Verwirrung.\n\nBewegung hilft, das Modell zu formen: Ein Panel, das von rechts hereingleitet, legt nahe, dass es dort zu Hause ist und in dieselbe Richtung geschlossen werden kann.',
    example: 'Ein Papierkorb-Icon deutet ein wiederherstellbares Löschen an, daher erwarten Nutzer, einen Eintrag wiederherstellen zu können.',
  },
  'error-prevention': {
    term: 'Fehlervermeidung',
    short: 'So gestalten, dass Fehler schwer zu machen sind, statt sie nur hinterher zu melden.',
    detail:
      'Zu den Techniken gehören sinnvolle Standardwerte, Einschränkungen (unmögliche Optionen deaktivieren, Auswahlelemente statt Freitext verwenden), Bestätigung oder Gedrückthalten zum Bestätigen bei destruktiven Aktionen und Rückgängig statt „Bist du sicher?“-Dialogen.\n\nWo trotzdem Fehler passieren, sollten sie nah an der Ursache gemeldet werden, in verständlicher Sprache und mit einem Weg, sie zu beheben.',
    example: 'Gedrückthalten zum Löschen verlangt eine bewusste Geste von einer Sekunde, sodass ein versehentliches Tippen nichts bewirkt.',
  },
  'reduced-motion': {
    term: 'Reduzierte Bewegung',
    aliases: ['Bewegung reduzieren'],
    short: 'Eine Nutzereinstellung, verfügbar über die Media Query prefers-reduced-motion, um nicht notwendige Animationen zu minimieren.',
    detail:
      'Manche Menschen erleben bei großen Bewegungen, Parallaxe und Zoomen Übelkeit, Schwindel oder Ablenkung. Betriebssysteme bieten eine Einstellung, die Browser in CSS und JavaScript bereitstellen.\n\nIst sie aktiv, sollten große Bewegungen durch sanfte Überblendungen oder gar keine Animation ersetzt, automatisch abspielende Schleifen gestoppt und notwendiges Feedback beibehalten werden. Informationen dürfen nie ausschließlich über Bewegung vermittelt werden.',
    example: '@media (prefers-reduced-motion: reduce) { .card { transition: opacity 120ms } } entfernt die Bewegung und behält die Überblendung bei.',
  },
  'hover-intent': {
    short: 'Eine bewusste Pause des Zeigers über einem Element von einem bloßen Vorbeifahren unterscheiden, meist mit einer kurzen Verzögerung.',
    detail:
      'Wer auf jedes Überqueren des Zeigers reagiert, lässt Menüs und Tooltips flackern, während der Zeiger woandershin unterwegs ist. Hover Intent wartet einen kurzen Moment oder prüft Richtung und Geschwindigkeit des Zeigers, bevor etwas geöffnet wird.\n\nEs ist eine Verfeinerung nur für Zeiger: Alles, was beim Hovern erscheint, muss auch per Tastatur und Touch erreichbar sein.',
    example: 'Ein Tooltip öffnet sich nach einer Pause von 450 ms, und ein Untermenü bleibt offen, während sich der Zeiger diagonal darauf zubewegt.',
  },
  gesture: {
    term: 'Geste',
    aliases: ['Gesten', 'Wischgeste'],
    short: 'Ein Bewegungsmuster von Zeiger oder Finger, etwa Wischen, Pinch oder langes Drücken, das eine Aktion auslöst.',
    detail:
      'Gesten ordnen Bewegungen eine Bedeutung zu. Für Menschen, die sie kennen, sind sie schnell und direkt, bis zu ihrer Entdeckung aber unsichtbar, deshalb braucht jede Geste eine sichtbare Alternative.\n\nGute Gesten folgen dem Finger fortlaufend (direkte Manipulation), lösen ab einer Schwelle aus und lassen sich durch Zurückbewegen abbrechen.',
    example: 'Wird eine Zeile nach links gewischt, erscheint „Löschen“; wird vor der Schwelle losgelassen, schnellt die Zeile zurück.',
  },
} satisfies GlossaryTranslations
