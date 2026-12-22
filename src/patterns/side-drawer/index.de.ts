import { definePatternTranslation } from '@/registry/localize'

export default definePatternTranslation({
  aliases: ['Seitenpanel', 'Seitliches Panel', 'Schublade', 'Off-Canvas-Panel', 'Ausklapp-Panel'],
  shortDescription: 'Ein Panel, das vom Bildschirmrand über einem Scrim hereingleitet und Filter, Details oder Navigation enthält.',
  description:
    'Ein Side Drawer ist ein am linken oder rechten Rand verankertes Panel, das über die Seite gleitet und sekundäre Inhalte wie Filter, Datensatzdetails oder Navigation aufnimmt. Ein Scrim dunkelt die Seite ab, der Fokus wandert in das Panel, das Panel scrollt unabhängig, und Esc, der Schließen-Button oder der Scrim schließen es und geben den Fokus an den Auslöser zurück.',
  tags: ['Drawer', 'Panel', 'Slide-over', 'Off-Canvas', 'Scrim', 'Filter', 'Rand'],
  searchKeywords: [
    'Panel gleitet von rechts herein',
    'Filter-Panel, das über die Seite gleitet',
    'Off-Canvas-Seitenleiste mit Overlay',
    'ausklappbares Detail-Panel',
    'Seitenpanel mit Hintergrund-Abdunkelung',
    'Drawer schließt mit Esc oder Klick auf den Hintergrund',
  ],
  performanceNote: 'Das Panel wird per transform bewegt, und der Scrim blendet per opacity ein, sodass beides kein Layout auslöst. Die Seite darunter wird nicht neu angeordnet.',
  interactionLabel: 'Zustandswechsel',
  trigger: 'Aktivieren eines Buttons in der Symbolleiste wie „Filter“ oder Auswählen einer Zeile, um ihre Details zu sehen',
  techniques: ['Gleiten per transform', 'Scrim', 'Fokusverwaltung', 'Inerter Hintergrund', 'Unabhängiger Scrollbereich'],
  parameters: {
    side: {
      label: 'Rand',
      description: 'Von welchem Rand das Panel hereingleitet; Panels am Endrand eignen sich für Details, Panels am Startrand für Navigation.',
      options: { right: 'Rechts', left: 'Links' },
    },
    width: { label: 'Panelbreite', description: 'Breite des Panels; sie überschreitet nie 88 % des verfügbaren Platzes.' },
    duration: { label: 'Übergangsdauer', description: 'Länge des Gleitens und der Überblendung des Scrims.' },
    scrim: { label: 'Stärke des Scrims', description: 'Wie stark die Seite hinter dem Panel abgedunkelt wird.' },
  },
  presets: {
    standard: { name: 'Standard' },
    wide: { name: 'Breites Panel', description: 'Geräumigeres Panel für Formulare und Details.' },
    'start-edge': { name: 'Startrand', description: 'Gleitet von links herein, wie Navigations-Drawer.' },
    snappy: { name: 'Zackig' },
    calm: { name: 'Ruhig' },
  },
  comparison: {
    baselineLabel: 'Verschiebt das Layout',
    enhancedLabel: 'Side Drawer',
    description: 'Das Panel der einfachen Variante erscheint sofort, hat keinen Scrim, schiebt die Liste beiseite und lässt sich nur über seinen Button schließen.',
  },
  instruction: 'Öffne „Filter“, wähle eine Option und schließe das Panel dann mit Esc oder einem Klick auf den Scrim.',
  related: {
    'modal-dialog': 'Nutzt dieselben Regeln für Fokus hinein, inerten Hintergrund und Fokusrückgabe, zentriert statt am Rand verankert.',
    'bottom-sheet': 'Dieselbe Idee am unteren Rand verankert, mit ziehbaren Haltepunkten für Touch.',
    'sticky-navigation': 'Navigations-Drawer sind das Gegenstück zur dauerhaft sichtbaren Navigation auf kleinen Bildschirmen.',
    popover: 'Eine nicht modale Alternative, wenn die Filter klein sind und die Seite bedienbar bleiben soll.',
  },
})
