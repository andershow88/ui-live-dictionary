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
  /** A status the server returned with another answer (saving or removing a key). */
  set: (status: AssistantStatus) => void
}

export const useAssistantServer = create<ServerStore>()((set) => ({
  server: { phase: 'loading' },
  refresh: async () => {
    try {
      set({ server: { phase: 'ready', status: await getStatus() } })
    } catch {
      set({ server: { phase: 'unavailable' } })
    }
  },
  set: (status) => set({ server: { phase: 'ready', status } }),
}))

/** Why the assistant cannot answer right now, if it cannot. */
export function blockedBy(server: ServerState): 'loading' | 'unavailable' | 'no-key' | null {
  if (server.phase !== 'ready') return server.phase
  return server.status.key.configured || server.status.mock ? null : 'no-key'
}
