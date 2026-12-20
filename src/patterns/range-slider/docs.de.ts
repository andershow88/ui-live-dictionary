import type { DocsTranslation } from '@/registry/localize'
import type { RangeSliderConfig } from './index'

const documentation: DocsTranslation<RangeSliderConfig>['documentation'] = {
  overview: {
    whatItIs:
      'Mit einem Range Slider (Schieberegler mit zwei Reglern) wählt man eine untere und eine obere Grenze auf einer Schiene. Er ist das Standard-Bedienelement für Filter wie Preis, Zeitspanne oder Dateigröße und funktioniert am besten, wenn er auch zeigt, wie die Daten verteilt sind.',
    howItWorks:
      'Jeder Regler ist ein fokussierbares Element mit role="slider" und eigenen Werten für aria-valuemin, aria-valuemax, aria-valuenow, aria-valuetext sowie einer eigenen Beschriftung. Der Minimum-Regler darf nie über den Maximum-Regler hinaus (und umgekehrt), daher hängen die Grenzen jedes Reglers vom anderen ab. Ziehen mit dem Zeiger nutzt Pointer Capture und rechnet die Zeigerposition in einen Wert um, der auf eine Schrittweite einrastet. Die Tastaturbedienung folgt dem Slider-Pattern der APG: Pfeiltasten ändern den Wert um einen Schritt, Bild auf und Bild ab um einen größeren Schritt, Pos1 und Ende springen an die Grenzen des Reglers. Verknüpfte Zahlenfelder erlauben eine genaue Eingabe, und die Balken des Histogramms innerhalb des Bereichs werden eingefärbt.',
    trigger: 'Einen Regler oder die Schiene ziehen, einen Regler fokussieren und die Tastatur verwenden oder in die verknüpften Felder tippen.',
    whyUseful:
      'Die beiden Enden eines Bereichs sind eine einzige Entscheidung, daher ist ein Bedienelement für beide schneller und klarer als zwei getrennte Eingabefelder. Das Histogramm zeigt, wo die Optionen liegen, und verhindert so, dass man einen Bereich wählt, der nichts enthält.',
    userExperience:
      'Die Regler folgen dem Zeiger, eine kleine Beschriftung zeigt beim Ziehen den genauen Wert, die Balken im Bereich leuchten auf, und die Anzahl der Ergebnisse aktualisiert sich während der Bewegung. Treffen die Regler aufeinander, bleiben sie einfach stehen.',
    commonlyUsed: ['Preis- und Budgetfilter', 'Filter für Datum oder Dauer', 'Zuschneiden von Audio und Video', 'Filter für Wertebereiche in Analysewerkzeugen'],
  },
  technical: {
    animationProperties: ['transform: translate() und scale() am Regler', 'opacity an der Wertbeschriftung', 'background-color an den Histogrammbalken'],
    implementationTechniques: [
      'Zwei Elemente mit role="slider" auf einer gemeinsamen Schiene, positioniert mit left in Prozent',
      'Pointer Events mit Pointer Capture, damit ein Ziehen außerhalb des Reglers weiterläuft',
      'Umrechnung in Werte: (clientX − track.left) / track.width × (max − min), eingerastet auf eine Schrittweite',
      'Abhängigkeiten zwischen den Reglern (ein Mindestabstand), damit sie sich nicht überkreuzen',
      'Dynamische aria-valuemin / aria-valuemax an jedem Regler, die den anderen Regler widerspiegeln',
      'Zahlenfelder, die beim Verlassen oder mit Enter übernommen und auf den gültigen Bereich begrenzt werden',
    ],
    suggestedTiming: 'Beim Ziehen dem Zeiger ohne Easing folgen; 100 – 150 ms für das Einblenden der Beschriftung und die Skalierung des Reglers.',
    suggestedEasing: 'ease-out für Beschriftung und Skalierung des Reglers; keines für die Position beim Ziehen.',
    performance: [
      'Das Rechteck der Schiene beim Pointer-Down zwischenspeichern, statt es bei jeder Bewegung zu messen.',
      'Das DOM über State oder Refs einmal pro Pointer-Event aktualisieren; 30 Balken einzufärben ist trivial.',
      'Die Anzahl der Ergebnisse ansagen, wenn das Ziehen endet, nicht bei jeder Bewegung.',
    ],
    accessibility: [
      'Jeder Regler ist ein role="slider" mit einem zugänglichen Namen („Mindestpreis“, „Höchstpreis“) und aria-valuetext mit Einheit.',
      'Tastatur: Pfeiltasten ändern den Wert um einen Schritt, Bild auf/Bild ab um einen größeren Schritt, Pos1 und Ende springen an die Grenzen des Reglers.',
      'Zahlenfelder als Alternative anbieten, die weder Ziehen noch feinmotorische Kontrolle erfordert.',
      'Regler mindestens 24 × 24 px groß machen (die Trefferfläche darf größer sein als der sichtbare Knopf) und ihnen einen sichtbaren Fokusindikator geben.',
      'Das Ergebnis einer Änderung (zum Beispiel die Anzahl der Treffer) in einer höflichen Live-Region ansagen.',
    ],
    compatibility: [
      'Das native <input type="range"> unterstützt nur einen Regler; zwei überlagerte Range-Inputs sind ein verbreiteter Behelf, aber eigene Slider geben volle Kontrolle über Abhängigkeiten und Beschriftungen.',
    ],
  },
  bestPractices: {
    whenToUse: ['Man möchte ein begrenztes Intervall eines stetigen oder geordneten Werts', 'Die Daten haben eine aussagekräftige Verteilung, die es wert ist, gezeigt zu werden', 'Eine live aktualisierte Anzahl von Ergebnissen kann der Änderung folgen'],
    whenNotToUse: ['Es wird nur ein einzelner Wert gebraucht (einen normalen Schieberegler oder ein Zahlenfeld verwenden)', 'Genaue Werte sind das Hauptziel und es gibt nur wenige davon (Eingabefelder oder ein Select verwenden)', 'Sehr kleine Bildschirme, auf denen sich ein Regler ohne längere Schiene nicht zuverlässig treffen lässt'],
    recommendedBehavior: [
      'Verhindern, dass sich die Regler überkreuzen, statt sie zu vertauschen',
      'Den aktuellen Wert beim Ziehen oder bei Fokus nahe am Regler zeigen',
      'Zahlenfelder verknüpfen und ungültige Eingaben auf den gültigen Bereich begrenzen',
      'Das offene Ende ausdrücklich kennzeichnen (zum Beispiel „500 $+“)',
      'Einen Druck auf die Schiene den nächstgelegenen Regler bewegen lassen',
    ],
    commonMistakes: [
      'Die Regler überkreuzen lassen, sodass der Bereich umgekehrt wird',
      'Den Wert erst nach dem Ende des Ziehens zeigen',
      'Den ausgewählten Bereich allein über Farbe kennzeichnen',
      'Regler, die optisch 16 px groß sind und auch nur auf 16 px getroffen werden können',
      'Beim Ziehen jeden Zwischenwert an Screenreader ansagen',
    ],
    mobile: ['Eine größere Trefferfläche als den sichtbaren Regler verwenden und die Regler auseinanderhalten, damit ein Finger jeden greifen kann.', 'Auf Touchscreens Voreinstellungen oder Zahlenstepper neben dem Schieberegler erwägen.'],
    reducedMotion: 'Der Regler skaliert nicht mehr, und die Beschriftung erscheint nur mit einer kurzen Änderung der Deckkraft. Das Ziehen selbst ist direkte Manipulation und folgt weiterhin dem Zeiger; jeder Wert wird außerdem als Text und in den Zahlenfeldern angezeigt.',
  },
  useCases: [
    { context: 'Reisen und Buchungen', example: 'Unterkünfte nach dem Preis pro Nacht filtern, mit einem Preishistogramm.' },
    { context: 'E-Commerce', example: 'Einen Katalog nach Preis- oder Bewertungsbereich eingrenzen.' },
    { context: 'Medienbearbeitung', example: 'Anfang und Ende eines Clips wählen.' },
  ],
}

