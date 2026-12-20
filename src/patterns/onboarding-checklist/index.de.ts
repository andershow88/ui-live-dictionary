import { definePatternTranslation } from '@/registry/localize'

export default definePatternTranslation({
  aliases: ['Onboarding-Checkliste', 'Einrichtungs-Checkliste', 'Erste-Schritte-Checkliste', 'Fortschrittskarte'],
  shortDescription: 'Eine Karte „Erste Schritte“ mit Fortschrittsring, gezeichneten Häkchen und einer klar hervorgehobenen nächsten Aufgabe.',
  description:
    'Eine kompakte Karte listet vier oder fünf Einrichtungsaufgaben mit einem Fortschrittsring und „2 von 5 erledigt“ auf. Das Erledigen einer Aufgabe zeichnet ihr Häkchen und lässt den Fortschritt weiterrücken, die nächste vorgeschlagene Aufgabe wird hervorgehoben, und wenn alles erledigt ist, klappt die Liste zu einem ruhigen Erfolgszustand zusammen, der sich ausblenden lässt.',
  tags: ['Onboarding', 'Checkliste', 'Fortschritt', 'Ring', 'Aufgaben', 'Erste Schritte', 'Goal-Gradient', 'Abschluss'],
  searchKeywords: [
    'Checkliste für die ersten Schritte',
    'Karte mit Einrichtungsfortschritt',
    'Onboarding-Aufgaben mit Fortschritt',
    'Animation, die ein Häkchen zeichnet',
    'Fortschrittsring für erledigte Aufgaben',
    'Erfolgskarte, die sich ausblenden lässt',
  ],
  performanceNote:
    'Nur stroke-dashoffset, Farbe und die Größen der Grid-Spuren ändern sich, in einer Liste von etwa fünf Zeilen. Es läuft keine Frame-Schleife; die Übergänge sind CSS.',
  interactionLabel: 'Zustandswechsel',
  trigger: 'Eine Aufgabe erledigen, die letzte Aufgabe erledigen und Ausblenden',
  techniques: [
    'Häkchen per SVG stroke-dashoffset',
    'Fortschrittsring aus erledigt / gesamt',
    'Hervorhebung der nächsten vorgeschlagenen Aufgabe',
    'Zusammenklappen mit grid-template-rows',
    'Höfliche Statusansage',
  ],
  parameters: {
    checkMs: { label: 'Häkchen zeichnen', description: 'Dauer der Strichanimation, die das Häkchen zeichnet.' },
    ringMs: { label: 'Ring-Fortschritt', description: 'Dauer der Änderung des Fortschrittsrings, wenn eine Aufgabe erledigt wird.' },
    successDelay: { label: 'Verzögerung bis zum Erfolg', description: 'Pause nach der letzten Aufgabe, bevor die Karte zum Erfolgszustand zusammenklappt.' },
  },
  presets: {
    snappy: { name: 'Zackig' },
    balanced: { name: 'Ausgewogen' },
    calm: { name: 'Ruhig', description: 'Langsamere Striche und eine längere Pause vor dem Abschluss.' },
  },
  comparison: {
    baselineLabel: 'Schlichte To-do-Liste',
    enhancedLabel: 'Onboarding-Checkliste',
    description: 'Eine Aufzählung vermittelt weder Fortschritt noch Reihenfolge; die Checkliste zeigt, wie weit der Nutzer ist und was als Nächstes zu tun ist.',
  },
  instruction: 'Klicke auf die offenen Aufgaben, um sie zu erledigen. Klicke auf eine erledigte Aufgabe, um sie rückgängig zu machen.',
  related: {
    'checkmark-draw': 'Die Häkchen nutzen dieselbe Technik zum Zeichnen von Strichen.',
    'confirmation-pulse': 'Eine weitere kleine Bestätigung, dass ein Schritt erledigt wurde.',
    'button-to-progress': 'Macht Fortschritt ebenfalls zu einer sichtbaren, animierten Anzeige.',
    'product-tour': 'Eine ergänzende Onboarding-Hilfe: Die Tour erklärt die Oberfläche, während die Checkliste die Einrichtung verfolgt.',
    'feature-hotspot': 'Eine leichtere Art, während des Onboardings auf eine einzelne Funktion hinzuweisen.',
    'goal-gradient-effect': 'Das Prinzip hinter dem Fortschrittsring: Die Tendenz, sich einem Ziel zu nähern, steigt, je näher es rückt.',
  },
})
