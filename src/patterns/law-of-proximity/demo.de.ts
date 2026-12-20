import type { Dictionary } from '@/i18n'
import type { Keep } from '@/i18n/demo'

export default {
  // Form
  'Delivery details': 'Lieferdaten',
  Name: 'Name',
  'Delivery address': 'Lieferadresse',
  Contact: 'Kontakt',
  'First name': 'Vorname',
  'Last name': 'Nachname',
  Street: 'Straße',
  City: 'Ort',
  Email: 'E-Mail',

  // Slider
  Spacing: 'Abstände',
  Uniform: 'Gleichmäßig',
  Grouped: 'Gruppiert',
  '{value}%': '{value} %',
  'Uniform spacing': 'Gleichmäßige Abstände',
  'Fully grouped': 'Vollständig gruppiert',
  '{value} percent grouped': 'zu {value} Prozent gruppiert',

  // Readout
  'Highlight perceived groups': 'Wahrgenommene Gruppen hervorheben',
  'Label to its input': 'Beschriftung zum eigenen Feld',
  'Field to field, same group': 'Feld zu Feld, gleiche Gruppe',
  'Group to group': 'Gruppe zu Gruppe',
  'Every gap is the same, so a label could belong to the field above or the one below, and no groups are visible.':
    'Alle Abstände sind gleich, daher könnte eine Beschriftung zum Feld darüber oder zum Feld darunter gehören, und es sind keine Gruppen zu sehen.',
  'Each label sits closest to its own input, and related fields are closer to each other than to unrelated ones, so three groups are perceived.':
    'Jede Beschriftung steht ihrem eigenen Feld am nächsten, und zusammengehörige Felder liegen näher beieinander als an fremden, daher werden drei Gruppen wahrgenommen.',
  'As related items move closer together and unrelated ones move apart, groups start to appear.':
    'Während zusammengehörige Elemente näher zusammenrücken und fremde auseinander, entstehen allmählich Gruppen.',
  'Laws of UX: objects that are near each other tend to be grouped together. This is an illustration of the principle, not a measurement.':
    'Laws of UX: Objekte, die nahe beieinander liegen, werden tendenziell zu einer Gruppe zusammengefasst. Dies ist eine Veranschaulichung des Prinzips, keine Messung.',
  'Uniform spacing only: every gap is equal.': 'Nur gleichmäßige Abstände: Jede Lücke ist gleich groß.',
  // Card
  'between groups': 'zwischen Gruppen',
  'label to input': 'Label zum Feld',

  // Script
  'Every gap is the same: the groups are ambiguous': 'Alle Abstände sind gleich: Die Gruppen sind mehrdeutig',
  'Is “Street” part of Name or of Delivery address? The spacing does not say': 'Gehört „Straße“ zu Name oder zu Lieferadresse? Die Abstände verraten es nicht',
  'Uniform spacing: labels, fields and groups are equally far apart': 'Gleichmäßige Abstände: Beschriftungen, Felder und Gruppen sind gleich weit voneinander entfernt',
  'Equal gaps: nothing says which fields belong together': 'Gleiche Abstände: Nichts zeigt, welche Felder zusammengehören',
  Group: 'Gruppieren',
  'Drag the slider: related items move closer, unrelated ones apart': 'Ziehe den Schieberegler: Zusammengehöriges rückt näher, Fremdes auseinander',
  'Labels sit closest to their input; groups are separated by the largest gap': 'Beschriftungen stehen ihrem Feld am nächsten; Gruppen trennt der größte Abstand',
  Highlight: 'Hervorheben',
  'The perceived groups, outlined': 'Die wahrgenommenen Gruppen, umrandet',
} satisfies Dictionary

export const keep: Keep = [
  // Sample person and address (values of the form fields).
  'Mara',
  'Ellis',
  'Portsmouth',
]
