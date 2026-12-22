import { create } from 'zustand'
import { getStatus } from './api'
import type { AssistantStatus } from './protocol'

/**
 * What the local assistant server reports: whether it exists at all (a static build has none) and whether it
 * has an API key. Shared by the assistant and by Settings.
 */
export type ServerState = { phase: 'loading' } | { phase: 'unavailable' } | { phase: 'ready'; status: AssistantStatus }

interface ServerStore {
  server: ServerState
  refresh: () => Promise<void>
  /** Asks again on the side: what is known stays when there is no answer. The next request says what is wrong. */
  look: () => Promise<void>
  /** A status the server returned with another answer (saving or removing a key). */
  set: (status: AssistantStatus) => void
}

export const useAssistantServer = create<ServerStore>()((set) => {
  /** Numbers what was asked for and what was reported: an answer that a later one has overtaken is not taken over. */
  let asked = 0
  let known = 0
  const ask = async (otherwise: ServerState | null) => {
    const mine = ++asked
    const server = await getStatus().then((status): ServerState => ({ phase: 'ready', status }), () => otherwise)
    if (!server || mine < known) return
    known = mine
    set({ server })
  }
  return {
    server: { phase: 'loading' },
    refresh: () => ask({ phase: 'unavailable' }),
    look: () => ask(null),
    set: (status) => {
      known = ++asked
      set({ server: { phase: 'ready', status } })
    },
  }
})

/** Why the assistant cannot answer right now, if it cannot. */
export function blockedBy(server: ServerState): 'loading' | 'unavailable' | 'no-key' | null {
  if (server.phase !== 'ready') return server.phase
  return server.status.key.configured || server.status.mock ? null : 'no-key'
}
