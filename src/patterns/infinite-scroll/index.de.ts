import { definePatternTranslation } from '@/registry/localize'

export default definePatternTranslation({
  aliases: ['Endloses Scrollen', 'Endlos-Feed', 'Unendliches Scrollen', 'Nachladen beim Scrollen', 'Automatisches Nachladen'],
  shortDescription: 'Die nächste Seite einer Liste lädt automatisch, sobald ihr Ende in Sicht kommt, mit einem Button „Mehr laden“ als Ausweichlösung.',
  description:
    'Ein Sentinel-Element nach dem letzten Eintrag wird mit einem IntersectionObserver beobachtet, dessen root der Scroll-Container ist. Nähert es sich dem sichtbaren Bereich, wird die nächste Seite angefordert, Skeleton-Zeilen halten den Platz frei, und die neuen Einträge blenden ein. Ein Button „Mehr laden“, eine Meldung am Ende der Liste und eine Ansage über eine Live-Region mit aria-live="polite" halten das Pattern für Tastatur- und Screenreader-Nutzer bedienbar.',
  tags: ['Endloses Scrollen', 'Lazy Loading', 'Paginierung', 'Feed', 'Sentinel', 'Intersection Observer', 'Skeleton', 'Mehr laden'],
  searchKeywords: [
    'mehr Einträge beim Scrollen laden',
    'endloser Feed',
    'nächste Seite beim Scrollen laden',
    'automatische Paginierung',
    'scrollen, um mehr zu laden',
    'unendlicher Feed',
    'Button „Mehr laden“',
  ],
  performanceNote:
    'IntersectionObserver vermeidet Scroll-Listener, und nur opacity und transform werden animiert. Das DOM wächst mit jeder Seite, daher brauchen sehr lange Feeds Virtualisierung oder das Entfernen weit entfernter Seiten.',
  interactionLabel: 'Scroll-Interaktion',
  trigger: 'Scrollen, bis sich das Sentinel-Element am Ende der Liste dem Scroll-Container nähert',
  techniques: ['Beobachtung eines Sentinel-Elements', 'Skeleton-Platzhalter', 'Doppelte Anfragen verhindern', 'Button „Mehr laden“ als Ausweichlösung', 'Ansage über eine Live-Region', 'Gestaffeltes Einblenden'],
  parameters: {
    pageSize: { label: 'Seitengröße', description: 'Wie viele Einträge jede Anfrage hinzufügt.' },
    pages: { label: 'Seiten insgesamt', description: 'Wie viele Seiten es insgesamt gibt; die ersten beiden werden zu Beginn angezeigt.' },
    latency: { label: 'Ladezeit', description: 'Simulierte Zeit, bis eine Seite ankommt.' },
    prefetch: { label: 'Vorlade-Abstand', description: 'Wie weit vor dem Ende der Liste die nächste Seite angefordert wird.' },
    autoLoads: { label: 'Automatische Ladevorgänge', description: 'Automatische Ladevorgänge, bevor der Button „Mehr laden“ übernimmt.' },
  },
  presets: {
    balanced: { name: 'Ausgewogen' },
    eager: { name: 'Vorausschauend', description: 'Lädt früh vor, sodass Seiten bei der Ankunft meist schon bereit sind.' },
    'slow-network': { name: 'Langsames Netz', description: 'Eine lange Ladezeit macht den Skeleton-Zustand sichtbar.' },
    'button-first': { name: 'Button zuerst', description: 'Ein automatischer Ladevorgang, danach ein ausdrücklicher Button.' },
  },
  comparison: {
    baselineLabel: 'Nummerierte Seiten',
    enhancedLabel: 'Endloses Scrollen',
    description: 'Die Seitennavigation ersetzt die Liste bei jedem Klick und setzt die Position zurück; endloses Scrollen hängt unter dem bereits gelesenen Inhalt an.',
  },
  instruction: 'Scrolle den Feed bis zu seinem Ende oder nutze den Button „Mehr laden“.',
  related: {
    'skeleton-to-content': 'Die Ladezeilen verwenden Skeleton-Platzhalter mit der Geometrie der fertigen Zeilen.',
    'scroll-reveal': 'Verwendet ebenfalls IntersectionObserver mit dem Scroll-Container als root.',
    'virtualized-list': 'Der nächste Schritt für sehr lange Feeds: nur die sichtbaren Zeilen rendern.',
    'back-to-top': 'Lange Feeds brauchen meist einen schnellen Weg zurück zum Anfang.',
    'smooth-scrolling': 'Scrollen innerhalb eines Containers ist die gemeinsame Grundlage.',
    'pull-to-refresh': 'Das andere Ende eines Feeds: neuere Einträge oben abrufen statt ältere unten.',
  },
})
