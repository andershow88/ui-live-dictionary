import { definePatternTranslation } from '@/registry/localize'

export default definePatternTranslation({
  aliases: ['Kurzinfo', 'QuickInfo', 'Mouseover-Text', 'Hover-Hinweis'],
  shortDescription: 'Eine kleine Beschriftung, die nach kurzer Verzögerung beim Hovern oder bei Tastaturfokus erscheint und als Beschreibung angesagt wird.',
  description:
    'Ein Tooltip ist eine kurze, nicht interaktive Beschriftung für ein Bedienelement, meist einen Icon-Button. Er erscheint nach einer Öffnungsverzögerung, wenn der Zeiger auf dem Element ruht, oder sofort bei Tastaturfokus; ist einer offen, zeigen benachbarte Elemente ihren ohne Verzögerung. Er bleibt offen, solange der Zeiger darauf ist, schließt mit Esc, und sein Text steht assistiven Technologien zur Verfügung, statt nur in einer visuellen Blase zu existieren.',
  tags: ['Tooltip', 'Hover', 'Fokus', 'Verzögerung', 'Verzögerung überspringen', 'Esc', 'Symbolleiste', 'Beschriftung'],
  searchKeywords: [
    'Beschriftung beim Hovern über ein Icon',
    'Tooltip erscheint mit Verzögerung',
    'Tooltip bei Tastaturfokus',
    'Hover-Hinweis für Icon-Buttons',
    'Tooltip erscheint beim nächsten Button sofort',
    'Tooltip verschwindet nicht, wenn die Maus darauf bewegt wird',
  ],
  performanceNote: 'Ein einziges Tooltip-Element wird für alle Bedienelemente wiederverwendet und per transform verschoben; Timer laufen nur, solange ein Zeiger auf einem Element ist.',
  interactionLabel: 'Zeiger-Interaktion',
  trigger: 'Zeiger ruht auf einem Bedienelement oder Tastaturfokus erreicht es',
  techniques: ['Öffnungsverzögerung', 'Zeitfenster ohne Verzögerung', 'Hoverbarer Inhalt', 'Schließen mit Esc', 'aria-describedby', 'Symbolleiste mit Roving Tabindex'],
  parameters: {
    openDelay: { label: 'Öffnungsverzögerung', description: 'Wie lange der Zeiger auf einem Bedienelement ruhen muss, bevor sein Tooltip erscheint.' },
    skipDelay: { label: 'Zeitfenster ohne Verzögerung', description: 'Nachdem ein Tooltip geschlossen wurde, zeigt das nächste Bedienelement seinen Tooltip so lange sofort an.' },
    closeDelay: { label: 'Schließverzögerung', description: 'Kurze Frist, in der der Zeiger vom Bedienelement auf den Tooltip wechseln kann.' },
    side: { label: 'Seite', description: 'Bevorzugte Seite des Bedienelements; ohne Platz klappt der Tooltip auf die andere Seite.', options: { bottom: 'Unten', top: 'Oben' } },
  },
  presets: {
    standard: { name: 'Standard' },
    quick: { name: 'Schnell', description: 'Kurze Verzögerungen für dichte Symbolleisten.' },
    patient: { name: 'Geduldig', description: 'Längere Verzögerung, längeres Zeitfenster ohne Verzögerung.' },
    above: { name: 'Oben' },
    instant: { name: 'Sofort', description: 'Keine Verzögerung: erscheint bei der ersten Berührung des Bedienelements.' },
  },
  comparison: {
    baselineLabel: 'title-Attribut (simuliert)',
    enhancedLabel: 'Barrierefreier Tooltip',
    description:
      'Die einfache Variante ahmt das native title-Attribut nach: eine lange Wartezeit, ein schlichter Kasten nahe dem Zeiger, eine neue Wartezeit für jedes Bedienelement und nichts bei Tastaturfokus. Echte title-Tooltips zeichnet der Browser selbst, daher sind die genaue Verzögerung und das Aussehen in der Demo nur illustrativ.',
  },
  instruction: 'Lass den Zeiger auf einem Button der Symbolleiste ruhen, wechsle zum Nachbarn, springe dann mit Tab in die Symbolleiste und drücke Esc.',
  related: {
    'hover-card': 'Das reichhaltigere, länger sichtbare Gegenstück: eine Vorschaukarte mit eigenen Öffnungs- und Schließverzögerungen.',
    popover: 'Das per Klick ausgelöste, interaktive Gegenstück zu einem Tooltip bei Hover oder Fokus.',
    'hover-feedback': 'Eine weitere Reaktion darauf, dass der Zeiger auf einem Bedienelement ruht, auf der Ebene des Elements selbst.',
    'sliding-indicator': 'Ein weiteres symbolleistenartiges Bedienelement mit Roving Focus und Navigation per Pfeiltasten.',
    'chart-tooltip': 'Ein Tooltip, der dem Zeiger über ein Diagramm folgt und am nächstgelegenen Datenpunkt einrastet.',
  },
})
