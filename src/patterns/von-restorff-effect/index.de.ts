import { definePatternTranslation } from '@/registry/localize'

export default definePatternTranslation({
  aliases: ['Von-Restorff-Effekt', 'Isolationseffekt'],
  shortDescription: 'Unter ähnlichen Elementen bleibt das abweichende am ehesten im Gedächtnis: sparsam einsetzen.',
  description:
    'Der Von-Restorff-Effekt, auch Isolationseffekt genannt, sagt voraus, dass aus einer Gruppe ähnlicher Elemente dasjenige am ehesten im Gedächtnis bleibt, das sich von den übrigen unterscheidet. In diesem Experiment wählst du, welcher Tarif hervorsticht, schaltest die Hervorhebung aus, übertreibst sie und prüfst sie in Graustufen. Es veranschaulicht das Prinzip; es misst es nicht.',
  tags: ['Von Restorff', 'Isolationseffekt', 'Hervorhebung', 'Visuelle Unterscheidung', 'Aufmerksamkeit', 'Preistabelle', 'UX-Gesetz'],
  searchKeywords: [
    'ein Element hervorstechen lassen',
    'empfohlenen Tarif hervorheben',
    'Hervorhebung in einer Preistabelle',
    'Isolationseffekt UX',
    'abweichendes Element bleibt im Gedächtnis',
    'nicht allein auf Farbe setzen',
  ],
  performanceNote: 'Drei Karten ändern Farben und Schatten mit einem kurzen Übergang; in Ruhe wird nichts animiert.',
  interactionLabel: 'Interaktives Experiment',
  trigger: 'Wähle, welcher Tarif hervorsticht, schalte die Hervorhebung um und vergleiche die Arten von Merkmalen',
  techniques: ['Visuelle Unterscheidung', 'Zwei unabhängige Merkmale', 'Prüfung in Graustufen', 'Zurückhaltung'],
  parameters: {
    highlighted: { label: 'Abweichender Tarif', description: 'Welcher Tarif visuell hervorgehoben wird.', options: { starter: 'Starter', pro: 'Pro', team: 'Team' } },
    cue: {
      label: 'Art des Merkmals',
      description: 'Welche Merkmale das abweichende Element kennzeichnen – oder jedes Element hervorheben, um die Übertreibung zu zeigen.',
      options: { both: 'Farbe + Badge', colour: 'Nur Farbe', all: 'Alles hervorgehoben' },
    },
    greyscale: { label: 'Graustufen-Vorschau', description: 'Entfernt die Farbe, um zu prüfen, dass die Hervorhebung nicht von ihr abhängt.' },
  },
  presets: {
    recommended: { name: 'Empfohlener Tarif' },
    'colour-only': { name: 'Nur Farbe', description: 'Nur Tönung und Rahmen: ohne Farbe schwächer.' },
    overused: { name: 'Übertrieben', description: 'Jeder Tarif ist hervorgehoben.' },
    greyscale: { name: 'Graustufen-Prüfung' },
  },
  comparison: {
    baselineLabel: 'Alle Elemente gleich',
    enhancedLabel: 'Ein Element abweichend',
    description: 'Links sehen alle drei Tarife gleich aus; rechts unterscheidet sich einer durch Farbe plus Badge.',
  },
  instruction: 'Wähle, welcher Tarif hervorsticht, schalte die Hervorhebung aus und wieder ein und probiere die Graustufen-Vorschau.',
  related: {
    'hick-hyman-law': 'Ein weiteres Prinzip zur Wahl zwischen Optionen: wie die Zahl der Möglichkeiten Entscheidungen prägt.',
    'staged-focus': 'Lenkt ebenfalls die Aufmerksamkeit auf ein Element, indem es das Aussehen der anderen verändert.',
    'goal-gradient-effect': 'Aus derselben Gruppe: ein weiteres UX-Prinzip, als Veranschaulichung dargestellt.',
    'law-of-proximity': 'Aus derselben Gruppe: ein weiteres visuelles Prinzip im Stil der Gestaltgesetze.',
  },
})
