import type { DocsTranslation } from '@/registry/localize'
import type { OriginAwareMenuConfig } from './index'

const documentation: DocsTranslation<OriginAwareMenuConfig>['documentation'] = {
  overview: {
    whatItIs:
      'Ein Menüübergang mit Ursprung am Auslöser lässt ein Menü oder Popover so erscheinen, als wüchse es aus dem Element heraus, das es geöffnet hat. Das Einblenden ist eine Skalierung mit Überblendung, deren transform-origin am Auslöser liegt und sich ändert, wenn das Menü auf einer anderen Seite des Auslösers platziert wird.',
    howItWorks:
      'Beim Öffnen des Menüs werden der Auslöser und der verfügbare Container gemessen. Das Menü wird unter dem Auslöser platziert, wenn es dort passt, sonst darüber; es wird am Anfang ausgerichtet, wenn es passt, sonst am Ende. Danach wird transform-origin aus dieser endgültigen Platzierung abgeleitet – der Punkt an der nahen Kante des Menüs, der der Mitte des Auslösers am nächsten liegt –, und das Menü animiert von einer verkleinerten Skalierung und null Deckkraft zur vollen Größe.',
    trigger: 'Aktivieren eines Buttons, Icons oder anderen Bedienelements, das ein Menü oder Popover öffnet.',
    whyUseful:
      'Eine Fläche, die aus dem Nichts erscheint, wird leicht übersehen und lässt offen, woher sie kommt. Das Wachsen aus dem Auslöser verbindet Ursache und Wirkung, was besonders hilft, wenn mehrere Auslöser an verschiedenen Stellen ähnliche Menüs öffnen.',
    userExperience:
      'Das Menü scheint sich aus dem Button zu entfalten. Menüs, die nahe an einem Rand geöffnet werden, entfalten sich zum freien Raum hin, sodass die Bewegung immer physisch plausibel wirkt.',
    commonlyUsed: [
      'Menüs „Neu“ und „Ansicht“ in Symbolleisten',
      'Überlaufmenüs („…“) in Listen und Karten',
      'Popovers, Kontextmenüs und Auswahlpanels',
      'An einem Button verankerte Befehls- und Emoji-Auswahlen',
    ],
  },
  technical: {
    animationProperties: ['transform: scale()', 'transform-origin (pro Platzierung gesetzt, nicht animiert)', 'opacity'],
    implementationTechniques: [
      'Den Auslöser mit getBoundingClientRect() und das Menü mit offsetWidth/offsetHeight messen (von Transformationen nicht beeinflusst)',
      'Kollisionsbehandlung: Seite (unten/oben) und Ausrichtung (Anfang/Ende) nach dem freien Platz wählen, dann innerhalb des Containers begrenzen',
      'transform-origin in Pixeln aus der endgültigen Platzierung ableiten, relativ zum Menü',
      'Das Menü gemountet, aber verborgen halten, damit der geschlossene Stil existiert und das Einblenden als CSS-Übergang laufen kann',
      'Bibliotheken wie Floating UI oder Radix stellen die ermittelte Platzierung bereit (zum Beispiel als data-side-Attribut), die sich auf eine CSS-Variable für transform-origin abbilden lässt',
    ],
    suggestedTiming: 'Öffnen: 150 – 250 ms. Schließen ist meist schneller (etwa 100 – 150 ms). Menüs, die bei jedem Klick erscheinen, sollten eher kurz sein.',
    suggestedEasing: 'Eine abbremsende Kurve wie cubic-bezier(0.22, 1, 0.36, 1). Eine überschwingende Kurve ist möglich, kann bei kleinen Menüs aber übertrieben wirken.',
    performance: [
      'Nur transform und opacity werden animiert, was Browser ohne Layout ausführen können.',
      'Die Platzierung wird einmal beim Öffnen des Menüs berechnet, nicht in jedem Frame.',
      'transform-origin muss gesetzt sein, bevor der Übergang startet; es steht absichtlich nicht in der Liste der Übergänge.',
    ],
    accessibility: [
      'Die Animation ist Dekoration. Der Auslöser braucht aria-haspopup und aria-expanded; das Menü braucht role="menu" und eine korrekte Tastaturbedienung (siehe das Pattern Dropdown-Menü).',
      'Fokus und Bedienbarkeit nie verzögern, bis die Animation endet.',
      'Die Animation kurz halten und prefers-reduced-motion berücksichtigen, indem das Menü ohne Skalierung erscheint.',
    ],
  },
  bestPractices: {
    whenToUse: ['Menüs und Popovers, die sich an mehreren Stellen oder auf mehreren Seiten öffnen können', 'Oberflächen, in denen die Beziehung zwischen Auslöser und Fläche offensichtlich bleiben soll'],
    whenNotToUse: [
      'Flächen über die volle Breite oder modale Flächen, die nicht an einem Element verankert sind – dafür ein anderes Einblenden verwenden',
      'Oberflächen, in denen Menüs so oft geöffnet werden, dass jede Einblendanimation zum Rauschen wird',
    ],
    recommendedBehavior: [
      'Den Ursprung aus der endgültigen Platzierung setzen, nach jedem Umklappen',
      'Für einen dezenten Effekt eine moderate Startskalierung (0,9 – 0,97) verwenden, für mehr Betonung eine kleinere',
      'Das Schließen schneller machen als das Öffnen',
    ],
    commonMistakes: [
      'transform-origin: top left fest codieren, auch wenn das Menü nach oben umklappt',
      'Aus der Mitte skalieren, sodass das Menü losgelöst vom Auslöser wirkt',
      'Die Platzierung aus dem animierten (skalierten) Rechteck statt aus der endgültigen Größe berechnen',
      'width/height statt transform animieren',
    ],
    mobile: [
      'Auf kleinen Bildschirmen ein Bottom Sheet statt eines verankerten Menüs in Betracht ziehen. Bleibt es bei einem Popover, sicherstellen, dass es im Viewport bleibt und seine Einträge bequem antippbar sind.',
    ],
    reducedMotion: 'Bei reduzierter Bewegung das Menü an Ort und Stelle nur mit einer kurzen Änderung der Deckkraft (oder ganz ohne) zeigen; die Platzierungslogik bleibt unverändert.',
  },
  useCases: [
    { context: 'Datei- und Dokument-Apps', example: 'Ein Menü „Neu“ in der Symbolleiste und ein Überlaufmenü am Ende jeder Zeile.' },
    { context: 'Dashboards', example: 'Ein „…“-Menü einer Karte, das sich nach oben öffnet, wenn die Karte unten auf der Seite sitzt.' },
    { context: 'Editoren', example: 'Ein Formatierungs-Popover, das sich aus dem ausgewählten Button der Symbolleiste entfaltet.' },
  ],
  interpretationNote:
    '„Origin aware menu“ ist ein informeller Name. Er wird als Menü verstanden, dessen Einblendanimation ein transform-origin verwendet, das aus dem Auslöser und der ermittelten Platzierung abgeleitet ist. Die beteiligte CSS-Eigenschaft ist transform-origin; für das Verhalten gibt es keinen Standardnamen, daher beschreibt der Titel es.',
}

