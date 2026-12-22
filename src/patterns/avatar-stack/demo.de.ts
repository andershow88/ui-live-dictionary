import type { Dictionary } from '@/i18n'
import type { Keep } from '@/i18n/demo'

export default {
  // Roles of the sample people (the German forms match the person: Mara, Priya, Hannah and Sofia are women;
  // both engineers, Jonas and Ethan, and Liam are men).
  'Design lead': 'Leitung Design',
  Engineer: 'Entwickler',
  'Product manager': 'Produktmanagerin',
  Researcher: 'Researcher',
  'Content designer': 'Content-Designerin',
  Designer: 'Designerin',
  'QA engineer': 'QA-Ingenieur',

  // Name and role: in the header (“Jonas Weber · Engineer”) and as the avatar's accessible name.
  '{name} · {role}': '{name} · {role}',
  '{name}, {role}': '{name}, {role}',
  '{count} more': '{count} weitere',
  '{count} more members: {names}': 'Weitere Mitglieder ({count}): {names}',
  '{count} members': '{count} Mitglieder',
  'Project members': 'Projektmitglieder',
  Project: 'Projekt',

  // Step Through
  'Collapsed stack': 'Eingeklappter Stapel',
  'Avatars overlap so that many people fit into a small space. A “+N” chip stands for everyone who is not shown.':
    'Die Avatare überlappen sich, damit viele Personen auf wenig Platz passen. Ein „+N“-Chip steht für alle, die nicht angezeigt werden.',
  'Fan-out': 'Auffächern',
  'On hover, focus or click, every avatar moves to its own slot. The container has a fixed width, so nothing around the stack moves.':
    'Bei Hover, Fokus oder Klick rückt jeder Avatar an seinen eigenen Platz. Der Container hat eine feste Breite, sodass sich um den Stapel herum nichts bewegt.',
  'Individual target': 'Einzelnes Ziel',
  'Each avatar is now a separate button. The one under the pointer or focus lifts slightly and shows a tooltip with the person’s name.':
    'Jeder Avatar ist jetzt ein eigener Button. Der Avatar unter dem Zeiger oder mit dem Fokus hebt sich leicht an und zeigt einen Tooltip mit dem Namen der Person.',
  Selection: 'Auswahl',
  'Activating an avatar acts on that person only, for example opening their profile. The state is shown with a ring and in the header.':
    'Das Aktivieren eines Avatars wirkt nur auf diese Person, zum Beispiel indem ihr Profil geöffnet wird. Der Zustand wird mit einem Ring und in der Kopfzeile angezeigt.',
  Collapse: 'Einklappen',
  'When the pointer and focus leave (or Escape is pressed), the avatars move back in reverse order and the stack is compact again.':
    'Verlassen Zeiger und Fokus den Stapel (oder wird Esc gedrückt), kehren die Avatare in umgekehrter Reihenfolge zurück, und der Stapel ist wieder kompakt.',

  // Script
  Collapsed: 'Eingeklappt',
  'Without an overlap, the avatars stand side by side': 'Ohne Überlappung stehen die Avatare nebeneinander',
  'Many people, little space: the avatars overlap': 'Viele Personen, wenig Platz: Die Avatare überlappen sich',
  Hover: 'Hover',
  Click: 'Klicken',
  'Hovering the stack changes nothing': 'Hovern über dem Stapel ändert nichts',
  'Clicking the stack changes nothing': 'Ein Klick auf den Stapel ändert nichts',
  'The avatars stay as they are: small faces without a name': 'Die Avatare bleiben, wie sie sind: kleine Gesichter ohne Namen',
  'The avatars stay overlapped: small, partly hidden faces': 'Die Avatare bleiben überlappt: kleine, teilweise verdeckte Gesichter',
  'Individual targets': 'Einzelne Ziele',
  'No one can be picked out or named': 'Niemand lässt sich einzeln auswählen oder benennen',
  Keyboard: 'Tastatur',
  'The keyboard cannot reach anyone in the stack': 'Per Tastatur ist niemand im Stapel erreichbar',
  'Nothing to collapse: the stack never changed': 'Nichts einzuklappen: Der Stapel hat sich nie verändert',
  'Hovering the stack fans it out': 'Hovern über dem Stapel fächert ihn auf',
  'Clicking the stack fans it out': 'Ein Klick auf den Stapel fächert ihn auf',
  'Every avatar moves to its own slot; the container keeps its width so nothing around it shifts':
    'Jeder Avatar rückt an seinen eigenen Platz; der Container behält seine Breite, sodass sich nichts darum herum verschiebt',
  'Each person is now a separate target with a tooltip': 'Jede Person ist jetzt ein eigenes Ziel mit Tooltip',
  'The avatar under the pointer lifts and shows a name tooltip': 'Der Avatar unter dem Zeiger hebt sich an und zeigt einen Tooltip mit dem Namen',
  'The same works from the keyboard': 'Dasselbe funktioniert per Tastatur',
  'Arrow keys move between people; focus also expands the stack': 'Die Pfeiltasten wechseln zwischen Personen; auch der Fokus fächert den Stapel auf',
  'The stack collapses again': 'Der Stapel klappt wieder zusammen',
} satisfies Dictionary

export const keep: Keep = [
  // Sample people and the sample project name.
  'Mara Brandt',
  'Jonas Weber',
  'Priya Nair',
  'Tomás Rivera',
  'Hannah Fischer',
  'Ethan Brooks',
  'Sofia Marino',
  'Liam O’Connor',
  'Design System',
]
