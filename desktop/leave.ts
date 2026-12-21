/**
 * How the application ends.
 *
 * A request to the assistant that is still being answered when somebody quits is cut off, and the usage ledger
 * gets its note before the process goes. So the first request to quit is held up for that (`settle`), and so is
 * every further one in the meantime (a second ⌘Q, the system's own request): one that went through would take the
 * process away while the note is being written. Then the application is asked to quit once more, and that time it
 * does.
 */
export interface Leaving {
  /** The application is on its way out: no window is opened any more. */
  begun: () => boolean
  /** The answer to `before-quit`. */
  ask: (event: { preventDefault: () => void }) => void
}

export interface LeavingOptions {
  /** false: the application serves nothing yet (it is still starting, or could not start), so nothing is held up. */
  serving: () => boolean
  /** Ends what is open. Called once. */
  begin: () => void
  /** Settles when what was open has its note in the ledger, or when that has taken long enough. */
  settle: () => Promise<void>
  /** Asks the application to quit again. Called once, after `settle`. */
  quit: () => void
}

export function leaving(options: LeavingOptions): Leaving {
  let state: 'here' | 'settling' | 'gone' = 'here'
  return {
    begun: () => state !== 'here',
    ask(event) {
      if (state === 'gone' || !options.serving()) return
      event.preventDefault()
      if (state === 'settling') return
      state = 'settling'
      const go = () => {
        state = 'gone'
        options.quit()
      }
      try {
        options.begin()
      } catch (error) {
        // Whatever stands in the way of a tidy end, the application still ends.
        console.error('The application could not end what was open:', error)
      }
      // However the wait ends, also by failing before it began, the application goes.
      let settled: Promise<void>
      try {
        settled = options.settle()
      } catch (error) {
        settled = Promise.reject(error)
      }
      void settled.then(go, go)
    },
  }
}
