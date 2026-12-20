import type { Dictionary } from '@/i18n'
import type { Keep } from '@/i18n/demo'

export default {
  Finished: 'Gelesen',
  '< 1 min left': 'noch < 1 Min.',
  '{left} min left': 'noch {left} Min.',
  '{percent}% · {label}': '{percent} % · {label}',
  '{percent}%': '{percent} %',
  Article: 'Artikel',
  'Product design': 'Produktdesign',
  'Designing calm interfaces': 'Ruhige Oberflächen gestalten',
  'By Priya Nair · {minutes} min read': 'Von Priya Nair · {minutes} Min. Lesezeit',
  'Bar driven by: <b>{technique}</b>': 'Balken gesteuert durch: <b>{technique}</b>',
  'JavaScript scroll position → transform: scaleX()': 'JavaScript-Scrollposition → transform: scaleX()',

  // The article
  'Why calm interfaces win': 'Warum ruhige Oberflächen gewinnen',
  'Most products compete for attention. The ones people keep using tend to do the opposite: they answer quickly, stay out of the way, and make it obvious what happened after every action.':
    'Die meisten Produkte kämpfen um Aufmerksamkeit. Die Produkte, die Menschen dauerhaft nutzen, tun meist das Gegenteil: Sie antworten schnell, halten sich zurück und machen nach jeder Aktion deutlich, was passiert ist.',
  'Calm is not the absence of features. It is the careful ordering of them, so the next step is always the most visible one.':
    'Ruhe heißt nicht, auf Funktionen zu verzichten. Sie entsteht, wenn man Funktionen sorgfältig ordnet, sodass der nächste Schritt immer der sichtbarste ist.',
  'Start with the quiet moments': 'Beginne mit den stillen Momenten',
  'Think about what a person sees between tasks. An empty state, a loading indicator, a confirmation: these small moments set the tone far more than the landing page does.':
    'Überlege, was jemand zwischen zwei Aufgaben sieht. Ein leerer Zustand, eine Ladeanzeige, eine Bestätigung: Diese kleinen Momente prägen den Ton weit mehr als die Landingpage.',
  'Treat each of them as a message. A skeleton that matches the final layout says “this is on its way”; a spinner on a blank page says “wait and see”.':
    'Behandle jeden davon als Botschaft. Ein Skeleton, das dem fertigen Layout entspricht, sagt „das ist unterwegs“; ein Spinner auf einer leeren Seite sagt „abwarten und sehen“.',
  'Give feedback proportionate to the action': 'Gib Feedback passend zur Aktion',
  'A saved draft needs a whisper, a deleted project needs a clear confirmation, and a failed payment needs a loud, specific explanation. Matching the volume to the stakes keeps people informed without making them anxious.':
    'Ein gespeicherter Entwurf braucht ein Flüstern, ein gelöschtes Projekt eine klare Bestätigung und eine fehlgeschlagene Zahlung eine laute, konkrete Erklärung. Wer die Lautstärke daran ausrichtet, wie viel auf dem Spiel steht, hält Menschen auf dem Laufenden, ohne sie zu beunruhigen.',
  'Whenever possible, show the result where the person is already looking instead of adding a notification somewhere else.':
    'Zeige das Ergebnis nach Möglichkeit dort, wo die Person ohnehin hinschaut, statt irgendwo anders eine Benachrichtigung hinzuzufügen.',
  'Use motion to explain, not to decorate': 'Nutze Bewegung zum Erklären, nicht zum Schmücken',
  'Movement is a language for continuity. A panel that slides in from the edge it came from explains where it lives; a list item that fades while its neighbours close the gap explains what was removed.':
    'Bewegung ist eine Sprache für Kontinuität. Ein Panel, das von dem Rand hereingleitet, von dem es kommt, erklärt, wo es zu Hause ist; ein Listeneintrag, der verblasst, während seine Nachbarn die Lücke schließen, erklärt, was entfernt wurde.',
  'If an animation does not explain anything, it is probably just making the interface slower.': 'Wenn eine Animation nichts erklärt, macht sie die Oberfläche wahrscheinlich nur langsamer.',
  'Show progress where people need it': 'Zeige Fortschritt, wo Menschen ihn brauchen',
  'Long documents, multi-step forms and uploads all share one fear: not knowing how much is left. A progress cue answers that question without a single word, and it lets readers decide whether to continue now or come back later.':
    'Lange Dokumente, mehrstufige Formulare und Uploads teilen eine Sorge: nicht zu wissen, wie viel noch fehlt. Ein Fortschrittshinweis beantwortet diese Frage ohne ein einziges Wort und lässt Lesende entscheiden, ob sie jetzt weitermachen oder später zurückkommen.',
  'The cue should be passive. It should never demand attention, move on its own, or compete with the content.':
    'Der Hinweis sollte passiv sein. Er sollte nie Aufmerksamkeit fordern, sich nie von selbst bewegen und nie mit dem Inhalt konkurrieren.',
  'Measure what you ship': 'Miss, was du auslieferst',
  'Calm is easy to claim and hard to verify. Watch where people hesitate, which messages they dismiss unread, and how often they retry. Small changes in these numbers often tell a clearer story than any survey.':
    'Ruhe ist leicht behauptet und schwer nachzuweisen. Beobachte, wo Menschen zögern, welche Meldungen sie ungelesen wegklicken und wie oft sie es erneut versuchen. Kleine Veränderungen in diesen Zahlen erzählen oft eine klarere Geschichte als jede Umfrage.',
  'Review the results together, keep the changes that reduce effort, and retire the ones that only add noise.':
    'Prüfe die Ergebnisse gemeinsam, behalte die Änderungen, die den Aufwand verringern, und streiche die, die nur Lärm hinzufügen.',

  // Step Through
  'Top of the article': 'Anfang des Artikels',
  'The scroll position is zero, so the progress bar is empty and the label shows the full reading time.':
    'Die Scrollposition ist null, daher ist der Fortschrittsbalken leer, und die Beschriftung zeigt die volle Lesezeit.',
  'Scrolling fills the bar': 'Scrollen füllt den Balken',
  'The bar width tracks the fraction of the article that has scrolled by. In browsers with scroll-driven animations this is pure CSS; otherwise a script sets transform: scaleX().':
    'Die Breite des Balkens folgt dem Anteil des Artikels, der bereits vorbeigescrollt ist. In Browsern mit scrollgesteuerten Animationen ist das reines CSS; sonst setzt ein Skript transform: scaleX().',
  'Time left updates': 'Die Restzeit ändert sich',
  'The remaining reading time is estimated from the same fraction. It is computed in script in both paths.':
    'Die verbleibende Lesezeit wird aus demselben Anteil geschätzt. Sie wird in beiden Varianten per Skript berechnet.',
  'End of the article': 'Ende des Artikels',
  'At the bottom the bar is full and the label switches to a finished state.': 'Unten ist der Balken voll, und die Beschriftung wechselt in einen abgeschlossenen Zustand.',

  // Script
  Top: 'Anfang',
  'Without an indicator the reader cannot tell how long the article is': 'Ohne Anzeige erkennen Lesende nicht, wie lang der Artikel ist',
  'At the top the bar is empty': 'Am Anfang ist der Balken leer',
  Reading: 'Lesen',
  'Scrolling gives no sense of progress': 'Scrollen vermittelt kein Gefühl für den Fortschritt',
  'The bar fills as the article scrolls': 'Der Balken füllt sich, während der Artikel scrollt',
  'No cue where the reader is': 'Kein Hinweis, wo man gerade ist',
  'The fill tracks the scroll position': 'Die Füllung folgt der Scrollposition',
  'The article still looks endless': 'Der Artikel wirkt weiterhin endlos',
  'Time left updates with it': 'Die Restzeit ändert sich mit',
  Finish: 'Schluss',
  'There is no sign of the end either': 'Auch vom Ende ist nichts zu sehen',
  'At the end the bar is full': 'Am Ende ist der Balken voll',
  Back: 'Zurück',
} satisfies Dictionary

export const keep: Keep = [
  // Name of the sample publication.
  'Atlas Journal',
  // CSS shown as code.
  'CSS animation-timeline: scroll()',
]
