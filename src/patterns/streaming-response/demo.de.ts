import type { Dictionary } from '@/i18n'
import type { Keep } from '@/i18n/demo'

export default {
  // The conversation (the code block of the answer stays as it is)
  'How does streaming make a chat answer feel faster?': 'Warum wirkt eine Chat-Antwort durch Streaming schneller?',
  'Streaming sends the answer in small pieces while it is being produced, instead of waiting for the complete text. The first words appear almost immediately, so people can start reading while the rest is still being written.':
    'Streaming sendet die Antwort in kleinen Stücken, während sie entsteht, statt auf den vollständigen Text zu warten. Die ersten Wörter erscheinen fast sofort, sodass man schon lesen kann, während der Rest noch geschrieben wird.',
  'Show a caret only while text is arriving.': 'Zeige eine Schreibmarke nur, solange Text ankommt.',
  'Append to what is already on screen; never re-render from the top.': 'Hänge an das an, was schon zu sehen ist; rendere nie alles von oben neu.',
  'Let people stop generation and keep what has arrived.': 'Lass Nutzer die Generierung stoppen und behalten, was schon angekommen ist.',
  'A minimal client reads the response body chunk by chunk:': 'Ein minimaler Client liest den Response-Body Chunk für Chunk:',
  'Announce completion once, not for every chunk.': 'Melde den Abschluss einmal, nicht bei jedem Chunk.',

  'Answer complete.': 'Antwort vollständig.',
  'Generation stopped. The partial answer was kept.': 'Generierung gestoppt. Die Teilantwort wurde behalten.',
  Copied: 'Kopiert',
  Copy: 'Kopieren',
  Regenerate: 'Neu generieren',
  Stopped: 'Gestoppt',
  Assistant: 'Assistent',
  'Scripted demo · no model': 'Demo mit Skript · kein Modell',
  Conversation: 'Unterhaltung',
  'Generating…': 'Wird generiert…',
  'Jump to latest': 'Zum Neuesten springen',
  'Writing…': 'Schreibt…',
  'Waiting for the full answer…': 'Warten auf die vollständige Antwort…',
  'Stopped · partial answer kept': 'Gestoppt · Teilantwort behalten',
  'Answer complete': 'Antwort vollständig',
  'Stop generating': 'Generierung stoppen',

  // Step Through
  'Chunks arrive': 'Chunks kommen an',
  'The first chunk appears right after the request. A caret marks the insertion point and exists only while text is arriving.':
    'Der erste Chunk erscheint direkt nach der Anfrage. Eine Schreibmarke zeigt die Einfügeposition und existiert nur, solange Text ankommt.',
  'Structure grows': 'Die Struktur wächst',
  'Paragraph, list items and code block appear in place. New text is only appended, so nothing above it moves.':
    'Absatz, Listeneinträge und Codeblock erscheinen an ihrem Platz. Neuer Text wird nur angehängt, sodass sich darüber nichts bewegt.',
  'Reader scrolls up': 'Nach oben scrollen',
  'When the reader scrolls away from the end, auto-scroll pauses and a “Jump to latest” control appears instead of pulling the view back.':
    'Scrollt man vom Ende weg, pausiert das automatische Scrollen, und statt die Ansicht zurückzuziehen, erscheint ein Bedienelement „Zum Neuesten springen“.',
  'Stopping aborts the stream and keeps the partial answer, clearly marked as stopped. The caret disappears.':
    'Stoppen bricht den Stream ab und behält die Teilantwort, deutlich als gestoppt markiert. Die Schreibmarke verschwindet.',
  Complete: 'Fertig',
  'Copy and Regenerate appear. Assistive technology gets one polite announcement for the whole answer, not one per chunk.':
    '„Kopieren“ und „Neu generieren“ erscheinen. Assistive Technologien erhalten eine Ansage (polite) für die ganze Antwort, nicht eine pro Chunk.',

  // Script
  Request: 'Anfrage',
  'The interface shows only a spinner until the whole answer exists': 'Die Oberfläche zeigt nur einen Spinner, bis die ganze Antwort fertig ist',
  'Nothing to read yet, no way to stop': 'Noch nichts zu lesen, keine Möglichkeit zu stoppen',
  Answer: 'Antwort',
  'The full answer appears at once': 'Die vollständige Antwort erscheint auf einmal',
  Stream: 'Streaming',
  'The answer is written in chunks': 'Die Antwort wird in Chunks geschrieben',
  'The caret exists only while text is arriving': 'Die Schreibmarke gibt es nur, solange Text ankommt',
  Reading: 'Lesen',
  'Scrolling up pauses auto-scroll': 'Nach oben scrollen pausiert das automatische Scrollen',
  'The view stays where the reader is; a pill offers the way back': 'Die Ansicht bleibt an der Leseposition; ein Button bietet den Weg zurück',
  'Without following, new text arrives below the visible area': 'Ohne Mitscrollen kommt neuer Text unterhalb des sichtbaren Bereichs an',
  'A pill offers the way to the end': 'Ein Button bietet den Weg zum Ende',
  'Back at the latest text': 'Zurück beim neuesten Text',
  'Copy and Regenerate appear once the answer is complete': '„Kopieren“ und „Neu generieren“ erscheinen, sobald die Antwort vollständig ist',
  'One polite announcement for the whole answer': 'Eine einzige Ansage (polite) für die ganze Antwort',
  Stop: 'Stoppen',
  'Stop generating keeps the partial answer': '„Generierung stoppen“ behält die Teilantwort',
  'The answer is marked as stopped and can be regenerated': 'Die Antwort ist als gestoppt markiert und lässt sich neu generieren',
} satisfies Dictionary

export const keep: Keep = [
  // The code block of the answer (shown while it streams in, too).
  /^const reader = response\.body\.getReader\(\)/,
]
