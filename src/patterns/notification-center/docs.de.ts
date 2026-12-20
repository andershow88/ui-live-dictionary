import type { DocsTranslation } from '@/registry/localize'
import type { NotificationCenterConfig } from './index'

const documentation: DocsTranslation<NotificationCenterConfig>['documentation'] = {
  overview: {
    whatItIs:
      'Eine Benachrichtigungszentrale ist ein dauerhafter Posteingang für System- und soziale Ereignisse, meist geöffnet über einen Glocken-Button mit einem Badge für ungelesene Einträge. Anders als ein Toast behält sie Meldungen, bis sie gesehen und erledigt wurden.',
    howItWorks:
      'Die Glocke zeigt die Zahl ungelesener Einträge (begrenzt, zum Beispiel „9+“). Beim Öffnen erscheint ein Panel mit Benachrichtigungen, nach Zeit gruppiert (Heute, Früher). Ungelesene Einträge tragen einen Punkt; ein Klick auf einen Eintrag markiert ihn als gelesen, und die Zahl im Badge sinkt. „Alle als gelesen markieren“ leert alles, Tabs filtern die Liste (Alle, Erwähnungen), und eine Benachrichtigung, die bei offenem Panel eintrifft, wird oben mit einer kurzen Hervorhebung eingefügt und assistiven Technologien höflich angesagt.',
    trigger: 'Öffnen der Glocke oder ein Ereignis vom Server (Push, Polling, eine Live-Verbindung).',
    whyUseful:
      'Flüchtige Toasts verschwinden, und alles Verpasste ist verloren. Eine Benachrichtigungszentrale macht aus Ereignissen eine beständige Warteschlange, die sich im eigenen Tempo abarbeiten lässt, und das Badge zeigt, ob sich ein Blick lohnt.',
    userExperience: 'Eine ruhige, auf einen Blick erfassbare Zahl an der Glocke; eine Liste, die Reihenfolge und Zustand behält; kein Druck, sofort zu reagieren, wenn etwas eintrifft.',
    commonlyUsed: ['Kollaborations- und Projekttools', 'Soziale Netzwerke und Community-Produkte', 'Entwicklerplattformen (Builds, Reviews, Erwähnungen)', 'Admin-Konsolen mit Systemwarnungen'],
  },
  technical: {
    animationProperties: ['transform (Aufploppen des Badges, Versatz beim Einfügen)', 'opacity', 'background-color (verblassende Hervorhebung)', 'transform per FLIP für das Neuanordnen der Liste'],
    implementationTechniques: [
      'Zustand: eine Liste von Benachrichtigungen mit einem Ungelesen-Flag, einer aus dem Zeitstempel abgeleiteten Gruppe und einer abgeleiteten Zahl ungelesener Einträge.',
      'Badge: die angezeigte Zahl begrenzen (min(count, max) mit einem „+“) und denselben Wert in den zugänglichen Namen des Buttons schreiben, zum Beispiel „Benachrichtigungen, 9+ ungelesen“: Der sichtbare Text des Badges muss im Namen enthalten sein (WCAG Label in Name). Das Badge-Element selbst vor assistiven Technologien verbergen, um doppelte Ansagen zu vermeiden.',
      'Beim Klick bzw. Aktivieren als gelesen markieren (und optional, wenn der Eintrag einen Moment lang sichtbar war); ein ausdrückliches „Alle als gelesen markieren“ anbieten.',
      'Eingehende Einträge oben in ihrer Gruppe einfügen. Das Neuanordnen mit FLIP animieren und die neue Zeile mit einem Hintergrund hervorheben, der verblasst.',
      'Eingänge in einer höflichen Live-Region (role="status" oder aria-live="polite") mit einem kurzen Satz ansagen; den Fokus nicht verschieben.',
      'In der Produktion ein nicht modales Popover oder einen Dialog (die Popover API oder eine Bibliothek) an der Glocke verankern; diese Demo hält das Panel innerhalb ihrer Fläche.',
    ],
    suggestedTiming: 'Aufploppen des Badges 250 – 350 ms; Einfügen 300 ms; Verblassen der Hervorhebung 1,5 – 2,5 s, damit sie bemerkt wird, aber nicht ablenkt.',
    suggestedEasing: 'ease-out für Eintritte; ease-out für das Verblassen der Hervorhebung.',
    performance: [
      'Nur die geänderten Zeilen animieren; Hervorhebung und Neuanordnen nutzen transforms und einen Übergang von background-color an einem Element.',
      'Bei langen Verläufen die Liste virtualisieren oder ältere Einträge seitenweise laden.',
    ],
    accessibility: [
      'Die Glocke ist ein Button mit aria-expanded und aria-controls und einem zugänglichen Namen, der die (begrenzte) Zahl ungelesener Einträge aus dem Badge enthält.',
      'Ungelesen wird nicht allein durch den Punkt vermittelt: visuell verborgenen Text wie „Ungelesen“ ergänzen und fette Schrift als zusätzlichen Hinweis erwägen.',
      'Tabs folgen dem WAI-ARIA-Tabs-Pattern (Pfeiltasten wechseln den Tab, der ausgewählte Tab hat aria-selected="true").',
      'Esc schließt das Panel und gibt den Fokus in einer echten Umsetzung an die Glocke zurück.',
      'Neue Eingänge werden höflich angesagt und stehlen nie den Fokus.',
    ],
    compatibility: ['Die Popover API ist der Weg der Plattform für ein echtes Panel; per Feature-Erkennung prüfen und, wo sie fehlt, auf ein positioniertes Element zurückfallen.'],
  },
  bestPractices: {
    whenToUse: ['Ereignisse, die man später durchsehen möchte', 'Produkte mit mehreren Ereignisquellen (Erwähnungen, Kommentare, Systemmeldungen)', 'Wenn eine verpasste Meldung echte Kosten hat'],
    whenNotToUse: [
      'Reine Bestätigungen eigener Aktionen (einen Toast oder eine Inline-Rückmeldung verwenden)',
      'Dringende und blockierende Ereignisse (einen Alert oder Dialog verwenden)',
      'Sehr unwichtiges Rauschen, das die Liste überfluten würde',
    ],
    recommendedBehavior: [
      'Nach Zeit gruppieren und eine stabile Reihenfolge halten, das Neueste zuerst.',
      'Den Ungelesen-Zustand deutlich, aber ruhig zeigen und gelesen/ungelesen umkehrbar machen, wo es darauf ankommt.',
      'Das Badge ehrlich halten: Es sollte verschwinden, wenn die Einträge wirklich erledigt sind.',
      'Filtern und alles mit einer Aktion als gelesen markieren lassen.',
    ],
    commonMistakes: [
      'Ein Badge, das nie verschwindet oder Dinge zählt, die in der Liste nicht zu finden sind',
      'Alles als gelesen markieren, nur weil das Panel geöffnet wurde, sodass der Überblick verloren geht',
      'Jeden Eingang assertiv ansagen und Screenreader-Nutzer damit unterbrechen',
      'Gelesen und ungelesen allein durch Farbe unterscheiden',
    ],
    mobile: ['Auf kleinen Bildschirmen die Zentrale als ganze Seite oder Sheet mit größeren Zeilen zeigen; das Badge an der Tab-Leiste oder am Icon in der Kopfzeile behalten.'],
    reducedMotion:
      'Das Aufploppen des Badges und das Hereingleiten beim Einfügen werden durch eine kurze Änderung der Deckkraft ersetzt, und die neue Zeile wird weiterhin mit einer verblassenden Hintergrundfarbe hervorgehoben; der Text „Gerade eben“, der Ungelesen-Punkt und die Ansage der Live-Region tragen die Information.',
  },
  useCases: [
    { context: 'Team-Arbeitsbereich', example: 'Erwähnungen und Kommentare sammeln sich in einem Posteingang mit einer Zahl ungelesener Einträge an der Glocke.' },
    { context: 'Code-Hosting und CI', example: 'Review-Anfragen und Build-Ergebnisse treffen als dauerhafte Benachrichtigungen ein.' },
    { context: 'Admin-Dashboard', example: 'Systemwarnungen wie Speichergrenzen bleiben sichtbar, bis sie bestätigt werden.' },
  ],
}

