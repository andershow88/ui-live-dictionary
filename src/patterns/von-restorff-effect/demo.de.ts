import type { Dictionary } from '@/i18n'
import type { Keep } from '@/i18n/demo'

export default {
  // Plans (the plan names Starter, Pro and Team are product names and stay)
  $0: '0 $',
  $12: '12 $',
  $29: '29 $',
  '/mo': '/Mon.',
  '/ user / mo': '/ Nutzer / Monat',
  'For trying things out': 'Zum Ausprobieren',
  'For individual professionals': 'Für einzelne Profis',
  'For growing teams': 'Für wachsende Teams',
  '3 projects': '3 Projekte',
  '1 GB storage': '1 GB Speicher',
  'Community support': 'Community-Support',
  'Unlimited projects': 'Projekte unbegrenzt',
  '100 GB storage': '100 GB Speicher',
  'Priority support': 'Vorrangiger Support',
  'Shared workspaces': 'Geteilte Workspaces',
  '1 TB storage': '1 TB Speicher',
  'Admin controls': 'Admin-Funktionen',
  'Best value': 'Preistipp',
  Recommended: 'Empfohlen',

  // Controls
  Emphasis: 'Hervorhebung',
  'Stands out': 'Hebt sich ab',
  Cue: 'Merkmal',
  'Colour + badge': 'Farbe + Badge',
  'Colour only': 'Nur Farbe',
  Everything: 'Alles',
  'Greyscale preview': 'Graustufen-Vorschau',
  'Three plans with identical styling: nothing differs from the rest.': 'Drei Tarife mit identischer Gestaltung: Keiner unterscheidet sich von den anderen.',
  '<b>Use restraint.</b> When every item is emphasised (try “Everything”), the cues compete and nothing stands out.':
    '<b>Sparsam einsetzen.</b> Wenn jedes Element hervorgehoben ist (probiere „Alles“), konkurrieren die Merkmale, und nichts sticht heraus.',
  '<b>Do not rely on colour alone.</b> Switch the greyscale preview on: the border and badge still mark the item, a tint alone barely does.':
    '<b>Nicht allein auf Farbe setzen.</b> Schalte die Graustufen-Vorschau ein: Rahmen und Badge markieren das Element weiterhin, eine Tönung allein kaum.',
  '<b>An illustration, not a test.</b> The principle says the item that differs is the one most likely to be remembered. This page shows what “differs” can look like; it measures nothing.':
    '<b>Eine Veranschaulichung, kein Test.</b> Das Prinzip besagt, dass das abweichende Element am ehesten im Gedächtnis bleibt. Diese Seite zeigt, wie „abweichend“ aussehen kann; sie misst nichts.',

  // Script
  'No emphasis': 'Keine Hervorhebung',
  'Identical styling: no plan differs from the others': 'Identische Gestaltung: Kein Tarif unterscheidet sich von den anderen',
  'Nothing draws the eye to any one plan': 'Nichts lenkt den Blick auf einen bestimmten Tarif',
  'One item differs': 'Ein Element weicht ab',
  'Every plan is emphasised: none differs from the rest': 'Jeder Tarif ist hervorgehoben: keiner unterscheidet sich von den anderen',
  'One plan differs from the rest: tint plus a strong border': 'Ein Tarif unterscheidet sich von den anderen: Tönung plus kräftiger Rahmen',
  'Tint, border and badge on every card: the cues compete': 'Tönung, Rahmen und Badge auf jeder Karte: Die Merkmale konkurrieren',
  'A tinted card with a strong border, without a badge': 'Eine getönte Karte mit kräftigem Rahmen, ohne Badge',
  'One plan differs from the rest: colour plus a badge': 'Ein Tarif unterscheidet sich von den anderen: Farbe plus Badge',
  'Two cues: a tinted card with a strong border, and a badge': 'Zwei Merkmale: eine getönte Karte mit kräftigem Rahmen und ein Badge',
  'Choose which': 'Frei wählbar',
  'Any item can be the distinct one': 'Jedes Element kann das abweichende sein',
  Overuse: 'Übertreibung',
  'Emphasise everything and nothing stands out': 'Wird alles hervorgehoben, sticht nichts heraus',
  'Not colour alone': 'Nicht nur Farbe',
  'In greyscale the border and badge still mark the item': 'In Graustufen markieren Rahmen und Badge das Element weiterhin',
  'Emphasis off': 'Hervorhebung aus',
  'Switch emphasis off: all plans look the same': 'Hervorhebung aus: Alle Tarife sehen gleich aus',
} satisfies Dictionary

export const keep: Keep = [
  // Names of the sample plans.
  'Starter',
  'Pro',
  'Team',
]
