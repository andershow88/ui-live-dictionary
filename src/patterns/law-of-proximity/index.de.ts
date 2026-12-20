import { definePatternTranslation } from '@/registry/localize'

export default definePatternTranslation({
  aliases: ['Gesetz der Nähe', 'Gestaltgesetz der Nähe'],
  shortDescription: 'Objekte, die nahe beieinander liegen, werden tendenziell als Gruppe wahrgenommen: Zeige mit Abständen, was zusammengehört.',
  description:
    'Das Gesetz der Nähe, eines der Gestaltgesetze zur Gruppierung, besagt, dass Objekte, die nahe beieinander liegen, tendenziell zu einer Gruppe zusammengefasst werden. In diesem Experiment bewegt ein Schieberegler ein Formular von gleichmäßigen zu gruppierten Abständen, bei denen Beschriftungen näher an ihren Feldern stehen und zusammengehörige Felder näher beieinander liegen als an fremden. Es veranschaulicht das Prinzip; es misst es nicht.',
  tags: ['Nähe', 'Gestaltpsychologie', 'Gruppierung', 'Abstände', 'Formularlayout', 'Weißraum', 'UX-Gesetz'],
  searchKeywords: [
    'zusammengehörige Formularfelder durch Abstände gruppieren',
    'Abstand zwischen Beschriftung und Eingabefeld',
    'Weißraum zur Gruppierung',
    'Gruppierung nach Gestaltgesetzen',
    'Gruppierung im Layout von Einstellungen',
    'welche Beschriftung gehört zu welchem Feld',
  ],
  performanceNote: 'Nur die Abstände in einem kleinen Formular ändern sich, während der Schieberegler bewegt wird; in Ruhe läuft keine Animation.',
  interactionLabel: 'Interaktives Experiment',
  trigger: 'Ziehe den Schieberegler von gleichmäßigen zu gruppierten Abständen',
  techniques: ['Abstandsskala', 'Visuelle Gruppierung', 'Nähe von Beschriftung und Feld', 'Schieberegler (APG)'],
  parameters: {
    grouping: { label: 'Gruppierung', description: 'Startposition des Schiebereglers: 0 sind gleichmäßige Abstände, 100 ist vollständig gruppiert.' },
    uniformGap: { label: 'Einheitlicher Abstand', description: 'Der eine Abstand, der bei 0 % Gruppierung überall gilt.' },
    highlight: { label: 'Gruppen hervorheben', description: 'Umrandet die Gruppen, die durch die Abstände entstehen.' },
  },
  presets: {
    grouped: { name: 'Gruppiert' },
    uniform: { name: 'Gleichmäßig' },
    halfway: { name: 'Halbe Strecke' },
    airy: { name: 'Luftig gleichmäßig' },
  },
  comparison: {
    baselineLabel: 'Gleichmäßige Abstände',
    enhancedLabel: 'Nach Nähe gruppiert',
    description: 'Das linke Formular verwendet überall denselben Abstand; das rechte lässt sich mit dem Schieberegler zu gruppierten Abständen bewegen.',
  },
  instruction: 'Ziehe den Schieberegler (oder nutze die Pfeiltasten), um das Formular von gleichmäßigen zu gruppierten Abständen zu bewegen.',
  related: {
    chunking: 'Aus derselben Gruppe: Inhalte in sinnvolle Einheiten gliedern.',
    'von-restorff-effect': 'Aus derselben Gruppe: ein weiteres Prinzip dazu, wie visuelle Unterschiede die Aufmerksamkeit lenken.',
    'sliding-indicator': 'Bewegt ebenfalls eine visuelle Markierung entlang eines Bedienelements; hier steuert der Schieberegler die Abstände.',
    'hick-hyman-law': 'Optionen zu gruppieren ist ebenfalls ein Weg, viele Wahlmöglichkeiten leichter überblickbar zu machen.',
  },
})
