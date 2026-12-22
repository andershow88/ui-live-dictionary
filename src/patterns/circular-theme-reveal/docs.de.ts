import type { DocsTranslation } from '@/registry/localize'
import type { CircularThemeRevealConfig } from './index'

const documentation: DocsTranslation<CircularThemeRevealConfig>['documentation'] = {
  overview: {
    whatItIs:
      'Eine kreisförmige Einblendung des Erscheinungsbilds wechselt das Farbschema einer Oberfläche, indem sie das neue Erscheinungsbild durch einen Kreis aufdeckt, der von einem gewählten Ursprung aus wächst – meist vom angeklickten Umschalter. Sie wird häufig „Dark Mode Wipe“ genannt.',
    howItWorks:
      'Zwei vollständige Darstellungen der Oberfläche existieren gleichzeitig: das aktuelle Erscheinungsbild unten und das neue darüber. Die obere Darstellung wird mit clip-path: circle(r at x y) beschnitten. Wird r von 0 bis zum Abstand der entferntesten Ecke animiert, wird das neue Erscheinungsbild vom Ursprung nach außen aufgedeckt. Auf einer echten Seite erzeugt der Browser beide Darstellungen selbst, wenn document.startViewTransition() verwendet wird, und die Animation wird auf das Pseudo-Element ::view-transition-new(root) angewendet. Hier läuft derselbe Effekt auf zwei gestapelten Kopien einer Mini-App, damit das Erscheinungsbild der Anwendung unberührt bleibt.',
    trigger: 'Aktivieren eines Umschalters für das Erscheinungsbild (Klick, Tippen oder Tastatur).',
    whyUseful:
      'Ein Wechsel des Erscheinungsbilds betrifft jedes Pixel gleichzeitig, was wie ein Aufblitzen wirken kann. Eine Einblendung mit sichtbarem Ursprung verbindet Ursache und Wirkung, gibt dem Wechsel eine Richtung und lässt ihn beabsichtigt wirken.',
    userExperience:
      'Das neue Erscheinungsbild breitet sich wie eine Welle über den Bildschirm aus, die unter dem Zeiger beginnt. Die Wartezeit ist kurz, und der Umschalter bleibt im Mittelpunkt.',
    commonlyUsed: [
      'Dokumentationsseiten mit einem Umschalter für das Erscheinungsbild',
      'Dashboards und Entwicklerwerkzeuge',
      'Portfolio- und Blogseiten',
      'Einstellungsseiten mit einer Option für das Erscheinungsbild',
    ],
  },
  technical: {
    animationProperties: ['clip-path: circle(<radius> at <x> <y>)', 'Optional: opacity für die Alternative bei reduzierter Bewegung'],
    implementationTechniques: [
      'View Transitions API: document.startViewTransition() hält den alten Zustand als Snapshot fest, wendet die DOM-Änderung an und stellt ::view-transition-old(root) und ::view-transition-new(root) für eigene Animationen bereit.',
      'Gestapelte Ebenen: das alte und das neue Erscheinungsbild übereinander rendern und clip-path auf der oberen Ebene animieren (unabhängig vom Framework; nötig, wo die API fehlt oder der Effekt auf eine Komponente beschränkt ist).',
      'Endradius = Abstand vom Ursprung zur entferntesten Ecke des Bereichs, damit der Kreis immer alles bedeckt.',
      'Beim Wachsen liegt das neue Erscheinungsbild oben und wird aufgedeckt; beim Schrumpfen liegt das alte oben und wird verkleinert, wofür die z-Reihenfolge der beiden Pseudo-Elemente vertauscht werden muss.',
    ],
    suggestedTiming: '400 – 800 ms für eine Einblendung über den ganzen Bildschirm; kürzer für kleine Bereiche. Lange Einblendungen werden lästig, wenn häufig umgeschaltet wird.',
    suggestedEasing: 'Ein Ease-in-out oder ein kräftiges Ease-out. Reines Ease-in wirkt wie eine Verzögerung, bevor überhaupt etwas passiert.',
    performance: [
      'Der Browser zeichnet beide Erscheinungsbilder, solange der Übergang läuft; auf sehr großen oder komplexen Seiten die Dauer kurz halten.',
      'Das Animieren von clip-path löst kein Layout aus, aber die Kosten für das Neuzeichnen des aufgedeckten Bereichs wachsen mit seiner Größe.',
      'Den Effekt nie vortäuschen, indem die Farben aller Elemente gleichzeitig per Transition geändert werden – das erzwingt eine Neuberechnung der Styles auf der ganzen Seite.',
    ],
    accessibility: [
      'Der Umschalter muss ein echter Button (oder Schalter) mit zugänglichem Namen und Zustand sein, z. B. aria-label oder aria-pressed / role="switch" mit aria-checked.',
      'prefers-reduced-motion respektieren: den Kreis weglassen und das Erscheinungsbild sofort oder mit einer kurzen Überblendung wechseln.',
      'Der Übergang darf den Wechsel nicht verzögern: Das neue Erscheinungsbild muss sofort im DOM angewendet werden; die Animation deckt es nur auf.',
      'Sicherstellen, dass beide Erscheinungsbilder die Kontrastanforderungen erfüllen, da während des Übergangs beide gleichzeitig zu sehen sind.',
    ],
    compatibility: [
      'Die View Transitions API für Übergänge innerhalb desselben Dokuments wird in Chromium-basierten Browsern, in Safari ab Version 18 und in Firefox ab Version 144 unterstützt. document.startViewTransition immer per Feature-Detection prüfen und auf einen sofortigen Wechsel des Erscheinungsbilds zurückfallen.',
      'clip-path mit circle() wird breit unterstützt, daher funktioniert die Technik mit gestapelten Ebenen auch ohne die View Transitions API.',
    ],
  },
  bestPractices: {
    whenToUse: [
      'Ein vom Nutzer ausgelöster Wechsel des Erscheinungsbilds mit einem klaren auslösenden Element',
      'Produkte, in denen der Wechsel des Erscheinungsbilds eine sichtbare Funktion ist',
      'Single-Page-Anwendungen, in denen ein einziges Dokument die ganze Oberfläche enthält',
    ],
    whenNotToUse: [
      'Automatische Wechsel des Erscheinungsbilds (Zeitplan des Systems, Einstellung des Betriebssystems) – es gibt keinen Ursprung, von dem aus aufgedeckt werden könnte',
      'Sehr schwere Seiten, auf denen die doppelte Darstellung zu verlorenen Frames führt',
      'Häufiges programmatisches Umschalten',
    ],
    recommendedBehavior: [
      'Den Kreis am aktivierten Bedienelement beginnen lassen',
      'Das Erscheinungsbild sofort im DOM anwenden und nur das Aufdecken animieren',
      'Die Wahl speichern, damit die Seite ohne Übergang im richtigen Erscheinungsbild lädt',
      'Einen sofortigen Wechsel als Fallback vorsehen',
    ],
    commonMistakes: [
      'Den Endradius nur aus der Breite des Viewports berechnen, sodass Ecken unbedeckt bleiben',
      'Die Standard-Überblendung der Root-View-Transition aktiv lassen, die sich mit dem Kreis vermischt',
      'Erst animieren, nachdem das ready-Promise des Übergangs spät aufgelöst wurde, was ein Aufblitzen verursacht',
      'Einstellungen für reduzierte Bewegung ignorieren',
    ],
    mobile: ['Die Tippposition oder die Mitte des Umschalters als Ursprung verwenden. Die Dauer bei höchstens etwa 600 ms halten; Touch-Nutzer erwarten eine sofortige Reaktion.'],
    reducedMotion: 'Den Kreis durch einen sofortigen Wechsel oder eine kurze Überblendung der opacity ersetzen. Diese Demo wechselt zu einer Überblendung, wenn reduzierte Bewegung angefordert wird.',
  },
  useCases: [
    { context: 'Dokumentationsseite', example: 'Der Button für das Erscheinungsbild im Header deckt den Dark Mode von seiner eigenen Position aus auf.' },
    { context: 'Analyse-Dashboard', example: 'Ein Schalter für das Erscheinungsbild in den Einstellungen, von dem aus sich das dunkle Erscheinungsbild ausbreitet.' },
    { context: 'Marketingseite', example: 'Ein Tag-/Nacht-Umschalter, der von der Ecke aus über die Seite streicht.' },
  ],
  interpretationNote:
    '„Dark mode wipe“ ist eine informelle Beschreibung. Es gibt keinen Standardnamen; „circular reveal“ ist die geometrische Beschreibung und „theme transition“ die funktionale. Dieser Eintrag benennt die Kombination: Eine kreisförmige Maske deckt ein neues Erscheinungsbild auf. Wipes im engeren Sinn (mit gerader Kante) behandelt Mask Reveal Animation.',
}

