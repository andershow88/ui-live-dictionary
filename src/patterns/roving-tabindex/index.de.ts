import { definePatternTranslation } from '@/registry/localize'

export default definePatternTranslation({
  aliases: ['Wandernder Tabindex', 'Navigation mit Pfeiltasten', 'Tastaturnavigation in Symbolleisten'],
  shortDescription: 'Ein einziger Tab-Stopp für ein ganzes Widget: Pfeiltasten bewegen den Fokus zwischen den Elementen, Tab geht weiter.',
  description:
    'In einem zusammengesetzten Widget wie einer Symbolleiste hat nur ein Element tabindex="0", alle anderen haben tabindex="-1". Pfeiltasten bewegen den Fokus zwischen den Elementen und nehmen den tabindex mit, Pos1 und Ende springen an die Enden, und Tab verlässt das Widget. So bleibt die Tab-Reihenfolge kurz, ohne Tastaturnutzern ein Bedienelement vorzuenthalten.',
  tags: ['tabindex', 'Tastatur', 'Symbolleiste', 'Fokusmanagement', 'zusammengesetztes Widget', 'Pfeiltasten', 'aria'],
  searchKeywords: [
    'Pfeiltasten wechseln zwischen Buttons',
    'Tastaturnavigation in der Symbolleiste',
    'ein Tab-Stopp für eine Gruppe',
    'tabindex minus eins',
    'Fokus mit Pfeiltasten bewegen',
    'zu viele Tab-Stopps',
  ],
  performanceNote: 'Ein Tasten-Handler ändert zwei tabindex-Attribute und ruft focus() auf; nichts wird gemessen oder animiert.',
  interactionLabel: 'Tastatur-Interaktion',
  trigger: 'Pfeiltasten, Pos1 und Ende innerhalb des Widgets; Tab zum Betreten und Verlassen',
  techniques: ['Roving Tabindex', 'Tastaturmodell für zusammengesetzte Widgets', 'Programmatischer Fokus', 'toolbar-Rolle', 'aria-activedescendant (Alternative)'],
  parameters: {
    wrap: { label: 'Rundlauf', description: 'Ob die Pfeiltasten vom letzten Element zum ersten weitergehen und umgekehrt.' },
    homeEnd: { label: 'Pos1 und Ende', description: 'Ob Pos1 und Ende zum ersten und letzten Element springen.' },
  },
  presets: {
    full: { name: 'Vollständiges Tastaturmodell' },
    'no-wrap': { name: 'An den Enden anhalten', description: 'Die Pfeiltasten halten am ersten und letzten Button an.' },
    minimal: { name: 'Nur Pfeiltasten', description: 'Kein Rundlauf, kein Pos1 oder Ende.' },
  },
  comparison: {
    baselineLabel: 'Jeder Button ein Tab-Stopp',
    enhancedLabel: 'Roving Tabindex',
    description: 'Ohne die Technik fügt jeder Button einen Tab-Stopp hinzu; mit ihr ist die Symbolleiste ein einziger Stopp, und die Pfeiltasten erledigen den Rest.',
  },
  instruction: 'Klicke in das Titelfeld, drücke Tab, um in die Symbolleiste zu gelangen, und nutze dann die Pfeiltasten, Pos1 und Ende.',
  related: {
    'dropdown-menu': 'Menüs nutzen dasselbe Pfeiltastenmodell; der Fokus wandert zwischen den Menüeinträgen.',
    'sliding-indicator': 'Eine Tab-Liste nutzt Roving Focus und einen mitwandernden Auswahlindikator.',
    'skip-link': 'Ein weiterer Weg, den Tab-Pfad durch eine Seite zu verkürzen.',
    'focus-visible': 'Per Pfeiltasten bewegter Fokus braucht einen deutlich sichtbaren Indikator.',
    'tree-view': 'Ein größeres Widget auf Basis von Roving Focus, in dem Pfeil links und Pfeil rechts Elemente auch ein- und ausklappen.',
  },
})
