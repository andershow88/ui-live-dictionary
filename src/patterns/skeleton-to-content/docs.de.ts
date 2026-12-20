import type { DocsTranslation } from '@/registry/localize'
import type { SkeletonConfig } from './index'

const documentation: DocsTranslation<SkeletonConfig>['documentation'] = {
  overview: {
    whatItIs:
      'Ein Übergang vom Skeleton zum Inhalt ersetzt graue Platzhalterformen durch echten Inhalt, sobald die Daten geladen sind. Die Platzhalter bilden das endgültige Layout nach, daher ist die Übergabe eine Überblendung an Ort und Stelle, und die Seite verschiebt sich nicht.',
    howItWorks:
      'Jeder Block der Oberfläche reserviert vom ersten Rendern an den Platz seines echten Inhalts. Während des Ladens wird über diesen Platz ein Platzhalter mit denselben Abmessungen gezeichnet. Treffen die Daten ein, blendet der Inhalt ein und der Platzhalter aus, auf Wunsch mit einer kleinen Verzögerung pro Block (Staffelung) und einer leichten Unschärfe, die sich zu einem scharfen Bild auflöst.',
    trigger: 'Daten treffen nach dem ersten Laden der Seite oder nach einer Aktualisierung ein.',
    whyUseful:
      'Ein Skeleton vermittelt die Struktur im Voraus und hält die Oberfläche stabil. Verglichen mit einem Spinner, auf den abrupt eingefügter Inhalt folgt, vermeidet es Layoutverschiebungen und bietet dem Auge einen durchgehenden, vorhersehbaren Übergang.',
    userExperience: 'Die Seite wirkt von Anfang an fertig aufgebaut. Die Informationen füllen sich von oben nach unten, ohne dass sich etwas bewegt.',
    commonlyUsed: ['Feeds, Profilseiten und Dashboards', 'Karten und Listen, die asynchron laden', 'Tabellen und Detailbereiche', 'Routenwechsel in Single-Page-Anwendungen'],
  },
  technical: {
    animationProperties: ['opacity', 'filter: blur()', 'background-position (Schimmer)', 'transition-delay (Staffelung)'],
    implementationTechniques: [
      'Den echten Inhalt und den Platzhalter im selben Kasten rendern (Inhalt unsichtbar, Platzhalter absolut positioniert), sodass beide immer dieselbe Geometrie haben.',
      'Alternativ Platz mit festen Höhen, aspect-ratio oder min-height reservieren und den Inhalt an Ort und Stelle austauschen.',
      'Schimmer: ein heller Verlauf, dessen background-position über den Platzhalter animiert wird.',
      'Staffelung: transition-delay = Blockindex × Staffelungsintervall, klein gehalten, damit die gesamte Übergabe schnell bleibt.',
      'Den ladenden Bereich mit aria-busy="true" kennzeichnen und dies aktualisieren, sobald der Inhalt verfügbar ist.',
    ],
    suggestedTiming: 'Überblendung 200 – 500 ms; Staffelung 30 – 80 ms pro Block; die gesamte Übergabe unter etwa 600 ms halten. Schimmer-Zyklus 1 – 2 s.',
    suggestedEasing: 'ease-out für das Einblenden des Inhalts. Der Schimmer ist linear.',
    performance: [
      'Reservierter Platz verhindert Layoutverschiebungen; das ist der wichtigste Performance-Vorteil dieses Patterns.',
      'Nur opacity und filter animieren; keine Größen animieren.',
      'Viele schimmernde Elemente können teuer werden: bei großen Listen ein einziges Overlay per transform animieren statt Hunderter Verläufe.',
      'Bei Ladevorgängen, die sehr schnell fertig sind, kein Skeleton zeigen; es blitzt nur auf. Es leicht verzögern oder weglassen.',
    ],
    accessibility: [
      'Platzhalter sind dekorativ: sie vor assistiven Technologien verbergen (aria-hidden="true") und den ladenden Bereich mit aria-busy kennzeichnen.',
      'Den Abschluss bei Bedarf über eine Live-Region (polite) ansagen; nicht jeden Platzhalter ansagen.',
      'prefers-reduced-motion respektieren: den Schimmer anhalten und Unschärfe und Staffelung verkürzen oder entfernen.',
      'Ausreichenden Kontrast zwischen Platzhaltern und Hintergrund halten, damit die Struktur erkennbar ist.',
    ],
  },
  bestPractices: {
    whenToUse: ['Inhalte mit vorhersehbarer Struktur (Karten, Listen, Profile, Tabellen)', 'Ladevorgänge, die etwa 300 ms bis einige Sekunden dauern', 'Bereiche, in denen eine Layoutverschiebung stören würde'],
    whenNotToUse: ['Sehr schnelle Ladevorgänge, bei denen ein Skeleton nur aufblitzen würde', 'Inhalte, deren Struktur nicht vorhersehbar ist', 'Aktionen mit messbarem Fortschritt, bei denen eine Fortschrittsanzeige aussagekräftiger ist'],
    recommendedBehavior: [
      'Größe, Abstände und Form der Platzhalter an den echten Inhalt anpassen.',
      'Dieselben Container (Karten, Rahmen) sichtbar lassen und nur den Inhalt darin ersetzen.',
      'In Lesereihenfolge mit kurzer Staffelung aufdecken.',
      'Das Skeleton eine Mindestzeit sichtbar lassen, damit es nicht aufblitzt.',
    ],
    commonMistakes: [
      'Platzhalter, die vom endgültigen Layout abweichen und trotzdem eine Verschiebung verursachen',
      'Ein Spinner in einem winzigen Kasten, der durch ein großes Layout ersetzt wird',
      'Lange Staffelungen, die bereits verfügbare Informationen verzögern',
      'Jedes Element auf einer langen Seite schimmern lassen',
    ],
    mobile: ['An jedem Breakpoint dieselben Platzhalter wie für den Inhalt verwenden; sie aus denselben Layout-Komponenten ableiten, damit sie nicht auseinanderlaufen können.'],
    reducedMotion: 'Statische Platzhalter zeigen (kein Schimmer) und mit einer kurzen opacity-Änderung ohne Unschärfe oder Staffelung zum Inhalt wechseln.',
  },
  useCases: [
    { context: 'Dashboards', example: 'Kennzahlenkarten und eine Liste zuletzt geänderter Dateien, die von einer API laden.' },
    { context: 'Social- und News-Feeds', example: 'Platzhalter für Beiträge werden zu Beiträgen, sobald die erste Seite eintrifft.' },
    { context: 'Profil- und Einstellungsseiten', example: 'Avatar, Name und Details füllen sich, ohne das Layout zu bewegen.' },
  ],
  interpretationNote:
    '„Skeleton handoff“ ist kein etablierter Begriff. Skeleton Screens und Loading Skeletons sind gängige Namen für die Platzhalter; „Handoff“ (Übergabe) beschreibt den Moment, in dem sie dem echten Inhalt weichen. Dieser Eintrag konzentriert sich auf diesen Übergang und auf das Vermeiden von Layoutverschiebungen.',
}

