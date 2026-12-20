import type { DocsTranslation } from '@/registry/localize'
import type { SmoothScrollingConfig } from './index'

const documentation: DocsTranslation<SmoothScrollingConfig>['documentation'] = {
  overview: {
    whatItIs:
      'Sanftes Scrollen animiert die Bewegung zwischen Ankerabschnitten in einer scrollbaren Oberfläche, statt zu springen. Am nützlichsten ist es für seiteninterne Navigation wie ein Inhaltsverzeichnis, bei der die Animation zeigt, wie weit entfernt und in welcher Richtung das Ziel liegt.',
    howItWorks:
      'Das Aktivieren eines Ankerlinks wird abgefangen. Die Ziel-Scrollposition ergibt sich aus dem Versatz des Abschnitts abzüglich eines Abstands oben, und die Scrollposition des Containers wird über eine feste Dauer mit einer Easing-Kurve dorthin animiert. Der aktive Eintrag im Inhaltsverzeichnis bleibt während der Animation auf das Ziel festgelegt, damit die Hervorhebung nicht durch die Abschnitte dazwischen flackert. Am Ende der Animation wandert der Fokus auf die Überschrift des Abschnitts, sodass Tastaturnutzer an der richtigen Stelle weitermachen. Jede Eingabe per Mausrad, Touch, Tastatur oder Scrollleiste bricht die Animation sofort ab. Im Browser gibt es denselben Effekt ohne Code über die CSS-Eigenschaft scroll-behavior: smooth oder Element.scrollIntoView({ behavior: "smooth" }); ein Tween per Skript ist nur nötig, um Dauer und Easing zu steuern.',
    trigger: 'Aktivieren eines seiteninternen Links (Klick, Tippen oder Enter), der auf einen Abschnitt eines Scroll-Containers zeigt.',
    whyUseful:
      'Eine kurze Animation erhält den räumlichen Zusammenhang: Lesende sehen, dass „Bereitstellung“ unter „Konfiguration“ liegt, und können sich ein Bild vom Aufbau des Dokuments machen. Ein sofortiger Sprung desorientiert, besonders auf langen Seiten.',
    userExperience:
      'Navigation fühlt sich an wie eine Bewegung entlang der Seite statt wie Teleportation. Die Kontrolle bleibt bei den Nutzenden: Normales Scrollen wird nie verändert, und eine Bewegung des Mausrads stoppt die Animation.',
    commonlyUsed: ['Inhaltsverzeichnisse in Dokumentationen', 'Marketing-Websites mit nur einer Seite', 'Einstellungsseiten mit Links zu Abschnitten', 'Lange Artikel mit „Springe zu“-Links'],
  },
  technical: {
    animationProperties: ['scrollTop (Scrollposition des Containers)', 'Easing-Kurve über eine feste Dauer'],
    implementationTechniques: [
      'CSS scroll-behavior: smooth am scrollenden Container (nativ, ohne Kontrolle über die Dauer)',
      'Element.scrollIntoView({ behavior: "smooth" }) und Element.scrollTo({ top, behavior: "smooth" })',
      'Ein Tween von scrollTop mit requestAnimationFrame, um Dauer und Easing zu steuern',
      'scroll-margin-top / scroll-padding-top, um über dem Ziel Platz für Sticky-Header zu lassen',
      'Scrollspy: den aktiven Abschnitt aus der Scrollposition ableiten, ihn aber während des programmatischen Scrollens auf das Ziel festlegen',
      'Die Animation bei wheel, touchstart, keydown und pointerdown auf der Scrollleiste abbrechen',
    ],
    suggestedTiming: '300 – 700 ms. Sehr lange Strecken können etwas längere Animationen rechtfertigen, aber alles über etwa einer Sekunde fühlt sich nach Warten an.',
    suggestedEasing: 'Eine Ease-in-out- oder eine ausdrucksstarke Ease-out-Kurve; die Bewegung sollte beschleunigen und ohne harten Stopp zur Ruhe kommen.',
    performance: [
      'Scrollen per Skript löst kein Layout aus; scrollTop höchstens einmal pro Frame aktualisieren.',
      'Layout (offsetTop, getBoundingClientRect) nicht in jedem Frame lesen; das Ziel einmal vor dem Start der Animation berechnen.',
      'In einem Scrollspy aufwendige Arbeit im Scroll-Handler vermeiden; zwischengespeicherte Positionen der Abschnitte vergleichen oder IntersectionObserver verwenden.',
    ],
    accessibility: [
      'prefers-reduced-motion: reduce beachten und sofort springen. Browser schalten scroll-behavior: smooth dafür nicht selbst ab; es gehört in eine Media Query prefers-reduced-motion: no-preference.',
      'Die Links als echte Anker belassen (href="#section"), damit sie ohne JavaScript funktionieren, sich in einem neuen Tab öffnen lassen und als Links angesagt werden.',
      'Nach dem Scrollen den Fokus auf die Zielüberschrift (tabindex="-1") verschieben, damit der nächste Druck auf Tab an der neuen Stelle weitermacht, wie es ein nativer Ankersprung tun würde.',
      'Nutzenden nie die Möglichkeit nehmen, die Animation zu unterbrechen.',
    ],
    compatibility: [
      'scroll-behavior sowie scrollIntoView / scrollTo mit der Option behavior werden in aktuellen großen Browsern unterstützt. Für ältere Versionen und für Optionen wie scrollend die Kompatibilitätstabelle auf MDN prüfen.',
    ],
  },
  bestPractices: {
    whenToUse: [
      'Seiteninterne Navigation zwischen Abschnitten eines langen Dokuments',
      'Sprunglinks zwischen weit auseinanderliegenden Teilen einer Einstellungs- oder Dokumentationsseite',
      'Bedienelemente zum Zurückkehren nach oben',
    ],
    whenNotToUse: [
      'Zwischen unabhängigen Seiten oder Ansichten, wo ein Übergang oder gar keine Animation besser passt',
      'Sehr kurze Seiten, auf denen ein Sprung leicht nachzuvollziehen ist',
      'Als Ersatz für das browsereigene Scrollen per Mausrad und Touch',
    ],
    recommendedBehavior: [
      'Nur programmatisches Scrollen nach ausdrücklichen Aktionen animieren, etwa nach dem Klick auf einen Ankerlink',
      'Dauern unter etwa 700 ms halten und jede Eingabe sie unterbrechen lassen',
      'Über dem Ziel Platz für Sticky-Header lassen',
      'Adresse, Hervorhebung und Fokus mit dem Ziel synchron halten',
    ],
    commonMistakes: [
      'Scroll Hijacking: das Scrollen per Mausrad oder Touch mit eigener Trägheit, eigenem Einrasten oder eigener Glättung überschreiben. Das ändert Geschwindigkeit und Gefühl, die Nutzende auf ihrem Gerät eingestellt haben, bricht Erwartungen an Trackpad und Tastatur, erschwert das Lesen, wenn Mausrad-Deltas verzögert abgespielt werden, und kann bei manchen Menschen Desorientierung oder Übelkeit auslösen.',
      'Das Standardverhalten des Browsers für Wheel- oder Touch-Events ohne klaren Grund verhindern, wodurch auch die Optimierungen für passives Scrollen wegfallen.',
      'Die Animation nicht stoppen, wenn Nutzende scrollen, sodass die Seite gegen sie arbeitet.',
      'Mit fester Geschwindigkeit über eine riesige Strecke animieren, wodurch lange Sprünge zäh werden.',
      'Vergessen, den Fokus zu verschieben oder die URL zu aktualisieren, sodass sich Tastatur und Teilen anders verhalten als bei einem normalen Anker.',
    ],
    mobile: [
      'Touch-Scrollen hat bereits nativen Schwung; ihn nicht ersetzen. Nur programmatische Sprünge animieren und die Dauer kurz halten, weil Nutzende jederzeit selbst zu scrollen beginnen können.',
    ],
    reducedMotion: 'Sofort zum Ziel springen (und trotzdem den Fokus verschieben). Mit CSS scroll-behavior: smooth nur innerhalb von @media (prefers-reduced-motion: no-preference) aktivieren.',
  },
  useCases: [
    { context: 'Dokumentation', example: 'Eine Sticky-Liste „Auf dieser Seite“, die zu einer Überschrift scrollt und den aktuellen Abschnitt hervorhebt.' },
    { context: 'Landingpages', example: 'Ein Link „Preise“ in der Kopfzeile, der zum Preisabschnitt gleitet.' },
    { context: 'Einstellungen', example: 'Eine Seitenleiste, die zwischen langen Gruppen von Einstellungen auf einer Seite wechselt.' },
  ],
  interpretationNote:
    '„Smooth Scrolling“ ist der Name des CSS-Verhaltens (scroll-behavior: smooth) und steht hier für animierte Bewegung zwischen Ankerabschnitten. Davon zu unterscheiden sind „Smooth-Scroll-Bibliotheken“, die das Scrollen per Mausrad im Browser durch eigene Trägheit ersetzen; diese Technik ist Scroll Hijacking und wird bewusst nicht gezeigt.',
}

