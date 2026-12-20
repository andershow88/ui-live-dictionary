import type { Dictionary } from '@/i18n'
import type { Keep } from '@/i18n/demo'

export default {
  'Sign in': 'Anmelden',
  'Sign in to Northwind': 'Bei Northwind anmelden',
  'Welcome back. Enter your details to continue.': 'Willkommen zurück. Gib deine Daten ein, um fortzufahren.',
  Email: 'E-Mail',
  Password: 'Passwort',
  'Incorrect password. Try again.': 'Falsches Passwort. Versuche es erneut.',
  'Incorrect password. Check Caps Lock or reset your password.': 'Falsches Passwort. Prüfe die Feststelltaste oder setze dein Passwort zurück.',
  'Signing in…': 'Anmeldung läuft…',
  'Signed in': 'Angemeldet',

  // Script (the typed passwords “sunshine1” and “correct-horse” are not language and stay as they are)
  'Wrong password': 'Falsches Passwort',
  'A wrong password is submitted': 'Ein falsches Passwort wird abgeschickt',
  Reject: 'Ablehnung',
  'The message appears, without any motion': 'Die Meldung erscheint, ganz ohne Bewegung',
  'The field shakes, turns red and says what is wrong': 'Das Feld schüttelt sich, wird rot und sagt, was falsch ist',
  'Only a line of text changed: easy to miss': 'Nur eine Textzeile hat sich geändert: leicht zu übersehen',
  'The shake is a damped oscillation; the red outline, the icon and the message say the same thing':
    'Das Schütteln ist eine gedämpfte Schwingung; roter Rahmen, Icon und Meldung sagen dasselbe',
  Recover: 'Korrigieren',
  'The user must find the field again': 'Das Feld muss erst wiedergefunden werden',
  'Focus returns to the field with its text selected': 'Der Fokus kehrt ins Feld zurück, sein Text ist markiert',
} satisfies Dictionary

export const keep: Keep = []
