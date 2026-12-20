import type { Dictionary } from '@/i18n'
import type { Keep } from '@/i18n/demo'

export default {
  // Board lanes and sample tasks
  'To do': 'Offen',
  'In progress': 'In Arbeit',
  Done: 'Erledigt',
  'Fix signup redirect': 'Weiterleitung nach Registrierung beheben',
  'Write release notes': 'Versionshinweise schreiben',
  'Review analytics': 'Auswertungen prüfen',
  'Set up billing alerts': 'Abrechnungswarnungen einrichten',
  'Ship onboarding v2': 'Onboarding v2 starten',
  Design: 'Design',
  'Due Fri': 'Fällig Fr.',

  // Readout
  'Velocity-based tilt': 'Neigung nach Tempo',
  'Position-based tilt': 'Neigung nach Position',
  velocity: 'Tempo',
  tilt: 'Neigung',

  // Script
  'Pick up': 'Aufnehmen',
  'Pick up the card': 'Die Karte aufnehmen',
  'Fast drag': 'Schnell ziehen',
  'A fast drag makes the card lean into the movement': 'Bei schnellem Ziehen legt sich die Karte in die Bewegung',
  'Tilt grows with speed, in the direction of travel': 'Die Neigung wächst mit dem Tempo, in Bewegungsrichtung',
  'Hold still': 'Stillhalten',
  'Held still — the card straightens although it is far from where it started': 'Stillgehalten – die Karte richtet sich auf, obwohl sie weit von ihrem Startpunkt entfernt ist',
  'Velocity is zero, so the tilt is zero. A position-based tilt would stay rotated here.':
    'Die Geschwindigkeit ist null, also ist auch die Neigung null. Eine positionsabhängige Neigung bliebe hier gedreht.',
  'Slow drag': 'Langsam ziehen',
  'A slow drag leans only slightly': 'Bei langsamem Ziehen neigt sich die Karte nur leicht',
  Fling: 'Schleudern',
  'Released with momentum: it glides, and the lean fades as it slows': 'Mit Schwung losgelassen: Die Karte gleitet weiter, und die Neigung lässt nach, während sie langsamer wird',
} satisfies Dictionary

export const keep: Keep = []
