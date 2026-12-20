import type { DocsTranslation } from '@/registry/localize'
import type { AvatarStackConfig } from './index'

const documentation: DocsTranslation<AvatarStackConfig>['documentation'] = {
  overview: {
    whatItIs:
      'Ein Avatar-Stapel (auch Avatargruppe oder Facepile genannt) zeigt mehrere Personen als überlappende Avatare, gefolgt von einem „+N“-Chip für den Rest. Die aufklappende Variante fächert die Avatare bei Hover, Klick oder Tastaturfokus auf, sodass jede Person zu einem einzeln beschrifteten, erreichbaren Ziel wird.',
    howItWorks:
      'Alle Avatare sind absolut in einem Container fester Größe positioniert. Im eingeklappten Zustand wird Avatar i um i × (Durchmesser − Überlappung) verschoben, im aufgeklappten um i × (Durchmesser + Abstand). Ein kurzer Übergang mit einer kleinen Verzögerung pro Element (Staffelung) erzeugt das Auffächern. Ein Ring in der Flächenfarbe trennt überlappende Avatare. Der fokussierte oder gehoverte Avatar hebt sich leicht an und zeigt einen Tooltip mit dem Namen der Person.',
    trigger: 'Hover des Zeigers über dem Stapel, Tastaturfokus auf einem Avatar oder ein Klick, je nach Konfiguration.',
    whyUseful:
      'Die eingeklappte Form spart Platz und vermittelt trotzdem „mehrere Personen“. Das Aufklappen bei Bedarf gibt Zugriff auf einzelne Personen, ohne dauerhaft Platz zu verbrauchen oder eine weitere Ansicht zu öffnen.',
    userExperience: 'Die Gruppe wirkt kompakt und aufgeräumt; greift man nach ihr, teilen sich die Avatare wie ein Blatt Spielkarten, und die Namen werden verfügbar.',
    commonlyUsed: [
      'Kopfbereiche von Projekten und Dokumenten mit den Mitwirkenden',
      'Karten in Boards und Listen (zuständige Personen)',
      'Teilnehmende an Meetings und Anrufen',
      'Beteiligte an Kommentaren und Threads',
    ],
  },
  technical: {
    animationProperties: ['transform: translateX() translateY() scale()', 'transition-delay (Staffelung)', 'z-index für die Stapelreihenfolge'],
    implementationTechniques: [
      'Container fester Größe, damit der aufgeklappte Stapel benachbarte Inhalte nicht neu umbricht',
      'Absolute Positionierung mit transform-Versatz pro Index (oder negative Margins für einen statischen Stapel)',
      'Ein Ring (box-shadow) in der Hintergrundfarbe, um überlappende Avatare zu trennen',
      'Stapelreihenfolge: Im eingeklappten Zustand liegen frühere Avatare über späteren; der aktive Avatar liegt obenauf',
      'Ein am Avatar verankerter Tooltip, der bei Hover und Fokus erscheint (und nicht nur bei Hover)',
      'Roving-Tastaturnavigation mit ArrowLeft, ArrowRight, Home und End',
    ],
    suggestedTiming: '200 – 400 ms pro Avatar mit 15 – 40 ms Staffelung; das gesamte Auffächern sollte unter etwa 500 ms bleiben.',
    suggestedEasing: 'Ein sanftes Überschwingen wie cubic-bezier(0.34, 1.35, 0.64, 1) oder eine Feder; ease-out, wenn kein Überschwingen gewünscht ist.',
    performance: [
      'Nur transform ändert sich, daher bleibt die Bewegung auf dem Compositor.',
      'margin oder width der Avatare nicht animieren; das löst in jedem Frame ein Layout aus.',
      'Die Zahl der Avatare klein halten (etwa 3 – 7) und den Rest in einem Chip zusammenfassen.',
    ],
    accessibility: [
      'Jeder Avatar muss per Tastatur erreichbar sein und einen zugänglichen Namen haben (Name und Rolle der Person), nicht nur einen Tooltip.',
      'Hover darf nicht der einzige Auslöser sein: auch bei Fokus oder bei Aktivierung aufklappen.',
      'Dem Überlauf-Chip einen zugänglichen Namen geben, der die verborgenen Personen aufzählt oder zählt, und eine Möglichkeit bieten, alle zu sehen (ein Menü oder einen Dialog).',
      'Tooltips auch bei Fokus anzeigen und mit Esc schließen; wichtige Aktionen nicht ausschließlich in den Tooltip legen.',
      'Für ausreichenden Kontrast der Initialen auf ihren getönten Hintergründen sorgen und Personen nicht allein über die Farbe kennzeichnen.',
      'Bei prefers-reduced-motion: reduce ohne Staffelung und ohne Überschwingen aufklappen.',
    ],
  },
  bestPractices: {
    whenToUse: [
      'Eine kleine Gruppe von Mitwirkenden oder zuständigen Personen auf begrenztem Raum zeigen',
      'Wenn einzelne Personen manchmal wichtig sind (Profil, Erwähnung, Filter)',
      'Kopfbereiche und Karten, in denen die vollständige Liste zu breit wäre',
    ],
    whenNotToUse: [
      'Große Gruppen, deren Liste durchsuchbar oder seitenweise sein sollte (einen Dialog oder ein Menü verwenden)',
      'Reine Touch-Kontexte, wenn sich der Stapel nur per Hover erkunden lässt',
    ],
    recommendedBehavior: [
      'Die Größe des Containers beim Aufklappen unverändert lassen.',
      'Jede Person per Tastatur erreichbar machen und die Namen bereitstellen.',
      'Einen „+N“-Chip für den Überlauf verwenden und ihn die vollständige Liste öffnen lassen.',
      'Initialen oder einen Platzhalter verwenden, wenn kein Foto vorhanden ist.',
    ],
    commonMistakes: [
      'Tooltips, die nur bei Hover erscheinen',
      'Den Container vergrößern, sodass das umgebende Layout springt',
      'Eine so große Überlappung, dass die Initialen unlesbar werden',
      'Dem Überlauf-Chip keine Aktion geben',
    ],
    mobile: [
      'Auf Touchscreens gibt es kein Hover: Tippen auf den Stapel klappt ihn auf oder öffnet die vollständige Liste in einem Sheet. Jeden aufgeklappten Avatar mindestens 24 CSS-Pixel groß halten (besser 44).',
    ],
    reducedMotion: 'Sofort (oder mit einem sehr kurzen Übergang) aufklappen, ohne Überschwingen und Staffelung; Tooltips und Fokusverhalten bleiben unverändert.',
  },
  useCases: [
    { context: 'Projektmanagement', example: 'Zuständige Personen auf einer Karte oder Mitwirkende im Kopfbereich eines Projekts.' },
    { context: 'Dokumenteditoren', example: 'Personen, die ein Dokument gerade ansehen.' },
    { context: 'Messaging', example: 'Teilnehmende eines Channels oder Threads.' },
  ],
  interpretationNote:
    '„Avatar fan-out“ ist ein beschreibender Name. Die etablierten Begriffe für die statische Komponente sind Avatar Group, Avatar Stack oder Facepile; dieser Eintrag behandelt die Variante, die bei Interaktion aufklappt.',
}

