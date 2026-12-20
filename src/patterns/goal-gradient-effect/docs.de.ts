import type { DocsTranslation } from '@/registry/localize'
import type { GoalGradientConfig } from './index'

const documentation: DocsTranslation<GoalGradientConfig>['documentation'] = {
  overview: {
    whatItIs:
      'Der Goal-Gradient-Effekt ist die Neigung, sich einem Ziel zu nähern, die mit der Nähe zum Ziel zunimmt. Laws of UX leitet daraus ab, dass Nutzer umso schneller auf den Abschluss einer Aufgabe hinarbeiten, je näher sie ihm sind, und dass ein klarer Hinweis auf den Fortschritt sie motivieren hilft, Aufgaben abzuschließen.',
    howItWorks:
      'Eine Checkliste zur Profileinrichtung erscheint mit zwei Fortschrittsanzeigen, die dieselbe echte Arbeit verfolgen. Die erste zählt nur die noch offenen Schritte und beginnt bei null. Die zweite zählt auch die Schritte mit, die tatsächlich schon früher erledigt wurden (Konto erstellen, E-Mail-Adresse bestätigen). Sind höchstens zwei Schritte übrig, lässt sich die letzte Etappe mit einem dickeren, farbigen Balken und einer Meldung hervorheben. Die Demo veranschaulicht die Idee und misst keine Verhaltensänderung.',
    trigger: 'Drücken von „Schritt erledigen“, um beide Anzeigen voranzubringen.',
    whyUseful:
      'Er ist ein Anstoß, mit echten Informationen zu zeigen, wo jemand in einem Ablauf steht und wie weit das Ende entfernt ist, statt die Person raten zu lassen.',
    userExperience:
      'Ein Balken, der mit echter früherer Arbeit bereits teilweise gefüllt beginnt und gegen Ende deutlicher wird, macht die verbleibende Strecke leicht ablesbar.',
    commonlyUsed: ['Profilvervollständigung', 'Onboarding-Checklisten', 'Mehrstufige Formulare', 'Treue- und Stempelkarten', 'Kursfortschritt'],
  },
  technical: {
    animationProperties: ['width (300 ms)', 'height und background-color (200 – 300 ms)'],
    implementationTechniques: [
      'role="progressbar" mit aria-valuemin, aria-valuemax, aria-valuenow und einem gut lesbaren aria-valuetext',
      'Fortschritt, abgeleitet aus einer Liste echter Schritte, wobei bereits erledigte nur dann enthalten sind, wenn sie wirklich stattgefunden haben',
      'Ein Modifikator für die letzte Etappe (verbleibend ≤ 2), der Höhe, Farbe und Meldung des Balkens ändert',
      'Eine Live-Region mit aria-live="polite", die jeden erledigten Schritt ansagt',
    ],
    suggestedTiming: 'Breite des Balkens 250 – 350 ms; keine sich wiederholende Animation.',
    suggestedEasing: 'ease-out',
    performance: ['Übergänge der Breite an zwei Elementen; keine Layoutarbeit außerhalb der Übergänge.'],
    accessibility: [
      'Den Fortschritt als Text und über die Rolle progressbar bereitstellen, nicht nur als farbigen Balken.',
      'Die letzte Etappe wird durch eine Textmeldung markiert und nicht allein durch Farbe.',
      'Erledigte und offene Schritte verwenden Icons mit zugänglichen Namen, nicht nur Farbe.',
      'Die Demo gibt keine Garantie für Konformität.',
    ],
  },
  bestPractices: {
    whenToUse: [
      'Mehrstufige Aufgaben mit klar definiertem Ende',
      'Onboarding- oder Vervollständigungsabläufe mit echten, zählbaren Schritten',
      'Fälle, in denen Nutzer möglicherweise nicht wissen, wie viel noch fehlt',
    ],
    whenNotToUse: ['Aufgaben mit unbekannter Länge', 'Situationen, in denen Schritte erfunden oder aufgebläht werden könnten, um besser auszusehen'],
    recommendedBehavior: [
      'Einen klaren Hinweis auf den Fortschritt geben',
      'Nur Arbeit zählen, die tatsächlich erledigt wurde',
      'In klaren Worten sagen, was noch fehlt („noch 2 Schritte“)',
      'Überspringen oder Verlassen ohne Nachteil erlauben',
    ],
    commonMistakes: [
      'Vorgetäuschter oder aufgefüllter Fortschritt (Laws of UX erwähnt künstlichen Fortschritt; diese Demo verwendet ihn bewusst nicht, weil erfundene Schritte Menschen in die Irre führen)',
      'Ein Balken, der zurückspringt oder während der Aufgabe seine Gesamtzahl ändert',
      'Fortschritt, der nur über Farbe gezeigt wird',
      'Das Prinzip als garantierte Conversion-Taktik behandeln',
    ],
    mobile: ['Den Balken und die Meldung zu den verbleibenden Schritten auf kleinen Bildschirmen ohne Scrollen sichtbar halten.'],
    reducedMotion:
      'Die Übergänge glätten nur Änderungen von Breite und Farbe; der Zustand ist auch ohne sie vollständig sichtbar, daher ist keine eigene Alternative nötig.',
  },
  useCases: [
    { context: 'Onboarding', example: 'Profil zu 3 von 5 vollständig, mit einer Liste der verbleibenden Schritte.' },
    { context: 'Treuekarte', example: 'Bereits gesammelte Stempel auf der Karte, mit der Zahl der noch fehlenden.' },
    { context: 'Checkout', example: 'Schritt 2 von 3, mit beschriftetem letztem Schritt.' },
  ],
  interpretationNote:
    'Laws of UX beschreibt den Effekt und erwähnt künstlichen Fortschritt. Diese Seite zeigt bewusst nur ehrlichen Fortschritt: Beide Anzeigen bestehen aus echten Schritten, und die zweite unterscheidet sich allein dadurch, dass sie Schritte mitzählt, die wirklich erledigt wurden. Sie ist eine Veranschaulichung, kein Beleg für irgendeine Effektstärke.',
}

