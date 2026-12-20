import { definePatternTranslation } from '@/registry/localize'

export default definePatternTranslation({
  aliases: ['Hover-Zustand', 'Hover-Effekt', 'Hover-Gestaltung', 'Mouseover-Effekt', 'Interaktives Feedback', 'Gleitende Unterstreichung', 'Animierte Link-Unterstreichung'],
  shortDescription: 'Dezente Änderungen an Hintergrund, Erhebung, Skalierung, Rahmen, Farbe oder Unterstreichung, die zeigen, dass ein Element interaktiv ist.',
  description:
    'Ruht der Zeiger auf einem interaktiven Element, bestätigt eine kleine, schnelle visuelle Änderung, dass das Element ein Ziel ist und sich aktivieren lässt. Dieses Pattern vergleicht die gängigen Gestaltungen – Hintergrund, Erhebung, Skalierung, Rahmen und Farbe – an realistischen Bedienelementen, mit einstellbarem Timing und Easing. Bei Textlinks zeichnet eine gleitende Unterstreichung beim Hovern und bei Tastaturfokus eine Linie von links herein und lässt sie nach rechts wieder hinausgleiten.',
  tags: ['Hover', 'Feedback', 'Affordance', 'Übergang', 'Zustand', 'Button', 'Listenzeile', 'Karte', 'Erhebung', 'Unterstreichung', 'Link'],
  searchKeywords: [
    'Hover',
    'Hover-Zustand',
    'Hover-Effekt',
    'Mouseover',
    'Button-Hover',
    'Karte hebt sich beim Hovern',
    'Listenzeile hervorheben',
    'dezente Hover-Animation',
    'gleitende Unterstreichung',
    'animierte Link-Unterstreichung',
    'Link beim Hovern unterstreichen',
  ],
  performanceNote:
    'Änderungen an Hintergrund, Rahmen und Farbe zeichnen ein einzelnes Element neu (Repaint); Änderungen an transform kann der Compositor übernehmen. Übergänge auf eine kurze Liste von Eigenschaften beschränken statt auf „all“.',
  interactionLabel: 'Zeiger-Interaktion',
  trigger: 'Zeiger betritt und verlässt ein interaktives Element',
  techniques: ['CSS-Übergänge', 'Zustandsbasierte Gestaltung', 'Erhebung durch Schatten', 'Feedback per transform', 'Gleitende Unterstreichung mit transform-origin'],
  parameters: {
    treatment: {
      label: 'Hover-Gestaltung',
      description: 'Welche visuelle Eigenschaft sich ändert, während der Zeiger über einem Element ist. Die gleitende Unterstreichung gilt für Textlinks.',
      options: {
        background: 'Hintergrund',
        elevation: 'Erhebung',
        scale: 'Skalierung',
        border: 'Rahmen',
        color: 'Farbe',
        underline: 'Gleitende Unterstreichung',
        combined: 'Kombiniert',
      },
    },
    intensity: { label: 'Intensität', description: 'Skaliert die Stärke jeder Änderung (Stärke der Tönung, Tiefe des Schattens, Skalierung und Anheben, Dicke der Unterstreichung).' },
    duration: { label: 'Dauer', group: 'Timing', description: 'Wie lange der Übergang zwischen Ruhe und Hover dauert.' },
    easing: { label: 'Easing', group: 'Timing', description: 'Die Zeitkurve des Übergangs.' },
    pressFeedback: { label: 'Feedback beim Drücken', description: 'Verkleinert eine Zeile, eine Karte oder einen Button leicht, solange sie gedrückt werden.' },
  },
  presets: {
    subtle: { name: 'Dezent', description: 'Ruhige Tönung für dichte Listen und Tabellen.' },
    balanced: { name: 'Ausgewogen' },
    lifted: { name: 'Angehoben', description: 'Erhebung und leichtes Anheben für Karten.' },
    playful: { name: 'Verspielt', description: 'Skalierung mit leichtem Überschwingen.' },
    combined: { name: 'Kombiniert' },
  },
  comparison: {
    baselineLabel: 'Ohne Hover-Feedback',
    enhancedLabel: 'Mit Hover-Feedback',
    description: 'Ohne Feedback zeigt nichts an, welche Elemente interaktiv sind, bis sie angeklickt werden.',
  },
  instruction:
    'Bewege den Zeiger über die Zeilen, die Karte und die Buttons. Ändere die Gestaltung im Inspektor; „Gleitende Unterstreichung“ wechselt zu Textlinks.',
  related: {
    'magnetic-button': 'Erweitert Hover-Feedback um eine Bewegung, die auf die Nähe des Zeigers reagiert.',
    'pointer-spotlight': 'Eine Hover-Gestaltung, die der Zeigerposition innerhalb einer Fläche folgt.',
    'tilt-card': 'Ein reichhaltigerer Hover-Effekt für Karten, der sie perspektivisch dreht.',
    'custom-cursor': 'Verlagert das Hover-Feedback in einen Zeiger, der sich über interaktiven Elementen verändert.',
    tooltip: 'Eine kurze Beschriftung, die erscheint, wenn der Zeiger auf einem Bedienelement ruht oder es Tastaturfokus erhält.',
  },
})
