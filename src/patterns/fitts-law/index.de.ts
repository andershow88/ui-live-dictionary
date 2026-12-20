import { definePatternTranslation } from '@/registry/localize'

export default definePatternTranslation({
  aliases: ['Fitts’ Gesetz', 'Fitts-Gesetz', 'Gesetz von Fitts'],
  shortDescription: 'Die Zeigezeit wächst mit der Entfernung und sinkt mit der Zielgröße – miss es selbst nach.',
  description:
    'Fitts’ Gesetz modelliert die Zeit, die das Bewegen eines Zeigers zu einem Ziel dauert, als lineare Funktion des Schwierigkeitsindex log₂(1 + D/W), wobei D der Abstand und W die Zielbreite ist. In diesem interaktiven Experiment tippst du Ziele mit einstellbarer Größe und einstellbarem Abstand an und vergleichst deine eigenen Ergebnisse; es ist illustrativ, keine validierte Messung.',
  tags: ['Fitts', 'Zeigen', 'Zielgröße', 'HCI', 'Bewegungszeit', 'Schwierigkeitsindex', 'Durchsatz', 'UX-Gesetz'],
  searchKeywords: [
    'Fitts',
    'Fitts’ Gesetz',
    'Zielgröße',
    'Größe von Klickzielen',
    'wie groß sollte ein Button sein',
    'Abstand zum Ziel',
    'Zeit bis zum Klick',
    'Zeigegeschwindigkeit',
    'kleine Klickziele',
    'Schwierigkeitsindex',
  ],
  performanceNote: 'Nur eine Handvoll Pointer-Events pro Versuch und ein kleines SVG-Diagramm; im Leerlauf läuft keine Animationsschleife.',
  interactionLabel: 'Interaktives Experiment',
  trigger: 'Klicke so schnell und genau wie möglich abwechselnd auf die Ziele',
  techniques: ['Reziproke Tapping-Aufgabe', 'Schwierigkeitsindex', 'Lineare Regression', 'Durchsatz', 'Vergleich nebeneinander'],
  parameters: {
    targetWidth: { label: 'Zielbreite (W)', description: 'Breite jedes Zielbalkens in Bewegungsrichtung.' },
    distance: { label: 'Abstand (D)', description: 'Abstand von Mitte zu Mitte zwischen den beiden Zielen (wird automatisch verringert, wenn die Vorschau zu schmal ist).' },
    trials: { label: 'Versuche pro Durchlauf', description: 'Anzahl der Zielklicks, die in einem Durchlauf aufgezeichnet werden.' },
    protocol: {
      label: 'Protokoll',
      description: 'Einzeln: Breite und Abstand von oben verwenden. 2 × 2-Matrix: große/kleine Ziele bei nahem/weitem Abstand nacheinander durchlaufen.',
      options: { single: 'Einzeln', matrix: '2 × 2-Matrix' },
    },
    showMarks: { label: 'Klickpunkte anzeigen', description: 'Zeichnet einen Punkt an jede Stelle, an der ein Klick gelandet ist (blau = Treffer, rot = Fehlklick).' },
  },
  presets: {
    'large-near': { name: 'Groß und nah', description: 'Große Ziele nah beieinander: geringe Schwierigkeit.' },
    balanced: { name: 'Ausgewogen' },
    'small-far': { name: 'Klein und weit', description: 'Kleine, weit entfernte Ziele: hohe Schwierigkeit.' },
    matrix: { name: '2 × 2-Matrix', description: 'Groß/klein × nah/weit, nacheinander durchlaufen.' },
  },
  comparison: {
    baselineLabel: 'Kleines, weit entferntes Ziel',
    enhancedLabel: 'Großes, nahes Ziel',
    description:
      'Die linke Seite verkleinert das Ziel auf ein Drittel seiner Breite und rückt es 1,5-mal so weit weg; die rechte Seite verwendet die eingestellte Breite und den eingestellten Abstand. Auf beiden Seiten läuft derselbe geskriptete Zeiger.',
  },
  instruction: 'Klicke zum Start auf den hervorgehobenen Balken und dann so schnell und genau wie möglich abwechselnd auf die beiden Balken.',
  related: {
    'magnetic-button': 'Magnetische Anziehung vergrößert effektiv den Einzugsbereich eines Ziels – eine Möglichkeit, den Schwierigkeitsindex zu senken.',
    'hick-hyman-law': 'Das Gegenstück für die Entscheidungszeit: Fitts modelliert, wie lange das Zeigen dauert, Hick-Hyman, wie lange das Auswählen dauert.',
    'hover-feedback': 'Hover- und Fokuszustände bestätigen vor dem Klick, dass der Zeiger auf dem Ziel ist.',
    'swipe-actions': 'Gesten als Abkürzung, die präzises Zeigen auf kleine Bedienelemente vermeiden.',
    'sticky-navigation': 'Bedienelemente, die an einem Bildschirmrand bleiben oder immer erreichbar sind, verkürzen den Bewegungsweg.',
  },
})
