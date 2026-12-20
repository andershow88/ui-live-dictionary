import type { GlossaryTranslations } from '../types'

/** German texts of ../performance.ts. */
export default {
  'frames-per-second': {
    term: 'Bilder pro Sekunde',
    aliases: ['Bildrate', 'Framerate', 'Bildwiederholrate'],
    short: 'Wie viele einzelne Bilder pro Sekunde gezeigt werden; mehr Frames lassen Bewegung flüssiger wirken.',
    detail:
      'Die meisten Displays aktualisieren 60-mal pro Sekunde, viele auch 90-, 120-mal oder öfter. Bewegung wirkt flüssig, wenn die Seite für jede Aktualisierung einen neuen Frame erzeugt; kommt sie nicht hinterher, fallen Frames aus, und die Bewegung ruckelt.\n\nWeil sich die Bildwiederholraten zwischen Geräten unterscheiden, sollte Animationscode von der verstrichenen Zeit gesteuert werden, nicht von der Anzahl der Frames, damit die Bewegung auf jedem Display gleich schnell bleibt.',
    example: 'Bei 60 FPS dauert ein Frame etwa 16,7 ms, bei 120 FPS nur etwa 8,3 ms.',
  },
  'frame-budget': {
    aliases: ['Frame-Budget'],
    short: 'Die Zeit, die für einen Frame zur Verfügung steht, bei 60 Hz rund 16,7 ms, geteilt zwischen Scripting, Style, Layout, Paint und Compositing.',
    detail:
      'Alle Arbeit für einen Frame muss vor der nächsten Bildwiederholung abgeschlossen sein. Der Browser selbst verbraucht einen Teil des Budgets, deshalb ist die praktisch verfügbare Zeit für eigenes Scripting kürzer als der nominelle Wert.\n\nÜberschreitet ein Frame sein Budget, wird er verzögert oder übersprungen. Lange Tasks aufzuteilen, Eigenschaften zu vermeiden, die ein Layout auslösen, und Arbeit vom Main Thread zu verlagern hilft, im Budget zu bleiben.',
    example: 'Ein Scroll-Handler, der 20 ms mit der Neuberechnung des Layouts verbringt, überschreitet das Budget von 16,7 ms bei 60 Hz und verursacht sichtbaren Jank.',
  },
  reflow: {
    short: 'Der Browser berechnet Größe und Position von Elementen neu, nachdem etwas das Layout beeinflusst hat.',
    detail:
      'Ein Reflow geschieht, wenn sich die Geometrie ändert: Inhalt wird hinzugefügt, ein Element ändert seine Größe, Schriften laden oder das Fenster ändert sich. Er kann sich auf Nachfahren und Geschwister ausbreiten, und auf ihn folgt ein Repaint.\n\nEigenschaften wie width, height, top oder margin sollten nicht animiert werden; besser sind transform und opacity, die das Layout überspringen.',
    example: 'Eine Animation von height von 0 auf 200 px erzwingt in jedem Frame ein Layout, scaleY dagegen nicht.',
  },
  layout: {
    short: 'Die Rendering-Phase, in der der Browser Größe und Position jedes Elements ermittelt.',
    detail:
      'Nachdem die Styles berechnet sind, führt der Browser das Layout aus, um für jede Box eine Geometrie zu erzeugen. Layout ist bei großen Dokumenten aufwendig und hängt vom Inhalt ab, sodass ein einziges geändertes Element viele andere ungültig machen kann.\n\nIm Design-Vokabular bedeutet „Layout“ auch die Anordnung von Elementen auf einem Bildschirm. Beide Bedeutungen zählen: Ein gutes Layout lässt sich leicht überfliegen, ein effizientes lässt sich günstig berechnen.',
    example: 'Wird offsetHeight direkt nach einer Style-Änderung gelesen, muss der Browser das Layout synchron ausführen.',
  },
  repaint: {
    aliases: ['Neuzeichnen'],
    short: 'Die Rendering-Phase, die die Pixel für das Aussehen eines Elements zeichnet, etwa Farben, Rahmen und Schatten.',
    detail:
      'Ändert sich eine Eigenschaft, die das Aussehen, aber nicht die Geometrie beeinflusst (Farbe, Hintergrund, box-shadow), zeichnet der Browser den betroffenen Bereich neu, ohne das Layout neu zu berechnen. Große oder komplexe Bereiche, etwa großflächige Weichzeichnungen oder Schatten, lassen sich nur aufwendig neu zeichnen.\n\nEigenschaften, die ausschließlich der Compositor verarbeitet, überspringen das Painting vollständig.',
    example: 'Eine Animation von box-shadow zeichnet in jedem Frame neu; eine Animation der Deckkraft einer vorab gerenderten Schattenebene nicht.',
  },
  'gpu-acceleration': {
    term: 'GPU-Beschleunigung',
    aliases: ['Hardwarebeschleunigung'],
    short: 'Den Grafikprozessor Ebenen zeichnen und zusammensetzen lassen, was bestimmte Animationen günstiger macht.',
    detail:
      'Transformationen und Deckkraft werden typischerweise auf der GPU zusammengesetzt: Die Ebene wird einmal gerastert und dann verschoben, skaliert oder ausgeblendet, ohne neu gezeichnet zu werden. So bleiben Animationen flüssig, auch wenn JavaScript ausgelastet ist.\n\nEbenen kosten Speicher, deshalb sollte nur auf eine eigene Ebene gehoben werden, was tatsächlich animiert wird. Die Eigenschaft will-change ist ein Hinweis an den Browser, kein Schalter, der überall eingeschaltet bleibt.',
    example: 'will-change: transform, gesetzt kurz bevor ein Ziehen beginnt, und danach wieder entfernt.',
  },
  'layout-thrashing': {
    short: 'Wiederholtes Abwechseln zwischen dem Schreiben von Styles und dem Lesen des Layouts, wodurch der Browser das Layout immer wieder neu berechnen muss.',
    detail:
      'Wird nach einer Style-Änderung ein Geometriewert wie offsetHeight oder getBoundingClientRect() gelesen, erzwingt das ein sofortiges Layout. Geschieht das in einer Schleife (schreiben, lesen, schreiben, lesen), vervielfacht sich der Aufwand.\n\nAm besten werden alle Lesezugriffe zuerst und alle Schreibzugriffe danach gebündelt, oder es wird einmal gemessen und das Ergebnis wiederverwendet; auch Observer wie ResizeObserver vermeiden erzwungenes Layout.',
    example: 'Eine Schleife über 200 Elemente, die jedes direkt nach dem Setzen seiner Breite misst, löst 200 Layouts statt einem aus.',
  },
  'cumulative-layout-shift': {
    aliases: ['Layoutverschiebung'],
    short: 'Eine Metrik der Core Web Vitals, die misst, wie stark sich sichtbare Inhalte unerwartet verschieben, während eine Seite lädt oder sich aktualisiert.',
    detail:
      'Layout Shifts entstehen, wenn bereits sichtbare Inhalte ihre Position ohne Zutun der Nutzer ändern: Bilder ohne Abmessungen, spät ladende Anzeigen, eingefügte Banner oder Schriftwechsel. Sie führen dazu, dass Menschen das Falsche anklicken.\n\nPlatz sollte mit den Attributen width und height oder mit aspect-ratio reserviert werden, später geladene Inhalte gehören unter die bestehenden, und Animationen sollten Transformationen statt Layout-Eigenschaften verwenden.',
    example: 'Ein Bild ohne Abmessungen lädt und schiebt den Absatz darunter um 200 px nach unten.',
  },
  debouncing: {
    aliases: ['Entprellen'],
    short: 'Eine Funktion zurückhalten, bis eine Serie von Aufrufen für eine bestimmte Zeit aufgehört hat.',
    detail:
      'Jeder neue Aufruf startet den Timer neu; die Funktion läuft erst, wenn die Eingabe für die Wartezeit ruhig war. Das passt zu Events, bei denen der Endwert zählt, etwa die Eingabe in ein Suchfeld oder die Größenänderung eines Fensters.\n\nDer Preis ist Latenz: Nichts passiert, bevor die Wartezeit abgelaufen ist. Eine Leading-Edge-Variante löst sofort aus und ignoriert die folgenden Aufrufe.',
    example: 'Ein Suchfeld fragt Ergebnisse 250 ms nach dem letzten Tastendruck ab, nicht bei jeder Taste.',
  },
  throttling: {
    aliases: ['Drosselung'],
    short: 'Eine Funktion auf höchstens eine Ausführung pro Zeitintervall begrenzen, egal wie oft sie aufgerufen wird.',
    detail:
      'Eine gedrosselte Funktion läuft während eines fortlaufenden Event-Stroms, etwa beim Scrollen oder bei Zeigerbewegungen, mit einer gleichmäßigen Höchstrate. Anders als beim Debouncing liefert sie während der Serie regelmäßige Aktualisierungen.\n\nFür visuelle Aktualisierungen ist requestAnimationFrame oft das beste Throttling, da es höchstens einmal pro Frame läuft.',
    example: 'Ein Scroll-Listener aktualisiert einen Fortschrittsbalken höchstens alle 100 ms, solange weitergescrollt wird.',
  },
  virtualization: {
    term: 'Virtualisierung',
    aliases: ['virtuelle Liste', 'Listenvirtualisierung'],
    short: 'Aus einer sehr langen Liste nur die sichtbaren Zeilen (plus einen kleinen Puffer) rendern.',
    detail:
      'Statt Tausende DOM-Knoten zu erzeugen, behält eine virtualisierte Liste einen Platzhalter mit der vollen Scrollhöhe und rendert nur die Einträge im Viewport, die sie beim Scrollen neu positioniert.\n\nDas senkt Speicherverbrauch und Layout-Aufwand, erschwert aber die Suche auf der Seite, Ankerlinks und die Barrierefreiheit; deshalb sollte sie nur eingesetzt werden, wenn die Liste groß genug ist, um sie zu brauchen.',
    example: 'Eine Liste mit 10.000 Einträgen hält jederzeit etwa 15 Zeilen im DOM.',
  },
  'lazy-loading': {
    short: 'Das Laden von Ressourcen aufschieben, bis sie gebraucht werden, meist kurz bevor sie sichtbar werden.',
    detail:
      'Bilder, iframes, Routen und Komponenten können bei Bedarf laden. Für Bilder und iframes unterstützt der Browser das nativ mit loading="lazy"; für Komponenten und Routen übernehmen dynamisches import() und React.lazy die Aufgabe.\n\nInhalte, die beim ersten Paint sichtbar sind, sollten nicht per Lazy Loading geladen werden, weil das die wichtigsten Inhalte verzögert. Reservierter Platz vermeidet Layout Shifts, wenn die Inhalte eintreffen.',
    example: '<img src="photo.jpg" loading="lazy" width="640" height="360" alt="…"> lädt erst, wenn sich das Bild dem Viewport nähert.',
  },
  jank: {
    aliases: ['Ruckeln'],
    short: 'Sichtbares Ruckeln in Bewegungen, verursacht durch verspätete oder übersprungene Frames.',
    detail:
      'Jank entsteht, wenn der Browser einen Frame nicht innerhalb seines Budgets fertigstellen kann, sodass das vorherige Bild eine zusätzliche Bildwiederholung lang stehen bleibt. Typische Ursachen sind lange JavaScript-Tasks, erzwungene Layouts, große Paints und Animationen von Layout-Eigenschaften.\n\nAm deutlichsten fällt er bei gleichmäßiger, vorhersehbarer Bewegung auf, etwa beim Scrollen oder bei einem gleitenden Panel. Mit den Performance-Werkzeugen des Browsers lässt sich herausfinden, welche Phase das Budget überschreitet.',
    example: 'Ein Karussell, das flüssig gleitet, aber jedes Mal hakt, wenn ein Bild auf dem Main Thread dekodiert wird.',
  },
  'main-thread': {
    aliases: ['Hauptthread'],
    short: 'Der Browser-Thread, der für eine Seite JavaScript, Style-Berechnung, Layout und Painting ausführt.',
    detail:
      'Weil ein einziger Thread Skripte, Eingabe-Events und den Großteil der Rendering-Arbeit übernimmt, blockiert ein langer Task alles andere: Klicks warten, und Animationen, die vom Main Thread abhängen, stocken.\n\nAnimationen von transform und opacity können stattdessen auf dem Compositor laufen, wodurch sie flüssig bleiben, während der Main Thread beschäftigt ist. Lange Arbeit lässt sich in kleine Stücke aufteilen oder in einen Web Worker verlagern.',
    example: 'Eine synchrone Berechnung von 300 ms friert einen Spinner ein, der mit JavaScript animiert ist, aber nicht einen, der mit CSS transform animiert ist.',
  },
} satisfies GlossaryTranslations