function implementation(_config: OriginAwareMenuConfig): ReturnType<DocsTranslation<OriginAwareMenuConfig>['implementation']> {
  return {
    typescript: {
      explanation:
        'Version ohne Framework. Das Menü bleibt (verborgen) im DOM, sodass seine Größe bekannt ist und das Einblenden als Übergang laufen kann. Platzierung und Ursprung werden beim Öffnen berechnet.',
      notes: [
        'position: absolute innerhalb eines positionierten Containers verwenden (oder die Popover API bzw. eine Popover-Bibliothek für das Rendern im Top Layer). Bei Escape und Klicks außerhalb schließen und den Fokus an den Auslöser zurückgeben.',
      ],
    },
    css: {
      explanation: 'Geschlossener und geöffneter Zustand des Menüs. transform-origin wird für jede Platzierung per Skript geschrieben und nicht animiert.',
    },
  }
}

function prompt(config: OriginAwareMenuConfig): string {
  return `Implementiere einen Menüübergang mit Ursprung am Auslöser.

Öffnet ein Auslöser ein Menü, muss das Menü aus dem Auslöser herauszuwachsen scheinen. Miss den Auslöser (getBoundingClientRect) und das Menü (offsetWidth/offsetHeight) und platziere das Menü dann in seinem Container: unter dem Auslöser, wenn dort Platz ist (oder mehr Platz als darüber), sonst darüber; am Anfang des Auslösers ausgerichtet, wenn es passt, sonst am Ende; mit 10 px Abstand zum Rand begrenzt. Steht die Platzierung fest, setze transform-origin in Pixeln relativ zum Menü: ${config.originMode === 'trigger' ? 'x = die Mitte des Auslösers (auf die Menübreite begrenzt), y = die Kante des Menüs, die dem Auslöser zugewandt ist' : 'die Ecke des Menüs, die dem Auslöser zugewandt ist'}. Codiere den Ursprung nie fest; er muss sich ändern, wenn das Menü umklappt.

Animation: Halte das Menü gemountet, aber verborgen, damit der geschlossene Zustand bekannt ist. Animiere transform von scale(${config.startScale}) bis scale(1) über ${config.duration} ms mit ${config.easing} und opacity von 0 bis 1 über ${Math.round(config.duration * 0.7)} ms. Das Schließen kehrt den Übergang um (danach mit visibility verbergen). Animiere nur transform und opacity. Übernimm den geschlossenen Stil (durch ein erzwungenes Lesen des Layouts), bevor du in den geöffneten Zustand wechselst.

Barrierefreiheit: Auslöser mit aria-haspopup="menu" und aria-expanded; Menü mit role="menu" und Kindelementen mit role="menuitem"; Escape und ein Klick außerhalb schließen das Menü und geben den Fokus an den Auslöser zurück; Pfeiltasten wechseln zwischen den Einträgen. Das Menü muss sofort bedienbar sein, nicht erst nach der Animation. Bei prefers-reduced-motion die Skalierung weglassen und höchstens kurz einblenden.

Ergebnis: Menüs, die aus verschiedenen Ecken geöffnet werden, entfalten sich sichtbar aus ihrem eigenen Auslöser, und der Ursprung bleibt korrekt, wenn die Platzierung umklappt.`
}

export { documentation, implementation, prompt }
