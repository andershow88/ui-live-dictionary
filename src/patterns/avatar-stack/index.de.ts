import { definePatternTranslation } from '@/registry/localize'

export default definePatternTranslation({
  aliases: ['Avatar-Stapel', 'Avatargruppe', 'Aufklappender Avatar-Stapel', 'Überlappende Avatare', 'Avatare auffächern'],
  shortDescription: 'Ein kompakter Stapel überlappender Avatare, der sich zu einzeln erreichbaren Personen auffächert.',
  description:
    'Überlappende Avatare fassen auf kleinem Raum zusammen, wer beteiligt ist, mit einem „+N“-Chip für den Rest. Bei Hover, Klick oder Tastaturfokus fächert sich der Stapel auf, sodass jede Person zu einem eigenen Ziel mit einem Tooltip wird, der ihren Namen zeigt.',
  tags: ['Avatar', 'Stapel', 'Gruppe', 'Facepile', 'Überlappung', 'Aufklappen', 'Tooltip', 'Überlauf', 'Mitwirkende', 'Mitglieder'],
  searchKeywords: [
    'Avatargruppe',
    'Avatare auffächern',
    'Facepile',
    'überlappende Avatare',
    'Avatare klappen beim Hovern auf',
    'alle Mitglieder anzeigen',
    '+3 weitere Avatare',
    'kompakte Liste der Mitwirkenden',
    'Nutzerstapel mit Tooltip',
  ],
  performanceNote:
    'Jeder Avatar wird mit einer CSS-Transformation verschoben, die auf dem Compositor läuft. Der Container behält eine feste Größe, sodass das Aufklappen nie ein Layout des umgebenden Inhalts auslöst.',
  interactionLabel: 'Zeiger-Interaktion',
  trigger: 'Hover, Klick oder Tastaturfokus auf dem Avatar-Stapel',
  techniques: ['Überlappendes Layout', 'Auffächern per Transformation', 'Gestaffelte Übergänge', 'Tooltips', 'Überlauf-Anzeige', 'Tastaturnavigation mit Roving Focus'],
  parameters: {
    trigger: {
      label: 'Auslöser',
      description: 'Ob der Stapel bei Hover oder Fokus aufklappt oder erst nach einem Klick.',
      options: { hover: 'Hover', click: 'Klick' },
    },
    overlap: { label: 'Überlappung', description: 'Wie weit jeder Avatar im eingeklappten Stapel den vorherigen verdeckt.' },
    gap: { label: 'Abstand aufgeklappt', description: 'Abstand zwischen den Avataren, sobald der Stapel aufgeklappt ist.' },
    duration: { label: 'Dauer', description: 'Länge der Aufklappbewegung jedes Avatars.' },
    stagger: { label: 'Staffelung', description: 'Verzögerung zwischen der Bewegung aufeinanderfolgender Avatare.' },
    maxVisible: { label: 'Sichtbare Avatare', description: 'Wie viele Avatare vor dem Überlauf-Chip angezeigt werden.' },
  },
  presets: {
    balanced: { name: 'Ausgewogen' },
    tight: { name: 'Eng', description: 'Starke Überlappung, kleine Auffächerung.' },
    spacious: { name: 'Großzügig' },
    'click-to-expand': { name: 'Aufklappen per Klick' },
  },
  comparison: {
    baselineLabel: 'Statischer Stapel',
    enhancedLabel: 'Aufklappender Stapel',
    description: 'Ein statischer Stapel fasst die Gruppe nur zusammen. Der aufklappende Stapel macht jeden Avatar zu einem eigenen, beschrifteten Ziel.',
  },
  instruction: 'Bewege den Zeiger über die Avatare, fokussiere oder klicke sie an; wechsle mit den Pfeiltasten zwischen den Personen.',
  related: {
    'hover-feedback': 'Jeder Avatar braucht eine deutliche Rückmeldung bei Hover und Fokus.',
    'toast-stack': 'Ein weiteres gestapeltes Layout, das beim Hovern aufklappt und seine Elemente zeigt.',
    'dropdown-menu': 'Eine Alternative, um die vollständige Liste der Personen zu erreichen.',
    'tilt-card': 'Hebt ebenfalls ein Element bei Zeiger-Interaktion zum Nutzer hin an.',
    'fitts-law': 'Das Aufklappen vergrößert Zielgröße und Abstand jedes Avatars.',
    'live-cursors': 'Präsenz in Echtzeit: Zeiger und Name aller Mitwirkenden auf der gemeinsamen Fläche.',
  },
})