function implementation(_config: GoalGradientConfig): ReturnType<DocsTranslation<GoalGradientConfig>['implementation']> {
  return {
    react: {
      explanation: 'Fortschritt aus echten Schritten, einschließlich früher wirklich erledigter Schritte, mit hervorgehobener letzter Etappe.',
      notes: ['Nie Schritte hinzufügen, nur damit der Balken weiter fortgeschritten aussieht.'],
    },
    css: { explanation: 'Die letzte Etappe bekommt einen dickeren, akzentuierten Balken.' },
  }
}

function prompt(config: GoalGradientConfig): string {
  return `Baue in React und TypeScript eine Veranschaulichung des Goal-Gradient-Effekts, wie Laws of UX ihn beschreibt: Die Neigung, sich einem Ziel zu nähern, nimmt mit der Nähe zum Ziel zu; zeige deshalb einen klaren Hinweis auf den Fortschritt.

Inhalt: eine Checkliste zur Profileinrichtung. ${config.steps} Schritte sind noch offen (Profilfoto hinzufügen, Kalender verbinden, Teammitglied einladen, …). Zeige zwei Panels, die dieselbe Arbeit verfolgen: „Beginnt bei null“ zählt nur diese ${config.steps} Schritte; „Zeigt bisherigen Fortschritt“ zählt zusätzlich ${config.priorDone} Schritte, die wirklich schon früher erledigt wurden (Konto erstellen, E-Mail-Adresse bestätigen, …). Ein Button „Schritt erledigen“ bringt beide voran; ein Button „Zurücksetzen“ stellt sie wieder her.

Jedes Panel hat ein role="progressbar" mit aria-valuenow und aria-valuetext, eine Zählung „n von N“ und eine Meldung („noch k offen“). ${config.nearGoal ? 'Sind höchstens zwei Schritte übrig, mache den Balken dicker und farbig und schreibe „Fast geschafft: noch k Schritte“ (als Text, nicht allein über Farbe).' : 'Ändere die Gestaltung gegen Ende nicht.'}

Ethik: Füge einen kurzen Hinweis hinzu, dass nur echter Fortschritt gezählt wird; fülle die Liste nicht mit erfundenen Schritten auf. Behaupte keine Prozentwerte oder Studienergebnisse; sage, dass dies eine Veranschaulichung ist, keine Messung. Sage jeden erledigten Schritt in einer Live-Region mit aria-live="polite" an; verwende Design-Tokens.`
}

export { documentation, implementation, prompt }