function implementation(_config: SkeletonConfig): ReturnType<DocsTranslation<SkeletonConfig>['implementation']> {
  return {
    css: {
      explanation: 'Inhalt und Platzhalter teilen sich einen Kasten. Das Umschalten von [data-loaded] am Container überblendet sie; --i legt die Staffelung fest.',
      notes: ['Weil .content im normalen Fluss bleibt, hat der Kasten ab dem ersten Frame seine endgültige Größe und kann sich nicht verschieben.'],
    },
    react: {
      explanation: 'Ein wiederverwendbarer Reveal-Block. Übergib den echten Inhalt und ein Skeleton mit derselben Struktur; index legt die Staffelung fest.',
      notes: ['Dem Wrapper des Inhalts eine feste Höhe (oder min-height) geben, die der des Skeletons entspricht, damit der Kasten stabil ist, bevor die Daten existieren.'],
    },
  }
}

function prompt(config: SkeletonConfig): string {
  const { loadTime, duration, stagger, shimmer, blurIn } = config
  return `Implementiere einen Übergang vom Skeleton zum Inhalt (Skeleton-Übergabe) für ein Panel „Projektübersicht“ mit einem Kopfbereich (Avatar, Name, Untertitel), drei Kennzahlenkarten (Monatsnutzung, Aktive Sitzungen, API-Anfragen) und einer Liste mit drei Dateien.

Ladezustand
- Zeige Platzhalter ab dem ersten Rendern. Jeder Platzhalter muss genau die Größe und Position des Inhalts haben, für den er steht (gleiche Zeilenhöhen, gleiche Container-Rahmen), damit sich die Seite nicht verschiebt, wenn die Daten eintreffen. Verwende für beides dieselben Layout-Komponenten.
- ${shimmer ? 'Animiere einen hellen Schimmer-Verlauf über die Platzhalter (etwa 1,5 s pro Zyklus, linear, nur während des Ladens wiederholt).' : 'Lass die Platzhalter statisch (kein Schimmer).'}
- Kennzeichne den Bereich mit aria-busy="true" und verbirg die Platzhalter vor assistiven Technologien.

Übergabe
- Wenn die Daten eintreffen (hier nach ${loadTime} ms simuliert), überblende jeden Block: opacity des Inhalts 0 → 1${blurIn ? ' mit einer Unschärfe von 4 px, die sich zu einem scharfen Bild auflöst,' : ''} und opacity des Platzhalters 1 → 0 über ${duration} ms mit ease-out.
- ${stagger > 0 ? `Staffle die Blöcke in Lesereihenfolge im Abstand von ${stagger} ms (Kopfbereich, Kennzahlen, Zeilen).` : 'Lass alle Blöcke gleichzeitig laufen (keine Staffelung).'}
- Der Cumulative Layout Shift muss null sein: Der Container darf vor und nach der Übergabe seine Größe nicht ändern.

Verwende keinen zentrierten Spinner in einem kleinen Kasten, der später durch ein größeres Layout ersetzt wird.

Barrierefreiheit und Performance
- Bei prefers-reduced-motion: reduce den Schimmer anhalten und eine kurze opacity-Änderung ohne Unschärfe oder Staffelung verwenden.
- Nur opacity (und filter) animieren; keine Größen animieren. Zeige das Skeleton nicht bei Ladevorgängen, die fast sofort fertig sind.

Endergebnis: Die Oberfläche wirkt von Anfang an fertig aufgebaut und füllt sich sanft, ohne Sprung.`
}

export { documentation, implementation, prompt }
