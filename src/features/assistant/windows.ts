/**
 * Several windows (tabs) of the application share the conversations of a device. Each holds the ones it shows in
 * memory and stores them whole, so without a word between them the window that saves last would undo what the other
 * has added. They tell each other what they stored, and a conversation in which a turn is running belongs to the
 * window that runs it until the turn has ended.
 *
 * The lock is what holds: the browser releases it when a window is closed or crashes. The messages only save the
 * others from asking all the time.
 */
export type WindowMessage =
  | { kind: 'saved'; id: string }
  | { kind: 'removed'; id: string }
  | { kind: 'cleared' }
  /** A turn has begun or ended in this conversation. */
  | { kind: 'started'; id: string }
  | { kind: 'ended'; id: string }

const NAME = 'ui-live-dictionary:assistant'
const lockName = (id: string) => `${NAME}:${id}`

const isMessage = (value: unknown): value is WindowMessage => {
  if (!value || typeof value !== 'object') return false
  const { kind, id } = value as Record<string, unknown>
  return kind === 'cleared' || (['saved', 'removed', 'started', 'ended'].includes(kind as string) && typeof id === 'string')
}

export interface OtherWindows {
  tell: (message: WindowMessage) => void
  /** Whether a turn is running in this conversation in another window. */
  answering: (id: string) => Promise<boolean>
  /** Resolves when no turn is running in this conversation any more, whatever became of the window that ran it. */
  over: (id: string) => Promise<void>
  /**
   * Runs a turn: the conversation belongs to this window until it is over. `waited`: another window was faster by a
   * moment, and its turn has been waited for. Rejects when `signal` ends the waiting; the turn has not begun then.
   */
  hold: (id: string, run: (waited: boolean) => Promise<void>, signal: AbortSignal) => Promise<void>
  /** Changes a conversation while it belongs to this window. False, and nothing is run, while another one answers in it. */
  briefly: (id: string, run: () => Promise<void>) => Promise<boolean>
}

function openChannel(): BroadcastChannel | null {
  try {
    return typeof BroadcastChannel === 'undefined' ? null : new BroadcastChannel(NAME)
  } catch {
    return null
  }
}

/**
 * Connects this window with the others. Where the browser has no such means, or refuses them (it does when it stores
 * nothing for a site), a window is on its own, as before.
 */
export function connectWindows(onMessage: (message: WindowMessage) => void): OtherWindows {
  const channel = openChannel()
  const locks = typeof navigator === 'undefined' ? undefined : navigator.locks
  channel?.addEventListener('message', (event: MessageEvent<unknown>) => {
    if (isMessage(event.data)) onMessage(event.data)
  })
  const tell = (message: WindowMessage) => channel?.postMessage(message)
  const answering = async (id: string) => {
    const state = await locks?.query().catch(() => null)
    // A shared lock is only somebody who waits for the end of a turn (`over`).
    return !!state?.held?.some((lock) => lock.name === lockName(id) && lock.mode !== 'shared')
  }
  /** Runs `work` while nobody else has the conversation. False when somebody has it at this moment. */
  const claim = async (id: string, work: () => Promise<void>): Promise<boolean> => {
    let begun = false
    const run = async () => {
      begun = true
      await work()
    }
    try {
      if (locks) {
        return await locks.request(lockName(id), { ifAvailable: true }, async (lock) => {
          if (lock) await run()
          return lock !== null
        })
      }
    } catch (error) {
      // Locks were refused: this window is on its own. What failed in `work` is not for here.
      if (begun) throw error
    }
    await run()
    return true
  }
  return {
    tell,
    answering,
    async over(id) {
      try {
        // Granted as soon as nobody holds it for a turn.
        if (locks) return await locks.request(lockName(id), { mode: 'shared' }, () => undefined)
      } catch {
        /* refused: as without locks */
      }
      // Without locks nobody can tell when a window that was closed has let go: only the message does.
      return new Promise<never>(() => {})
    },
    async hold(id, run, signal) {
      const turn = async (waited: boolean) => {
        tell({ kind: 'started', id })
        try {
          await run(waited)
        } finally {
          tell({ kind: 'ended', id })
        }
      }
      if (await claim(id, () => turn(false))) return
      await locks!.request(lockName(id), { signal }, () => turn(true))
    },
    async briefly(id, run) {
      if (await claim(id, run)) return true
      if (await answering(id)) return false
      // Somebody has only looked whether it is free: in a moment it is.
      await locks!.request(lockName(id), run)
      return true
    },
  }
}
