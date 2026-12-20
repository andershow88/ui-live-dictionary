import type { Dictionary } from '@/i18n'
import type { Keep } from '@/i18n/demo'

export default {
  'Scatter plot of mean movement time against index of difficulty': 'Streudiagramm der mittleren Bewegungszeit über dem Schwierigkeitsindex',
  'Index of difficulty (bits)': 'Schwierigkeitsindex (Bit)',
  'Mean MT (ms)': 'Mittlere MT (ms)',
  'Condition {step} of {total} · click the blue bar to start': 'Bedingung {step} von {total} · klicke zum Start auf den blauen Balken',
  'Ready · click the blue bar to start': 'Bereit · klicke zum Start auf den blauen Balken',
  'Condition {step}/{total} · Trial {trial} of {trials}': 'Bedingung {step}/{total} · Versuch {trial} von {trials}',
  'Trial {trial} of {trials}': 'Versuch {trial} von {trials}',
  'Run complete · click the blue bar to run again': 'Durchlauf beendet · klicke für einen neuen auf den blauen Balken',
  'Reciprocal tapping task': 'Reziproke Tapping-Aufgabe',
  // “Fehler” is the same in singular and plural, like the English “miss” here.
  'Mean {mean} ms · {misses} miss': 'Mittel {mean} ms · {misses} Fehler',
  'Simulated pointer': 'Simulierter Zeiger',
  Start: 'Start',
  'D = {distance} px (fitted)': 'D = {distance} px (angepasst)',
  'D = {distance} px': 'D = {distance} px',
  'Index of difficulty': 'Schwierigkeitsindex',
  '{value} bits': '{value} Bit',
  bits: 'Bit',
  Model: 'Modell',
  'MT movement time · <i>a</i>, <i>b</i> empirical constants (device, person) · <i>D</i> distance · <i>W</i> target width':
    'MT Bewegungszeit · <i>a</i>, <i>b</i> empirische Konstanten (Gerät, Person) · <i>D</i> Abstand · <i>W</i> Zielbreite',
  'Simulated results': 'Simulierte Ergebnisse',
  'Your results': 'Deine Ergebnisse',
  Clear: 'Leeren',
  'Simulated trials — run it yourself in Manual mode.': 'Simulierte Versuche – probier es im Modus „Manuell“ selbst aus.',
  'Times are scripted from an illustrative model, not measured.': 'Die Zeiten stammen aus einem illustrativen Modell, nicht aus Messungen.',
  Err: 'Fehler',
  'Waiting for the simulated pointer…': 'Warte auf den simulierten Zeiger…',
  'Complete a run to see results.': 'Schließe einen Durchlauf ab, um Ergebnisse zu sehen.',
  '{percent}%': '{percent} %',
  'Fit over {runs} runs: <i>a</i> ≈ {a} ms, <i>b</i> ≈ {b} ms/bit. Not a validated estimate.':
    'Ausgleichsgerade über {runs} Durchläufe: <i>a</i> ≈ {a} ms, <i>b</i> ≈ {b} ms/Bit. Keine validierte Schätzung.',
  'Run at least two different difficulties to fit <i>a</i> and <i>b</i>. TP = throughput in bits/s.':
    'Führe mindestens zwei verschiedene Schwierigkeiten aus, um <i>a</i> und <i>b</i> zu schätzen. TP = Durchsatz in Bit/s.',
  'A personal in-browser experiment is illustrative, not a validated measurement.': 'Ein persönliches Experiment im Browser ist illustrativ, keine validierte Messung.',
  'Results depend on device, input and practice.': 'Die Ergebnisse hängen von Gerät, Eingabe und Übung ab.',

  // Script
  'Simulated trials — run it yourself in Manual mode': 'Simulierte Versuche – probier es im Modus „Manuell“ selbst aus',
  'Small, distant': 'Klein, weit entfernt',
  'Configured target': 'Eingestelltes Ziel',
  'Harder target': 'Schwierigeres Ziel',
  'The index of difficulty combines target distance and width into one number': 'Der Schwierigkeitsindex fasst Abstand und Breite des Ziels in einer Zahl zusammen',
  'Smaller, farther targets: higher index of difficulty — and in this simulation, longer movement times':
    'Kleinere, weiter entfernte Ziele: höherer Schwierigkeitsindex – und in dieser Simulation längere Bewegungszeiten',
  'Compare mean time (MT), errors and throughput (TP) per run': 'Vergleiche mittlere Zeit (MT), Fehler und Durchsatz (TP) je Durchlauf',
  'Each row is one simulated run. Do it yourself to see your own numbers.': 'Jede Zeile ist ein simulierter Durchlauf. Probier es selbst, um deine eigenen Zahlen zu sehen.',
} satisfies Dictionary

export const keep: Keep = [
  // Labels of the 2 × 2 conditions: stored with each run but never shown.
  'Large · near',
  'Large · far',
  'Small · near',
  'Small · far',
  // The formula and its worked calculation are the same in both languages.
  '× log₂(1 +',
  /^log₂\(1 \+ \d+ \/ \d+\) = log₂\(\d+,\d{2}\)$/,
]
