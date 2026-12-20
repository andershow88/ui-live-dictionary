import type { DocsTranslation } from '@/registry/localize'
import type { LiquidHeartConfig } from './index'

/** A number in German running text: decimal comma (never inside code). */
const num = (value: number, digits?: number) => (digits === undefined ? String(value) : value.toFixed(digits)).replace('.', ',')

const documentation: DocsTranslation<LiquidHeartConfig>['documentation'] = {
  overview: {
    whatItIs:
      'Ein Liquid Heart ist ein Like- oder Favoriten-Button, bei dem sich das Herz-Icon mit einer welligen Flüssigkeit füllt, der Button beim Drücken gestaucht wird und zurückfedert, ein paar Partikel nach außen sprühen und der Zähler hochzählt. Wird das Like entfernt, leert sich das Herz wieder.',
    howItWorks:
      'Die Umrisslinie des Herzens ist ein SVG-Pfad, der zugleich als clipPath dient. Innerhalb des Clips wird ein Pfad mit sinusförmiger Oberkante mit fortschreitender Füllung nach oben verschoben und in jedem Frame horizontal versetzt, damit die Oberfläche wandert; eine zweite, hellere Welle bewegt sich für mehr Tiefe mit anderer Geschwindigkeit. Die Amplitude der Welle nimmt ab, während sich das Herz füllt, sodass die Oberkante im vollen Zustand flach wird. Den Button selbst skaliert eine Feder (flacher und breiter beim Drücken, höher beim Loslassen), und die Partikel sind einmalige Web Animations auf vorab gerenderten Punkten. Der Like-Zustand ist ein normaler Umschalt-Button mit aria-pressed.',
    trigger: 'Klick, Tippen oder Leertaste / Enter auf den Like-Button.',
    whyUseful:
      'Liken ist eine der häufigsten Aktionen in Social- und Content-Produkten. Eine haptisch wirkende, belohnende Reaktion macht sie angenehm und bestätigt die Aktion eindeutig, während das Leeren beim Entfernen des Likes das Bedienelement symmetrisch und umkehrbar hält.',
    userExperience: 'Das Herz federt, füllt sich von unten mit einer sanft schwappenden Flüssigkeit, sprüht einen kleinen Partikelstoß, und der Zähler rollt zur nächsten Zahl.',
    commonlyUsed: ['Social Feeds und Kommentar-Threads', 'Favoriten- oder Wunschlisten-Buttons in Shops', 'Musik- und Medien-Apps („Lieblingssongs“)', 'Apps zum Lesen von Inhalten'],
  },
  technical: {
    animationProperties: ['SVG-transform (translate, scale) an der Welle', 'transform: scale() mit Federphysik am Button', 'transform und opacity für die Partikel'],
    implementationTechniques: [
      'SVG-<clipPath> mit dem Herzpfad',
      'Ein Sinuswellenpfad, breiter gezeichnet als der Clip und um eine Periode verschoben, für eine nahtlose horizontale Bewegung',
      'Amplitude, die mit dem Füllstand abnimmt',
      'Federgesteuertes Stauchen und Strecken',
      'Element.animate() für den Partikelstoß; Rollen des Zählers über eine kurze Animation aus translateY und opacity',
    ],
    suggestedTiming: 'Füllen 600 – 1200 ms, Leeren 40 – 50 % der Füllzeit, Partikel etwa 600 ms, Rollen des Zählers etwa 280 ms.',
    suggestedEasing: 'Ease-in-out für den Füllstand; ease-out für die Partikel; eine Feder (Steifigkeit ≈ 500, Dämpfung ≈ 13) für Drücken und Loslassen.',
    performance: [
      'Pro Frame wird nur ein kleines SVG neu gezeichnet, und nur, solange sich die Füllung bewegt.',
      'Die Partikel sind vorab gerendert und werden mit transform und opacity animiert.',
      'Die Frame-Schleife beenden, sobald die Füllung ihr Ziel erreicht.',
    ],
    accessibility: [
      'Einen echten <button> mit aria-pressed (oder einem aria-label, das zwischen „Gefällt mir“ und „Gefällt mir nicht mehr“ wechselt, aber nicht beides) und einem sichtbaren Fokusring verwenden.',
      'Den Zähler assistiven Technologien als Text bereitstellen, zum Beispiel „Gefällt mir, 1.249 Likes“, und nicht jeden Animationsframe ansagen.',
      'Bei prefers-reduced-motion: reduce das Herz sofort in den gefüllten Zustand versetzen und Welle, Stauchen und Partikel weglassen.',
    ],
  },
  bestPractices: {
    whenToUse: ['Häufige positive Aktionen mit geringer Tragweite', 'Konsumprodukte mit verspieltem Ton', 'Wenn die Aktion umkehrbar ist'],
    whenNotToUse: ['Ernste oder professionelle Kontexte (Freigaben, Compliance)', 'Lange Listen, in denen viele Herzen gleichzeitig animieren können', 'Wenn das Like schwerwiegende Folgen hat'],
    recommendedBehavior: ['Den Zustandswechsel auch ohne Animation erkennbar machen', 'Den gesamten Effekt bei etwa einer Sekunde halten', 'Das Entfernen eines Likes schneller und ruhiger gestalten als das Liken'],
    commonMistakes: [
      'Den Zähler animieren, bevor die Anfrage erfolgreich war, ohne Weg zum Zurücksetzen',
      'Partikel über abgeschnittene Container hinauslaufen lassen',
      'So stark schwappen lassen, dass die Herzform nicht mehr erkennbar ist',
      'Den gefüllten Zustand nach einem erneuten Rendern verlieren',
    ],
    mobile: ['Die Touch-Zielfläche mindestens 44 × 44 px groß halten und die Partikel über das sichtbare Icon hinausreichen lassen.', 'Auf unterstützten Plattformen mit leichtem haptischem Feedback kombinieren.'],
    reducedMotion: 'Umriss- und gefülltes Herz ohne Animation tauschen und den Zähler sofort aktualisieren.',
  },
  useCases: [
    { context: 'Social Feed', example: 'Einen Beitrag unter einem kurzen Text-Update liken.' },
    { context: 'E-Commerce', example: 'Ein Produkt auf die Wunschliste setzen.' },
    { context: 'Medien', example: 'Einen Titel oder einen Artikel als Favorit markieren.' },
  ],
  interpretationNote:
    '„Liquid heart“ ist kein etablierter Begriff. Hier wird er als Like-Button gedeutet, dessen Herz-Icon sich wie ein Gefäß mit einer welligen Flüssigkeitsoberfläche füllt, kombiniert mit Stauchen und Strecken, einem Partikelstoß und einer Aktualisierung des Zählers.',
}

