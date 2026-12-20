import { definePatternTranslation } from '@/registry/localize'

export default definePatternTranslation({
  aliases: ['Live-Zeiger', 'Multiplayer-Zeiger', 'Präsenz-Zeiger', 'Zeiger der Mitwirkenden'],
  shortDescription: 'Beschriftete Zeiger anderer Personen gleiten über eine gemeinsame Arbeitsfläche und blenden aus, wenn sie inaktiv werden.',
  description:
    'Auf einem gemeinsamen Whiteboard kommt der Zeiger jeder mitwirkenden Person als eine Handvoll Positionsnachrichten pro Sekunde an, normalisiert auf die Arbeitsfläche. Der Empfänger interpoliert zwischen den Nachrichten, sodass der Zeiger gleitet statt zu springen, beschriftet ihn mit Name und Farbe, zeigt Präsenz-Avatare, umrandet die Notiz, die eine Person ausgewählt hat, und blendet Zeiger aus, die keine Updates mehr senden.',
  tags: ['Zusammenarbeit', 'Präsenz', 'Zeiger', 'Echtzeit', 'Interpolation', 'Multiplayer', 'Whiteboard', 'Avatare'],
  searchKeywords: [
    'Zeiger anderer Nutzer sehen',
    'Multiplayer-Zeiger auf einer Arbeitsfläche',
    'Zeiger der Mitwirkenden wie in Figma',
    'zeigen, wer online ist und wo',
    'flüssige Bewegung entfernter Zeiger',
    'Zeiger mit Namensschild der mitwirkenden Person',
    'Präsenz-Zeiger in Echtzeit',
  ],
  performanceNote:
    'Zeiger bewegen sich per transform und werden direkt ins DOM geschrieben; die Frame-Schleife läuft nur, solange ein Zeiger noch zur Ruhe kommt. Der Aufwand wächst mit der Zahl der Mitwirkenden und der Nachrichtenrate, daher das Senden drosseln.',
  interactionLabel: 'Zeiger-Interaktion',
  trigger: 'Positionsupdates anderer Personen, die über einen Echtzeitkanal eintreffen',
  techniques: ['Normalisierte Koordinaten', 'Gedrosselte Präsenz-Updates', 'Feder-Interpolation zwischen Messwerten', 'Ausblenden bei Inaktivität', 'Auswahl-Umrandungen in der Farbe der Person'],
  parameters: {
    updateInterval: { label: 'Update-Intervall', group: 'Netzwerk', description: 'Wie oft Positionsnachrichten eintreffen; ein längeres Intervall lässt rohe Zeiger stärker springen.' },
    interpolate: { label: 'Interpolation', group: 'Glättung', description: 'Zwischen den Nachrichten gleiten, statt zu jeder neuen Position zu springen.' },
    smoothing: { label: 'Glättung', group: 'Glättung', description: 'Zeitkonstante der Interpolation; höhere Werte glätten stärker, hinken aber weiter hinterher.' },
  },
  presets: {
    fast: { name: 'Schnelles Netzwerk', description: 'Häufige Updates, kaum Glättung nötig.' },
    typical: { name: 'Typisch' },
    slow: { name: 'Schlechte Verbindung', description: 'Seltene Updates, überbrückt durch stärkere Glättung.' },
    raw: { name: 'Rohe Messwerte', description: 'Keine Interpolation: Der Zeiger springt mit jeder Nachricht.' },
  },
  comparison: {
    baselineLabel: 'Rohe Positionen',
    enhancedLabel: 'Interpoliert',
    description: 'Ohne Interpolation springen entfernte Zeiger im Takt der eintreffenden Nachrichten; mit Interpolation gleiten sie.',
  },
  instruction: 'Bewege den Zeiger über das Board, um eine Sitzung zu starten, und beobachte die Zeiger der Mitwirkenden.',
  related: {
    'custom-cursor': 'Ersetzt den Zeiger ebenfalls durch einen federgetriebenen Verfolger; hier gehören die Zeiger anderen Personen.',
    'avatar-stack': 'Die Präsenz-Avatare oben sind eine Avatar-Gruppe.',
    'typing-indicator': 'Ein weiteres leichtgewichtiges Präsenzsignal in kollaborativen Produkten.',
    'pointer-spotlight': 'Übersetzt ebenfalls die Zeigerposition in eine visuelle Reaktion auf einer Fläche.',
  },
})
