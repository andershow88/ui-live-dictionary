import { create } from 'zustand'
import { getLanguage } from '@/i18n/language'
import { createId, ownValue } from '@/lib/storage'
import { PATTERNS } from '@/registry/patterns'
import { AssistantError, addRequest, listRequests, removeRequest as deleteRequest } from './api'
import { contextNote } from './context'
import { appendUser, imageRef, newConversation, openTurn, syncWebSearch } from './history'
import { createConversationStore, planMerge, summaryOf } from './persistence'
import { useAssistantPreferences } from './preferences'
import { buildSystemPrompt } from './prompt'
import type { PatternRequest } from './protocol'
import { buildRequestMarkdown } from './request-template'
import { runTurn } from './runner'
import { useAssistantServer } from './server'
import { buildTools } from './tools'
import type { ApiBlock, AssistantItem, Conversation, ConversationSummary, Item, Part, StoredImage } from './types'

/**
 * The assistant's state: the conversations on this device, the one that is open, the turn that is running,
 * and what the local server reports. Turns keep running when the user leaves the page.
 */
interface State {
  /** Loaded from the device. */
  ready: boolean
  /** Conversations are kept on the device (false: only for this session, e.g. in a private window). */
  persistent: boolean
  summaries: ConversationSummary[]
  /** Conversations in memory, by id. */
  loaded: Record<string, Conversation>
  /** The conversation whose turn is running, if any. One turn runs at a time. */
  running: string | null
  requests: PatternRequest[]
}

interface Actions {
  init: () => Promise<void>
  refreshRequests: () => Promise<PatternRequest[]>
  /** Loads a stored conversation; false if there is none with this id. */
  open: (id: string) => Promise<boolean>
  remove: (id: string) => Promise<void>
  removeAll: () => Promise<void>
  rename: (id: string, title: string) => Promise<void>
  /** Sends a message; a null id starts a conversation. Resolves with the conversation's id once the turn has started. */
  send: (id: string | null, message: { text: string; images: StoredImage[] }) => string | null
  /** Runs the unanswered turn again. */
  retry: (id: string) => void
  stop: () => void
  /** Every conversation on this device, whole (for the backup). */
  /**
   * Every conversation of this device, for a backup. `incomplete`: what is stored on the device could not be read,
   * so the list holds only the conversations of this session.
   */
  exportConversations: () => Promise<{ conversations: Conversation[]; incomplete: boolean }>
  /**
   * Stores whole conversations from a backup: the newer one wins when the id exists. Returns how many were added
   * and kept as they were, and whether they are stored on the device (`stored: false`: for this session only).
   */
  importConversations: (incoming: Conversation[]) => Promise<{ added: number; kept: number; stored: boolean }>
  confirmProposal: (id: string, partId: string) => Promise<void>
  dismissProposal: (id: string, partId: string) => void
  removeRequest: (slug: string) => Promise<void>
}

const device = createConversationStore()
let controller: AbortController | null = null
let initialising: Promise<void> | null = null

const titleOf = (text: string) => {
  const line = text.trim().split('\n')[0].replace(/\s+/g, ' ')
  return line.length > 64 ? `${line.slice(0, 61).trimEnd()}…` : line
}

/** A turn that was running when the page was closed can no longer arrive. */
function settle(conversation: Conversation): Conversation {
  if (!conversation.items.some((item) => item.kind === 'assistant' && item.state === 'streaming')) return conversation
  return {
    ...conversation,
    items: conversation.items.map((item) =>
      item.kind === 'assistant' && item.state === 'streaming'
        ? { ...item, state: 'failed' as const, parts: item.parts.slice(0, item.kept), error: { code: 'interrupted' as const, message: 'The page was closed while this answer was being written.' } }
        : item,
    ),
  }
}

const updateParts = (items: Item[], partId: string, change: (part: Extract<Part, { type: 'proposal' }>) => Part): Item[] =>
  items.map((item) => (item.kind === 'assistant' && item.parts.some((part) => part.type === 'proposal' && part.id === partId) ? { ...item, parts: item.parts.map((part) => (part.type === 'proposal' && part.id === partId ? change(part) : part)) } : item))

