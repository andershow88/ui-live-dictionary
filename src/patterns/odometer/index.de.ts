import { definePatternTranslation } from '@/registry/localize'

export default definePatternTranslation({
  aliases: ['Rollende Ziffern', 'Rollender Zähler', 'Zählwerk-Animation', 'Animierter Zähler', 'Spielautomaten-Zahlen'],
  shortDescription: 'Ziffern rollen senkrecht zu ihrem neuen Wert, wenn sich eine Zahl ändert.',
  description:
    'Jede Ziffer einer Zahl sitzt in einer eigenen Spalte. Ändert sich der Wert, rollen nur die Ziffern, die sich unterscheiden, senkrecht an ihre neue Position, meist beginnend mit der niederwertigsten Stelle. Der Effekt macht Änderungen an Zählern, Kontoständen und Nutzungskennzahlen leicht erkennbar und als Anstieg oder Rückgang lesbar.',
  tags: ['Odometer', 'Zähler', 'Zahl', 'Ziffern', 'Rollen', 'Ticker', 'Statistik', 'Kennzahl', 'tabular-nums'],
  searchKeywords: [
    'rollende Zahlen',
    'Zahlenzähler',
    'rollende Ziffern',
    'Zähler-Animation',
    'Zahlen wie beim Spielautomaten',
    'animierte Zahlenänderung',
    'Ziffern scrollen nach oben',
    'Animation für Nutzungszähler',
  ],
  performanceNote:
    'Jede Ziffernspalte bewegt sich mit einer transform-Animation auf dem Compositor. Die Kosten wachsen mit der Zahl der Ziffern, die sich ändern, und die ist klein. Viele große Zähler nicht gleichzeitig animieren.',
  interactionLabel: 'Datenaktualisierung',
  trigger: 'Ein Zahlenwert ändert sich',
  techniques: ['Ziffernspalten', 'Senkrecht verschobener Ziffernstreifen', 'Gestaffelte Animation', 'Ziffernpositionen mit festen Keys'],
  parameters: {
    duration: { label: 'Rolldauer', description: 'Wie lange jede Ziffer braucht, um zu ihrem neuen Wert zu rollen.' },
    stagger: { label: 'Staffelung der Ziffern', description: 'Verzögerung zwischen benachbarten Ziffern; bei 0 rollen alle Ziffern gemeinsam.' },
    staggerFrom: {
      label: 'Reihenfolge der Staffelung',
      description: 'Welche Ziffer zuerst startet; üblich ist der Start bei der niederwertigsten Ziffer (rechts).',
      options: { last: 'Von rechts nach links', first: 'Von links nach rechts' },
    },
    easing: { label: 'Easing', description: 'Beschleunigungskurve jeder rollenden Ziffer.' },
    direction: {
      label: 'Richtung',
      description: 'Ziffern rollen bei einem Anstieg nach oben und bei einem Rückgang nach unten oder immer in eine feste Richtung.',
      options: { 'by-change': 'Der Änderung folgen', 'always-up': 'Immer nach oben', 'always-down': 'Immer nach unten' },
    },
    fadeEdges: { label: 'Ränder ausblenden', description: 'Blendet Ziffern am oberen und unteren Rand jeder Spalte sanft aus.' },
  },
  presets: {
    balanced: { name: 'Ausgewogen' },
    snappy: { name: 'Zackig', description: 'Kurzes, fast gleichzeitiges Rollen für Live-Zähler.' },
    cascade: { name: 'Kaskade', description: 'Eine sichtbare Welle von der letzten zur ersten Ziffer.' },
    slot: { name: 'Spielautomat', description: 'Von links nach rechts mit leichtem Überschwingen.' },
  },
  comparison: {
    baselineLabel: 'Sofortige Aktualisierung',
    enhancedLabel: 'Odometer',
    description: 'Die einfache Variante ersetzt den Text in einem einzigen Frame, sodass eine Änderung leicht zu übersehen ist und ihre Richtung nicht sichtbar wird.',
  },
  instruction: 'Füge mit den Buttons einen Batch mit Anfragen hinzu oder entferne einen und beobachte, wie die Ziffern rollen.',
  related: {
    'icon-crossfade': 'Ein weiterer kleiner Übergang bei Wertänderungen, zwischen zwei Icons statt zwischen Ziffern.',
    'text-scramble': 'Ein textbasierter Übergang, der Zeichen ebenfalls Position für Position aufdeckt.',
    'confirmation-pulse': 'Wird oft mit einem Zähler kombiniert, um zu bestätigen, dass ein Wert aktualisiert wurde.',
    'doherty-threshold': 'Sofortige visuelle Rückmeldung bei Datenänderungen unterstützt den Eindruck eines reaktionsschnellen Systems.',
  },
})
