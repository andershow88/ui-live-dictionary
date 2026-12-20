import { definePatternTranslation } from '@/registry/localize'

export default definePatternTranslation({
  aliases: ['Profilvorschau', 'Vorschaukarte', 'Hover-Vorschau', 'Erwähnungsvorschau', 'Linkvorschau'],
  shortDescription: 'Eine reichhaltige Vorschau, die sich öffnet, wenn der Zeiger auf einem Link oder Avatar ruht, mit Verzögerungen, damit der Zeiger sie erreicht.',
  description:
    'Eine Hover Card zeigt eine Vorschau des Inhalts hinter einem Link, etwa ein Nutzerprofil hinter einer @Erwähnung. Sie öffnet sich nach einer Öffnungsverzögerung, bleibt dank Schließverzögerung und Hover-Brücke offen, während der Zeiger in sie hineinwandert, öffnet sich auch bei Tastaturfokus und schließt mit Esc. Sie ergänzt nur Details: Alles, was zum Verständnis der Seite nötig ist, ist auch ohne sie sichtbar.',
  tags: ['Hover Card', 'Vorschau', 'Profil', 'Erwähnung', 'Verzögerung', 'Hover-Brücke', 'Linkvorschau'],
  searchKeywords: [
    'Profilkarte beim Hovern über einen Nutzernamen',
    'Vorschau eines Links beim Hovern',
    'Karte, die beim Hovern über eine Erwähnung erscheint',
    'Hover-Popup, das offen bleibt, wenn die Maus hineinbewegt wird',
    'Nutzervorschau beim Hovern über einen Avatar',
    'Linkvorschau mit Verzögerung',
  ],
  performanceNote:
    'Ein einziges Kartenelement wird für alle Auslöser wiederverwendet und per transform positioniert; Timer gibt es nur, solange ein Zeiger auf einem Auslöser oder der Karte ist.',
  interactionLabel: 'Zeiger-Interaktion',
  trigger: 'Zeiger ruht auf einem Link oder Avatar (nach der Öffnungsverzögerung) oder Tastaturfokus auf dem Link',
  techniques: ['Öffnungs- und Schließverzögerung', 'Hover-Brücke', 'Hoverbarer Inhalt', 'Vorschau bei Fokus', 'Schließen mit Esc', 'Eine gemeinsame Karte'],
  parameters: {
    openDelay: { label: 'Öffnungsverzögerung', description: 'Wie lange der Zeiger auf einem Auslöser ruhen muss, bevor sich die Karte öffnet.' },
    closeDelay: { label: 'Schließverzögerung', description: 'Kurze Frist, nachdem der Zeiger den Auslöser verlassen hat, damit er in die Karte wandern kann.' },
    bridge: { label: 'Hover-Brücke', description: 'Ein transparenter Bereich zwischen Auslöser und Karte, der als Teil der Karte zählt.' },
  },
  presets: {
    standard: { name: 'Standard' },
    quick: { name: 'Schnell', description: 'Öffnet früher, schließt früher.' },
    deliberate: { name: 'Bedacht', description: 'Braucht längeres Verweilen; sehr nachsichtig auf dem Weg in die Karte.' },
    'no-bridge': { name: 'Nur Verzögerung', description: 'Schließverzögerung, aber keine Brücke: Die Lücke ist eine tote Zone.' },
  },
  comparison: {
    baselineLabel: 'Ohne Verzögerungen',
    enhancedLabel: 'Verzögerungen + Brücke',
    description:
      'Die einfache Variante öffnet sofort beim Betreten und schließt sofort beim Verlassen, mit einer Lücke vor der Karte. Deshalb flackert die Karte, während der Zeiger über Namen fährt, und schließt sich, bevor er sie erreicht.',
  },
  instruction: 'Lass den Zeiger auf einer @Erwähnung ruhen, wechsle in die Karte und drücke „Folgen“; oder springe mit Tab zu einem Namen.',
  related: {
    tooltip: 'Das leichtgewichtige Gegenstück: nur Text, mit derselben Logik für Öffnungsverzögerung und Zeitfenster ohne Verzögerung.',
    popover: 'Per Klick ausgelöst, interaktiv und verankert; geeignet, wenn der Inhalt nicht vom Hovern abhängen darf.',
    'avatar-stack': 'Avatare sind ein typischer Auslöser für eine Hover Card.',
    'hover-feedback': 'Eine einfache Hover-Reaktion am Auslöser selbst; die Karte ist der gewichtigere nächste Schritt.',
  },
})
