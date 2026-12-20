import type { GlossaryTranslations } from '../types'

/** German texts of ../development.ts. */
export default {
  flip: {
    short: 'Eine Technik, die Layoutänderungen animiert, indem sie die erste und die letzte Position misst, die Differenz mit einem Transform umkehrt und diesen bis auf null zurückspielt.',
    detail:
      'FLIP steht für First, Last, Invert, Play. Zuerst wird das Rechteck des Elements erfasst (First), dann das endgültige Layout angewendet und erneut gemessen (Last), anschließend ein Transform angewendet, durch den das Element aussieht, als stünde es noch am Anfang (Invert), und schließlich dieser Transform zu none animiert (Play).\n\nDie aufwendige Layoutänderung geschieht einmal und sofort, während die Animation nur transform und opacity berührt. Bibliotheken für Layout-Animationen automatisieren genau diese Schritte.',
    example: 'Eine Karte in einem Raster wird umsortiert: Ihre neue Position wird gemessen, sie wird an ihre alte Stelle zurückverschoben, und der Transform läuft weich auf null aus.',
  },
  'shared-element-transition': {
    short: 'Ein Übergang, bei dem ein Element zwischen zwei Ansichten oder Zuständen zu wandern und sich zu verwandeln scheint.',
    detail:
      'Dasselbe visuelle Element existiert im alten und im neuen Zustand, z. B. ein Vorschaubild in einer Liste und ein großes Bild in einer Detailansicht. Statt überzublenden, bewegt sich das Element zwischen den beiden Positionen und ändert dabei seine Größe, wodurch der Kontext erhalten bleibt.\n\nUmsetzen lässt sich das mit FLIP, mit einer Bibliothek für Layout-Animationen oder mit der View Transitions API, indem beide Elemente denselben view-transition-name erhalten.',
    example: 'Ein Tippen auf ein Foto in einem Raster vergrößert genau dieses Foto zur vollständigen Detailansicht.',
  },
  'view-transitions-api': {
    short: 'Eine Browser-API, die zwischen zwei DOM-Zuständen animiert, indem sie Snapshots der alten und der neuen Ansicht erfasst.',
    detail:
      'Der Aufruf document.startViewTransition(update) erfasst die aktuelle Seite, führt das DOM-Update aus, erfasst den neuen Zustand und blendet die beiden standardmäßig ineinander über. Pseudo-Elemente wie ::view-transition-old() und ::view-transition-new() lassen sich mit CSS gestalten und animieren.\n\nElemente mit einem view-transition-name werden separat erfasst und können sich zwischen den Zuständen bewegen oder ihre Größe ändern. Die Unterstützung unterscheidet sich je nach Browser und Version, deshalb sollte die Funktion per Feature Detection geprüft und ein Fallback ohne Animation bereitgestellt werden.',
    example: 'Beim Wechsel des Erscheinungsbilds wird startViewTransition aufgerufen, damit eine kreisförmige clip-path-Animation das neue Erscheinungsbild aufdecken kann.',
  },
  'web-animations-api': {
    short: 'Eine JavaScript-API, die browsereigene Animationen auf Elementen erzeugt und steuert.',
    detail:
      'element.animate(keyframes, options) gibt ein Animation-Objekt zurück, das sich abspielen, pausieren, umkehren, auf eine Position setzen und über sein finished-Promise abwarten lässt. Es nutzt dieselbe Engine wie CSS-Animationen, sodass Animationen von transform und opacity auf dem Compositor laufen können.\n\nDie API eignet sich für Fälle, in denen Timing oder Werte erst zur Laufzeit bekannt sind, etwa nach dem Messen des Layouts.',
    example: 'el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 200, easing: "ease-out", fill: "both" })',
  },
  'css-transitions': {
    aliases: ['CSS-Transitions', 'CSS-Übergänge'],
    short: 'Eine CSS-Funktion, die eine Eigenschaft zwischen ihrem alten und ihrem neuen berechneten Wert animiert, wenn sie sich ändert.',
    detail:
      'Welche Eigenschaften wie lange animiert werden, wird in der Kurzschreibweise transition deklariert. Ändert ein Klassen- oder Zustandswechsel eine dieser Eigenschaften, animiert der Browser sie automatisch. Transitions sind umkehrbar und setzen bei einem neuen Ziel am aktuellen Wert an.\n\nSie können nicht in Schleife laufen und haben nur einen Start- und einen Endwert. Für Bewegung in mehreren Schritten sind Keyframes das Mittel der Wahl.',
    example: '.btn { transition: transform 120ms ease-out } .btn:active { transform: scale(0.97) }',
  },
  'css-keyframes': {
    aliases: ['CSS-Animation', 'CSS-Animationen'],
    short: 'Eine CSS-Funktion, die mehrstufige Animationen mit @keyframes definiert und sie mit der Eigenschaft animation abspielt.',
    detail:
      'Eine @keyframes-Regel benennt eine Folge von Zuständen; die Eigenschaft animation weist sie einem Element zu, mit Dauer, Easing, Verzögerung, Anzahl der Wiederholungen, Richtung und Fill-Modus. Animationen können beim Laden starten und ohne jeden Zustandswechsel in Schleife laufen.\n\nAnders als Transitions werden Keyframe-Animationen nicht durch eine Wertänderung angetrieben, und sie passen ihr Ziel nicht automatisch an, wenn sich der Zustand des Elements mitten in der Animation ändert.',
    example: '@keyframes spin { to { rotate: 360deg } } .loader { animation: spin 900ms linear infinite }',
  },
  requestanimationframe: {
    short: 'Eine Browser-API, die einen Callback unmittelbar vor dem nächsten Repaint ausführt, synchron zur Bildwiederholung des Displays.',
    detail:
      'window.requestAnimationFrame(callback) plant den Callback einmal ein; für eine fortlaufende Animation muss er sich selbst erneut einplanen. Der Callback erhält einen hochauflösenden Zeitstempel, aus dem der Fortschritt berechnet werden sollte, statt Frames zu zählen, damit die Bewegung auf Displays mit 60 Hz und 120 Hz gleich schnell ist.\n\nIn Hintergrund-Tabs werden die Callbacks pausiert, was Energie spart. setTimeout und setInterval sollten nicht für visuelle Aktualisierungen verwendet werden.',
    example: 'function tick(now) { update((now - start) / duration); if (running) requestAnimationFrame(tick) }',
  },
  'intersection-observer': {
    short: 'Eine Browser-API, die meldet, wenn ein Element den Viewport oder einen anderen Container betritt oder verlässt.',
    detail:
      'Ein IntersectionObserver ruft asynchron mit Schnittverhältnissen zurück, sodass das Layout nicht bei jedem Scroll-Event gelesen werden muss. Er ist die übliche Grundlage für Einblendungen beim Scrollen, Lazy Loading und endlose Listen.\n\nSchwellenwerte und rootMargin steuern, wann der Callback ausgelöst wird und wie früh ein Element als sichtbar gilt.',
    example: 'Ein Abschnitt erhält eine Klasse „visible“, sobald zum ersten Mal 20 % davon in den Viewport kommen, und startet damit seine Einblendanimation.',
  },
  'resize-observer': {
    short: 'Eine Browser-API, die meldet, wenn sich die Größe eines Elements ändert.',
    detail:
      'Ein ResizeObserver meldet Änderungen an der Content-Box (oder Border-Box) eines Elements, unabhängig von der Ursache: Größenänderung des Fensters, geänderter Inhalt oder CSS. Damit werden responsive Komponenten ohne Polling möglich.\n\nWerden im Callback größenabhängige Styles geschrieben, können Schleifen entstehen; der Callback sollte schlank bleiben.',
    example: 'Eine Tab-Leiste misst ihre Tabs mit einem ResizeObserver, damit der gleitende Indikator auch nach Layoutänderungen ausgerichtet bleibt.',
  },
  'pointer-events': {
    short: 'Ein einheitliches Event-Modell für Maus-, Stift- und Touch-Eingaben (pointerdown, pointermove, pointerup und weitere).',
    detail:
      'Pointer Events liefern für jedes Eingabegerät dieselben Event-Typen und stellen Eigenschaften wie pointerType, pressure und Koordinaten bereit. In interaktivem Code ersetzen sie meist die getrennte Behandlung von Maus und Touch.\n\nKombiniert werden sie mit der CSS-Eigenschaft touch-action, die dem Browser mitteilt, welche Gesten der eigene Code behandelt, und mit Pointer Capture, um beim Ziehen weiterhin Events zu empfangen.',
    example: 'Ein Drag-Handler hört auf pointerdown und danach auf pointermove und pointerup am selben Element.',
  },
  'pointer-capture': {
    short: 'Alle Events eines Zeigers an ein Element umleiten, bis er losgelassen wird, auch wenn der Zeiger das Element verlässt.',
    detail:
      'element.setPointerCapture(pointerId) macht das Element zum Ziel aller folgenden Pointer-Events dieses Zeigers. Ziehen funktioniert deshalb weiter, wenn der Zeiger schnell über den Griff oder das Fenster hinausbewegt wird.\n\nDas Capture endet bei pointerup oder pointercancel oder manuell mit releasePointerCapture.',
    example: 'Der Griff eines Schiebereglers ruft in pointerdown setPointerCapture auf, damit das Ziehen über die Schiene hinaus weitergeht.',
  },
  'hit-testing': {
    short: 'Bestimmen, welches Element unter einem bestimmten Punkt liegt und deshalb die Zeigereingabe erhalten soll.',
    detail:
      'Browser führen das Hit Testing anhand der gezeichneten Geometrie durch: z-Reihenfolge, Transformationen, Clipping und pointer-events spielen alle eine Rolle. Ein Element mit pointer-events: none wird übersprungen, und ein transformiertes Element wird dort getroffen, wo es erscheint, nicht dort, wo seine Layout-Box liegt.\n\nDas Ergebnis entscheidet, welches Element zum Event-Ziel wird. document.elementFromPoint(x, y) bietet dieselbe Abfrage.',
    example: 'Ein durchscheinendes Overlay mit pointer-events: none lässt Klicks zum Button darunter durch.',
  },
  'layout-animation': {
    aliases: ['Layout-Animation', 'Layout-Animationen'],
    short: 'Ein Element zwischen zwei Layoutpositionen oder -größen animieren, die durch eine normale Layoutänderung entstanden sind.',
    detail:
      'Layout-Eigenschaften (Position im Fluss, width, height) lassen sich nicht günstig animieren, weil jeder Frame ein Layout auslösen würde. Eine Layout-Animation lässt den Browser deshalb sofort das endgültige Layout anwenden und animiert dann den visuellen Unterschied mit Transformationen, typischerweise per FLIP.\n\nBibliotheken wie Motion bieten das über ein layout-Prop an; die View Transitions API ist eine Alternative auf Plattformebene.',
    example: 'Wird ein Listeneintrag entfernt, gleiten die Einträge darunter an ihre neuen Positionen, statt zu springen.',
  },
  'svg-stroke-animation': {
    short: 'Den Dash-Offset eines SVG-Strichs animieren, sodass sich eine Linie scheinbar selbst zeichnet.',
    detail:
      'stroke-dasharray wird auf die volle Länge des Pfads gesetzt, sodass es genau einen Strich und eine Lücke gibt; dann wird stroke-dashoffset von dieser Länge auf 0 animiert. Der sichtbare Teil des Strichs wächst entlang des Pfads.\n\nMit pathLength="1" am Element ist die Länge normiert, sodass Werte von 1 bis 0 für jeden Pfad funktionieren, ohne ihn zu messen.',
    example: '<path pathLength="1" stroke-dasharray="1" stroke-dashoffset="1" />, auf stroke-dashoffset: 0 animiert, zeichnet ein Häkchen.',
  },
  'cubic-bezier': {
    term: 'Kubische Bézierkurve',
    aliases: ['Bézierkurve', 'Bezierkurve'],
    short: 'Eine Kurve, die durch zwei Kontrollpunkte festgelegt ist und in CSS zur Beschreibung von Easing dient.',
    detail:
      'cubic-bezier(x1, y1, x2, y2) definiert eine Kurve von (0, 0) bis (1, 1) mit zwei Kontrollpunkten. Die x-Achse ist die Zeit, die y-Achse der Fortschritt. Die x-Werte müssen zwischen 0 und 1 bleiben, die y-Werte dürfen diesen Bereich verlassen, was Antizipation (unter 0) oder Overshoot (über 1) erzeugt.\n\nBenannte Schlüsselwörter wie ease-in-out sind vordefinierte Bézierkurven.',
    example: 'cubic-bezier(0.34, 1.56, 0.64, 1) schießt ein kleines Stück über sein Ziel hinaus, bevor es sich einpendelt.',
  },
  'linear-interpolation': {
    term: 'Lineare Interpolation',
    short: 'Einen Wert zwischen zwei Endpunkten proportional berechnen: a + (b - a) × t.',
    detail:
      'Lineare Interpolation, oft lerp genannt, bewegt sich mit konstanter Rate von a nach b, während t von 0 bis 1 läuft. Jedes andere Easing entsteht, indem verändert wird, wie t aus der Zeit abgeleitet wird, bevor es in diese Formel eingesetzt wird.\n\nEine zweite Anwendung ist Glättung: Wird ein Wert in jedem Frame um einen Bruchteil der Strecke zu seinem Ziel bewegt (value += (target - value) × 0.15), entsteht ein exponentielles Easing, das einem bewegten Ziel folgt.',
    example: 'lerp(100, 200, 0.25) ergibt 125; ein Cursor-Follower verwendet in jedem Frame x += (mouseX - x) × 0.15.',
  },
  'inverse-kinematics': {
    term: 'Inverse Kinematik',
    short: 'Die Gelenkwinkel einer Kette verbundener Segmente so berechnen, dass ihr Ende eine gewünschte Position erreicht.',
    detail:
      'Bei der Vorwärtskinematik wird jeder Gelenkwinkel gesetzt und daraus abgeleitet, wo das Ende landet. Die inverse Kinematik arbeitet rückwärts: Aus dem Ziel für das Ende werden die Winkel berechnet. Gängige Löser sind analytische Lösungen für Ketten aus zwei Segmenten und iterative Verfahren wie FABRIK.\n\nIn UIs taucht sie bei physikartigen Interaktionen oder Interaktionen mit Figuren auf, etwa bei einem Tentakel, Seil oder Arm, der dem Zeiger folgt. In alltäglichen Oberflächen ist sie selten und gehört vor allem zu ausdrucksstarken, illustrativen Arbeiten.',
    example: 'Die Illustration eines Arms aus zwei Segmenten dreht Schulter und Ellbogen so, dass die Hand dem Cursor folgt.',
  },
} satisfies GlossaryTranslations
