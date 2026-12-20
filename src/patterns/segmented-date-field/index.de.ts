import { definePatternTranslation } from '@/registry/localize'

export default definePatternTranslation({
  aliases: ['Segmentiertes Datumsfeld', 'Datumsfeld mit Segmenten', 'Datumseingabe in Segmenten', 'Tag-Monat-Jahr-Feld'],
  shortDescription: 'Ein Datumsfeld aus Segmenten für Tag, Monat und Jahr, die du eintippst oder mit den Pfeiltasten änderst.',
  description:
    'Jeder Teil des Datums ist ein eigener Spinbutton: Ziffern füllen das fokussierte Segment und springen weiter, sobald es vollständig ist, Pfeiltasten ändern es schrittweise, und die Rücktaste leert es. Das Feld kann nie ein Datum enthalten, das es nicht gibt: Ändern sich Monat oder Jahr, wird ein Tag wie der 31. auf den letzten Tag dieses Monats begrenzt, und die Änderung wird angesagt. Darunter steht das vollständige Datum ausgeschrieben.',
  tags: ['Datumseingabe', 'Datumsfeld', 'Spinbutton', 'Segmente', 'automatisches Weiterspringen', 'Tastatur', 'Validierung', 'Formulare', 'Datumsformat'],
  searchKeywords: [
    'Datum in Segmenten eintippen',
    'Datumsfeld mit Tag Monat und Jahr',
    'Datum mit Pfeiltasten ändern',
    'Datumsfeld wie das native Datumsfeld',
    'Datumsfeld springt automatisch weiter',
    'ungültige Daten wie 31. April verhindern',
    'Geburtsdatum ohne Kalender eingeben',
    'TT.MM.JJJJ Eingabe',
  ],
  performanceNote:
    'Drei kleine Elemente und ein paar ganze Zahlen als Zustand. Ein Tastendruck rendert ein Feld neu; das Weiterrollen des Werts und die Hervorhebung einer Korrektur animieren nur transform und opacity, einmal pro Änderung.',
  interactionLabel: 'Tastatur-Interaktion',
  trigger: 'Ziffern in ein fokussiertes Segment tippen oder Pfeiltasten, Rücktaste oder ein Trennzeichen drücken',
  techniques: ['Ein Spinbutton pro Datumsteil', 'Ziffernpuffer mit automatischem Weiterspringen', 'Tag auf die Monatslänge begrenzt', 'Segmentreihenfolge je nach Gebietsschema', 'Höfliche Ansage von Korrekturen', 'Datum ausgeschrieben'],
  parameters: {
    order: {
      label: 'Reihenfolge der Segmente',
      description: 'Die Reihenfolge der Segmente mit den passenden Trennzeichen: 31.03.2027, 03/31/2027 oder 2027-03-31.',
      options: { dmy: 'Tag-Monat-Jahr', mdy: 'Monat-Tag-Jahr', ymd: 'Jahr-Monat-Tag' },
    },
    monthFormat: {
      label: 'Monat als',
      description: 'Ein kurzer Monatsname lässt sich nicht mit einem Tag verwechseln; er nimmt auch die Anfangsbuchstaben des Monats an.',
      options: { numeric: 'Zahl', short: 'Kurzname' },
    },
    autoAdvance: { label: 'Automatisch weiter', description: 'Springt zum nächsten Segment, sobald der getippte Wert nicht weiter wachsen kann.' },
    wrap: { label: 'Umlaufend', description: 'Pfeiltasten springen vom letzten Tag oder Monat zum ersten und zurück; ausgeschaltet halten sie an den Grenzen an.' },
  },
  presets: {
    'day-first': { name: 'Tag zuerst', description: 'Tag, Monat, Jahr wie in den meisten Ländern Europas.' },
    us: { name: 'US-Reihenfolge', description: 'Monat, Tag, Jahr mit Schrägstrichen.' },
    iso: { name: 'ISO 8601', description: 'Jahr, Monat, Tag mit Bindestrichen.' },
    'named-month': { name: 'Monatsname', description: 'Der Monat als Kurzname, damit 03/04 nicht falsch gelesen werden kann.' },
    explicit: { name: 'Ausdrücklich', description: 'Kein automatisches Weiterspringen und kein Umlauf: Jeder Schritt ist bewusst.' },
  },
  comparison: {
    baselineLabel: 'Freies Textfeld',
    enhancedLabel: 'Segmentiertes Feld',
    description:
      'Ein einzelnes Textfeld nimmt beliebige Zeichen an und meldet ein unmögliches Datum wie den 31. April erst nach dem Absenden; das segmentierte Feld enthält immer nur echte Daten.',
  },
  instruction: 'Klicke ein Segment an und tippe das Datum ein oder ändere es mit den Pfeiltasten; die Rücktaste leert ein Segment.',
  related: {
    'date-picker': 'Die Kalender-Alternative für Daten, die man nachschlagen muss; viele Felder bieten beides an.',
    'otp-input': 'Eine weitere Eingabe in Segmenten, bei der jedes fertige Segment den Fokus von selbst weitergibt.',
    'natural-language-date-input': 'Ebenfalls getippt, aber als freie Worte wie „nächsten Freitag“ statt in festen Segmenten.',
    'inline-validation': 'Der andere Umgang mit unmöglichen Eingaben: sie am Feld melden, statt sie zu verhindern.',
    'live-region': 'Die Technik, die Screenreader-Nutzern den korrigierten Tag ansagt.',
  },
})
