import { definePatternTranslation } from '@/registry/localize'

export default definePatternTranslation({
  aliases: ['Hervorhebung im Inhaltsverzeichnis', 'Navigation mit aktivem Abschnitt', 'Mitlaufendes Inhaltsverzeichnis'],
  shortDescription: 'Ein Inhaltsverzeichnis, das den gerade gelesenen Abschnitt hervorhebt und bei einem Klick zu einem Abschnitt scrollt.',
  description:
    'Scrollspy markiert den Navigationseintrag des Abschnitts, der gerade sichtbar ist. Ein IntersectionObserver mit dem Scroll-Container als root beobachtet ein schmales Band nahe dem oberen Rand; der Abschnitt darin wird aktiv. Ein Klick auf einen Eintrag scrollt sanft, hält die Hervorhebung auf dem Ziel und setzt den Fokus auf die Überschrift des Abschnitts.',
  tags: ['Scrollspy', 'Inhaltsverzeichnis', 'Intersection Observer', 'aria-current', 'Aktiver Link', 'Sticky', 'Dokumentation'],
  searchKeywords: [
    'aktuellen Abschnitt beim Scrollen hervorheben',
    'Inhaltsverzeichnis folgt dem Scrollen',
    'Navigation „Auf dieser Seite“',
    'aktive Überschrift in der Seitenleiste',
    'Navigation mit Intersection Observer',
    'aktueller Abschnitt in der Seitenleiste einer Dokumentation',
  ],
  performanceNote: 'IntersectionObserver meldet Änderungen asynchron, daher wird bei keinem Scroll-Ereignis Layout gelesen. Der Indikator animiert nur transform und height.',
  interactionLabel: 'Scroll-Interaktion',
  trigger: 'Scrollposition des Inhalts oder Aktivieren eines Links im Inhaltsverzeichnis',
  techniques: [
    'IntersectionObserver mit einem Band per rootMargin',
    'position: sticky',
    'aria-current',
    'Gesperrte Hervorhebung während des programmatischen Scrollens',
    'Fokusverwaltung',
  ],
  parameters: {
    activationLine: { label: 'Aktivierungslinie', description: 'Abstand des beobachteten Bands vom oberen Rand des Containers.' },
    scrollMs: { label: 'Dauer des Sprungs', description: 'Wie lange das sanfte Scrollen zu einem angeklickten Abschnitt dauert.' },
    indicator: { label: 'Gleitender Indikator', description: 'Zeigt einen Balken, der zum aktiven Eintrag gleitet, statt ihn nur einzufärben.' },
  },
  presets: {
    balanced: { name: 'Ausgewogen' },
    early: { name: 'Frühe Aktivierung', description: 'Der nächste Abschnitt wird aktiv, sobald er den oberen Bereich der Ansicht erreicht.' },
    tint: { name: 'Nur Einfärbung' },
    instant: { name: 'Sofortiger Sprung' },
  },
  comparison: {
    baselineLabel: 'Statisches Inhaltsverzeichnis',
    enhancedLabel: 'Scrollspy',
    description: 'Eine statische Liste vermittelt kein Gefühl für die Position; Scrollspy markiert den aktuellen Abschnitt und folgt dem Lesen.',
  },
  instruction: 'Scrolle die Seite in der Vorschau und klicke dann auf einen Eintrag im Inhaltsverzeichnis.',
  related: {
    'smooth-scrolling': 'Der animierte Sprung, den die Links von Scrollspy nutzen, mit derselben Fokusbehandlung.',
    'sliding-indicator': 'Dieselbe Idee einer gleitenden Markierung, angewandt auf den aktiven Eintrag des Inhaltsverzeichnisses.',
    'sticky-navigation': 'Beide fixieren eine Navigation in einem scrollenden Container.',
    'scroll-progress': 'Ein weiterer passiver Hinweis darauf, wo man sich in langen Inhalten befindet.',
  },
})