function implementation(config: CircularThemeRevealConfig): ReturnType<DocsTranslation<CircularThemeRevealConfig>['implementation']> {
  const pseudo = config.direction === 'expand' ? '::view-transition-new(root)' : '::view-transition-old(root)'
  return {
    'view-transitions': {
      explanation: `Der Browser hält beide Erscheinungsbilder als Snapshot fest; der Kreis wird auf ${pseudo} animiert. Wo die API fehlt oder Bewegung reduziert ist, wechselt das Erscheinungsbild stattdessen sofort.`,
      notes: [
        'Der Umschalter muss ein echter <button> sein. toggleTheme aus seinem Klick-Handler aufrufen, damit event.clientX / clientY verfügbar sind.',
        'startViewTransition führt den Callback aus, nachdem der alte Zustand erfasst wurde; das DOM darin synchron aktualisieren (mit React über flushSync).',
      ],
    },
    css: {
      explanation: 'Schaltet die Standard-Überblendung der Root-Transition ab und legt die Stapelreihenfolge fest, damit der Kreis die richtige Ebene beschneidet.',
    },
    layers: {
      label: 'React (gestapelte Ebenen)',
      explanation:
        'Funktioniert ohne die View Transitions API und lässt sich auf eine einzelne Komponente beschränken, wie in dieser Demo: zwei Kopien der Oberfläche, die obere von einem animierten Kreis beschnitten.',
      notes: [
        'Die Farben als CSS Custom Properties auf .light und .dark definieren, damit jede Ebene ihre eigene Palette auflöst.',
        'Die obere Ebene mit bereits gesetztem Start-Clipping einhängen (clip-path: circle(0) beim Wachsen), um ein Aufblitzen für einen Frame zu vermeiden.',
      ],
    },
  }
}

