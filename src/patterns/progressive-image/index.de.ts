import { definePatternTranslation } from '@/registry/localize'

export default definePatternTranslation({
  aliases: ['Progressives Laden von Bildern', 'Unscharfer Bildplatzhalter', 'Bildplatzhalter mit Unschärfe', 'Blur-up-Bilder'],
  shortDescription: 'Ein reservierter Bereich mit unscharfem Platzhalter, der ins vollständige Bild überblendet, ohne Layoutverschiebung.',
  description:
    'Jedes Bild sitzt in einem Bereich mit seinem endgültigen Seitenverhältnis und zeigt zuerst einen unscharfen, detailarmen Platzhalter. Sobald das vollständige Bild geladen ist, blendet es an Ort und Stelle über, sodass sich ringsum nichts bewegt. Bilder unterhalb des sichtbaren Bereichs werden per Lazy Loading erst geladen, wenn man sich ihnen nähert. Alle Bilder der Demo werden lokal erzeugt.',
  tags: ['Bild', 'Lazy Loading', 'Platzhalter', 'Unschärfe', 'LQIP', 'Seitenverhältnis', 'CLS', 'Layoutverschiebung', 'Überblenden'],
  searchKeywords: [
    'unscharfer Bildplatzhalter',
    'Bilder mit Blur-up laden',
    'Bild lädt ohne Layoutverschiebung',
    'Bilder per Lazy Loading laden',
    'Platzhalter in niedriger Bildqualität',
    'Platz für Bilder reservieren',
  ],
  performanceNote: 'Der Bereich ist reserviert, daher wird nichts neu umbrochen; nur opacity wird animiert, und die Unschärfe ist ein statischer Filter auf einem kleinen Platzhalter.',
  interactionLabel: 'Zustandsübergang',
  trigger: 'Ein Bild ist fertig geladen oder nähert sich dem sichtbaren Bereich',
  techniques: ['Reservierung per Seitenverhältnis', 'Unscharfer Platzhalter in niedriger Qualität', 'Überblenden mit opacity', 'Lazy Loading', 'IntersectionObserver'],
  parameters: {
    loadTime: { label: 'Simulierte Ladezeit', description: 'Wie lange jedes Bild zum Laden braucht (variiert je Bild leicht).' },
    blur: { label: 'Unschärfe des Platzhalters', description: 'Radius der Unschärfe des detailarmen Platzhalters.' },
    fade: { label: 'Überblenden', description: 'Dauer der Überblendung vom Platzhalter zum Bild.' },
    lazy: { label: 'Lazy Loading', description: 'Bilder unterhalb des sichtbaren Bereichs erst laden, wenn sie sich dem Viewport nähern.' },
  },
  presets: {
    balanced: { name: 'Ausgewogen' },
    slow: { name: 'Langsame Verbindung' },
    quick: { name: 'Schnell' },
    eager: { name: 'Sofort laden' },
  },
  comparison: {
    baselineLabel: 'Plötzliches Erscheinen, Layoutverschiebung',
    enhancedLabel: 'Blur-up, reservierter Bereich',
    description: 'Die einfache Variante reserviert keinen Platz, sodass jedes eintreffende Bild den Text nach unten schiebt; die verbesserte Variante reserviert den Bereich und blendet von einem unscharfen Platzhalter über.',
  },
  instruction: 'Scrolle durch den Artikel und beobachte, wie die Platzhalter zu Bildern werden.',
  related: {
    'skeleton-to-content': 'Dasselbe Prinzip für Text und Daten: das endgültige Layout reservieren, dann in den Inhalt überblenden.',
    'scroll-reveal': 'Eine weitere Enthüllung, die vom Viewport gesteuert wird und auf das Scrollen reagiert.',
    'delayed-spinner': 'Ladefeedback für Anfragen, deren Dauer stark schwankt.',
    'mask-reveal': 'Eine andere Art, ein Bild zu enthüllen: durch eine Maske statt durch Überblenden.',
    'doherty-threshold': 'Warum eine schnell wahrgenommene Reaktion wichtig ist, während Inhalte laden.',
  },
})