export const useAssistant = create<State & Actions>()((set, get) => {
  /**
   * The conversation in memory under an id. The id can come from the address bar (/assistant/<id>): a name that
   * every object has already (`constructor`) is no conversation.
   */
  const held = (id: string) => ownValue(get().loaded, id)
  const put = (conversation: Conversation, save: boolean) => {
    set((state) => ({
      loaded: { ...state.loaded, [conversation.id]: conversation },
      summaries: save ? [summaryOf(conversation), ...state.summaries.filter((summary) => summary.id !== conversation.id)].sort((a, b) => b.updated - a.updated) : state.summaries,
    }))
    if (save) void device.save(conversation).then(() => set({ persistent: device.persistent() }))
  }
  const change = (id: string, update: (conversation: Conversation) => Conversation, save = false) => {
    const current = held(id)
    if (current) put(update(current), save)
  }

  /** Starts the request loop for the unanswered turn of a conversation. */
  const run = (id: string, itemId: string) => {
    const preferences = useAssistantPreferences.getState()
    controller = new AbortController()
    const { signal } = controller
    set({ running: id })
    change(id, (conversation) => ({ ...conversation, messages: syncWebSearch(conversation.messages, preferences.webSearch, conversation.tools) }), true)
    void runTurn(
      {
        // A turn runs in a conversation that is held: `send` and `retry` start it for one, and removing one stops its turn first.
        get: () => held(id)!,
        update: (update, save) => change(id, update, save),
        requests: () => get().refreshRequests(),
      },
      { model: preferences.model, effort: preferences.effort, showThinking: preferences.showThinking, fallback: preferences.fallback },
      itemId,
      signal,
    )
      .catch((error: unknown) => {
        // runTurn reports failures on the item itself; this only catches a defect in it.
        console.error('[assistant]', error)
        change(
          id,
          (conversation) => ({
            ...conversation,
            items: conversation.items.map((item) => (item.kind === 'assistant' && item.id === itemId ? { ...item, state: 'failed' as const, error: { code: 'server' as const, message: error instanceof Error ? error.message : 'Unexpected error' } } : item)),
          }),
          true,
        )
      })
      .finally(() => {
        if (get().running === id) set({ running: null })
        controller = null
      })
  }

  return {
    ready: false,
    persistent: true,
    summaries: [],
    loaded: {},
    running: null,
    requests: [],

    init: () =>
      (initialising ??= (async () => {
        const [summaries] = await Promise.all([device.summaries().catch(() => []), useAssistantServer.getState().refresh()])
        set({ summaries, ready: true, persistent: device.persistent() })
        if (useAssistantServer.getState().server.phase === 'ready') void get().refreshRequests().catch(() => {})
      })()),

    refreshRequests: async () => {
      const requests = await listRequests()
      set({ requests })
      return requests
    },

    open: async (id) => {
      if (held(id)) return true
      const stored = await device.load(id).catch(() => null)
      if (!stored) return false
      const conversation = settle(stored)
      // A turn may have started this conversation in memory while it was loading.
      if (!held(id)) put(conversation, conversation !== stored)
      return true
    },

    remove: async (id) => {
      if (get().running === id) get().stop()
      set((state) => {
        const { [id]: _removed, ...loaded } = state.loaded
        return { loaded, summaries: state.summaries.filter((summary) => summary.id !== id) }
      })
      await device.remove(id)
    },

    removeAll: async () => {
      get().stop()
      set({ loaded: {}, summaries: [] })
      await device.clear()
    },

    rename: async (id, title) => {
      const name = title.trim().slice(0, 120)
      // A conversation from the list may not be in memory yet.
      if (!name || !(await get().open(id))) return
      change(id, (conversation) => ({ ...conversation, title: name }), true)
    },

    send: (id, { text, images }) => {
      if (get().running) return null
      const body = text.trim()
      if (!body && !images.length) return null
      const now = Date.now()
      const existing = id ? held(id) : null
      if (id && !existing) return null
      const preferences = useAssistantPreferences.getState()
      // Instructions and tools are fixed here for the whole conversation (history.ts), the search limit with them.
      const base = existing ?? { ...newConversation(createId('chat'), now), system: buildSystemPrompt(PATTERNS), tools: buildTools(preferences.webSearchMax) }
      const note = contextNote(base, { language: getLanguage(), answer: preferences.answerLanguage, date: new Date(now).toISOString().slice(0, 10) })
      const blocks: ApiBlock[] = [...(note ? [{ type: 'text', text: note }] : []), ...images.map((image) => imageRef(image.id)), ...(body ? [{ type: 'text', text: body }] : [])]
      const answer: AssistantItem = { kind: 'assistant', id: createId('answer'), at: now, model: preferences.model, state: 'streaming', parts: [], kept: 0, usage: null }
      const conversation: Conversation = {
        ...base,
        title: base.title || titleOf(body),
        updated: now,
        messages: appendUser(base.messages, blocks),
        images: { ...base.images, ...Object.fromEntries(images.map((image) => [image.id, image])) },
        items: [...base.items, { kind: 'user', id: createId('question'), at: now, text: body, images: images.map((image) => image.id) }, answer],
        notes: [],
        statedLanguage: getLanguage(),
        statedAnswer: preferences.answerLanguage,
      }
      put(conversation, true)
      run(conversation.id, answer.id)
      return conversation.id
    },

    retry: (id) => {
      const conversation = held(id)
      if (get().running || !conversation || !openTurn(conversation.messages)) return
      const last = conversation.items.at(-1)
      if (!last || last.kind !== 'assistant' || last.state === 'streaming' || last.state === 'done') return
      run(id, last.id)
    },

    stop: () => controller?.abort(),

    exportConversations: async () => {
      const stored = await device.summaries().catch(() => [] as ConversationSummary[])
      const ids = new Set([...stored.map((summary) => summary.id), ...get().summaries.map((summary) => summary.id)])
      const conversations: Conversation[] = []
      for (const id of ids) {
        // What is in memory is at least as new as what is stored.
        const conversation = held(id) ?? (await device.load(id).catch(() => null))
        if (conversation) conversations.push(conversation)
      }
      // A database that cannot be read answers with what this session holds (persistence.ts): the backup would be
      // short without saying so. Whoever writes it is told.
      const incomplete = device.failed()
      if (!device.persistent()) set({ persistent: false })
      return { conversations: conversations.sort((a, b) => b.updated - a.updated), incomplete }
    },

    importConversations: async (incoming) => {
      const existing = new Map<string, number>()
      for (const summary of [...(await device.summaries().catch(() => [] as ConversationSummary[])), ...get().summaries]) existing.set(summary.id, Math.max(summary.updated, existing.get(summary.id) ?? 0))
      for (const conversation of Object.values(get().loaded)) existing.set(conversation.id, Math.max(conversation.updated, existing.get(conversation.id) ?? 0))
      const running = get().running
      const { add, keep } = planMerge(existing, incoming, new Set(running ? [running] : []))
      for (const conversation of add) await device.save(conversation)
      set((state) => {
        const loaded = { ...state.loaded }
        for (const conversation of add) if (Object.hasOwn(loaded, conversation.id)) loaded[conversation.id] = settle(conversation)
        const added = new Set(add.map((conversation) => conversation.id))
        const summaries = [...add.map(summaryOf), ...state.summaries.filter((summary) => !added.has(summary.id))].sort((a, b) => b.updated - a.updated)
        return { loaded, summaries, persistent: device.persistent() }
      })
      return { added: add.length, kept: keep.length, stored: device.persistent() }
    },

    confirmProposal: async (id, partId) => {
      const conversation = held(id)
      const part = conversation?.items.flatMap((item) => (item.kind === 'assistant' ? item.parts : [])).find((entry) => entry.type === 'proposal' && entry.id === partId)
      if (!conversation || !part || part.type !== 'proposal' || part.state !== 'open') return
      const { proposal, check } = part
      const language = getLanguage()
      try {
        await addRequest({ slug: proposal.slug, name: proposal.name, language, markdown: buildRequestMarkdown(proposal, check.similar, language) })
      } catch (error) {
        if (error instanceof AssistantError && error.code === 'conflict') {
          // The server found it in the meantime (another tab, or the pattern was built): nothing is written twice.
          change(
            id,
            (current) => ({
              ...current,
              items: updateParts(current.items, partId, (entry) => ({ ...entry, state: 'duplicate', conflict: error.message })),
              notes: [...current.notes, `The proposal "${proposal.name}" could not be saved: ${error.message}`],
            }),
            true,
          )
          void get().refreshRequests().catch(() => {})
          return
        }
        throw error
      }
      change(
        id,
        (current) => ({
          ...current,
          items: updateParts(current.items, partId, (entry) => ({ ...entry, state: 'saved' })),
          notes: [...current.notes, `The user confirmed your proposal "${proposal.name}". It was saved as a request (pattern-requests/${proposal.slug}.md) with a build prompt for Claude Code. The pattern itself is not in the library yet.`],
        }),
        true,
      )
      void get().refreshRequests().catch(() => {})
    },

    dismissProposal: (id, partId) =>
      change(
        id,
        (current) => {
          const part = current.items.flatMap((item) => (item.kind === 'assistant' ? item.parts : [])).find((entry) => entry.type === 'proposal' && entry.id === partId)
          if (!part || part.type !== 'proposal' || part.state !== 'open') return current
          return { ...current, items: updateParts(current.items, partId, (entry) => ({ ...entry, state: 'dismissed' })), notes: [...current.notes, `The user dismissed your proposal "${part.proposal.name}". It was not saved.`] }
        },
        true,
      ),

    removeRequest: async (slug) => {
      await deleteRequest(slug)
      await get().refreshRequests()
    },
  }
})
