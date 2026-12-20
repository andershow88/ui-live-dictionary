import { definePatternTranslation } from '@/registry/localize'

export default definePatternTranslation({
  aliases: ['Listeneintrag entfernen', 'Löschen mit Zusammenklappen', 'Animation beim Löschen', 'Lücke schließen beim Löschen'],
  shortDescription: 'Ein gelöschter Eintrag wird ausgeblendet, dann schließt sich die Lücke weich; „Rückgängig“ holt den Eintrag zurück.',
  description:
    'Wird ein Eintrag aus einer Liste entfernt, tritt er zuerst ab (opacity und eine kleine Bewegung), dann klappt sein Platz zusammen, sodass die übrigen Einträge nach oben gleiten und die Lücke füllen, statt zu springen. Eine Rückgängig-Aktion stellt den Eintrag mit einer passenden Eintrittsanimation wieder her.',
  tags: ['Löschen', 'Entfernen', 'Zusammenklappen', 'Austrittsanimation', 'Layout-Animation', 'Höhe', 'FLIP', 'Rückgängig', 'Liste'],
  searchKeywords: [
    'Animation beim Löschen',
    'Lücke schließen beim Löschen',
    'Eintrag mit Animation entfernen',
    'Austrittsanimation für Listeneinträge',
    'Liste springt beim Entfernen eines Eintrags',
    'Entfernen eines Listeneintrags animieren',
    'Höhe beim Löschen zusammenklappen',
    'Löschen rückgängig machen',
  ],
  performanceNote:
    'Eine Animation der Höhe löst in jedem Frame Layout aus, was bei kurzen Listen unproblematisch ist; die FLIP-Technik animiert nur transform und skaliert besser. opacity und transform für das Austreten selbst sind Compositor-freundlich.',
  interactionLabel: 'Zustandswechsel',
  trigger: 'Aktivieren eines Lösch-Bedienelements; „Rückgängig“ stellt den Eintrag wieder her',
  techniques: ['Austrittsanimation', 'Layout-Animation', 'Zusammenklappen der Höhe', 'opacity-Übergang', 'FLIP', 'Rückgängig mit Eintrittsanimation'],
  parameters: {
    technique: {
      label: 'Technik zum Schließen der Lücke',
      description: '„Höhe“ animiert die Höhe der Zeile auf null; FLIP entfernt die Zeile und animiert die Nachbarn mit transform.',
      options: { height: 'Höhe', flip: 'FLIP' },
    },
    exitStyle: {
      label: 'Art des Austretens',
      description: 'Wie der Inhalt der entfernten Zeile verschwindet, bevor sich die Lücke schließt.',
      options: { fade: 'Ausblenden', slide: 'Gleiten', shrink: 'Schrumpfen' },
    },
    exitDuration: { label: 'Dauer des Austretens', description: 'Dauer des Ausblendens, Gleitens oder Schrumpfens der entfernten Zeile.' },
    collapseDuration: { label: 'Dauer des Zusammenklappens', description: 'Dauer, in der sich die Lücke schließt und die Nachbarn neu positioniert werden.' },
    easing: { label: 'Easing', description: 'Timing-Funktion, die Austreten und Zusammenklappen gemeinsam nutzen.' },
  },
  presets: {
    balanced: { name: 'Ausgewogen' },
    snappy: { name: 'Zackig' },
    smooth: { name: 'Sanft', description: 'Langsameres, weicheres Austreten mit langem Zusammenklappen.' },
    shrink: { name: 'Schrumpfen' },
  },
  comparison: {
    baselineLabel: 'Eintrag verschwindet, Liste springt',
    enhancedLabel: 'Austreten und Zusammenklappen',
    description:
      'Die einfache Variante entfernt die Zeile sofort, sodass die Zeilen darunter nach oben springen; die verbesserte Variante lässt die Zeile zuerst austreten und schließt dann die Lücke weich.',
  },
  instruction: 'Lösche eine Datei mit dem Papierkorb-Button und probiere dann „Rückgängig“ aus.',
  related: {
    'swipe-actions': 'Die Wischaktionen Archivieren und Löschen enden mit diesem Austreten und Zusammenklappen.',
    'drag-lift': 'Nutzt dieselbe FLIP-Idee, damit Nachbarn Platz machen, statt zu springen.',
    'toast-stack': 'Die Rückgängig-Meldung ist ein kleines Benachrichtigungs-Pattern.',
    'shared-element-transition': 'Ein weiterer Übergang, der das Layout berücksichtigt und die räumliche Kontinuität wahrt.',
    'skeleton-to-content': 'Verwandte Technik, um abrupte Layoutänderungen zu vermeiden.',
    'bulk-selection': 'Mehrere Zeilen auswählen und in einer Aktion entfernen.',
    'optimistic-ui': 'Einen Eintrag sofort entfernen, bevor der Server es bestätigt, mit einem Weg zurück, falls das scheitert.',
  },
})