function implementation(config: LiquidHeartConfig): ReturnType<DocsTranslation<LiquidHeartConfig>['implementation']> {
  const { squash } = config
  return {
    react: {
      explanation: 'Ein eigenständiger Like-Button: SVG-clipPath, eine wandernde Welle, die während des Füllens in jedem Frame aktualisiert wird, und ein Partikelstoß mit WAAPI.',
      notes: [
        `Die Live-Demo skaliert den Button zusätzlich mit einer Feder (Stauchung ${num(squash)}); in der Produktion lässt sich für den gedrückten Zustand useSpring von Motion oder ein CSS-Übergang von transform verwenden.`,
        'Benötigtes CSS: .like-icon { position: relative } und .like-dot { position: absolute; top: 50%; left: 50%; width: 5px; height: 5px; border-radius: 50%; background: currentColor; opacity: 0 }.',
      ],
    },
    css: {
      explanation:
        'Eine Füllung nur mit CSS und demselben clipPath: Die Gruppe der Flüssigkeit gleitet nach oben, wenn der Button aria-pressed ist, und eine verschachtelte Gruppe schiebt die Welle seitwärts. Feste Form, keine abnehmende Amplitude.',
      notes: [
        'Die endlose Schwapp-Animation läuft weiter, solange das Herz geliked ist; in der Produktion sollte sie nach dem Füllen enden (zum Beispiel mit animationend), um eine dauerhafte Animation zu vermeiden.',
      ],
    },
  }
}

function prompt(config: LiquidHeartConfig): string {
  return `Implementiere einen „Liquid Heart“-Like-Button für einen Social-Media-Beitrag.

Darstellung: eine SVG-Herzkontur (viewBox 24 × 24). Ist der Beitrag geliked, ist das Herz mit einer Flüssigkeit in ${config.color} gefüllt: Zeichne einen Sinuswellenpfad, breiter als das Herz, beschneide ihn mit dem Herzpfad (<clipPath>) und verschiebe ihn nach oben, während der Füllstand über ${config.fillDuration} ms mit ease-in-out von leer auf voll steigt. Lass die Oberfläche horizontal wandern, indem die Welle pro Zyklus um eine Periode verschoben wird, verwende eine Wellenhöhe von ${num(config.waveHeight)} SVG-Einheiten, die beim Füllen gegen null abnimmt, und füge dahinter eine zweite, hellere Welle hinzu, die sich mit anderer Geschwindigkeit bewegt. Das Entfernen des Likes leert das Herz in etwa ${Math.max(200, Math.round(config.fillDuration * 0.45))} ms. Die Farbe der Kontur wechselt im gelikten Zustand zur Farbe der Flüssigkeit.

Bewegung: Stauche beim Drücken den Button mit einer Feder (scaleX ${num(1 + config.squash, 2)}, scaleY ${num(1 - config.squash, 2)}); beim Loslassen federt er mit einem kleinen Überschwingen zurück (Steifigkeit ≈ 520, Dämpfung ≈ 13). Beim Liken sprühen ${config.particles} kleine Punkte in etwa 620 ms vom Herzen nach außen (transform und opacity, Element.animate), und der Zähler rollt mit einer kurzen Animation aus translateY und opacity zum neuen Wert.

Anforderungen:
- Ein echter <button> mit aria-pressed, einem sichtbaren Fokusring und einem zugänglichen Namen, der die Zahl der Likes enthält.
- Die Frame-Schleife läuft nur, solange sich die Flüssigkeit bewegt; im Ruhezustand nie.
- Like-Zustand und Zähler bleiben auch bei schnellem Umschalten konsistent (Animationen werden umgelenkt, nicht neu gestartet).
- prefers-reduced-motion wird berücksichtigt: sofort zum gefüllten Herzen wechseln, ohne Welle, Stauchen oder Partikel.
- Die gesamte Interaktion bleibt unter etwa einer Sekunde.

Es soll sich organisch, befriedigend und verspielt anfühlen und dabei als gewöhnliches Like-Bedienelement erkennbar bleiben.`
}

export { documentation, implementation, prompt }
