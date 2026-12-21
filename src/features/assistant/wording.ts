import type { Translator } from '@/i18n'
import { desktopApp } from '@/lib/desktop-app'

/*
 * The same failures, named for where the assistant's endpoints run: on the local server of the web version, or
 * inside the desktop application, where there is no server to start.
 */

export function notRunningText(t: Translator): string {
  return desktopApp ? t('The assistant could not be reached.') : t('The assistant server is not running.')
}

export function serverErrorText(t: Translator): string {
  return desktopApp ? t('The assistant reported an error.') : t('The assistant server reported an error.')
}

/** What to do when the assistant's endpoints do not answer at all. */
export function restartText(t: Translator): string {
  return t('Quit the application and open it again.')
}