function implementation(_config: NotificationCenterConfig): ReturnType<DocsTranslation<NotificationCenterConfig>['implementation']> {
  return {
    react: {
      explanation: 'Glocke mit begrenztem Badge und einem zutreffenden zugänglichen Namen, eine gruppierte Liste, Markieren als gelesen und eine höfliche Ansage für neue Eingänge.',
      notes: ['Das Badge ist aria-hidden, weil der Name des Buttons die Zahl bereits enthält.', 'Die Live-Region muss existieren, bevor die erste Ansage hineingeschrieben wird.'],
    },
    css: {
      label: 'CSS (Badge und Hervorhebung)',
      explanation: 'Die beiden Animationen des Patterns: das Aufploppen des Badges (erneut auslösen mit Element.animate oder durch Umschalten einer Klasse) und die Hervorhebung, die auf einer neu eingefügten Zeile verblasst.',
    },
  }
}

function prompt(config: NotificationCenterConfig): string {
  const { badgeMax, highlight, animateBadge } = config
  return `Implementiere eine Benachrichtigungszentrale: einen Glocken-Button in der Kopfzeile einer Anwendung mit einem Badge für ungelesene Einträge und einem Panel mit gruppierten Benachrichtigungen.

Glocke und Badge
- Das Badge zeigt die Zahl ungelesener Einträge und endet bei „${badgeMax}+“. ${animateBadge ? 'Ändert sich die Zahl, ploppt das Badge auf (scale 0.6 → 1.18 → 1 über etwa 320 ms).' : 'Die Zahl ändert sich ohne Animation.'} Bei null verschwindet es.
- Die Glocke ist ein Button mit aria-expanded und aria-controls, und ihr zugänglicher Name enthält dieselbe begrenzte Zahl wie das Badge, zum Beispiel „Benachrichtigungen, 9+ ungelesen“. Das Badge-Element selbst ist aria-hidden.

Panel
- Kopfzeile „Benachrichtigungen“ mit einem Button „Alle als gelesen markieren“ (deaktiviert, wenn nichts ungelesen ist) und Tabs Alle / Erwähnungen, die dem WAI-ARIA-Tabs-Pattern folgen.
- Benachrichtigungen sind unter „Heute“ und „Früher“ gruppiert, das Neueste zuerst. Jeder Eintrag hat ein Icon, die handelnde Person in Fett, die Meldung, eine relative Zeitangabe und bei ungelesenen Einträgen einen blauen Punkt mit visuell verborgenem Text „Ungelesen“. Das Aktivieren eines Eintrags markiert ihn als gelesen.
- Eine Benachrichtigung, die bei offenem Panel eintrifft, wird oben unter „Heute“ eingefügt. Vorhandene Zeilen bewegen sich mit einer FLIP-Animation, die neue Zeile gleitet herein und hat einen blauen Hintergrund, der über ${highlight} ms verblasst. In einer höflichen Live-Region ansagen („Neue Benachrichtigung: …“); den Fokus nie verschieben.
- Esc schließt das Panel.

Abgrenzung zu Toasts: Flüchtige Toasts allein verlieren verpasste Meldungen; die Zentrale behält sie.

Barrierefreiheit und Performance
- Ungelesen darf nicht allein durch Farbe angezeigt werden. Zielflächen sind mindestens 24 × 24 px groß und haben einen sichtbaren Fokus.
- Bei prefers-reduced-motion: reduce das Aufploppen und Hereingleiten durch eine kurze Änderung der Deckkraft ersetzen und die verblassende Hervorhebung behalten.
- Nur transform, opacity und background-color animieren.

Erwartetes Ergebnis: ein ruhiger, beständiger Posteingang mit einem ehrlichen Badge.`
}

export { documentation, implementation, prompt }
