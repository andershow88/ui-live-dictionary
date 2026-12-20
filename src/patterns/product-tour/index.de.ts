import { definePatternTranslation } from '@/registry/localize'

export default definePatternTranslation({
  aliases: ['Produkttour', 'Geführte Tour', 'Spotlight-Tour', 'Einführungstour', 'Funktionsrundgang'],
  shortDescription: 'Ein Spotlight und ein Schritt-Popover führen neue Nutzer nacheinander durch echte Teile der Oberfläche.',
  description:
    'Eine abgedunkelte Ebene mit einer Aussparung hebt jeweils ein Element hervor, während ein Popover es mit „2 von 4“, Zurück, Weiter und Überspringen erklärt. Spotlight und Popover gleiten zwischen den Zielen, der Fokus wandert in das Popover und kehrt am Ende zum Start-Button zurück, und Esc überspringt die Tour.',
  tags: ['Onboarding', 'Tour', 'Spotlight', 'Coach Marks', 'Rundgang', 'Popover', 'Fokusverwaltung', 'inert'],
  searchKeywords: [
    'geführte Tour für neue Nutzer',
    'Element mit Spotlight hervorheben',
    'Schritt-für-Schritt-Onboarding mit Popover',
    'Coach Marks',
    'Rundgang durch die App',
    'Seite bis auf ein Element abdunkeln',
    'Tour mit Weiter, Zurück und Überspringen',
  ],
  performanceNote:
    'Spotlight und Popover bewegen sich per transform; nur das kleine Element der Aussparung ändert Breite und Höhe. Die Ziele werden einmal pro Schritt und bei Größenänderungen gemessen, nie pro Frame.',
  interactionLabel: 'Zustandswechsel',
  trigger: 'Start der Tour, danach Weiter, Zurück, Überspringen oder Esc',
  techniques: [
    'Aussparung per box-shadow-Spread',
    'Popover-Platzierung mit Seitenwechsel und Begrenzung',
    'Inerter Hintergrund',
    'Fokus wandert in das Popover und wird am Ende zurückgegeben',
    'Neu messen per ResizeObserver',
  ],
  parameters: {
    padding: { label: 'Spotlight-Abstand', group: 'Spotlight', description: 'Abstand zwischen dem hervorgehobenen Element und dem Rand der Aussparung.' },
    dim: { label: 'Abdunkelung', group: 'Spotlight', description: 'Deckkraft der abgedunkelten Ebene rund um die Aussparung.' },
    moveMs: { label: 'Bewegungsdauer', group: 'Bewegung', description: 'Wie lange Spotlight und Popover brauchen, um zum nächsten Ziel zu wechseln.' },
    escapeSkips: { label: 'Esc überspringt', group: 'Verhalten', description: 'Esc beendet die Tour und gibt den Fokus an den Start-Button zurück.' },
  },
  presets: {
    subtle: { name: 'Dezent', description: 'Leichte Abdunkelung, schnelles Gleiten.' },
    balanced: { name: 'Ausgewogen' },
    focused: { name: 'Fokussiert', description: 'Starke Abdunkelung und großzügiger Abstand.' },
    snappy: { name: 'Zackig', description: 'Fast ohne Übergang zwischen den Zielen.' },
  },
  comparison: {
    baselineLabel: 'Statisches Modal',
    enhancedLabel: 'Geführte Tour',
    description: 'Ein Modal listet alle Funktionen auf einmal auf und verliert den Bezug zur Oberfläche; die Tour zeigt jede Funktion dort, wo sie sich befindet.',
  },
  instruction: 'Drücke „Tour starten“ und nutze dann Weiter, Zurück und Überspringen (oder drücke Esc).',
  related: {
    'staged-focus': 'Dunkelt ebenfalls alles bis auf einen fokussierten Bereich ab, um die Aufmerksamkeit zu lenken.',
    'dropdown-menu': 'Ein weiteres verankertes Pop-up, dessen Platzierung innerhalb seines Containers bleiben muss.',
    'sliding-indicator': 'Das Spotlight, das zwischen den Zielen gleitet, ist ein bewegter Indikator.',
    'onboarding-checklist': 'Eine ergänzende Onboarding-Hilfe: Die Checkliste verfolgt den Fortschritt, während die Tour die Oberfläche erklärt.',
    'feature-hotspot': 'Eine leichtere Art, eine einzelne Funktion vorzustellen: mit einem Signalpunkt statt einer vollständigen Tour.',
    popover: 'Das allgemeine Pattern, aus dem jeder Schritt der Tour besteht: Inhalt, der an dem Element verankert ist, das er erklärt.',
  },
})