function implementation(_config: RangeSliderConfig): ReturnType<DocsTranslation<RangeSliderConfig>['implementation']> {
  return {
    react: {
      explanation: 'Ein Schieberegler mit zwei Reglern, Pointer Capture, einem Mindestabstand und dem Tastaturmodell der APG.',
      notes: ['Trefferflächen von mindestens 24 × 24 px mit einem kleineren sichtbaren Knopf halten die Regler leicht greifbar.', 'Zwei verknüpfte Zahlenfelder ergänzen, die beim Verlassen oder mit Enter dieselbe Funktion set() aufrufen.'],
    },
    css: {
      explanation: 'Gestaltung von Schiene, gefülltem Bereich und Regler mit sichtbarem Fokusindikator.',
    },
  }
}

function prompt(config: RangeSliderConfig): string {
  return `Baue einen Range Slider mit zwei Reglern für einen Filter nach Preis pro Nacht in React und TypeScript.

Bereich 0 – 500 $ mit einer Schrittweite von ${config.step} $. ${config.histogram ? 'Über der Schiene ein kleines Histogramm mit etwa 30 Balken zeigen (die Preisverteilung). Balken, deren Mitte im ausgewählten Bereich liegt, nutzen die Akzentfarbe, die anderen eine neutrale Farbe.' : 'In dieser Konfiguration kein Histogramm.'}

Regler: zwei fokussierbare Elemente mit role="slider", beschriftet mit „Mindestpreis“ und „Höchstpreis“, mit aria-valuemin, aria-valuemax, aria-valuenow und aria-valuetext („120 $“; „500 $ oder mehr“ am oberen Ende). Die Grenzen jedes Reglers hängen vom anderen ab: Das Minimum darf nie größer werden als das Maximum minus ${config.minGap === 0 ? 'null (sie dürfen sich berühren, aber nie überkreuzen)' : `${config.minGap} $`}, und umgekehrt.

Zeiger: Ein Druck auf einen Regler startet ein Ziehen mit Pointer Capture; ein Druck auf die freie Schiene bewegt den nächstgelegenen Regler. clientX mithilfe des zwischengespeicherten Rechtecks der Schiene in einen Wert umrechnen, auf die Schrittweite einrasten und am anderen Regler begrenzen. ${config.labels === 'always' ? 'Über jedem Regler immer eine kleine Wertbeschriftung zeigen.' : 'Über einem Regler eine Wertbeschriftung zeigen, solange er gezogen wird oder Tastaturfokus hat.'}

Tastatur (WAI-ARIA APG Multi-Thumb Slider): ArrowLeft/ArrowDown verringern und ArrowRight/ArrowUp erhöhen um einen Schritt; PageDown/PageUp ändern um 50; Home und End springen zum niedrigsten und höchsten erlaubten Wert des jeweiligen Reglers.

Zwei Zahlenfelder („Mindestpreis“, „Höchstpreis“) mit den Reglern verknüpfen: beim Verlassen oder mit Enter übernehmen, auf den gültigen Bereich begrenzen. Die Anzahl passender Ergebnisse zeigen und in einer höflichen Live-Region ansagen, wenn ein Ziehen endet oder eine Taste den Wert ändert.

Gestaltung: eine 6 px hohe Schiene, ein ausgewählter Bereich in Akzentfarbe, 20 px große Knöpfe in 24 px großen Trefferflächen, ein deutlicher Fokusring, Skalierung des Reglers auf 1,15 beim Ziehen. Bei prefers-reduced-motion die Skalierung entfernen und für Beschriftungen nur die Deckkraft verwenden. Design-Tokens verwenden und den Textkontrast bei 4,5:1 oder besser halten.`
}

export { documentation, implementation, prompt }