function implementation(_config: SmoothScrollingConfig): ReturnType<DocsTranslation<SmoothScrollingConfig>['implementation']> {
  return {
    css: {
      explanation: 'Die native, deklarative Variante. Browser animieren das Scrollen selbst, daher lassen sich Dauer und Easing nicht festlegen.',
    },
    native: {
      explanation: 'Progressive Verbesserung von Ankerlinks mit dem nativen sanften Verhalten und Berücksichtigung reduzierter Bewegung.',
    },
    typescript: {
      label: 'TypeScript-Tween',
      explanation: 'Ein Scroll-Tween mit einstellbarer Dauer und Easing, das durch Eingaben abgebrochen wird.',
      notes: ['Der Scroller muss der offsetParent der Abschnitte sein (position: relative), damit sich offsetTop auf ihn bezieht.'],
    },
    react: {
      explanation: 'Das Tween als Hook; cancel an die Wheel-, Touch- und Tastatur-Events des Scrollers anbinden.',
    },
  }
}

function prompt(config: SmoothScrollingConfig): string {
  const { duration, easing, offset, moveFocus } = config
  return `Implementiere sanftes Scrollen zu Ankern in einer scrollbaren Dokumentationsseite mit Inhaltsverzeichnis.

Verhalten
- Ein Klick auf einen Link im Inhaltsverzeichnis (ein echter Anker <a href="#section">) scrollt den Scroll-Container zu diesem Abschnitt, statt zu springen. Fange den Klick mit preventDefault ab und animiere scrollTop vom aktuellen Wert zu (Versatz des Abschnitts - ${offset} px) über ${duration} ms mit dem Easing ${easing}. Begrenze das Ziel auf den scrollbaren Bereich.
- Der aktive Eintrag im Inhaltsverzeichnis (aria-current="location") wird aus der Scrollposition abgeleitet, bleibt aber während der Animation auf das Ziel festgelegt, damit die Hervorhebung nicht durch die Abschnitte dazwischen flackert.
- ${moveFocus ? 'Verschiebe nach Ende der Animation den Fokus auf die Zielüberschrift (tabindex="-1", preventScroll), damit der nächste Druck auf Tab am Ziel weitermacht.' : 'Verschiebe den Fokus nach dem Scrollen nicht.'}
- Aktualisiere den URL-Hash für das Ziel, damit sich der Link teilen lässt.
- Jede Interaktion per wheel, touchstart, keydown oder Scrollleiste bricht die Animation sofort ab. Überschreibe oder ersetze nie das normale Scrollen per Mausrad oder Touch (kein Scroll Hijacking).

Barrierefreiheit
- Springe bei prefers-reduced-motion: reduce sofort (${duration > 0 ? 'Dauer 0' : 'wie eingestellt'}) und aktualisiere trotzdem Fokus und Hervorhebung.
- Die Links müssen ohne JavaScript weiterhin als normale Anker funktionieren.
- Verwende scroll-margin-top: ${offset}px an den Abschnitten, damit die native Ankernavigation denselben Abstand lässt.

Performance
- Berechne das Ziel einmal vor dem Start; aktualisiere scrollTop einmal pro Animationsframe; keine Layout-Abfragen pro Frame.

Erwähne die nativen Alternativen (scroll-behavior: smooth, scrollIntoView({ behavior: 'smooth' })) und wann ein eigenes Tween gerechtfertigt ist (Kontrolle über Dauer und Easing).`
}

export { documentation, implementation, prompt }
