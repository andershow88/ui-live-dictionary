/**
 * The messages between the window and the application around it. The window side is preload.ts, the
 * application side ipc.ts; nothing else is exchanged.
 */
export const CHANNEL = {
  /** Window → application: the language and the theme the application shows. */
  appearance: 'uld:appearance',
  /** Application → window: a command of the menu bar, or a link that was opened. */
  command: 'uld:command',
  /** Application → window: the window fills the screen, or no longer does. */
  fullScreen: 'uld:full-screen',
  /** Window asks: what the window is like right now ({ fullScreen }). */
  windowState: 'uld:window-state',
  /** Window → application: the page gave up a request to the assistant; it carries the name of the request. */
  requestGivenUp: 'uld:assistant:given-up',
  settingsGet: 'uld:settings:get',
  chooseKeyFile: 'uld:settings:choose-key-file',
  clearKeyFile: 'uld:settings:clear-key-file',
  chooseProjectFolder: 'uld:settings:choose-project-folder',
  clearProjectFolder: 'uld:settings:clear-project-folder',
  showRequestsFolder: 'uld:settings:show-requests-folder',
} as const

/** How the build information reaches the window: an argument of its process, read by preload.ts. */
export const BUILD_ARGUMENT = '--uld-build='