function prompt(config: CircularThemeRevealConfig): string {
  const origins = {
    button: 'der Mitte des aktivierten Umschalters für das Erscheinungsbild',
    pointer: 'der genauen Zeigerposition beim Klicken oder Tippen (bei Aktivierung per Tastatur ersatzweise der Mitte des Buttons)',
    center: 'der Mitte des Viewports',
    corner: 'der unteren linken Ecke des Viewports',
  }
  return `Implementiere eine kreisförmige Einblendung des Erscheinungsbilds (oft „Dark Mode Wipe“ genannt) für den Wechsel zwischen hellem und dunklem Erscheinungsbild.

Verhalten: Wenn der Nutzer den Umschalter für das Erscheinungsbild aktiviert, wende das neue Erscheinungsbild sofort im DOM an und decke es durch einen kreisförmigen clip-path auf, der ${config.direction === 'expand' ? `von ${origins[config.origin]} aus wächst` : `in Richtung ${origins[config.origin]} schrumpft`}. ${config.direction === 'expand' ? 'Das neue Erscheinungsbild erscheint oben im wachsenden Kreis, während das alte außerhalb davon sichtbar bleibt.' : 'Das alte Erscheinungsbild bleibt oben und schrumpft zum Ursprung hin, wodurch das neue darunter sichtbar wird.'}

Technik: Verwende document.startViewTransition() und animiere clip-path: circle(r at x y) auf ${config.direction === 'expand' ? '::view-transition-new(root)' : '::view-transition-old(root)'} mit element.animate({ pseudoElement }). Deaktiviere die Standard-Überblendung der Root-View-Transition und setze den z-index der beiden Pseudo-Elemente so, dass die richtige Ebene oben liegt. Der Endradius ist der Abstand vom Ursprung zur entferntesten Ecke des Viewports. Animiere über ${config.duration} ms mit dem Easing ${config.easing}.

Anforderungen:
- Prüfe document.startViewTransition per Feature-Detection; ohne die API wechselt das Erscheinungsbild sofort.
- Respektiere prefers-reduced-motion: kein Kreis, sondern ein sofortiger Wechsel oder eine kurze Überblendung.
- Der Umschalter ist ein echter Button mit zugänglichem Namen und Zustand (aria-label oder role="switch" mit aria-checked); die Aktivierung per Tastatur funktioniert.
- Speichere das gewählte Erscheinungsbild und wende es vor dem ersten Paint an, um ein Aufblitzen beim Laden zu vermeiden.
- Ignoriere wiederholtes Umschalten, solange ein Übergang läuft.
- Beide Erscheinungsbilder müssen die Kontrastanforderungen erfüllen.

Das Ergebnis soll sich unmittelbar, aufgeräumt und hochwertig anfühlen: Der Umschalter bleibt im Mittelpunkt, und der Wechsel des Erscheinungsbilds wirkt wie eine Folge der Aktion des Nutzers.`
}

export { documentation, implementation, prompt }
