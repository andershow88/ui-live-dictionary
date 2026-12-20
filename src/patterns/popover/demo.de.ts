import type { Dictionary } from '@/i18n'
import type { Keep } from '@/i18n/demo'

export default {
  // Document
  'Q4 Planning': 'Q4-Planung',
  'Edited 2 min ago': 'Vor 2 Min. bearbeitet',
  Share: 'Teilen',
  'Goals for the quarter': 'Ziele für das Quartal',
  'Ship the redesigned onboarding flow by November 14.': 'Das neu gestaltete Onboarding bis zum 14. November ausliefern.',
  'Cut median support response time below four hours.': 'Die mediane Antwortzeit im Support auf unter vier Stunden senken.',
  'Move billing to usage-based plans for new customers.': 'Die Abrechnung für Neukunden auf nutzungsbasierte Tarife umstellen.',
  Comment: 'Kommentar',

  // Share popover
  'Share document': 'Dokument teilen',
  'Anyone with the link can view.': 'Für alle mit dem Link sichtbar.',
  'Only invited people can open it.': 'Nur Eingeladene können es öffnen.',
  'Link access': 'Linkzugriff',
  Restricted: 'Eingeschränkt',
  'Anyone with the link': 'Jeder mit dem Link',
  'Anyone with the link can view': 'Für alle mit dem Link sichtbar',
  'Access restricted to invited people': 'Zugriff auf eingeladene Personen beschränkt',
  Done: 'Fertig',

  // Comment popover
  'Add a comment': 'Kommentar hinzufügen',
  'Write a comment…': 'Kommentar schreiben …',
  'Post comment': 'Kommentar posten',
  'Comment posted': 'Kommentar gepostet',

  // Script: positions used inside the captions and notices below
  above: 'oben',
  below: 'unten',
  'to the left': 'links',
  'to the right': 'rechts',
  'above the trigger': 'oberhalb des Auslösers',
  'below the trigger': 'unterhalb des Auslösers',
  'to the left of the trigger': 'links vom Auslöser',
  'to the right of the trigger': 'rechts vom Auslöser',
  'the top edge': 'dem oberen Rand',
  'the bottom edge': 'dem unteren Rand',
  'the left edge': 'dem linken Rand',
  'the right edge': 'dem rechten Rand',

  // Script
  Edge: 'Rand',
  'A trigger near the edge, a popover that ignores it': 'Ein Auslöser nahe dem Rand, ein Popover, das ihn ignoriert',
  'The popover always opens below and starts at the button, so the edge clips it': 'Das Popover öffnet sich immer unten und beginnt am Button, daher schneidet der Rand es ab',
  Bottom: 'Unten',
  'The same happens at the bottom of the window': 'Dasselbe passiert am unteren Fensterrand',
  'Half of the comment box is cut off below the window': 'Das Kommentarfeld ist zur Hälfte unter dem Fenster abgeschnitten',
  'There is no room {preferred} and Flip is off, so the popover opens past the window edge':
    'Es ist {preferred} kein Platz und „Umklappen“ ist aus, daher öffnet sich das Popover über den Fensterrand hinaus',
  'There is no room {preferred}, so it opens {opens} instead and shifts inward to stay inside the window; the arrow still points at the button':
    'Es ist {preferred} kein Platz, daher öffnet es sich stattdessen {opens} und rückt nach innen, um im Fenster zu bleiben; der Pfeil zeigt weiterhin auf den Button',
  'There is no room {preferred}, so it opens {opens} instead and shifts inward to stay inside the window':
    'Es ist {preferred} kein Platz, daher öffnet es sich stattdessen {opens} und rückt nach innen, um im Fenster zu bleiben',
  'It shifts inward to stay inside the window; the arrow still points at the button': 'Es rückt nach innen, um im Fenster zu bleiben; der Pfeil zeigt weiterhin auf den Button',
  'It shifts inward to stay inside the window': 'Es rückt nach innen, um im Fenster zu bleiben',
  'There is no room {preferred}, so it opens {opens} instead, but with Shift off it stays centred on the button and runs past the window edge':
    'Es ist {preferred} kein Platz, daher öffnet es sich stattdessen {opens}; da „Verschieben“ aus ist, bleibt es aber am Button zentriert und ragt über den Fensterrand hinaus',
  'With Shift off it stays centred on the button and runs past the window edge': 'Da „Verschieben“ aus ist, bleibt es am Button zentriert und ragt über den Fensterrand hinaus',
  Anchor: 'Verankerung',
  'The popover opens next to its trigger with an arrow': 'Das Popover öffnet sich neben seinem Auslöser, mit einem Pfeil',
  'The popover opens next to its trigger': 'Das Popover öffnet sich neben seinem Auslöser',
  'Light dismiss': 'Klick daneben',
  'Clicking outside closes it without moving focus': 'Ein Klick daneben schließt es, ohne den Fokus zu verschieben',
  Flip: 'Umklappen',
  Corner: 'Ecke',
  'Flip is off: near {edge} it still opens {position}': '„Umklappen“ ist aus: Nahe {edge} öffnet es sich trotzdem {position}',
  'Near {edge} it flips {position}': 'Nahe {edge} klappt es um und öffnet sich {position}',
  'In the corner it opens {position}, its preferred side': 'In der Ecke öffnet es sich {position}, auf seiner bevorzugten Seite',
  'There is no room {preferred}, so the comment box is out of view': 'Es ist {preferred} kein Platz, daher liegt das Kommentarfeld außer Sicht',
  'There is no room {preferred}, so the popover flips {position}': 'Es ist {preferred} kein Platz, daher klappt das Popover um und öffnet sich {position}',
  'Looks good, shipping Friday.': 'Sieht gut aus, geht Freitag raus.',
  Escape: 'Esc',
  'Escape closes it and returns focus to the trigger': 'Esc schließt es und gibt den Fokus an den Auslöser zurück',
  'Focus is back on the Comment button': 'Der Fokus liegt wieder auf dem Button „Kommentar“',
} satisfies Dictionary

export const keep: Keep = []
