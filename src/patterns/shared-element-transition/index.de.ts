import { definePatternTranslation } from '@/registry/localize'

export default definePatternTranslation({
  aliases: ['Übergang mit gemeinsamem Element', 'Hero-Animation', 'Morph-Übergang', 'Aufklappende Karte', 'Übergang von Karte zu Detailansicht'],
  shortDescription: 'Ein kompaktes Element weitet sich zu seiner Detailansicht aus: Man sieht ein Objekt, das sich verändert, statt zweier Bildschirme, die wechseln.',
  description:
    'Dasselbe visuelle Element (ein Bild, ein Titel, ein Container) existiert in der kompakten wie in der erweiterten Ansicht. Position und Größe werden in beiden Zuständen gemessen und dazwischen animiert, was die visuelle Kontinuität wahrt. Meist wird das mit der FLIP-Technik oder der View Transitions API umgesetzt.',
  tags: ['Gemeinsames Element', 'FLIP', 'Hero', 'Morph', 'Aufklappen', 'Detailansicht', 'Kontinuität', 'Layout-Animation', 'View Transitions'],
  searchKeywords: [
    'Karte zu einer Seite aufklappen',
    'aufklappende Karte',
    'Hero-Animation',
    'Morph-Übergang',
    'FLIP',
    'Übergang von Karte zu Detailseite',
    'Vorschaubild zum vollen Bild',
    'Listeneintrag zum Inspektor',
    'Bild zoomt in die Detailansicht',
    'view-transition-name',
  ],
  performanceNote:
    'Nur transform und opacity werden animiert, daher läuft die Bewegung auf dem Compositor. Kosten entstehen durch das Messen des Layouts (getBoundingClientRect) vor und nach der Änderung und durch das Skalieren großer Bilder.',
  interactionLabel: 'Zustandswechsel',
  trigger: 'Auswählen eines kompakten Elements (Klick, Tippen oder Enter) und Schließen der Detailansicht',
  techniques: ['FLIP (First, Last, Invert, Play)', 'Zuordnung gemeinsamer Elemente', 'Layout-Animation', 'Gestaffeltes Einblenden des Inhalts', 'View Transitions API'],
  parameters: {
    example: {
      label: 'Beispiel',
      description: 'Welches kompakte Element sich ausdehnt und was daraus wird.',
      options: { card: 'Karte → Seite', thumbnail: 'Vorschaubild → Bild', list: 'Liste → Inspektor' },
    },
    duration: { label: 'Dauer', description: 'Dauer des Aufklappens und Zuklappens.' },
    easing: { label: 'Easing', description: 'Zeitkurve der gemeinsamen Elemente.' },
    staggerContent: { label: 'Detailinhalt staffeln', description: 'Blendet den übrigen Detailinhalt nacheinander ein, sobald die gemeinsamen Elemente angekommen sind.' },
  },
  presets: {
    balanced: { name: 'Ausgewogen' },
    snappy: { name: 'Zackig', description: 'Kurz und entschieden, für häufige Navigation.' },
    smooth: { name: 'Sanft', description: 'Langsamer und weicher, damit der Zusammenhang leicht zu verfolgen ist.' },
    expressive: { name: 'Ausdrucksstark' },
  },
  comparison: {
    baselineLabel: 'Standard-Überblendung',
    enhancedLabel: 'Gemeinsames Element',
    description:
      'Ein Standardübergang blendet die ganze Detailansicht ein, sodass kein Element die beiden Zustände sichtbar verbindet. Die Variante mit gemeinsamem Element bewegt Bild und Titel von dort, wo sie waren.',
  },
  instruction: 'Wähle einen Eintrag aus, um ihn aufzuklappen, und schließe ihn wieder (Button oder Esc).',
  related: {
    'origin-aware-menu': 'Verankert einen Übergang ebenfalls an dem Element, das ihn ausgelöst hat.',
    'list-item-removal': 'Eine weitere Layout-Animation auf FLIP-Basis, bei der die Nachbarn weich nachrücken.',
    'staged-focus': 'Oft kombiniert: Die erweiterte Ansicht dimmt den Rest der Oberfläche und bündelt die Aufmerksamkeit.',
    'skeleton-to-content': 'Detailinhalt wird häufig erst geladen, nachdem das gemeinsame Element angekommen ist.',
    'mask-reveal': 'Eine andere Möglichkeit, den erweiterten Inhalt während des Übergangs aufzudecken.',
    'master-detail': 'Öffnet eine Detailansicht aus einer Liste, wobei die Kontinuität zwischen beiden Ansichten zählt.',
  },
})
