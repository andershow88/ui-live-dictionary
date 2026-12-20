import type { DocsTranslation } from '@/registry/localize'
import type { ProximityConfig } from './index'

const documentation: DocsTranslation<ProximityConfig>['documentation'] = {
  overview: {
    whatItIs:
      'Das Gesetz der Nähe besagt, dass Objekte, die nahe beieinander liegen, tendenziell zu einer Gruppe zusammengefasst werden. Laws of UX zählt es zu den Gestaltgesetzen zur Gruppierung und hält fest, dass Nähe hilft, eine Beziehung zu benachbarten Objekten herzustellen, und Nutzern hilft, Informationen schneller zu verstehen und zu ordnen.',
    howItWorks:
      'Ein kleines Lieferformular erscheint mit drei Arten von Abständen: zwischen einer Beschriftung und ihrem Feld, zwischen Feldern derselben Gruppe und zwischen Gruppen. Bei 0 % Gruppierung sind alle drei gleich, daher ist die Gruppierung mehrdeutig. Bewegt man den Schieberegler in Richtung 100 %, werden die ersten beiden kleiner und der dritte größer, sodass sich die Felder als drei Gruppen lesen (Name, Adresse, Kontakt). Die Gruppen, die durch die Abstände entstehen, lassen sich umranden. Dies ist eine Veranschaulichung; sie misst nicht, wie Menschen es wahrnehmen.',
    trigger: 'Ziehen des Schiebereglers oder Bedienen per Tastatur.',
    whyUseful:
      'Abstände sind eines der günstigsten Mittel, Struktur zu zeigen. Die Demo macht den Zusammenhang sichtbar: Der relative Abstand, nicht die absolute Größe, zeigt, was zusammengehört.',
    userExperience:
      'Bei gleichen Abständen ist unklar, ob eine Beschriftung zum Feld darüber oder darunter gehört. Mit gruppierten Abständen gehört jede Beschriftung erkennbar zu ihrem eigenen Feld, und zusammengehörige Felder bilden Gruppen.',
    commonlyUsed: ['Formularlayouts', 'Einstellungsseiten', 'Karten und Listeneinträge', 'Navigationsgruppen', 'Dashboards'],
  },
  technical: {
    animationProperties: ['gap (ändert sich mit dem Wert des Schiebereglers)'],
    implementationTechniques: [
      'Eine Abstandsskala mit drei Rollen: Beschriftung zu Feld (klein), Element zu Element innerhalb einer Gruppe (mittel), Gruppe zu Gruppe (groß)',
      'Abstände, interpoliert aus dem Wert des Schiebereglers; die Anzeige zeigt die tatsächlichen Pixelwerte',
      'Gruppen-Container als echte DOM-Elemente, sodass dieselbe Struktur, wo passend, die Semantik von fieldset und legend tragen kann',
      'role="slider" mit aria-valuenow, aria-valuetext und der Tastaturbedienung nach APG (Pfeiltasten, Pos1, Ende, Bild auf/ab)',
    ],
    suggestedTiming: 'Der Schieberegler wird direkt bedient; jede automatische Änderung sollte 1 – 2 s mit ease-in-out dauern.',
    suggestedEasing: 'ease-in-out für die automatische Vorführung.',
    performance: ['Geänderte Abstände lösen ein neues Layout eines kleinen Formulars aus; das auf großen Seiten nicht pro Frame tun. In der Produktion die Abstände statisch wählen.'],
    accessibility: [
      'Visuelle Gruppierung allein genügt für assistive Technologien nicht: Für echte zusammengehörige Gruppen fieldset und legend verwenden (oder role="group" mit einer Beschriftung).',
      'Beschriftung und Feld unabhängig von den Abständen programmatisch verknüpft halten (for/id).',
      'Der Schieberegler verwendet role="slider" mit Tastaturbedienung; er ist ein Bedienelement der Demo, kein Teil eines Formulars.',
      'Die Demo gibt keine Garantie für Konformität.',
    ],
  },
  bestPractices: {
    whenToUse: ['Formulare und Einstellungen mit mehreren zusammengehörigen Feldern', 'Jedes Layout, in dem Elemente zu verschiedenen Gruppen gehören', 'Rahmen und Kästen durch Weißraum ersetzen'],
    whenNotToUse: [
      'Wenn die Beziehung nicht der entspricht, die die Abstände nahelegen: Nähe lässt nicht zusammengehörige Elemente zusammengehörig wirken',
      'Als einziger Hinweis auf Gruppierung für Inhalte, die auch ohne Sehen verstanden werden müssen',
    ],
    recommendedBehavior: [
      'Beschriftungen näher an ihrem eigenen Feld halten als an benachbarten',
      'Den Abstand zwischen Gruppen deutlich größer machen als den Abstand innerhalb einer Gruppe',
      'Eine einheitliche Abstandsskala verwenden',
      'Zusammengehörigen Bedienelementen echte Gruppensemantik geben',
    ],
    commonMistakes: [
      'Überall gleiche Abstände, sodass Beschriftungen zwischen zwei Feldern schweben',
      'Eine Beschriftung, die näher am vorherigen Feld steht als am eigenen',
      'Abstände innerhalb einer Gruppe, die fast so groß sind wie die zwischen Gruppen',
      'Sich auf Weißraum verlassen, wenn assistive Technologien den Inhalt in einer anderen Reihenfolge wiedergeben',
    ],
    mobile: ['Auf kleinen Bildschirmen das relative Verhältnis beibehalten (Beschriftung am nächsten an ihrem Feld, Gruppen deutlich getrennt), auch wenn die absoluten Abstände schrumpfen.'],
    reducedMotion:
      'Der Schieberegler wird direkt bedient, und die automatische Änderung entfällt bei reduzierter Bewegung: Das Layout springt zum Zielwert, statt sich animiert zu ändern.',
  },
  useCases: [
    { context: 'Checkout', example: 'Felder für Name, Adresse und Zahlung in drei visuell getrennten Gruppen.' },
    { context: 'Einstellungen', example: 'Zusammengehörige Schalter dicht beieinander, mit einem größeren Abstand vor dem nächsten Abschnitt.' },
    { context: 'Karten', example: 'Ein Titel, seine Beschreibung und seine Aktion, gruppiert gegenüber benachbarten Karten.' },
  ],
  interpretationNote:
    'Die Beschreibung folgt der Seite von Laws of UX zum Gesetz der Nähe. Die Pixelabstände in der Demo sind zur besseren Lesbarkeit gewählte, illustrative Werte und keine empfohlenen Standards.',
}

