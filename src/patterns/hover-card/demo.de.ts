import type { Dictionary } from '@/i18n'
import type { Keep } from '@/i18n/demo'

export default {
  // Sample people (names and places stay): roles and bios
  'Design lead': 'Leitung Design',
  'Content strategist': 'Content-Strategie',
  'Frontend engineer': 'Frontend-Entwicklung',
  'Leads product design at Northwind. Writes about onboarding and accessibility.': 'Leitet das Produktdesign bei Northwind. Schreibt über Onboarding und Barrierefreiheit.',
  'Owns product copy and the help center. Believes every button label is a promise.':
    'Verantwortet die Produkttexte und das Hilfecenter. Überzeugt, dass jede Button-Beschriftung ein Versprechen ist.',
  'Builds design-system components and keeps the keyboard shortcuts honest.': 'Baut Komponenten für das Designsystem und sorgt dafür, dass die Tastenkürzel halten, was sie versprechen.',

  // Thread
  'Onboarding v2 · Design review': 'Onboarding v2 · Design-Review',
  '{count} comment': '{count} Kommentar',
  '{count} comments': '{count} Kommentare',
  Comments: 'Kommentare',
  'Thanks everyone for the quick turnaround. <mention/>, can you confirm the empty-state copy before Friday?':
    'Danke allen für die schnelle Umsetzung. <mention/>, bestätigst du den Empty-State-Text vor Freitag?',
  'Confirmed, the copy is final. <mention/> flagged a contrast issue on step three.': 'Bestätigt, der Text ist final. <mention/> hat ein Kontrastproblem in Schritt drei gemeldet.',
  'Fixed in the latest build. Thanks for catching it, <mention/>!': 'Im neuesten Build behoben. Danke fürs Entdecken, <mention/>!',

  // Card
  Follow: 'Folgen',
  Following: 'Folge ich',
  '<count>{followers}</count> followers': '<count>{followers}</count> Follower',
  '<count>{following}</count> following': '<count>{following}</count> Gefolgte',
  'Following {name}': 'Du folgst jetzt {name}',
  'Unfollowed {name}': 'Du folgst {name} nicht mehr',

  // Script
  Flicker: 'Flackern',
  'Without delays, every name the pointer touches opens a card': 'Ohne Verzögerungen öffnet jeder Name, den der Zeiger berührt, eine Karte',
  'Cards open and close on every crossing, even though the pointer was only passing by': 'Karten öffnen und schließen sich bei jedem Überqueren, obwohl der Zeiger nur vorbeizog',
  Gap: 'Lücke',
  'Moving toward the card closes it: there is a gap and no close delay': 'Die Bewegung zur Karte schließt sie: Es gibt eine Lücke und keine Schließverzögerung',
  'The card vanished before the pointer arrived, so its button cannot be reached': 'Die Karte verschwand, bevor der Zeiger ankam, daher ist ihr Button nicht erreichbar',
  'Open delay': 'Öffnungsverzögerung',
  'Pointing at a mention opens a preview card at once': 'Zeigst du auf eine Erwähnung, öffnet sich sofort eine Vorschaukarte',
  'Resting on a mention opens a preview card after a short delay': 'Ruht der Zeiger auf einer Erwähnung, öffnet sich nach kurzer Verzögerung eine Vorschaukarte',
  'The card adds detail; the name and the comment already say who this is': 'Die Karte ergänzt Details; Name und Kommentar zeigen bereits, wer das ist',
  Bridge: 'Brücke',
  'A hover bridge lets the pointer travel into the card': 'Eine Hover-Brücke lässt den Zeiger in die Karte wandern',
  'A close delay gives the pointer time to travel into the card': 'Eine Schließverzögerung gibt dem Zeiger Zeit, in die Karte zu wandern',
  'Without a bridge or a close delay, the card closes on the way to it': 'Ohne Brücke und Schließverzögerung schließt sich die Karte auf dem Weg zu ihr',
  'A close delay and a hover bridge let the pointer travel into the card': 'Eine Schließverzögerung und eine Hover-Brücke lassen den Zeiger in die Karte wandern',
  Intent: 'Absicht',
  'Without an open delay, passing over a name already opens its card': 'Ohne Öffnungsverzögerung öffnet schon das Überfahren eines Namens dessen Karte',
  'Passing over names without resting opens nothing': 'Wer über Namen hinwegfährt, ohne zu verweilen, öffnet nichts',
  Keyboard: 'Tastatur',
  'Keyboard focus on the link opens the card; Escape closes it': 'Tastaturfokus auf dem Link öffnet die Karte; Esc schließt sie',
  'Escape dismisses the card; the link keeps focus': 'Esc schließt die Karte; der Link behält den Fokus',
} satisfies Dictionary

export const keep: Keep = [
  // Sample people, their handles and places.
  'Maya Chen',
  'Jonas Weber',
  'Priya Nair',
  /^@\w+$/,
  'Berlin',
  'Hamburg',
  'Pune',
]
