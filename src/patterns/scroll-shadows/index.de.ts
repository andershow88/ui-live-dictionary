import { definePatternTranslation } from '@/registry/localize'

export default definePatternTranslation({
  aliases: ['Scroll-Schatten', 'Randschatten beim Scrollen', 'Schatten an Scroll-Rändern', 'Schatten für scrollbare Bereiche'],
  shortDescription: 'Weiche Randschatten, die nur an den Seiten eines Scrollbereichs erscheinen, hinter denen weiterer Inhalt liegt.',
  description:
    'Scroll-Schatten sind Verläufe an den Rändern eines scrollbaren Containers. Sie erscheinen nur in den Richtungen, in denen der Inhalt weitergeht, und verschwinden an den Enden. Die Demo zeigt die reine CSS-Technik (background-attachment: local) und eine Skriptvariante, die den Zustand der Ränder aus der Scrollposition ableitet.',
  tags: ['Scrollen', 'Schatten', 'Verlauf', 'Affordance', 'Overflow', 'Tabelle', 'background-attachment', 'Ränder'],
  searchKeywords: [
    'Schatten am Rand einer scrollbaren Liste',
    'zeigen, dass es mehr Inhalt zum Scrollen gibt',
    'Schatten mit background-attachment local',
    'Ausblenden am Rand eines Scrollbereichs',
    'Scroll-Hinweis für Tabellen',
    'Hinweis auf scrollbaren Container',
  ],
  performanceNote: 'Geschichtete Verläufe werden beim Scrollen neu gezeichnet; die Overlay-Variante blendet vier Elemente über opacity ein und aus und liest nur Scroll-Maße.',
  interactionLabel: 'Scroll-Interaktion',
  trigger: 'Scrollposition eines überlaufenden Containers',
  techniques: ['background-attachment: local', 'Geschichtete Verläufe', 'Overlays nach Scroll-Zustand', 'ResizeObserver', 'Erkennung der Ränder'],
  parameters: {
    technique: {
      label: 'Technik',
      description: 'Geschichtete Verläufe nur mit CSS oder Overlays, die der Scroll-Zustand steuert.',
      options: { css: 'Nur CSS', js: 'Scroll-Zustand' },
    },
    strength: { label: 'Schattenstärke', description: 'Deckkraft des Schattens am Rand.' },
    horizontal: { label: 'Breite Tabelle', description: 'Fügt Spalten hinzu, sodass die Tabelle auch seitwärts scrollt, mit Schatten links und rechts.' },
  },
  presets: {
    css: { name: 'Nur CSS' },
    state: { name: 'Scroll-Zustand', description: 'Overlays, die ein Skript nach der gelesenen Scrollposition ein- und ausblendet.' },
    vertical: { name: 'Nur vertikal' },
    strong: { name: 'Ausgeprägt' },
  },
  comparison: {
    baselineLabel: 'Hart abgeschnitten',
    enhancedLabel: 'Scroll-Schatten',
    description: 'Eine abgeschnittene Tabelle gibt keinen Hinweis darauf, dass es weitere Zeilen oder Spalten gibt; Randschatten zeigen, wo der Inhalt weitergeht.',
  },
  instruction: 'Scrolle die Tabelle in der Vorschau nach oben, nach unten und seitwärts.',
  related: {
    'scroll-progress': 'Ein weiterer passiver Hinweis, der an die Scrollposition innerhalb eines Containers gebunden ist.',
    'sticky-navigation': 'Fixierte Leisten bekommen einen eigenen Schatten, sobald Inhalt unter ihnen hindurchscrollt.',
    'rubber-band-overscroll': 'Eine andere Art, das Ende scrollbaren Inhalts anzuzeigen.',
    'back-to-top': 'Beide helfen bei der Orientierung in langen scrollenden Inhalten.',
  },
})
