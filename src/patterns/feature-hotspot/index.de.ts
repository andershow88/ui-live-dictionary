import { definePatternTranslation } from '@/registry/localize'

export default definePatternTranslation({
  aliases: ['Funktions-Hotspot', 'Signalpunkt', 'Pulsierender Punkt', 'Hinweis auf neue Funktion', 'Neu-Markierung'],
  shortDescription: 'Ein pulsierender Signalpunkt an einem neuen Bedienelement öffnet eine kurze Erklärung und verschwindet danach endgültig.',
  description:
    'Ein kleiner Signalpunkt sitzt an der Ecke eines neuen Buttons der Symbolleiste, pulsiert eine begrenzte Anzahl von Malen und bleibt dann als ruhiger Punkt stehen. Das Aktivieren des Signalpunkts oder des Buttons öffnet ein kompaktes Popover, das die Funktion erklärt; „Verstanden“ entfernt den Signalpunkt dauerhaft. Es wird immer nur ein Hotspot gleichzeitig gezeigt.',
  tags: ['Onboarding', 'Signalpunkt', 'Hotspot', 'Pulsieren', 'neue Funktion', 'Popover', 'Entdecken', 'Aufmerksamkeit'],
  searchKeywords: [
    'pulsierender Punkt an neuer Funktion',
    'Signalpunkt für neue Funktion',
    'neuen Button hervorheben',
    'Hinweis auf Neuigkeiten',
    'Tooltip für neue Funktion mit Verstanden',
    'begrenztes Pulsieren für Aufmerksamkeit',
  ],
  performanceNote:
    'Das Pulsieren animiert transform und opacity eines einzigen kleinen Elements und läuft eine feste Anzahl von Malen; danach läuft keine Animation mehr.',
  interactionLabel: 'Feedback',
  trigger: 'Aktivieren des Signalpunkts oder des Buttons der Funktion; „Verstanden“ oder Esc zum Schließen',
  techniques: [
    'Begrenzte Puls-Animation',
    'Signalpunkt als Button mit zugänglichem Namen',
    'Verankertes Popover mit Fokusverwaltung',
    'Gesehen-Flag, damit der Signalpunkt nie zurückkehrt',
    'Statischer Ring bei reduzierter Bewegung',
  ],
  parameters: {
    pulses: { label: 'Anzahl der Pulse', description: 'Wie oft der Signalpunkt pulsiert, bevor er als ruhiger Punkt stehen bleibt.' },
    pulseMs: { label: 'Pulsdauer', description: 'Dauer eines einzelnen Pulses.' },
    beaconSize: { label: 'Größe des Signalpunkts', description: 'Durchmesser des sichtbaren Punkts; die Zielfläche bleibt 24 px groß.' },
  },
  presets: {
    subtle: { name: 'Dezent', description: 'Zwei schnelle Pulse, kleiner Punkt.' },
    balanced: { name: 'Ausgewogen' },
    attentive: { name: 'Aufmerksam', description: 'Mehr Pulse mit einem größeren Punkt.' },
  },
  comparison: {
    baselineLabel: 'Nur ein Badge „NEU“',
    enhancedLabel: 'Funktions-Hotspot',
    description: 'Ein Badge sagt, dass etwas neu ist; der Hotspot erklärt es außerdem, einmalig, und tritt dann in den Hintergrund.',
  },
  instruction: 'Klicke auf den pulsierenden Signalpunkt (oder den Button „Auto-Ausrichten“) und drücke dann „Verstanden“.',
  related: {
    'product-tour': 'Eine umfassendere geführte Einführung; der Hotspot ist die leichtgewichtige Alternative für eine einzelne Funktion.',
    'onboarding-checklist': 'Eine weitere Onboarding-Hilfe; Hotspots stellen Bedienelemente vor, während die Checkliste Einrichtungsaufgaben verfolgt.',
    'confirmation-pulse': 'Ebenfalls ein kurzes Pulsieren als Signal, mit begrenzter Dauer.',
    'hover-feedback': 'Beide geben Feedback an einem Bedienelement; die Erklärung des Hotspots öffnet sich beim Aktivieren, nie allein beim Hovern.',
    popover: 'Das allgemeine Pattern hinter dem Panel, das der Signalpunkt öffnet: Inhalt, der an seinem Auslöser verankert ist.',
  },
})
