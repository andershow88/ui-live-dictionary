import type { GlossaryTranslations } from '../types'

/** German texts of ../visual.ts. */
export default {
  opacity: {
    term: 'Deckkraft',
    aliases: ['Opazität'],
    short: 'Wie durchsichtig ein Element ist, von 0 (unsichtbar) bis 1 (vollständig deckend).',
    detail:
      'Die Eigenschaft opacity ändert die Deckkraft eines Elements samt allen Nachfahren als Gruppe. Ein Element mit opacity 0 ist unsichtbar, belegt aber weiterhin Platz und empfängt, sofern nicht deaktiviert, weiterhin Pointer-Events und Fokus.\n\nDeshalb braucht ein ausgeblendetes Element oft zusätzlich visibility: hidden oder pointer-events: none. Deckkraft gehört zu den günstigsten Eigenschaften für Animationen, weil Browser sie auf dem Compositor verarbeiten können.',
    example: 'Ein Menü blendet von opacity 0 auf 1 ein, während pointer-events eingeschaltet wird, sodass es nur klickbar ist, wenn es sichtbar ist.',
  },
  transform: {
    term: 'Transformation',
    aliases: ['Transformationen', 'CSS-Transforms'],
    short: 'Eine geometrische Veränderung (Verschieben, Drehen, Skalieren, Neigen), die auf ein Element angewendet wird, ohne das Layout anderer zu beeinflussen.',
    detail:
      'Transformationen verändern, wie ein Element gezeichnet wird, nicht wie viel Platz es einnimmt. Geschwisterelemente bewegen sich nicht, was Transformationen ideal für Animationen macht: Sie lösen kein Layout aus und werden meist vom Compositor verarbeitet.\n\nDie Reihenfolge der Transform-Funktionen ist wichtig, denn jede wirkt im Koordinatensystem, das die vorherigen erzeugt haben. Die einzelnen Eigenschaften translate, rotate und scale lassen sich auch unabhängig voneinander setzen.',
    example: 'transform: translateY(-4px) scale(1.02) hebt eine Karte beim Hovern an, ohne ihre Nachbarn wegzuschieben.',
  },
  translation: {
    aliases: ['Verschiebung'],
    short: 'Eine Transformation, die ein Element entlang der X-, Y- oder Z-Achse verschiebt.',
    detail:
      'Eine Translation verschiebt die Darstellung eines Elements um eine Strecke. Prozentwerte beziehen sich auf die eigene Größe des Elements, translateX(-50%) verschiebt es also um die Hälfte seiner eigenen Breite – der klassische Weg, es zu zentrieren.\n\nWeil sich die Layout-Box nicht ändert, verursacht eine Translation keinen Reflow.',
    example: 'translate: 0 -8px hebt einen Button um acht Pixel an.',
  },
  rotation: {
    aliases: ['Drehung'],
    short: 'Eine Transformation, die ein Element um einen Punkt dreht, standardmäßig um seinen Mittelpunkt.',
    detail:
      'Eine Rotation dreht ein Element um einen Winkel um den Transform Origin. In 2D dreht es sich in der Bildschirmebene; rotateX und rotateY kippen es um horizontale und vertikale Achsen und brauchen eine Perspektive, um dreidimensional zu wirken.\n\nPositive Winkel drehen im Uhrzeigersinn. Die Interpolation zwischen Rotationen folgt dem angegebenen Winkel, 0deg bis 360deg ergibt also eine volle Umdrehung.',
    example: 'Ein Chevron-Icon dreht sich um 180°, wenn sich ein Abschnitt eines Akkordeons öffnet.',
  },
  scale: {
    term: 'Skalierung',
    aliases: ['skalieren'],
    short: 'Eine Transformation, die ein Element relativ zu seinem Transform Origin vergrößert oder verkleinert.',
    detail:
      'Ein Skalierungsfaktor von 1 lässt das Element unverändert; Werte über 1 vergrößern, Werte unter 1 verkleinern. Skalierung streckt alles, auch Rahmen und Text, sodass große Änderungen unscharf oder verzerrt wirken können.\n\nSkalierungsanimationen funktionieren für Feedback oft am besten mit Faktoren nahe 1 (0,96 – 1,05) und für Eintritte ab etwa 0,9.',
    example: 'Ein gedrückter Button skaliert auf 0,97 und kehrt beim Loslassen auf 1 zurück.',
  },
  perspective: {
    term: 'Perspektive',
    short: 'Der Abstand zwischen Betrachter und der Ebene z = 0; er bestimmt, wie stark 3D-Transformationen verkürzt erscheinen.',
    detail:
      'Ohne Perspektive wirkt die Drehung eines Elements um die X- oder Y-Achse flach. Die Eigenschaft perspective, am Elternelement gesetzt, oder die Funktion perspective(), im Transform gesetzt, bringt Tiefe ins Spiel: Teile, die näher am Betrachter liegen, wirken größer.\n\nKleinere Werte (z. B. 400px) erzeugen einen dramatischen Effekt, größere Werte (1200px) einen dezenten.',
    example: 'perspective: 800px an einem Karten-Wrapper lässt rotateY(25deg) wie eine Karte wirken, die sich zum Betrachter dreht.',
  },
  depth: {
    term: 'Tiefe',
    short: 'Der Eindruck von Ebenen in unterschiedlicher Entfernung zum Betrachter, erzeugt durch Überlappung, Schatten, Skalierung und Perspektive.',
    detail:
      'Oberflächen vermitteln Tiefe durch die Zeichenreihenfolge (z-index innerhalb von Stacking Contexts), Schatten, Unschärfe dessen, was dahinter liegt, relative Größe und 3D-Transformationen. Tiefe vermittelt Hierarchie: Was vorne liegt, ist interaktiv oder wichtiger.\n\nz-index wirkt nur innerhalb eines Stacking Context, daher kann ein Element nicht über etwas erscheinen, das zu einem später gezeichneten Kontext gehört, unabhängig von seinem z-index-Wert.',
    example: 'Ein Dialog liegt über einer abgedunkelten Seite; sein Schatten und der unscharfe Hintergrund machen die Schichtung deutlich.',
  },
  elevation: {
    short: 'Die scheinbare Höhe einer Fläche über ihrem Hintergrund, meist ausgedrückt durch Schatten und Flächentönung.',
    detail:
      'Elevation zeigt, welche Flächen über anderen liegen. Höhere Elevation erzeugt größere, weichere Schatten und im dunklen Erscheinungsbild oft eine hellere Flächenfarbe.\n\nElevation zu ändern ist ein klassischer Weg, Feedback zu geben: Eine Karte hebt sich beim Aufnehmen und senkt sich beim Ablegen.',
    example: 'Eine gezogene Karte wechselt, solange sie angehoben ist, von einem 1 px breiten Ring zu einem weichen Schatten von 24 px.',
  },
  blur: {
    aliases: ['Unschärfe', 'Gaußscher Weichzeichner'],
    short: 'Ein Filter, der ein Element weichzeichnet, indem er benachbarte Pixel mittelt.',
    detail:
      'Die Funktion filter: blur() wendet einen Gaußschen Weichzeichner mit gegebenem Radius auf ein Element an. Wird Blur während einer Überblendung animiert, verdeckt er den Moment, in dem sich zwei Formen überlagern, sodass der Wechsel wie ein einziges Morphing wirkt.\n\nBlur ist auf großen Flächen vergleichsweise aufwendig, deshalb sollten Radius und Fläche klein bleiben und Blur nicht auf vielen Elementen gleichzeitig animiert werden.',
    example: 'Zwei Icons blenden ineinander über, während eines von 0 auf 4 px unscharf wird und das andere von 4 px auf 0.',
  },
  'backdrop-blur': {
    aliases: ['Milchglas', 'Milchglaseffekt'],
    short: 'Das Weichzeichnen dessen, was hinter einem Element dargestellt wird, für einen Milchglas-Look.',
    detail:
      'Die Eigenschaft backdrop-filter wendet Filter auf den Bereich hinter einem Element an, sichtbar nur dort, wo das Element selbst transparent oder halbtransparent ist. So bleiben Overlays lesbar, ohne dass der Kontext verloren geht.\n\nSie ist aufwendig, weil der Inhalt dahinter neu gerendert werden muss. Daher eignet sie sich für wenige Flächen wie Sticky Header und Sheets, und der Kontrast auf der durchscheinenden Ebene sollte geprüft werden.',
    example: 'Ein Sticky Header mit halbtransparentem Hintergrund und backdrop-filter: blur(12px) lässt Inhalte weich darunter hindurchscrollen.',
  },
  masking: {
    term: 'Maskierung',
    aliases: ['Maske'],
    short: 'Steuern, welche Teile eines Elements sichtbar sind, anhand des Alphakanals oder der Helligkeit eines anderen Bildes.',
    detail:
      'Eine Maske verbirgt Inhalte ganz oder teilweise gemäß einem Maskenbild: Deckende Teile zeigen, transparente verbergen, halbtransparente blenden über. Weil Masken Verläufe und Bilder verwenden, erlauben sie weiche Kanten, anders als Clipping, das harte Kanten hat.\n\nWird die Position oder Größe der Maske animiert, entstehen Wisch- und Aufdeckeffekte.',
    example: 'Eine Maske mit linear-gradient blendet das Ende einer scrollenden Liste aus, sodass Inhalte sanft verschwinden.',
  },
  clipping: {
    short: 'Das Abschneiden der Teile eines Elements, die außerhalb eines festgelegten Bereichs liegen.',
    detail:
      'Clipping entfernt alles außerhalb einer Form. Overflow-Clipping (overflow: hidden) schneidet an der Kante der Box ab; clip-path schneidet an einer beliebigen Form ab. Abgeschnittene Teile werden nicht gezeichnet und empfangen keine Pointer-Events.\n\nClipping hat harte Kanten und eignet sich daher für Aufdeck- und Wischeffekte mit geometrischen Formen; für weiche Kanten ist Maskierung das Mittel der Wahl.',
    example: 'inset(0 100% 0 0) zeigt nichts; auf inset(0) animiert, deckt es ein Bild von links nach rechts auf.',
  },
  'clipping-path': {
    aliases: ['Beschneidungspfad'],
    short: 'Eine Form (circle, inset, polygon oder SVG-Pfad), die den sichtbaren Bereich eines Elements festlegt.',
    detail:
      'Die Eigenschaft clip-path akzeptiert Grundformen wie circle(), ellipse(), inset() und polygon() oder einen Verweis auf einen SVG-clipPath. Formen mit demselben Funktionstyp und derselben Anzahl von Punkten lassen sich interpolieren, was weiche Aufdeckeffekte und Morphing ermöglicht.\n\nAnimiertes clip-path ist eine beliebte Technik für kreisförmige Aufdeckeffekte, die an der Zeigerposition beginnen.',
    example: 'clip-path: circle(0% at 90% 10%) wächst auf circle(150% at 90% 10%) und deckt das neue Erscheinungsbild aus einer Ecke auf.',
  },
  compositing: {
    short: 'Der letzte Rendering-Schritt, in dem getrennt gezeichnete Ebenen zum Bild auf dem Bildschirm zusammengesetzt werden.',
    detail:
      'Browser zeichnen Teile einer Seite in Ebenen, und der Compositor fügt sie zusammen, oft auf der GPU. Änderungen, die nur das Compositing betreffen (transform, opacity), lassen sich ausführen, ohne Layout oder Paint erneut zu durchlaufen, weshalb sie auch dann flüssig animieren, wenn der Main Thread ausgelastet ist.\n\nIn der Grafik bezeichnet Compositing auch, wie zwei Ebenen miteinander verrechnet werden, festgelegt durch Mischmodi und Alpha. Zu viele Ebenen verbrauchen Speicher, deshalb sollten Elemente nur gezielt auf eigene Ebenen gehoben werden.',
    example: 'Eine Animation von transform: translateX() verschiebt eine Ebene; eine Animation von left erzwingt in jedem Frame Layout und Paint.',
  },
  morphing: {
    short: 'Eine Form fließend in eine andere verwandeln, indem zwischen ihren Umrissen interpoliert wird.',
    detail:
      'Morphing funktioniert durch Interpolation von Koordinaten. Bei SVG-Pfaden oder Polygonen brauchen beide Formen eine kompatible Struktur mit denselben Befehlen oder derselben Anzahl von Punkten; sonst ist die Interpolation undefiniert oder sprunghaft.\n\nAbseits von Formen beschreibt „Morphing“ auch UI-Elemente, die sich sichtbar in andere verwandeln, etwa ein Button, der zu einem Fortschrittsbalken wird.',
    example: 'Ein Quadrat morpht zu einem Kreis, indem die Punkte zweier Polygone interpoliert werden.',
  },
  parallax: {
    term: 'Parallaxe',
    aliases: ['Parallax-Effekt', 'Parallax-Scrolling'],
    short: 'Ebenen, die sich als Reaktion auf Scroll- oder Zeigerbewegungen unterschiedlich schnell bewegen und so einen Eindruck von Tiefe erzeugen.',
    detail:
      'Ferne Ebenen bewegen sich weniger als nahe, wie beim echten Sehen. In Oberflächen ist die Eingabe typischerweise die Scrollposition oder die Zeigerposition, und jede Ebene wird um Eingabe × Tiefenfaktor versetzt.\n\nStarke Parallaxe kann bei Menschen mit vestibulären Störungen Beschwerden auslösen; sie sollte dezent bleiben und abgeschaltet werden, wenn reduzierte Bewegung angefordert ist.',
    example: 'Ein Hero-Hintergrund verschiebt sich um 0,3 px pro gescrolltem Pixel, während der Vordergrundtext normal scrollt.',
  },
  'transform-origin': {
    short: 'Der Punkt, um den Rotation und Skalierung angewendet werden, standardmäßig der Mittelpunkt des Elements.',
    detail:
      'Ein anderer Ursprung verändert die Wirkung einer Transformation: Eine Drehung um die linke obere Ecke lässt das Element wie eine Tür schwingen, eine Drehung um die Mitte dreht es an Ort und Stelle. Beim Skalieren bleibt dieser Punkt fest.\n\nAnimationen, die den Ursprung berücksichtigen, etwa ein Menü, das aus dem Button wächst, der es geöffnet hat, machen die Beziehung zwischen Auslöser und Ergebnis deutlich.',
    example: 'transform-origin: top right lässt ein Popover aus dem Button in der oberen rechten Ecke herausskalieren.',
  },
} satisfies GlossaryTranslations
