import type { DocsTranslation } from '@/registry/localize'
import type { TiltCardConfig } from './index'

/** Decimal comma for numbers in German running text (never inside code). */
const num = (value: number) => String(value).replace('.', ',')

const documentation: DocsTranslation<TiltCardConfig>['documentation'] = {
  overview: {
    whatItIs:
      'Eine 3D Tilt Card dreht sich perspektivisch zum Zeiger hin. Hovern nahe einer Kante kippt diese Kante weg, sodass die Karte wie ein physisches Objekt wirkt, das über der Seite schwebt. Ein optionaler Lichtreflex verstärkt die Illusion.',
    howItWorks:
      'Die Zeigerposition wird auf die Größe der Karte normiert (0 – 1). Sie wird innerhalb eines Maximalwinkels auf rotateX und rotateY abgebildet und zusammen mit perspective() und einer leichten Skalierung angewendet. Eine Feder animiert jede Änderung, sodass die Karte jedem neuen Ziel weich entgegengleitet und wieder flach wird, wenn der Zeiger sie verlässt. Eine auf den Zeiger zentrierte radial-gradient-Ebene erzeugt die Lichtreflexion, und mit translateZ verschobene Kindebenen sorgen für Tiefe.',
    trigger: 'Zeigerbewegung über der Karte.',
    whyUseful:
      'Der Effekt verleiht einem einzelnen Hero-Objekt – einer Karte, einem Abzeichen oder einem Albumcover – eine greifbare, hochwertige Anmutung und belohnt das Erkunden, ohne das Layout zu verändern.',
    userExperience: 'Die Karte wirkt schwer und reaktionsfreudig. Sie neigt sich dorthin, wohin der Zeiger geht, und kommt zur Ruhe, sobald er sie loslässt.',
    commonlyUsed: ['Darstellungen von Kredit- und Mitgliedskarten', 'Sammelkarten und Sammlerstücke', 'Hero-Produktpräsentationen', 'Album- und Postermotive'],
  },
  technical: {
    animationProperties: ['transform: perspective() rotateX() rotateY() scale()', 'box-shadow (entgegen der Neigung verschoben)', 'opacity und Verlaufsposition der Lichtreflex-Ebene'],
    implementationTechniques: [
      'Den Zeiger an einem nicht transformierten Wrapper normieren, damit sich die Trefferfläche nicht ändert, während sich die Karte dreht',
      'perspective() in der Transformation (oder perspective an einem Elternelement) mit transform-style: preserve-3d für die Tiefe der Kindelemente',
      'Die Position linear auf einen Maximalwinkel abbilden; begrenzen, um extreme Drehungen zu vermeiden',
      'Eine Feder (oder ein CSS-Übergang mit kurzer Dauer) für das Nachführen und für die Rückkehr',
      'Ein radial-gradient-Lichtreflex, positioniert aus denselben normierten Koordinaten',
    ],
    suggestedTiming: 'Nachführen: Steifigkeit 150 – 300 bei Dämpfung 15 – 25. Rückkehr: Eine etwas weichere Feder (oder 300 – 500 ms ease-out) wirkt natürlich.',
    suggestedEasing: 'Federn, damit die Karte neu ausgerichtet werden kann, während sich der Zeiger bewegt; ease-out, wenn nur CSS-Übergänge verwendet werden.',
    performance: [
      'Transformationen und opacity sind compositorfreundlich; ist die Karte groß, die Unschärfe von box-shadow auf großen Elementen nicht in jedem Frame animieren.',
      'will-change: transform nur setzen, solange die Karte geneigt wird.',
      'Das Layout nicht bei jeder Bewegung auslesen: das Rechteck des Wrappers zwischenspeichern oder einmal pro Frame lesen.',
    ],
    accessibility: [
      'Der Effekt ist dekorativ; die Karte muss ohne ihn genauso funktionieren, einschließlich Tastaturfokus und Aktivierung, falls sie ein Link oder Button ist.',
      'prefers-reduced-motion respektieren, indem die Karte flach bleibt (optional mit einem statischen Glanzlicht).',
      'Textlastige Karten nicht so stark neigen, dass der Text schwer lesbar wird; Winkel unter etwa 15° halten.',
      'Touch-Geräte kennen kein Hovern: den Effekt abschalten oder ihn nur mit ausdrücklicher Erlaubnis über die Geräteausrichtung steuern.',
    ],
    compatibility: ['CSS-3D-Transformationen und perspective() werden in allen aktuellen Browsern unterstützt. Backdrop- und Mask-Effekte sind nicht erforderlich.'],
  },
  bestPractices: {
    whenToUse: ['Ein einzelnes Hero-Element, das von einer physischen Anmutung profitiert', 'Showcase-Seiten und visuelle Produktpräsentationen'],
    whenNotToUse: [
      'Listen oder Raster vieler textlastiger Karten',
      'Dichte Dashboards',
      'Karten, die überwiegend Text oder kleine Bedienelemente enthalten – die Drehung erschwert das Zielen',
    ],
    recommendedBehavior: [
      'Die Neigung zwischen 8° und 15° halten',
      'Mit einer dezenten Skalierung (1,02 – 1,05) und einem wandernden Schatten kombinieren',
      'Weich zurückkehren statt zurückzuspringen',
      'Eine Perspektive von 800 – 1200 px für natürliche Tiefe verwenden',
    ],
    commonMistakes: [
      'Die Zeigerposition am gedrehten Element berechnen, wodurch die Neigung zittert',
      'Sehr kleine perspective-Werte, die die Karte stark verzerren',
      'Ein Lichtreflex, der den Inhalt überstrahlt',
      'overflow: hidden auf der Karte, was die Ebenen flachdrückt, die über ihr schweben sollen',
      'Den Effekt auf jede Karte einer Seite anwenden',
    ],
    mobile: ['@media (hover: hover) and (pointer: fine) verwenden, um den Effekt nur für präzise Zeiger zu aktivieren.'],
    reducedMotion: 'Die Karte flach lassen; optional ein statisches Glanzlicht oder eine leichte Schattenänderung beim Hovern beibehalten.',
  },
  useCases: [
    { context: 'Fintech-Landingpage', example: 'Eine Zahlungskarte, die sich zum Zeiger hin neigt.' },
    { context: 'Sammlerstücke', example: 'Eine Sammelkarte mit wanderndem holografischem Lichtreflex.' },
    { context: 'Portfolio', example: 'Ein Projektcover, das sich zum Zeiger hin neigt.' },
  ],
  interpretationNote:
    '„Tilt Card“ ist ein gängiger Branchenname (bekannt geworden durch kleine Bibliotheken und viele Landingpages), kein Standardbegriff. Er wird als positionsabhängige Neigung verstanden: Die Drehung hängt davon ab, wo sich der Zeiger auf der Karte befindet, nicht davon, wie schnell er sich bewegt.',
}

