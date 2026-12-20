import { definePatternTranslation } from '@/registry/localize'

export default definePatternTranslation({
  aliases: ['Gezeichnetes Häkchen', 'Animiertes Häkchen', 'Erfolgs-Häkchen', 'Häkchen zeichnen', 'Häkchen als SVG-Strich'],
  shortDescription: 'Ein Kreis und ein Häkchen, Strich für Strich per SVG-Dash-Animation gezeichnet, um einen Erfolg zu bestätigen.',
  description:
    'Zuerst wird der Umriss eines Kreises gezeichnet, dann das Häkchen darin, indem stroke-dashoffset auf Pfaden animiert wird, deren Strichlänge der vollen Pfadlänge entspricht. Der Kontext (Titel, Betrag, Beleg) wird eingeblendet, sobald das Zeichen vollständig ist. Die Abfolge ist eine reine Funktion der Zeit und lässt sich daher vor- und zurückspulen.',
  tags: ['Häkchen', 'Erfolg', 'SVG', 'Strich', 'Strichzeichnung', 'dashoffset', 'Bestätigung', 'Zahlung'],
  searchKeywords: [
    'Häkchen',
    'Erfolgsanimation',
    'SVG-Strich',
    'Linienzeichnung',
    'Haken zeichnen',
    'stroke-dashoffset-Animation',
    'Animation nach abgeschlossener Zahlung',
    'animiertes Häkchen',
  ],
  performanceNote:
    'Zwei kleine SVG-Pfade werden einmal animiert. stroke-dashoffset zeichnet nur das Icon neu, was bei einer einzelnen, kurzen, einmaligen Animation vernachlässigbar ist.',
  interactionLabel: 'Zustandsübergang',
  trigger: 'Ein Vorgang wird erfolgreich abgeschlossen (zum Beispiel eine Zahlung oder ein Export)',
  techniques: ['stroke-dasharray / stroke-dashoffset', 'Normalisierung per pathLength', 'Animationen in Abfolge', 'Zeitleiste als reine Funktion'],
  parameters: {
    drawDuration: { label: 'Zeichendauer', description: 'Zeit, die das Zeichnen des Kreises braucht; das Häkchen folgt proportional.' },
    strokeWidth: { label: 'Strichstärke', description: 'Linienstärke von Kreis und Häkchen.' },
    easing: { label: 'Easing', description: 'Die Easing-Kurve für jeden Strich.' },
    pop: { label: 'Pop zum Abschluss', description: 'Fügt eine kurze Vergrößerung hinzu, wenn das Häkchen fertig ist.' },
    tint: { label: 'Getönte Scheibe', description: 'Füllt den Kreis zum Abschluss mit einer sanften Erfolgsfarbe.' },
  },
  presets: {
    quick: { name: 'Schnell', description: 'Zügig, für häufige Bestätigungen.' },
    balanced: { name: 'Ausgewogen' },
    expressive: { name: 'Ausdrucksstark', description: 'Langsamer, mit federndem Ende.' },
    line: { name: 'Nur Linie' },
  },
  comparison: {
    baselineLabel: 'Statisches Icon',
    enhancedLabel: 'Gezeichneter Strich',
    description: 'Die einfache Variante zeigt ein fertiges Häkchen zusammen mit der Meldung; die animierte Variante zeichnet es nach und nach, bevor die Details erscheinen.',
  },
  instruction: 'Klicke auf „48,00 $ bezahlen“, um die Zahlung abzuschließen, oder ziehe die Wiedergabeleiste, um durch die Animation zu spulen.',
  related: {
    'confirmation-pulse': 'Eine leichtgewichtigere Bestätigung für kleine Aktionen.',
    'button-to-progress': 'Oft der Schritt vor einem Erfolgs-Häkchen: Ein Button wird zu einer Fortschrittsanzeige.',
    'press-and-hold': 'Endet in einem Erfolgszustand, der ein gezeichnetes Häkchen verwenden kann.',
    'icon-crossfade': 'Eine andere Art, ein Icon in ein Häkchen zu verwandeln.',
    'liquid-heart': 'Eine weitere SVG-basierte Erfolgsbestätigung, mit einer Füllung statt eines Strichs.',
    'onboarding-checklist': 'Einrichtungsaufgaben nacheinander abhaken, jede mit einem Abschlusszeichen.',
  },
})
