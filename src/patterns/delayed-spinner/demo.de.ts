import type { Dictionary } from '@/i18n'
import type { Keep } from '@/i18n/demo'

export default {
  Fast: 'Schnell',
  Medium: 'Mittel',
  Slow: 'Langsam',
  '2.5 s': '2,5 s',
  'Profile loaded': 'Profil geladen',
  'Report ready': 'Bericht fertig',
  'Export complete': 'Export abgeschlossen',
  'Mara Lindqvist · Product Designer': 'Mara Lindqvist · Produktdesignerin',
  'Q4 revenue summary · 12 pages': 'Umsatzübersicht Q4 · 12 Seiten',
  'customers.csv · 2.4 MB': 'customers.csv · 2,4 MB',

  'Simulated requests': 'Simulierte Anfragen',
  '{label} · {duration}': '{label} · {duration}',
  'Loading…': 'Wird geladen…',
  'Choose a request': 'Anfrage wählen',
  'Timeline: the indicator appears after {delay} ms and stays at least {min} ms': 'Zeitachse: Die Anzeige erscheint nach {delay} ms und bleibt mindestens {min} ms',
  'Timeline: the indicator appears immediately': 'Zeitachse: Die Anzeige erscheint sofort',
  'delay {ms} ms': 'Verzögerung {ms} ms',
  'no indicator': 'keine Anzeige',
  'Request in flight': 'Anfrage läuft',
  'Indicator visible (min {ms} ms)': 'Anzeige sichtbar (mind. {ms} ms)',
  'Indicator visible': 'Anzeige sichtbar',

  // Script
  'A fast request: 150 ms': 'Eine schnelle Anfrage: 150 ms',
  'The spinner flashes for a fraction of a second: a flicker, not feedback': 'Der Spinner blitzt für den Bruchteil einer Sekunde auf: ein Flackern, kein Feedback',
  'The response arrives before the delay: no indicator at all': 'Die Antwort kommt vor Ablauf der Verzögerung: gar keine Anzeige',
  'A medium request: 700 ms': 'Eine mittlere Anfrage: 700 ms',
  'The indicator spans the whole wait, however short': 'Die Anzeige deckt die ganze Wartezeit ab, wie kurz sie auch ist',
  'Once shown, the indicator stays for the minimum time so it does not blink': 'Einmal sichtbar, bleibt die Anzeige für die Mindestzeit, damit sie nicht blinkt',
  'A slow request: 2.5 s': 'Eine langsame Anfrage: 2,5 s',
} satisfies Dictionary

export const keep: Keep = []
