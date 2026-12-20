import { definePatternTranslation } from '@/registry/localize'

export default definePatternTranslation({
  aliases: ['Container-Query-Karte', 'Containerabhängige Komponente', 'Layout mit Container Queries', 'Responsive Komponente nach Containerbreite'],
  shortDescription: 'Eine Karte, die je nach Breite ihres Containers zwischen gestapeltem, kompaktem und horizontalem Layout wechselt.',
  description:
    'Der Wrapper der Karte ist ein CSS-Query-Container, und @container-Regeln wählen das Layout anhand der Breite des Wrappers statt des Viewports. Dieselbe Komponente ordnet sich daher in einer schmalen Seitenleiste, einer Rasterzelle oder einer breiten Spalte richtig an.',
  tags: ['Container Queries', 'Responsiv', 'Karte', 'Layout', 'Größenänderung', 'Komponente', 'Umbruchpunkt'],
  searchKeywords: [
    'Karte ändert Layout bei Größenänderung des Containers',
    'responsive Komponente unabhängig vom Viewport',
    'Beispiel für Container Query',
    'Kartenlayout hängt von der Breite des Elternelements ab',
    'CSS @container',
    'Demo mit größenveränderbarem Container',
  ],
  performanceNote:
    'Container Queries wertet der Browser beim Layout aus. Inline-Size Containment hält die Arbeit lokal im Container; der Aufwand wächst mit der Zahl verschachtelter Container, nicht mit dem Inhalt der Karte.',
  interactionLabel: 'Komponente',
  trigger: 'Eine Änderung der Containerbreite: Ziehen am Griff oder Pfeiltasten',
  techniques: ['Container Queries', 'Inline-Size Containment', 'Mobile-First-Umbruchpunkte der Komponente', 'Größenveränderbarer Testrahmen'],
  parameters: {
    minWidth: { label: 'Minimale Breite', description: 'Die geringste Breite, auf die sich der Container ziehen lässt.' },
    maxWidth: { label: 'Maximale Breite', description: 'Die größte Breite, auf die sich der Container ziehen lässt.' },
    showBreakpoints: { label: 'Umbruchpunkte zeigen', description: 'Markiert die Container-Umbruchpunkte bei 320 px und 512 px unter der Karte.' },
  },
  presets: {
    default: { name: 'Standard' },
    sidebar: { name: 'Seitenleisten-Bereich', description: 'Ein schmaler Bereich, wie eine Seitenleiste oder eine Rasterzelle.' },
    clean: { name: 'Schlicht', description: 'Keine Markierungen der Umbruchpunkte.' },
  },
  comparison: {
    baselineLabel: 'Viewport-Media-Queries',
    enhancedLabel: 'Container Queries',
    description: 'Mit Viewport-Queries behält die Karte in einem schmalen Container ihr breites Layout und wird gedrängt; mit Container Queries ordnet sie sich selbst neu an.',
  },
  instruction: 'Zieh den Griff am rechten Rand der Karte oder fokussiere ihn und drücke die Pfeiltasten.',
  related: {
    'resizable-panels': 'Größenveränderbare Panels sind eine naheliegende Quelle für Änderungen der Containerbreite.',
    'master-detail': 'Ein weiteres Layout, das sich an den verfügbaren Platz anpasst, dort durch den Wechsel zwischen nebeneinanderliegenden und hereingeschobenen Ansichten.',
    'snap-carousel': 'Kartenreihen verbinden Container Queries oft mit Scroll Snapping.',
    'shared-element-transition': 'Karten, die ihr Layout ändern, können mit gemeinsamen Elementen zwischen den Zuständen animieren.',
  },
})
