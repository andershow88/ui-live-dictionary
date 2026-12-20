import { definePatternTranslation } from '@/registry/localize'

export default definePatternTranslation({
  aliases: ['Bestätigungspuls', 'Erfolgspuls', 'Bestätigung mit Ring', 'Ring-Puls', 'Puls zur Bestätigung'],
  shortDescription: 'Ein kurzer Ring-Puls und ein leichtes Vergrößern, die eine erfolgreiche Aktion ohne zusätzlichen Text bestätigen.',
  description:
    'Nach einer erfolgreichen Aktion sendet das Bedienelement einen oder mehrere sich ausbreitende Ringe aus, die verblassen, und vergrößert sich kurz ein wenig, während sein Icon für einen Moment zu einem Häkchen wechselt. Die Bestätigung erfolgt durch Bewegung genau an der Stelle der Interaktion, sodass bei Aktionen mit geringer Tragweite wie Speichern, Kopieren oder Merken kein Toast und keine Meldung nötig ist.',
  tags: ['Puls', 'Bestätigung', 'Ripple', 'Ring', 'Erfolg', 'Feedback', 'Rückmeldung', 'Bewegung'],
  searchKeywords: [
    'Puls',
    'Erfolgspuls',
    'Bestätigung mit Ripple',
    'Button pulsiert nach Klick',
    'mit Animation bestätigen',
    'Feedback beim Kopieren',
    'Animation beim Speichern',
    'Ring-Animation beim Klick',
  ],
  performanceNote:
    'Eine Handvoll kurzer, einmaliger Animationen an einem einzigen Bedienelement. transform und opacity halten sie im Compositor; der box-shadow-Ring in dieser Demo ist klein und kurzlebig.',
  interactionLabel: 'Feedback',
  trigger: 'Erfolgreicher Abschluss einer Aktion wie Speichern, Kopieren oder Merken',
  techniques: ['Sich ausbreitender Ring', 'Kurzes Vergrößern', 'Gestaffelte Ringe', 'Icon-Wechsel zum Häkchen', 'Web Animations API'],
  parameters: {
    duration: { label: 'Dauer', description: 'Wie lange jeder Ring braucht, um sich auszubreiten und zu verblassen.' },
    spread: { label: 'Ausbreitung des Rings', description: 'Wie weit sich der Ring über den Rand des Buttons hinaus ausbreitet.' },
    rings: { label: 'Ringe', description: 'Anzahl der gestaffelten Ringe pro Bestätigung.' },
    bump: { label: 'Vergrößerung', description: 'Zusätzliche Skalierung, die der Button auf dem Höhepunkt der Bestätigung erreicht.' },
    tone: { label: 'Farbe', description: 'Die Farbe des Rings und des Häkchens.', options: { success: 'Erfolg', accent: 'Akzent', neutral: 'Neutral' } },
  },
  presets: {
    subtle: { name: 'Dezent', description: 'Ein schwacher Ring, kaum Vergrößerung.' },
    balanced: { name: 'Ausgewogen' },
    expressive: { name: 'Ausdrucksstark', description: 'Drei Ringe mit sichtbarer Vergrößerung.' },
    snappy: { name: 'Zackig' },
  },
  comparison: {
    baselineLabel: 'Ohne Bestätigung',
    enhancedLabel: 'Puls',
    description:
      'Die einfache Variante führt die Aktion stillschweigend aus, sodass niemand erkennen kann, ob sie funktioniert hat; die Variante mit Puls bestätigt sie genau an der Stelle der Interaktion.',
  },
  instruction: 'Klicke auf „Speichern“, „Link kopieren“ oder „Merken“.',
  related: {
    'checkmark-draw': 'Ein kräftigeres, gezeichnetes Erfolgszeichen für bedeutendere Abschlüsse.',
    'icon-crossfade': 'Der Wechsel des Icons zum Häkchen nutzt dieselbe Überblendtechnik.',
    'liquid-heart': 'Eine weitere Mikrointeraktion, die ein Like mit ausdrucksstarker Bewegung bestätigt.',
    'press-and-hold': 'Kann von einem Puls gefolgt werden, sobald das Halten abgeschlossen ist.',
    'toast-stack': 'Die schwerere Alternative, wenn die Bestätigung Text braucht.',
    'error-shake': 'Das Gegenstück für Fehler: ein kurzes Schütteln, wenn eine Aktion abgelehnt wird.',
  },
})