function implementation(config: AvatarStackConfig): ReturnType<DocsTranslation<AvatarStackConfig>['implementation']> {
  const { trigger, maxVisible } = config
  return {
    css: {
      explanation: `Auffächern nur mit CSS für ${maxVisible} Avatare plus einen Überlauf-Chip. Jedes Element setzt seinen Index in --i. ${trigger === 'hover' ? 'Der Stapel klappt bei :hover und :focus-within auf.' : 'aria-expanded an .stack über einen Klick-Handler umschalten.'}`,
      notes: ['Tooltips lassen sich mit einem ::after-Pseudoelement bauen, das data-name ausliest, aber ein echtes Tooltip-Element ist leichter barrierefrei zu machen.'],
    },
    react: {
      explanation: 'Eine Komponente mit derselben Geometrie, Tastaturnavigation und einem barrierefreien Überlauf-Chip.',
      notes: ['openProfile durch eine eigene Aktion ersetzen. Eine Prüfung auf prefers-reduced-motion ergänzen, die DURATION und STAGGER auf 0 setzt.'],
    },
  }
}

function prompt(config: AvatarStackConfig): string {
  const { trigger, overlap, gap, duration, stagger, maxVisible } = config
  return `Implementiere einen aufklappenden Avatar-Stapel (Avatar Group / Facepile) für den Kopfbereich eines Projekts.

Eingeklappter Zustand
- Zeige ${maxVisible} runde Avatare mit Initialen auf sanft getönten Hintergründen (keine externen Bilder), die jeweils den vorherigen um ${overlap} px überlappen, gefolgt von einem „+N“-Überlauf-Chip für die übrigen Personen. Trenne überlappende Avatare mit einem 2 px breiten Ring in der Flächenfarbe. Frühere Avatare liegen über späteren.
- Der Container hat eine feste Breite, die der aufgeklappten Breite entspricht, sodass das Aufklappen benachbarte Inhalte nie verschiebt.

Aufklappen
- ${trigger === 'hover' ? 'Der Stapel klappt auf, solange der Zeiger darüber ist oder ein Avatar Tastaturfokus hat.' : 'Ein Klick auf den Stapel klappt ihn auf; Esc oder ein Klick außerhalb klappt ihn ein. Ein Klick auf einen Avatar im aufgeklappten Zustand wählt diese Person aus.'}
- Jeder Avatar verschiebt sich horizontal an seinen eigenen Platz, mit ${gap} px Abstand. Dauer ${duration} ms, Easing cubic-bezier(0.34, 1.35, 0.64, 1) (leichtes Überschwingen), Staffelung ${stagger} ms pro Avatar (beim Einklappen in umgekehrter Reihenfolge).
- Der gehoverte oder fokussierte Avatar hebt sich um 3 px an, skaliert auf 1,08 und zeigt darüber einen Tooltip mit Name und Rolle der Person. Der Tooltip des Überlauf-Chips zählt die verborgenen Personen auf.
- Nur transform animieren.

Barrierefreiheit
- role="group" mit einem zugänglichen Namen; jeder Avatar ist ein Button mit Name und Rolle der Person als zugänglichem Namen. Der Name des Überlauf-Chips zählt die verborgenen Personen auf, und der Chip öffnet die vollständige Liste.
- Pfeiltasten, Pos1 und Ende bewegen den Fokus zwischen den Avataren. Tooltips erscheinen bei Fokus ebenso wie bei Hover, und Esc schließt sie.
- Bei prefers-reduced-motion: reduce ohne Staffelung und ohne Überschwingen aufklappen.

Endergebnis: ein kompakter Stapel, der in Ruhe als Gruppe wirkt und bei Interaktion zu einer Reihe einzeln erreichbarer, beschrifteter Personen wird.`
}

export { documentation, implementation, prompt }
