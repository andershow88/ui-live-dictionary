import { definePatternTranslation } from '@/registry/localize'

export default definePatternTranslation({
  aliases: ['Lesefortschritt', 'Lesefortschrittsanzeige', 'Scroll-Fortschrittsbalken', 'Fortschrittsbalken für Artikel'],
  shortDescription: 'Ein dünner Balken, der sich beim Scrollen eines Artikels füllt, mit einer Schätzung der verbleibenden Lesezeit.',
  description:
    'Eine Lesefortschrittsanzeige zeigt, wie weit jemand in einem Artikel gekommen ist. Den Balken treibt eine scrollgesteuerte CSS-Animation (animation-timeline), wo sie unterstützt wird, und sonst ein Scroll-Listener, der transform: scaleX() setzt; beide Wege verhalten sich gleich. Eine Beschriftung schätzt die verbleibende Lesezeit.',
  tags: ['Fortschritt', 'Scrollen', 'Lesen', 'Artikel', 'Scrollgesteuerte Animation', 'scaleX', 'Restzeit'],
  searchKeywords: [
    'Balken oben, der sich beim Scrollen füllt',
    'wie viel vom Artikel noch übrig ist',
    'verbleibende Minuten zum Lesen',
    'animation-timeline scroll',
    'Fortschrittsbalken folgt dem Scrollen',
    'verbleibende Lesezeit',
  ],
  performanceNote:
    'Der Balken animiert nur transform. Mit scrollgesteuerten Animationen braucht er keinen Scroll-Handler; die Ausweichlösung liest scrollTop und schreibt pro Scroll-Ereignis ein transform.',
  interactionLabel: 'Scroll-Interaktion',
  trigger: 'Scrollposition des Artikel-Containers',
  techniques: ['Scrollgesteuerte CSS-Animation', 'animation-timeline: scroll()', 'Feature-Erkennung mit CSS.supports', 'Scroll-Ausweichlösung in JavaScript', 'transform: scaleX()'],
  parameters: {
    technique: {
      label: 'Technik',
      description: 'Welcher Weg den Balken antreibt. Auto verwendet scrollgesteuerte CSS-Animationen, wenn der Browser sie unterstützt.',
      options: { auto: 'Auto', css: 'CSS', js: 'JavaScript' },
    },
    minutes: { label: 'Lesezeit', description: 'Geschätzte gesamte Lesezeit in Minuten.' },
    height: { label: 'Balkenhöhe', description: 'Dicke des Fortschrittsbalkens.' },
  },
  presets: {
    standard: { name: 'Standard' },
    'css-only': { name: 'Nur CSS', description: 'Erzwingt den Weg über die scrollgesteuerte Animation, wo sie verfügbar ist.' },
    'js-fallback': { name: 'JavaScript-Ausweichlösung', description: 'Erzwingt den Skriptweg, der dort greift, wo scrollgesteuerte Animationen fehlen.' },
    bold: { name: 'Kräftig' },
  },
  comparison: {
    baselineLabel: 'Keine Anzeige',
    enhancedLabel: 'Fortschrittsbalken',
    description: 'Ohne Anzeige können Lesende nicht einschätzen, wie lang ein Artikel ist; Balken und Restzeit beantworten das auf einen Blick.',
  },
  instruction: 'Scrolle den Artikel in der Vorschau und achte auf den Balken und die Restzeit.',
  related: {
    'back-to-top': 'Oft zusammen zu sehen: ein Hinweis auf den Fortschritt und ein Weg zurück zum Anfang einer langen Seite.',
    'sticky-navigation': 'Beide sind scrollgesteuerte Bedienelemente, die oben am selben Container fixiert sind.',
    'scroll-reveal': 'Ein weiteres Pattern, das von der Scrollposition innerhalb eines Containers gesteuert wird.',
    'button-to-progress': 'Zeigt den Fortschritt einer Aktion statt den des Lesens.',
  },
})
