import type { DocsTranslation } from '@/registry/localize'
import type { RubberBandConfig } from './index'

/** Decimal comma for German prose (never inside code). */
const num = (value: number) => String(value).replace('.', ',')

const documentation: DocsTranslation<RubberBandConfig>['documentation'] = {
  overview: {
    whatItIs:
      'Rubber-Band-Overscroll ist das elastische Verhalten am Rand scrollbarer Inhalte: Ziehen über Anfang oder Ende hinaus bewegt den Inhalt weiterhin, aber mit wachsendem Widerstand, und beim Loslassen federt er an die Grenze zurück.',
    howItWorks:
      'Während des Ziehens wird die Fingerposition als rohe Scrollposition behandelt, die über die Grenzen des Inhalts hinausgehen darf. Innerhalb der Grenzen folgt der Inhalt eins zu eins. Außerhalb wird die Strecke jenseits des Rands durch eine Widerstandsfunktion geleitet, offset = (1 − 1 / (x · c / d + 1)) · d, wobei x angibt, wie weit der Finger über den Rand hinaus ist, c ein Koeffizient ist und d der maximal sichtbare Overscroll. Das Ergebnis wächst anfangs schnell und flacht dann in Richtung d ab. Beim Loslassen animiert eine gedämpfte Feder das Überschwingen zurück auf null. Ein schnelles Wischen, das einen Rand erreicht, wandelt einen Teil seines Schwungs in ein kleines Überschwingen und dasselbe Zurückfedern um.',
    trigger: 'Ziehen mit Finger, Stift oder Maus oder Scrollen per Mausrad und Trackpad über das erste oder letzte Element hinaus.',
    whyUseful:
      'Es zeigt an, dass das Ende des Inhalts erreicht ist, ohne abrupten Stopp, und hält die Interaktion kontinuierlich und physisch.',
    userExperience: 'Der Inhalt fühlt sich an, als hinge er am Finger wie eine gespannte Gummifolie: erst leicht, dann schwerer, dann schnellt er zurück.',
    commonlyUsed: ['Touch-Scrollen unter iOS und iPadOS', 'Listen und Feeds in mobilen Web-Apps', 'Eigene Karussells und Sheets', 'Pull-to-Refresh-Interaktionen'],
  },
  technical: {
    animationProperties: ['transform: translate3d(0, y, 0) am Inhaltselement', 'Federphysik für die Rückkehr', 'Exponentieller Abfall der Geschwindigkeit für den Schwung'],
    implementationTechniques: [
      'Widerstandsfunktion: offset = (1 − 1 / (x · c / d + 1)) · d (eine häufig verwendete Formel, um das Gummiband-Verhalten im Stil von iOS anzunähern)',
      'Umkehrabbildung, damit ein neues Ziehen beginnen kann, während der Inhalt noch überscrollt ist',
      'Geschwindigkeitsmessung aus den letzten Messpunkten, um Schwung oder Feder mit einer realistischen Geschwindigkeit zu starten',
      'Gedämpfte Feder (Steifigkeit, Dämpfung) für die Rückkehr; Schwung mit exponentieller Reibung',
      'Nicht passiver Wheel-Listener, damit preventDefault das Scrollen der Seite verhindert',
    ],
    suggestedTiming:
      'Zurückfedern: Steifigkeit 180 – 300 mit Dämpfung 22 – 30 kommt in etwa 400 – 600 ms zur Ruhe. Widerstandskoeffizient um 0,5 – 0,6 mit einer Grenze von etwa einem Drittel des Viewports.',
    suggestedEasing: 'Für die Rückkehr eine Feder statt einer Kurve mit fester Dauer verwenden, damit die Geschwindigkeit beim Loslassen berücksichtigt wird.',
    performance: [
      'Nur die Inhaltsebene per transform verschieben; Layout-Abfragen in der Frame-Schleife vermeiden.',
      'Die Animationsschleife nur laufen lassen, solange Schwung oder Feder aktiv ist.',
      'Messwerte von Inhalt und Viewport zwischenspeichern, statt sie in jedem Frame zu lesen.',
    ],
    accessibility: [
      'Natives Scrollen bietet auf manchen Plattformen bereits Gummiband-Verhalten; wer Scrollen in JavaScript nachbaut, verliert native Funktionen wie die Suche auf der Seite, das Scrollen durch Bedienungshilfen und Scroll Anchoring. Natives Scrollen mit overscroll-behavior ist vorzuziehen, solange kein eigener Scroller nötig ist.',
      'Ein eigener Scroller muss die Tastatur unterstützen (Pfeiltasten, Bild auf/ab, Pos1, Ende), einen fokussierbaren Bereich mit zugänglichem Namen bereitstellen und prefers-reduced-motion beachten (kein Abprallen).',
      'Assistive Technologien nicht einsperren: Inhalte müssen ohne Ziehen erreichbar bleiben.',
    ],
    compatibility: [
      'Die CSS-Eigenschaft overscroll-behavior steuert Scroll Chaining und den standardmäßigen Overscroll-Effekt, erlaubt aber nicht, die elastische Animation selbst anzupassen.',
    ],
  },
  bestPractices: {
    whenToUse: [
      'Eigene Scroller und Sheets, die Zieh-Eingaben ohnehin verarbeiten',
      'Karussells und Picker, die einen weichen Endanschlag brauchen',
      'Touch-first-Oberflächen, in denen ein natives Gefühl erwartet wird',
    ],
    whenNotToUse: ['Lange Dokumente, bei denen das native Scrollen erhalten bleiben sollte', 'Kontexte, in denen Abprallen ablenkt, z. B. Datentabellen oder Code-Editoren'],
    recommendedBehavior: [
      'Innerhalb der Grenzen exakt dem Finger folgen',
      'Den Widerstand schrittweise erhöhen und den Overscroll begrenzen',
      'Mit einer gedämpften Feder zurückkehren, die die Geschwindigkeit beim Loslassen übernimmt',
      'Neben dem Ziehen auch Mausrad und Tastatur unterstützen',
    ],
    commonMistakes: [
      'Linearer Widerstand, der sich nie wie eine Grenze anfühlt',
      'Schwung am Rand hart abschneiden',
      'Ein neues Ziehen von der falschen Position aus starten, während der Inhalt überscrollt ist',
      'Die Seite hinter einem eigenen Scroller mitscrollen lassen',
    ],
    mobile: ['Auf Touch-Geräten wann immer möglich auf natives Scrollen und dessen Overscroll-Verhalten setzen; touch-action bei eigenen Scrollern mit Bedacht setzen.'],
    reducedMotion:
      'Die elastische Dehnung und das Zurückfedern entfallen: Der Inhalt stoppt hart an der Grenze, genau wie in der Variante „Harter Stopp“, während Ziehen, Scrollen per Mausrad und Scrollen per Tastatur weiter funktionieren. Ein schmaler Akzentbalken am oberen oder unteren Rand blendet sich ein (150 ms, nur opacity, keine Bewegung), solange gegen den Rand gedrückt wird oder ein schnelles Wischen ihn erreicht, und blendet sich kurz danach wieder aus, sodass die Grenze weiterhin signalisiert wird. Die Anzeige meldet, dass der Rand erreicht wurde.',
  },
  useCases: [
    { context: 'Mobile Listen', example: 'Eine Songliste, die sich dehnt, wenn sie über den ersten oder letzten Titel hinaus gezogen wird.' },
    { context: 'Bottom Sheets', example: 'Ein Sheet, das Widerstand leistet, wenn es über seine höchste Position hinaus gezogen wird.' },
    { context: 'Karussells und Picker', example: 'Eine letzte Karte, die elastisch reagiert, statt abrupt stehen zu bleiben.' },
  ],
  interpretationNote:
    '„Rubber band past the edge“ wird als elastischer Overscroll interpretiert: Widerstand beim Ziehen über eine Grenze des Inhalts hinaus plus Zurückfedern. „Rubber Banding“ und „Overscroll“ sind gängige informelle Bezeichnungen; einen formalen Standard für den Effekt gibt es nicht.',
}

