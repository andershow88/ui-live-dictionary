import type { Dictionary } from '@/i18n'
import type { Keep } from '@/i18n/demo'

export default {
  // The interface behind
  'Edited 2 hours ago': 'Vor 2 Stunden bearbeitet',
  'Edited yesterday': 'Gestern bearbeitet',
  'Edited 3 days ago': 'Vor 3 Tagen bearbeitet',
  'Edited last week': 'Letzte Woche bearbeitet',
  'Edited 2 weeks ago': 'Vor 2 Wochen bearbeitet',
  Folder: 'Ordner',
  Overview: 'Übersicht',
  Documents: 'Dokumente',
  Activity: 'Aktivität',
  Settings: 'Einstellungen',
  '{count} item · Team workspace': '{count} Element · Team-Arbeitsbereich',
  '{count} items · Team workspace': '{count} Elemente · Team-Arbeitsbereich',
  Search: 'Suchen',
  Share: 'Teilen',

  // Command palette
  'New document': 'Neues Dokument',
  'Open recent…': 'Zuletzt verwendete öffnen…',
  'Export as PDF': 'Als PDF exportieren',
  'Toggle dark mode': 'Dunkelmodus umschalten',
  'Invite teammates': 'Teammitglieder einladen',
  'Command palette': 'Befehlspalette',
  'Type a command or search…': 'Befehl eingeben oder suchen…',
  'Search commands': 'Befehle durchsuchen',
  Results: 'Ergebnisse',
  Suggestions: 'Vorschläge',
  'No commands found': 'Keine Befehle gefunden',
  '↑↓ Navigate': '↑↓ Navigieren',
  Select: 'Auswählen',
  'Esc Close': 'Esc Schließen',

  // Share dialog
  'Share project': 'Projekt teilen',
  'Share “Design System”': '„Design System“ teilen',
  'Invite people or copy a link to this project.': 'Lade Personen ein oder kopiere einen Link zu diesem Projekt.',
  'Email address': 'E-Mail-Adresse',
  'name@company.com': 'name@firma.de',
  Invite: 'Einladen',
  'Can edit': 'Kann bearbeiten',
  'Can comment': 'Kann kommentieren',
  'Can view': 'Kann ansehen',
  'Copy link': 'Link kopieren',
  Done: 'Fertig',

  // Step Through
  'Resting interface': 'Oberfläche in Ruhe',
  'Everything on the screen competes equally for attention. The user has just asked for something new.':
    'Alles auf dem Bildschirm konkurriert gleichermaßen um Aufmerksamkeit. Gerade wurde etwas Neues angefordert.',
  Dim: 'Abdunkeln',
  'A scrim fades in over the interface. Lowering the contrast of everything else is the first and cheapest way to say “look elsewhere”.':
    'Ein Scrim blendet über der Oberfläche ein. Den Kontrast von allem anderen zu senken ist der erste und günstigste Weg zu sagen: „Schau woandershin.“',
  Blur: 'Weichzeichnen',
  'The background is blurred slightly, which removes detail that would still draw the eye.':
    'Der Hintergrund wird leicht weichgezeichnet; das entfernt Details, die sonst noch den Blick auf sich ziehen würden.',
  Elevate: 'Anheben',
  'The focused surface rises: it fades in, grows from slightly smaller and gains a larger shadow, so it reads as the nearest layer.':
    'Die fokussierte Fläche hebt sich: Sie blendet ein, wächst aus etwas kleinerer Größe und erhält einen größeren Schatten, sodass sie als vorderste Ebene wirkt.',
  'Stagger content': 'Inhalt staffeln',
  'The contents appear one after another, top to bottom, which guides the reading order.':
    'Die Inhalte erscheinen nacheinander von oben nach unten und geben so die Lesereihenfolge vor.',

  // Script
  Trigger: 'Auslöser',
  'The user opens the command palette': 'Die Befehlspalette wird geöffnet',
  'The user opens the share dialog': 'Der Teilen-Dialog wird geöffnet',
  'Dim and blur': 'Abdunkeln und weichzeichnen',
  Background: 'Hintergrund',
  'First the background recedes: it dims': 'Zuerst tritt der Hintergrund zurück: Er wird dunkler',
  'First the background recedes: it blurs': 'Zuerst tritt der Hintergrund zurück: Er wird unscharf',
  'The background stays as it is': 'Der Hintergrund bleibt, wie er ist',
  'First the background recedes: it dims and blurs': 'Zuerst tritt der Hintergrund zurück: Er wird dunkler und unscharf',
  'The scrim removes contrast from everything that is not the task': 'Der Scrim nimmt allem, was nicht zur Aufgabe gehört, Kontrast',
  'The blur removes detail from everything that is not the task': 'Die Unschärfe nimmt allem, was nicht zur Aufgabe gehört, Details',
  'The scrim and blur remove contrast and detail from everything that is not the task': 'Scrim und Unschärfe nehmen allem, was nicht zur Aufgabe gehört, Kontrast und Details',
  Surface: 'Fläche',
  'Then the surface appears': 'Dann erscheint die Fläche',
  'Everything behind the surface competes with it for attention': 'Alles hinter der Fläche wetteifert mit ihr um Aufmerksamkeit',
  'The surface pops up in a single frame': 'Die Fläche ist in einem einzigen Bild da',
  'Then the surface rises into place': 'Dann hebt sich die Fläche an ihren Platz',
  'Shadow and a small scale-up make the surface read as the nearest layer': 'Schatten und eine leichte Vergrößerung lassen die Fläche als vorderste Ebene wirken',
  Stagger: 'Staffeln',
  Content: 'Inhalt',
  'Its content appears all at once': 'Ihr Inhalt erscheint auf einmal',
  'Its content appears one item after another': 'Ihr Inhalt erscheint Element für Element',
  'Staggered items set a reading order from top to bottom': 'Gestaffelte Elemente legen eine Lesereihenfolge von oben nach unten fest',
  'Use it': 'Benutzen',
  'The palette is immediately usable': 'Die Palette ist sofort benutzbar',
  Dismiss: 'Schließen',
  'Dismissing makes it vanish just as abruptly': 'Beim Schließen verschwindet sie genauso abrupt',
  'Dismissing reverses the sequence': 'Das Schließen kehrt die Abfolge um',
} satisfies Dictionary

export const keep: Keep = [
  // Workspace name, file and folder names, file formats and the people in the share dialog.
  'Northwind',
  'Design System.fig',
  'Monthly Report.pdf',
  'Product Roadmap.md',
  'Project Assets',
  'Brand Guidelines.pdf',
  'Figma',
  'Markdown',
  'Mara Brandt',
  'Jonas Weber',
  'Priya Nair',
  // Key cap.
  'esc',
]
