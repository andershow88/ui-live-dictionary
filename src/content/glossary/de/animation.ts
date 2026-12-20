import type { GlossaryTranslations } from '../types'

/** German texts of ../animation.ts. */
export default {
  animation: {
    short: 'Eine Veränderung visueller Eigenschaften über die Zeit, die als fortlaufende Bewegung wahrgenommen wird.',
    detail:
      'Eine Animation ist jede Folge von Zwischenzuständen zwischen einem Start- und einem Endzustand. Im Web entsteht sie entweder deklarativ (CSS-Transitions und Keyframes), über die Web Animations API oder imperativ, indem Werte in jedem Frame aktualisiert werden.\n\nGute UI-Animation hat eine Aufgabe: Sie erklärt, woher etwas kommt, bestätigt eine Aktion oder lenkt die Aufmerksamkeit. Bewegung, die keine Information trägt, bremst Menschen eher aus, und manche Nutzer brauchen sie reduziert oder ganz entfernt.',
    example: 'Ein Toast gleitet 12 px nach oben und blendet sich dabei über 180 ms ein, sodass das Auge ihn erscheinen sieht statt eines plötzlichen Aufpoppens.',
  },
  transition: {
    term: 'Übergang',
    aliases: ['Übergänge'],
    short: 'Ein Wechsel von einem UI-Zustand in einen anderen, meist animiert zwischen zwei bekannten Werten.',
    detail:
      'Ein Übergang verbindet einen Start- und einen Endzustand: Ein Menü schließt sich, eine Route wechselt, ein Button geht vom Ruhezustand in den gedrückten Zustand über. Der Begriff umfasst sowohl das Konzept (Zustandswechsel) als auch den CSS-Mechanismus (die Eigenschaft transition), der eine Eigenschaft animiert, wenn sich ihr berechneter Wert ändert.\n\nÜbergänge brauchen keine Keyframes, weil der Browser zwischen dem alten und dem neuen Wert interpoliert. Sie sind von Natur aus umkehrbar: Kippt der Zustand mittendrin, kehrt die Eigenschaft von ihrem aktuellen Wert aus um.',
    example: 'transition: background-color 120ms ease-out lässt einen Button in seine Hover-Farbe überblenden, statt sofort umzuschalten.',
  },
  microinteraction: {
    term: 'Mikrointeraktion',
    aliases: ['Mikrointeraktionen'],
    short: 'Ein kleiner Moment des Feedbacks mit genau einem Zweck, gebunden an eine Nutzeraktion oder ein Systemereignis.',
    detail:
      'Eine Mikrointeraktion ist ein abgeschlossener Moment: einen Schalter umlegen, einen Beitrag liken, zum Aktualisieren ziehen. Sie hat typischerweise einen Auslöser, eine Regel, die entscheidet, was passiert, Feedback sowie Schleifen oder Modi, die Wiederholungen steuern.\n\nDer Wert einer Mikrointeraktion liegt in Klarheit und Gefühl, nicht in Dekoration. Sie sollte schnell, unaufdringlich und konsistent mit dem Rest der Oberfläche sein.',
    example: 'Ein Herz-Icon, das sich beim Liken eines Beitrags mit Farbe füllt und einmal pulsiert, bestätigt die Aktion ganz ohne Text.',
  },
  keyframe: {
    short: 'Ein festgelegter Zustand an einem bestimmten Punkt einer Animation; die Frames dazwischen werden berechnet.',
    detail:
      'Keyframes markieren die Momente einer Animation, an denen Werte ausdrücklich angegeben sind, etwa 0 %, 40 % und 100 %. Der Browser interpoliert zwischen aufeinanderfolgenden Keyframes mit dem jeweils geltenden Easing.\n\nIn CSS werden sie mit @keyframes deklariert und über die Eigenschaft animation zugewiesen; die Web Animations API nimmt ein Array von Keyframe-Objekten entgegen. Mehr Keyframes erlauben feinere Kontrolle, sind aber schwerer zu pflegen, deshalb sollten es nur so viele sein, wie die Bewegung braucht.',
    example: '@keyframes pop { 0% { scale: 1 } 40% { scale: 1.15 } 100% { scale: 1 } } lässt ein Element anschwellen und sich wieder setzen.',
  },
  timeline: {
    aliases: ['Zeitleiste'],
    short: 'Die Zeitachse, auf der Animationen angeordnet sind; sie legt fest, wann jede beginnt, läuft und endet.',
    detail:
      'Eine Timeline ordnet mehrere Animationen zueinander an: welche zuerst beginnt, welche sich überlappt, welche wartet. Jede Animation hat einen Startversatz (Verzögerung), eine Länge (Dauer) und ein Ende.\n\nStandardmäßig folgen Web-Animationen der Document Timeline, die mit der realen Zeit fortschreitet. Scroll-gesteuerte Animationen ersetzen sie durch eine Timeline, deren Fortschritt stattdessen aus der Scrollposition stammt.',
    example: 'Eine Karte erscheint über 300 ms; ihr Titel startet bei 80 ms und ihr Button bei 160 ms, alles auf einer gemeinsamen Timeline.',
  },
  duration: {
    term: 'Dauer',
    short: 'Wie lange eine Animation vom Anfang bis zum Ende braucht.',
    detail:
      'Die Dauer prägt wesentlich, wie sich Bewegung anfühlt. Sehr kurze Animationen (unter etwa 100 ms) wirken wie sofortiges Feedback; längere passen zu größeren Bewegungen. Die passende Länge hängt von der Strecke, der Größe des Elements und der Bedeutung der Änderung ab.\n\nErscheinende Elemente dürfen etwas langsamer sein als verschwindende, weil verschwindende Elemente schnell den Weg freimachen sollten. Dauern bleiben konsistent, wenn sie als Tokens definiert werden.',
    example: 'Ein Tooltip blendet sich über 120 ms ein, ein bildschirmfüllendes Panel gleitet dagegen über 280 ms herein.',
  },
  delay: {
    term: 'Verzögerung',
    short: 'Die Zeit, die eine Animation nach dem Auslösen wartet, bevor sie beginnt.',
    detail:
      'Eine Verzögerung versetzt den Start einer Animation gegenüber ihrem Auslöser. Sie dient dazu, eine Abfolge zu ordnen, dem Hover Intent Zeit zu geben, sich zu festigen, oder Flackern bei schnellen Vorgängen zu vermeiden.\n\nZu lange Verzögerungen lassen eine Oberfläche träge wirken. Besser werden sekundäre Elemente verzögert, nicht die Reaktion auf die eigene Aktion der Person.',
    example: 'Ein Tooltip erscheint nach einer Hover-Verzögerung von 450 ms, damit er nicht aufblitzt, wenn der Zeiger nur darüber hinwegfährt.',
  },
  easing: {
    aliases: ['Easing-Kurve', 'Easing-Funktion'],
    short: 'Eine Funktion, die bestimmt, wie sich die Geschwindigkeit einer Animation über ihre Dauer verändert.',
    detail:
      'Easing bildet den verstrichenen Anteil der Zeit auf den Anteil des Fortschritts ab. Eine lineare Kurve hält die Geschwindigkeit konstant; ease-out beginnt schnell und bremst ab, was zu Elementen passt, die den Bildschirm betreten; ease-in beginnt langsam und passt zu Abgängen; ease-in-out passt zu Bewegungen zwischen zwei Punkten auf dem Bildschirm.\n\nEasing wird meist als Schlüsselwort, als kubische Bézierkurve, als steps()-Funktion oder mit der CSS-Funktion linear() für eigene Kurven wie angenäherte Federn angegeben.',
    example: 'transition-timing-function: cubic-bezier(0.22, 1, 0.36, 1) sorgt für einen schnellen Start und eine lange, sanfte Landung.',
  },
  interpolation: {
    aliases: ['interpolieren', 'interpoliert'],
    short: 'Die Berechnung der Zwischenwerte zwischen einem Startwert und einem Endwert.',
    detail:
      'Interpolation erzeugt die Zwischenwerte einer animierten Eigenschaft. Zahlen, Längen, Farben und Transformationen folgen jeweils eigenen Interpolationsregeln; die einfachste ist die lineare Interpolation, und Easing verändert, wie sich der Fortschrittswert über die Zeit verteilt.\n\nNicht jede Eigenschaft lässt sich interpolieren: Diskrete Werte wie display wechseln nur zu einem Zeitpunkt, sofern der Browser kein festgelegtes Verhalten vorsieht.',
    example: 'Eine Animation von width 100px auf 200px ergibt bei 25 % Fortschritt 125px.',
  },
  stagger: {
    term: 'Staffelung',
    aliases: ['gestaffelt'],
    short: 'Die Animationen einer Gruppe von Elementen nacheinander starten, jeweils mit einem kleinen, gleichbleibenden Versatz.',
    detail:
      'Staffelung erzeugt eine Kaskade: Jedes Element beginnt etwas nach dem vorherigen. Das hilft dem Auge, einer Gruppe zu folgen, und lässt Listen wirken, als würden sie zusammengesetzt statt hingeworfen.\n\nDer Versatz sollte klein bleiben (einige Dutzend Millisekunden) und die Gesamtdauer begrenzt sein, denn eine lange Liste mit fester Verzögerung pro Element wird langsam. Eine gängige Technik berechnet die Verzögerung aus dem Index des Elements.',
    example: 'Sechs Listenzeilen blenden jeweils mit animation-delay: calc(var(--i) * 40ms) nach oben ein.',
  },
  tween: {
    short: 'Eine zeitbasierte Animation, die einen Wert über eine feste Dauer von einem Start- zu einem Endwert interpoliert.',
    detail:
      'Das Wort kommt von „in-betweening“. Ein Tween hat einen festgelegten Start, ein Ende, eine Dauer und ein Easing, sein Verlauf steht also vorab vollständig fest. Das unterscheidet ihn von einer Federanimation, die von physikalischen Parametern angetrieben wird und keine feste Dauer hat.\n\nTweens sind vorhersehbar und leicht zu synchronisieren; Federanimationen bewahren die Geschwindigkeit besser, wenn eine Animation unterbrochen wird.',
    example: 'Eine Animation von opacity von 0 auf 1 über 200 ms mit ease-out ist ein Tween.',
  },
  spring: {
    term: 'Federanimation',
    aliases: ['Feder', 'Federphysik', 'Federanimationen'],
    short: 'Eine physikbasierte Animation, die von Steifigkeit und Dämpfung statt von einer festen Dauer und Kurve angetrieben wird.',
    detail:
      'Eine Federanimation simuliert eine Masse an einer Feder: Der Wert wird mit einer Kraft, die proportional zur Entfernung ist, zum Ziel gezogen, während die Dämpfung Energie entzieht. Je nach Parametern kommt die Bewegung sanft zur Ruhe, schießt über und schwingt oder kriecht heran.\n\nWeil die Bewegung aus dem physikalischen Zustand berechnet wird, behält eine unterbrochene Federanimation ihre aktuelle Geschwindigkeit, wodurch sich Gesten und Umkehrungen natürlich anfühlen. Federn werden über Steifigkeit, Dämpfung und Masse angegeben oder über eine Dauer und einen Bounce.',
    example: 'Wird eine gezogene Karte losgelassen, schnellt sie mit einer Feder mit Steifigkeit 300 und Dämpfung 25 zurück.',
  },
  damping: {
    term: 'Dämpfung',
    aliases: ['Dämpfungsgrad'],
    short: 'Der Widerstand in einem Federsystem, der Energie entzieht und das Schwingen begrenzt.',
    detail:
      'Geringe Dämpfung lässt eine Feder überschießen und mehrmals schwingen. Bei kritischer Dämpfung kehrt sie so schnell wie möglich ohne Überschwingen in die Ruhe zurück, darüber wird sie träge.\n\nDer Dämpfungsgrad vergleicht die tatsächliche Dämpfung mit dem kritischen Wert: Unter 1 ist die Feder unterdämpft (federnd), bei 1 kritisch gedämpft, über 1 überdämpft.',
    example: 'Wird die Dämpfung von 10 auf 30 erhöht, landet ein wackelndes Panel sauber.',
  },
  stiffness: {
    term: 'Steifigkeit',
    aliases: ['Federsteifigkeit'],
    short: 'Wie stark eine Feder ihren Wert zum Ziel zieht; höhere Steifigkeit bedeutet schnellere, knackigere Bewegung.',
    detail:
      'Die Steifigkeit ist die Federkonstante. Ein hoher Wert beschleunigt den Wert schnell zum Ziel und erzeugt eine kurze, energische Animation; ein niedriger Wert ergibt langsame, schwebende Bewegung.\n\nSteifigkeit und Dämpfung wirken zusammen: Eine steife Feder mit wenig Dämpfung schwingt schnell, deshalb werden beide gemeinsam abgestimmt.',
    example: 'Steifigkeit 400 wirkt bei einem Schalter knackig, Steifigkeit 120 bei einem großen Panel entspannt.',
  },
  inertia: {
    term: 'Trägheit',
    short: 'Die Neigung eines bewegten Elements, sich nach dem Ende der Eingabe weiterzubewegen und dabei allmählich langsamer zu werden.',
    detail:
      'Eine Trägheitsbewegung setzt sich mit der Geschwindigkeit im Moment des Loslassens fort und wird durch Reibung abgebremst. Dadurch fühlt sich das Anschnippen einer Liste oder das Werfen einer Karte physisch an.\n\nDie Animation hat kein festes Ziel: Sie wird durch die Anfangsgeschwindigkeit und eine Abklingrate bestimmt und endet typischerweise dort, wo die Reibung sie zur Ruhe bringt, oder an einer Begrenzung.',
    example: 'Ein angeschnipptes Karussell gleitet weiter und kommt zum Stehen, nachdem der Finger abgehoben wurde.',
  },
  momentum: {
    aliases: ['Momentum-Scrolling'],
    short: 'Bewegung, die nach dem Ende einer Geste proportional zur Geschwindigkeit weiterläuft, etwa Scrollen, das ausrollt.',
    detail:
      'Momentum beschreibt, wie die Geschwindigkeit einer Geste erhalten bleibt und dann abklingt. Touch-Scrolling ist auf den meisten Plattformen momentumbasiert: Der Inhalt bewegt sich weiter, nachdem der Finger abgehoben wurde.\n\nIn der Praxis bezeichnen Momentum und Trägheit dasselbe Verhalten; Momentum ist beim Scrollen gebräuchlicher, Trägheit bei der Bewegung von Objekten allgemein.',
    example: 'Ein schnelles Wischen durch eine lange Liste scrollt weit über die Strecke hinaus, die der Finger zurücklegt.',
  },
  overshoot: {
    aliases: ['Überschwingen'],
    short: 'Bewegung, die über ihren Zielwert hinausschießt und sich dann zurück auf ihn einpendelt, was lebendig und elastisch wirkt.',
    detail:
      'Overshoot entsteht natürlicherweise bei unterdämpften Federn und lässt sich mit Easing-Kurven nachbilden, die über 1 hinausgehen, etwa mit einer kubischen Bézierkurve, deren zweiter Kontrollpunkt y > 1 hat.\n\nOvershoot sollte sparsam und nur in kleinen Mengen eingesetzt werden. Starker Overshoot bei layoutwirksamen Eigenschaften kann Inhalte über ihre Grenzen hinausspringen lassen.',
    example: 'Ein Modal skaliert auf 1,04, bevor es sich bei 1 einpendelt; das bringt Energie, ohne das endgültige Layout zu verändern.',
  },
  anticipation: {
    term: 'Antizipation',
    short: 'Eine kleine vorbereitende Bewegung in die Gegenrichtung, die der Hauptaktion vorausgeht.',
    detail:
      'Eines der zwölf Grundprinzipien der Animation. Bevor ein Button davonfliegt, taucht er leicht ab; vor einem Sprung geht eine Figur in die Hocke. Die Vorbereitung zeigt dem Publikum, was gleich passiert.\n\nIn Oberflächen ist Antizipation dezent: Ein paar Pixel oder ein kurzes Verkleinern genügen, und sie darf die Reaktion nicht spürbar verzögern.',
    example: 'Ein gedrückter Button skaliert auf 0,96, bevor er in sein Ergebnis übergeht.',
  },
  'follow-through': {
    short: 'Teile eines Objekts bewegen sich weiter und kommen erst zur Ruhe, nachdem der Hauptkörper angehalten hat.',
    detail:
      'Ein weiteres der zwölf Prinzipien. Endet die Hauptbewegung, laufen nachfolgende Teile kurz weiter und kommen dann sanft zur Ruhe, was Masse und Weichheit andeutet.\n\nIn UIs zeigt es sich als kleine Ausschwingbewegungen: eine Karte, die nach dem Ablegen leicht überschießt, oder eine Beschriftung, die ihrem Container einige Millisekunden hinterherläuft.',
    example: 'Nachdem ein Toast angekommen ist, dreht sich sein Icon noch kurz weiter und kommt 80 ms später zur Ruhe.',
  },
  'squash-and-stretch': {
    aliases: ['Stauchen und Strecken'],
    short: 'Ein Element entlang der Bewegungsachse verformen, um Gewicht und Flexibilität anzudeuten, während das scheinbare Volumen erhalten bleibt.',
    detail:
      'Ein Objekt streckt sich in Bewegungsrichtung, wenn es sich schnell bewegt, und staucht sich beim Aufprall. Das Volumen bleibt ungefähr gleich: Wird es breiter, wird es kürzer.\n\nIn Oberflächen gibt eine leichte Variante (scaleX und scaleY ändern sich gegenläufig um wenige Prozent) Schaltern und Buttons einen fühlbaren, elastischen Charakter.',
    example: 'Der Griff eines Schalters streckt sich auf dem Weg horizontal und staucht sich bei der Landung leicht.',
  },
  'secondary-motion': {
    term: 'Sekundäre Bewegung',
    aliases: ['Sekundärbewegung'],
    short: 'Eine unterstützende Bewegung, die die Hauptbewegung verstärkt, ohne mit ihr zu konkurrieren.',
    detail:
      'Sekundäre Bewegung ist zusätzliche Bewegung, die von der primären ausgelöst wird: ein Schatten, der wächst, während sich eine Karte hebt, ein Icon, das sich dreht, während sich ein Panel öffnet.\n\nSie bereichert nur, solange sie untergeordnet bleibt. Zieht das sekundäre Element mehr Aufmerksamkeit auf sich als die Hauptaktion, sollte es entfernt werden.',
    example: 'Während eine Karte gezogen wird, vertieft sich ihr Schatten, und eine leichte Neigung folgt dem Zeiger.',
  },
  choreography: {
    term: 'Choreografie',
    aliases: ['Choreographie', 'Bewegungschoreografie'],
    short: 'Die abgestimmte Gestaltung, wie sich mehrere Elemente im Verhältnis zueinander bewegen.',
    detail:
      'Choreografie legt Reihenfolge, Timing, Richtung und Beziehungen aller bewegten Teile eines Übergangs fest, damit sie als eine zusammenhängende Geste wirken statt als unverbundene Effekte.\n\nSie baut auf Sequencing und Staffelung auf und hängt mit einer gemeinsamen Hierarchie zusammen: Primäre Elemente bewegen sich zuerst oder am stärksten, unterstützende folgen.',
    example: 'Wenn sich eine Karte zur Detailansicht erweitert, wächst zuerst das Bild, dann folgt der Titel, und zuletzt blendet der Fließtext ein.',
  },
  sequencing: {
    short: 'Animationen so anordnen, dass sie nacheinander oder mit festgelegter Überlappung ablaufen.',
    detail:
      'Sequencing legt die Reihenfolge der Schritte fest: A, dann B, dann C. Verkettete Schritte können vollständig nacheinander laufen, sich überlappen oder relativ zu einem Meilenstein einer anderen Animation beginnen.\n\nSequenzen sollten so kurz bleiben, dass niemand warten muss; wo die Erzählung es zulässt, sollten sich Schritte überlappen.',
    example: 'Ein Upload-Button schrumpft zu einem Ring, der Ring füllt sich, und dann zeichnet sich ein Häkchen ein.',
  },
  'motion-path': {
    aliases: ['Bewegungspfad'],
    short: 'Eine festgelegte Kurve, entlang der sich ein Element während der Animation bewegt.',
    detail:
      'Statt sich geradlinig zu bewegen, folgt ein Element einem Pfad, oft einer Kurve, die als SVG-Pfaddaten beschrieben ist. In CSS ist das offset-path, wobei offset-distance den Fortschritt steuert; in SVG oder JavaScript lässt sich die Position entlang der Pfadlänge abtasten.\n\nBogenförmige Bewegung wirkt bei organischen Gesten meist natürlicher als gerade Linien.',
    example: 'Ein Vorschaubild für „In den Warenkorb“ fliegt auf einer Kurve zum Warenkorb-Icon.',
  },
} satisfies GlossaryTranslations