function implementation(config: ProximityConfig): ReturnType<DocsTranslation<ProximityConfig>['implementation']> {
  return {
    css: {
      explanation: `Drei Rollen für Abstände. Gleichmäßige Abstände verwenden einen einzigen Abstand (${config.uniformGap} px); gruppierte Abstände machen den Abstand zwischen Gruppen deutlich größer.`,
    },
    react: { explanation: 'Gruppensemantik mit fieldset/legend plus Rollen für Abstände, gesteuert über CSS Custom Properties.' },
  }
}

function prompt(config: ProximityConfig): string {
  return `Baue in React und TypeScript eine Veranschaulichung des Gesetzes der Nähe (Objekte, die nahe beieinander liegen, werden tendenziell zu einer Gruppe zusammengefasst, wie Laws of UX es beschreibt).

Inhalt: ein Lieferformular mit drei Gruppen: Name (Vorname, Nachname), Lieferadresse (Straße, Ort), Kontakt (E-Mail). Ein Schieberegler mit dem Namen „Abstände“ (role="slider", Pfeiltasten, Pos1/Ende, Bild auf/ab, aria-valuetext) bewegt das Formular zwischen 0 % (gleichmäßig: jeder Abstand, auch zwischen Beschriftung und Feld, beträgt ${config.uniformGap} px) und 100 % (gruppiert: Beschriftung zu Feld 3 px, Feld zu Feld innerhalb einer Gruppe 10 px, Gruppe zu Gruppe 34 px). Beginne bei ${config.grouping} %.

Zeige eine Anzeige der drei Abstände in px und einen Satz, der erklärt, was die Abstände beim aktuellen Wert vermitteln. ${config.highlight ? 'Umrande die wahrgenommenen Gruppen mit gestrichelten Rahmen und Namensschildern, die mit zunehmender Gruppierung einblenden, und biete einen Schalter, um die Umrandungen auszuschalten.' : 'Umrande die Gruppen nicht.'}

Halte Beschriftung und Feld über for/id verknüpft; verwende fieldset und legend für echte Gruppen. Behaupte keine Messwerte oder Studienergebnisse; sage, dass es eine Veranschaulichung ist. Überspringe bei prefers-reduced-motion die automatische Animation. Verwende Design-Tokens, einen sichtbaren Fokus und Zielflächen von mindestens 24 px.`
}

export { documentation, implementation, prompt }
