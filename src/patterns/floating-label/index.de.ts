import { definePatternTranslation } from '@/registry/localize'

export default definePatternTranslation({
  aliases: ['Schwebende Beschriftung', 'Mitwandernde Feldbeschriftung', 'Animierte Feldbeschriftung'],
  shortDescription: 'Eine Feldbeschriftung, die im leeren Eingabefeld ruht und bei Fokus über den Wert wandert, sodass sie nie verschwindet.',
  description:
    'Die Beschriftung sitzt in einem leeren Textfeld, dort, wo sonst ein Platzhalter stünde. Erhält das Feld den Fokus oder enthält es einen Wert, wird die Beschriftung kleiner und wandert an den oberen Rand, wo sie sichtbar bleibt. Ein Platzhalter als einzige Beschriftung verschwindet dagegen, sobald man tippt.',
  tags: ['Floating Label', 'Float Label', 'Beschriftung', 'Textfeld', 'Eingabefeld', 'Platzhalter', 'Formular', 'Feld mit Rahmen', 'Gefülltes Feld'],
  searchKeywords: [
    'Beschriftung wandert beim Tippen nach oben',
    'Beschriftung im Eingabefeld wandert nach oben',
    'Platzhalter, der zur Beschriftung wird',
    'Textfeld-Beschriftung im Material-Stil',
    'animierte Feldbeschriftung bei Fokus',
    'Beschriftung über dem Wert nach dem Tippen',
  ],
  performanceNote: 'Nur die Beschriftung bewegt sich, per transform; das Eingabefeld und die Felder darum behalten Größe und Position.',
  interactionLabel: 'Zustandsübergang',
  trigger: 'Ein Textfeld fokussieren, hineintippen oder es leer lassen',
  techniques: ['Beschriftung über dem Eingabefeld positioniert', 'Schweben bei Fokus oder Wert', ':placeholder-shown mit leerem Platzhalter', 'Aussparung im Rahmen', 'Automatisches Ausfüllen mit :autofill'],
  parameters: {
    fieldStyle: {
      label: 'Feldstil',
      description: 'Felder mit Rahmen setzen die Beschriftung auf ihren Rahmen; gefüllte Felder verschieben sie an den oberen Rand im Feld.',
      options: { outlined: 'Mit Rahmen', filled: 'Gefüllt' },
    },
    duration: { label: 'Dauer', group: 'Timing', description: 'Wie lange die Beschriftung braucht, um zwischen Ruhelage und schwebender Position zu wechseln.' },
    easing: { label: 'Easing', group: 'Timing', description: 'Die Zeitkurve der Bewegung, in beide Richtungen gleich.' },
    floatedScale: { label: 'Größe beim Schweben', description: 'Größe der schwebenden Beschriftung im Verhältnis zur Ruhelage. Kleinere Beschriftungen sind schwerer zu lesen.' },
  },
  presets: {
    balanced: { name: 'Ausgewogen' },
    filled: { name: 'Gefüllt', description: 'Die Beschriftung wandert in einem getönten Feld an den oberen Rand.' },
    snappy: { name: 'Zackig' },
    smooth: { name: 'Sanft', description: 'Eine langsamere, weichere Bewegung.' },
    readable: { name: 'Gut lesbar', description: 'Eine größere schwebende Beschriftung, die leicht lesbar bleibt.' },
  },
  comparison: {
    baselineLabel: 'Platzhalter als Beschriftung',
    enhancedLabel: 'Floating Label',
    description:
      'Die einfache Variante benennt jedes Feld nur mit Platzhaltertext, der verschwindet, sobald man tippt; ausgefüllte Felder sagen dann nicht mehr, was sie enthalten. Das Floating Label weicht aus und bleibt sichtbar.',
  },
  instruction: 'Klicke in ein Feld und tippe. Lass ein Feld leer und geh weiter, dann kehrt seine Beschriftung zurück.',
  related: {
    'inline-validation': 'Fehler und Hinweise gehören unter ein Feld; so bleibt das Floating Label frei für den Namen des Felds.',
    'password-strength-meter': 'Ein weiteres Textfeld, dessen Rückmeldung sich beim Tippen aktualisiert.',
    'focus-visible': 'Das fokussierte Feld braucht zusätzlich zur wandernden Beschriftung eine deutliche Fokusanzeige.',
    'otp-input': 'Ein Textfeld, das seinen Zustand innerhalb des Eingabebereichs zeigt.',
  },
})