function implementation(_config: RubberBandConfig): ReturnType<DocsTranslation<RubberBandConfig>['implementation']> {
  return {
    typescript: {
      explanation: 'Elastischer Scroller ohne Framework: Ziehen, Mausrad, Schwung und Zurückfedern. Das Inhaltselement wird verschoben; der Viewport schneidet es ab.',
    },
    math: {
      label: 'Widerstandsfunktion',
      explanation: 'Nur die Mathematik, zur Wiederverwendung in jeder Implementierung mit Ziehen (Karussell, Bottom Sheet, Pull-to-Refresh).',
      notes: [
        'Die Funktion ist stetig und hat bei x = 0 die Steigung c; der Übergang an der Grenze ist daher nur glatt, wenn c der Steigung innerhalb der Grenzen (1) entspricht oder zwischen beiden überblendet wird.',
      ],
    },
    css: {
      explanation:
        'Alternative mit nativem Scrollen: den Scroller der Plattform behalten und nur Scroll Chaining verhindern. Der elastische Effekt selbst liegt dann bei Browser und Plattform.',
    },
  }
}

function prompt(config: RubberBandConfig): string {
  return `Implementiere einen elastischen Overscroll (Rubber Band) für eine eigene, per Ziehen gescrollte Liste.

Umschließe den Inhalt mit einem abschneidenden Viewport (overflow: hidden; touch-action: none) und verschiebe den Inhalt per transform. Behandle die Fingerbewegung während des Ziehens als rohe Scrollposition. Innerhalb der Grenzen des Inhalts folge dem Finger eins zu eins. Jenseits des ersten oder letzten Elements wende die Widerstandsfunktion offset = (1 - 1 / (x * c / d + 1)) * d mit c = ${num(config.resistance)} und d = ${config.maxOverscroll} px an, wobei x die Strecke des Fingers jenseits der Grenze ist, sodass sich der Inhalt nie mehr als ${config.maxOverscroll} px über den Rand hinaus bewegen kann. Verwende die Umkehrfunktion, damit ein neues Ziehen beginnen kann, während der Inhalt noch überscrollt ist.

Miss beim Loslassen die Geschwindigkeit aus den letzten Zeiger-Messpunkten (ignoriere einen veralteten letzten Messpunkt). Ist der Inhalt überscrollt, animiere ihn mit einer gedämpften Feder (Steifigkeit ${config.stiffness}, Dämpfung ${config.damping}, Masse 1) zurück an die Grenze, beginnend mit der Geschwindigkeit beim Loslassen. Andernfalls starte Scrollen mit Schwung und exponentieller Reibung (${num(config.friction)} pro Sekunde); erreicht der Schwung einen Rand, übertrage den Großteil der Geschwindigkeit in dieselbe Feder, sodass der Inhalt leicht abprallt und zur Ruhe kommt.

Verarbeite auch Eingaben per Mausrad und Trackpad: Verwende einen nicht passiven Wheel-Listener mit preventDefault, behandle das aufsummierte Wheel-Delta wie die Strecke des Fingers und löse die Feder etwa 110 ms nach dem letzten Wheel-Event aus.

Anforderungen:
- Pointer Events mit Pointer Capture; nur transform animieren; die Frame-Schleife nur laufen lassen, solange Schwung oder Feder aktiv ist.
- Tastaturunterstützung (Pfeiltasten, Bild auf/ab, Pos1, Ende) in einem fokussierbaren Bereich mit zugänglichem Namen.
- Bei prefers-reduced-motion an der Grenze ohne Abprallen stoppen.
- Einen schmalen Scroll-Indikator zeigen, der sich beim Overscroll zusammenzieht.
- Natives Scrollen bevorzugen, wenn ein eigener Scroller nicht unbedingt nötig ist.

Die Bewegung soll sich physisch und ruhig anfühlen, wie eine gespannte Gummifolie, die sanft zurückgleitet.`
}

export { documentation, implementation, prompt }
