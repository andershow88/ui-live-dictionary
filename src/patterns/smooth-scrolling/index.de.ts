import { definePatternTranslation } from '@/registry/localize'

export default definePatternTranslation({
  aliases: ['Sanftes Scrollen', 'Weiches Scrollen', 'Sanfter Bildlauf', 'Animierte Ankerlinks', 'Zum Abschnitt scrollen'],
  shortDescription: 'Ankerlinks gleiten in einem Scrollbereich zu ihrem Abschnitt, statt zu springen, ohne das Mausrad zu übernehmen.',
  description:
    'Ein Klick auf einen Eintrag im Inhaltsverzeichnis animiert die Scrollposition zum Zielabschnitt, statt dorthin zu springen, sodass Lesende sehen, wohin es geht. Die Animation ist kurz, lässt sich durch Eingaben unterbrechen, berücksichtigt reduzierte Bewegung, und der aktive Abschnitt wird hervorgehoben, während sich der Inhalt bewegt. Normales Scrollen per Mausrad oder Touch bleibt unangetastet.',
  tags: ['Scrollen', 'Anker', 'Sanft', 'Inhaltsverzeichnis', 'Scrollspy', 'scroll-behavior', 'Abschnitt', 'Navigation'],
  searchKeywords: [
    'sanftes Scrollen',
    'zum Anker scrollen',
    'zum Abschnitt scrollen',
    'animierte Ankerlinks',
    'scroll-behavior smooth',
    'Inhaltsverzeichnis mit Scrollen',
    'Animation für Sprunglinks',
    'scrollIntoView smooth',
  ],
  performanceNote:
    'Scrollen per Skript verschiebt nur den vom Compositor gesteuerten Scroll-Offset; es fällt keine Layout-Arbeit an. Beim nativen scroll-behavior: smooth animiert der Browser selbst. Ein eigenes Tween (wie in dieser Demo) aktualisiert scrollTop einmal pro Frame.',
  interactionLabel: 'Scroll-Interaktion',
  trigger: 'Aktivieren eines seiteninternen Links, der auf einen Abschnitt eines scrollenden Containers zeigt',
  techniques: ['scroll-behavior: smooth', 'Element.scrollIntoView()', 'Scroll-Tween', 'Scrollspy', 'Abstand per scroll-margin / scroll-padding', 'Unterbrechbare Animation'],
  parameters: {
    duration: { label: 'Dauer', description: 'Wie lange die Scroll-Animation dauert. Natives sanftes Scrollen bietet dafür keine Einstellung, ein Tween per Skript schon.' },
    easing: { label: 'Easing', description: 'Die Easing-Kurve der Scroll-Animation.' },
    offset: { label: 'Abstand oben', description: 'Freiraum über dem Zielabschnitt, wie bei scroll-margin-top.' },
    moveFocus: {
      label: 'Fokus zum Abschnitt verschieben',
      description: 'Verschiebt den Tastaturfokus nach dem Scrollen auf die Zielüberschrift, sodass der nächste Tab dort weitermacht.',
    },
  },
  presets: {
    smooth: { name: 'Sanft' },
    quick: { name: 'Schnell', description: 'Kurz und zügig, für dichte Dokumentation.' },
    cinematic: { name: 'Filmisch', description: 'Langsam und dramatisch; sparsam einsetzen.' },
    instant: { name: 'Sofort', description: 'Keine Animation, entspricht dem Standardsprung des Browsers.' },
  },
  comparison: {
    baselineLabel: 'Sofortiger Sprung',
    enhancedLabel: 'Sanftes Scrollen',
    description: 'Ein sofortiger Sprung lässt nicht erkennen, wo das Ziel im Dokument liegt; eine kurze Animation erhält den räumlichen Zusammenhang.',
  },
  instruction: 'Klicke auf Einträge im Inhaltsverzeichnis. Scrollen mit dem Mausrad unterbricht die Animation.',
  related: {
    'sticky-navigation': 'Ein Sticky-Header verdeckt Ankerziele, daher brauchen beide einen passenden Scroll-Abstand.',
    'back-to-top': 'Dieselbe Idee mit nur einem Ziel: eine sanfte Rückkehr nach oben.',
    'rubber-band-overscroll': 'Ein weiteres Pattern, das prägt, wie sich Scrollen anfühlt, hier durch Physik an den Rändern.',
    'sliding-indicator': 'Ein gleitender Indikator kann den aktiven Abschnitt im Inhaltsverzeichnis markieren.',
    scrollspy: 'Navigation, die den sichtbaren Abschnitt hervorhebt und sanft zum gewählten scrollt.',
  },
})