/** Same values as `springText` in docs.ts. */
function springText(config: TiltCardConfig) {
  if (config.returnMode === 'instant') return { stiffness: 900, damping: 62 }
  if (config.returnMode === 'smooth') return { stiffness: config.stiffness, damping: Math.round(2 * Math.sqrt(config.stiffness) * 10) / 10 }
  return { stiffness: config.stiffness, damping: config.damping }
}

function returnText(config: TiltCardConfig) {
  if (config.returnMode === 'instant') return 'sofortige Rückkehr'
  if (config.returnMode === 'smooth') return 'weiche Rückkehr'
  return 'Rückkehr per Feder'
}

function implementation(config: TiltCardConfig): ReturnType<DocsTranslation<TiltCardConfig>['implementation']> {
  const spring = springText(config)
  return {
    typescript: {
      explanation: `Neigung ohne Framework mit einer kleinen Feder (Steifigkeit ${num(spring.stiffness)}, Dämpfung ${num(spring.damping)}). Der Wrapper empfängt die Events, sodass sich die Trefferfläche nie dreht. Mit dem CSS-Tab kombinieren.`,
      notes: [
        'Der CSS-Tab behält einen einfachen Übergang für Skripte, die nur die Variablen setzen; das Skript setzt data-spring an der Karte, was diesen Übergang abschaltet, damit allein die Feder die Karte bewegt.',
      ],
    },
    css: {
      explanation: `Perspektive ${config.perspective} px, ${returnText(config)}${config.glare > 0 ? ', Lichtreflex-Ebene' : ''}${config.depth ? ', Tiefenebenen' : ''}.`,
    },
    'motion-react': {
      explanation: 'useSpring von Motion liefert die Physik; die Transformation wird aus den Federn abgeleitet.',
    },
  }
}

function prompt(config: TiltCardConfig): string {
  const spring = springText(config)
  return `Implementiere eine 3D Tilt Card.

Umschließe die Karte mit einem Element, das sich nicht dreht und die Pointer-Events empfängt. Normiere bei jeder Zeigerbewegung die Zeigerposition auf diesen Wrapper (0 – 1 auf beiden Achsen) und bilde sie auf rotateX = (0,5 − y) × 2 × ${config.maxTilt}° und rotateY = (x − 0,5) × 2 × ${config.maxTilt}° ab, sodass die Kante unter dem Zeiger wegkippt. Wende transform: perspective(${config.perspective}px) rotateX() rotateY() scale(${config.hoverScale}) mit transform-style: preserve-3d auf die Karte an. Verschiebe den box-shadow entgegen der Neigung, damit sich die Karte scheinbar anhebt.
${config.glare > 0 ? `Füge eine Lichtreflexion hinzu: eine radial-gradient-Ebene (Weiß mit ${Math.round(config.glare * 90)} % Alpha, bei 62 % in Transparenz auslaufend), zentriert auf die Zeigerposition und nur beim Hovern sichtbar.` : 'Keine Lichtreflex-Ebene.'}${config.depth ? '\nGib den inneren Ebenen (Titel, Chip, Nummer) unterschiedliche translateZ-Werte (etwa 18 – 34 px), damit sie in unterschiedlichen Tiefen schweben.' : ''}

Bewegung: Steuere Drehung und Skalierung mit einer Feder (Steifigkeit ${num(spring.stiffness)}, Dämpfung ${num(spring.damping)}, Masse 1), damit die Karte fortlaufend neu ausgerichtet werden kann. Rückkehrverhalten: ${config.returnMode === 'spring' ? 'Eine Feder bringt die Karte mit leichtem Überschwingen in die Ruhelage zurück, wenn der Zeiger sie verlässt' : config.returnMode === 'smooth' ? 'Eine kritisch gedämpfte Feder bringt die Karte ohne Überschwingen in die Ruhelage zurück' : 'Die Karte springt sofort in die Ruhelage zurück, wenn der Zeiger sie verlässt'}.

Anforderungen:
- Nur transform, box-shadow und opacity animieren; die Animationsschleife nur laufen lassen, solange sich die Karte bewegt.
- Nur bei (hover: hover) und (pointer: fine) aktivieren; bei prefers-reduced-motion: reduce die Karte flach lassen.
- Ist die Karte interaktiv, Tastaturfokus und Aktivierung normal funktionieren lassen; die Neigung unter etwa 15° halten, damit der Inhalt lesbar bleibt.`
}

export { documentation, implementation, prompt }
