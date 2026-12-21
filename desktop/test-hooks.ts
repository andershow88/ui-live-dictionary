import { TEST_HOME } from './test-home.ts'

/**
 * What the application would do outside its window, kept on record instead of done, while an automated test runs
 * it (ULD_TEST_HOME, see test-home.ts): a test never opens the browser or the Finder of the person who uses the
 * computer, never shows them a dialog or a menu of the system, and never waits for one to be answered.
 *
 * A test reads the record and gives the answers of the dialogs through `globalThis.__uldTest` in this process.
 * Without a test home this is null and nothing here exists.
 */
export interface TestHooks {
  /** Links that would have been opened in the browser. */
  opened: string[]
  /** Folders that would have been shown in the Finder. */
  revealed: string[]
  /** Files that were saved, with the names that were suggested for them. */
  saved: Array<{ suggested: string; file: string | null }>
  /** Context menus that would have been shown: the labels of their items ("-" for a separator). */
  menus: string[][]
  /** Messages of dialogs that would have been shown. */
  messages: string[]
  /** The answers to the next dialogs that ask for a file or a folder: a path, or null for "cancelled". */
  choices: Array<string | null>
  /** Where the next files are saved: 'downloads' (the test's own downloads folder) or null for "cancelled". */
  saveTo: 'downloads' | null
  /**
   * How many requests to the assistant are still being answered. A test that lets go of a request waits until it
   * has arrived, and sees here when the endpoints are done with it.
   */
  waiting: () => number
}

export const testHooks: TestHooks | null = TEST_HOME ? { opened: [], revealed: [], saved: [], menus: [], messages: [], choices: [], saveTo: 'downloads', waiting: () => 0 } : null

if (testHooks) (globalThis as { __uldTest?: TestHooks }).__uldTest = testHooks
