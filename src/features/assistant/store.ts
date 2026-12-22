import { create } from 'zustand'
import { getLanguage } from '@/i18n/language'
import { createId, ownValue } from '@/lib/storage'
import { PATTERNS } from '@/registry/patterns'
import { AssistantError, addRequest, listRequests, removeRequest as deleteRequest } from './api'
import { contextNote } from './context'
import { currentModels } from './models'
import { appendUser, imageRef, newConversation, openTurn, pausedAnswers, syncWebSearch } from './history'
import { createConversationStore, patiently, planMerge, summaryOf } from './persistence'
import { useAssistantPreferences } from './preferences'
import { buildSystemPrompt } from './prompt'
import { priceOf, resolveModel, type PatternRequest } from './protocol'
import { buildRequestMarkdown } from './request-template'
import { cutOff, partsOf, runTurn } from './runner'
import { useAssistantServer } from './server'
import { buildTools } from './tools'
import type { ApiBlock, AssistantItem, Conversation, ConversationSummary, Item, Part, StoredImage } from './types'
import { connectWindows, type WindowMessage } from './windows'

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
  /** Conversations in which another window of the application is running a turn: nothing can be sent there until it is over. */
  elsewhere: readonly string[]
  requests: PatternRequest[]
}

interface Actions {
  init: () => Promise<void>
  refreshRequests: () => Promise<PatternRequest[]>
  /** Loads a stored conversation; false if there is none with this id. */
  open: (id: string) => Promise<boolean>
  remove: (id: string) => Promise<void>
  removeAll: () => Promise<void>
  /** Rejects with `AnsweredElsewhere`, as every change to a conversation that another window is answering in. */
  rename: (id: string, title: string) => Promise<void>
  /** Sends a message; a null id starts a conversation. Resolves with the conversation's id once the turn has started. */
  send: (id: string | null, message: { text: string; images: StoredImage[] }) => string | null
  /** Runs the unanswered turn again. */
  retry: (id: string) => void
  stop: () => void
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
  dismissProposal: (id: string, partId: string) => Promise<void>
  removeRequest: (slug: string) => Promise<void>
}

/** A conversation belongs to the window that is receiving an answer in it: another one cannot change it until that is over. */
export class AnsweredElsewhere extends Error {
  override name = 'AnsweredElsewhere'
  constructor() {
    super('This conversation is being answered in another window.')
  }
}

const device = createConversationStore()
/** Stops the turn that is running in this window, if any. */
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
        ? { ...item, state: 'failed' as const, silent: undefined, parts: cutOff(item.parts.slice(0, item.kept)), error: { code: 'interrupted' as const, message: 'The page was closed while this answer was being written.' } }
        : item,
    ),
  }
}

const isStreaming = (conversation: Conversation) => conversation.items.some((item) => item.kind === 'assistant' && item.state === 'streaming')

/**
 * The last answer, if its turn is not over. A declined one is over: its question has left the conversation (runner.ts),
 * and what stands at the end of the messages is the answer before it, which was finished.
 */
const unfinished = (conversation: Conversation): AssistantItem | null => {
  const last = conversation.items.at(-1)
  return last?.kind === 'assistant' && (last.state === 'failed' || last.state === 'stopped' || last.state === 'exhausted') ? last : null
}

/** The answer that can be asked for again: its question stands unanswered, or the API had paused it, and then it goes on where it was. */
const repeatable = (conversation: Conversation): AssistantItem | null => {
  const last = unfinished(conversation)
  return last && (openTurn(conversation.messages) || pausedAnswers(conversation.messages).length) ? last : null
}

/**
 * The conversation before a new question. An answer the API had paused, and whose continuation failed or was stopped,
 * cannot stand in front of it: the web search in it has no result. It goes, like every answer that was not finished
 * (history.ts); what the user saw of it stays on screen.
 */
function withoutPaused(conversation: Conversation): Conversation {
  const last = unfinished(conversation)
  const paused = last ? pausedAnswers(conversation.messages) : []
  if (!last || !paused.length) return conversation
  const kept = Math.max(0, last.kept - partsOf(paused.flatMap((message) => message.content)).length)
  return { ...conversation, messages: conversation.messages.slice(0, -paused.length), items: conversation.items.map((item) => (item === last ? { ...last, kept } : item)) }
}

const proposalOf = (conversation: Conversation | null | undefined, partId: string) =>
  conversation?.items.flatMap((item) => (item.kind === 'assistant' ? item.parts : [])).find((part): part is Extract<Part, { type: 'proposal' }> => part.type === 'proposal' && part.id === partId)

const updateParts = (items: Item[], partId: string, change: (part: Extract<Part, { type: 'proposal' }>) => Part): Item[] =>
  items.map((item) => (item.kind === 'assistant' && item.parts.some((part) => part.type === 'proposal' && part.id === partId) ? { ...item, parts: item.parts.map((part) => (part.type === 'proposal' && part.id === partId ? change(part) : part)) } : item))

export const useAssistant = create<State & Actions>()((set, get) => {
  /**
   * The conversation in memory under an id. The id can come from the address bar (/assistant/<id>): a name that
   * every object has already (`constructor`) is no conversation.
   */
  const held = (id: string) => ownValue(get().loaded, id)
  /** What this window stored last. The device stores in order: once this is written, so is everything before it. */
  let written: Promise<unknown> = Promise.resolve()
  /** What this window is still storing, by conversation. */
  const storing = new Map<string, Promise<unknown>>()
  const store = (conversation: Conversation): Promise<void> => {
    const { id } = conversation
    const saved = device.save(conversation).then(() => {
      if (storing.get(id) === saved) storing.delete(id)
      set({ persistent: device.persistent() })
      others.tell({ kind: 'saved', id })
    })
    storing.set(id, saved)
    written = saved
    return saved
  }
  const put = (conversation: Conversation, save: boolean) => {
    set((state) => ({
      loaded: { ...state.loaded, [conversation.id]: conversation },
      summaries: save ? [summaryOf(conversation), ...state.summaries.filter((summary) => summary.id !== conversation.id)].sort((a, b) => b.updated - a.updated) : state.summaries,
    }))
    if (save) void store(conversation)
  }
  const change = (id: string, update: (conversation: Conversation) => Conversation, save = false) => {
    const current = held(id)
    if (current) put(update(current), save)
  }

  /** Removes conversations from the memory of this window. */
  const forget = (gone: (id: string) => boolean) =>
    set((state) => ({
      loaded: Object.fromEntries(Object.entries(state.loaded).filter(([id]) => !gone(id))),
      summaries: state.summaries.filter((summary) => !gone(summary.id)),
      elsewhere: state.elsewhere.filter((id) => !gone(id)),
    }))

  /**
   * Another window has stored something: the list follows, and so does the conversation if it is open here. `ended`: its
   * turn is over as well. Only with what it has stored is the conversation free here: a question that is asked in the
   * moment before would be put behind an older state.
   */
  const follow = async (id: string, ended = false): Promise<void> => {
    const before = written
    const [stored, summaries] = await Promise.all([held(id) && get().running !== id ? device.load(id).catch(() => null) : null, device.summaries().catch(() => null)])
    // This window has stored something in the meantime: what was read is older than what it shows. Once more, then.
    if (written !== before) return follow(id, ended)
    set((state) => {
      // Meanwhile a turn may have started here, or the conversation may be gone.
      const mine = !stored || state.running === id || !Object.hasOwn(state.loaded, id)
      return {
        ...(summaries ? { summaries } : {}),
        ...(mine ? {} : { loaded: { ...state.loaded, [id]: !ended && state.elsewhere.includes(id) ? stored : settle(stored) } }),
        ...(ended ? { elsewhere: state.elsewhere.filter((other) => other !== id) } : {}),
      }
    })
  }

  const others = connectWindows((message: WindowMessage) => {
    if (message.kind === 'cleared' || message.kind === 'removed') {
      const gone = (id: string) => message.kind === 'cleared' || id === message.id
      const { running } = get()
      if (running !== null && gone(running)) get().stop()
      forget(gone)
      // Nothing of it is stored from now on. What this window was still storing when the other one deleted it goes after it.
      for (const id of [...storing.keys()].filter(gone)) {
        void device.remove(id).then(
          () => others.tell({ kind: 'removed', id }),
          () => undefined,
        )
      }
    } else if (message.kind === 'started') answeredElsewhere(message.id)
    else void follow(message.id, message.kind === 'ended')
  })
  /** Until the turn is over there: also when that window is closed in the middle of it. */
  const answeredElsewhere = (id: string) => {
    if (get().running === id || get().elsewhere.includes(id)) return
    set((state) => ({ elsewhere: [...state.elsewhere, id] }))
    void others.over(id).then(() => {
      if (get().elsewhere.includes(id)) void follow(id, true)
    })
  }

  /** The conversations that belong to this window for a turn, one entry per turn: while the end of one is still being stored, the next can begin. */
  const holding: string[] = []
  /** Until everything this window has stored is written. */
  const allWritten = async () => {
    for (let seen: Promise<unknown> | null = null; seen !== written; ) await patiently((seen = written))
  }
  let amended: Promise<unknown> = Promise.resolve()
  /**
   * Makes a change apart from a turn, to the conversation as it was stored last. `make` uses `change`, or does nothing.
   * One after the other: a second change of this window must not take the first for one of another window.
   */
  const amend = (id: string, make: () => void | Promise<void>): Promise<void> => {
    const done = amended.then(async () => {
      if (holding.includes(id)) return make()
      const free =
        !get().elsewhere.includes(id) &&
        (await others.briefly(id, async () => {
          const stored = await device.load(id).catch(() => null)
          // Deleted in the meantime: there is nothing to change.
          if (!held(id)) return
          if (stored) put(settle(stored), false)
          await make()
          await allWritten()
        }))
      if (!free) throw new AnsweredElsewhere()
    })
    amended = done.catch(() => undefined)
    return done
  }

  /**
   * Another window was faster by a moment: this one goes on from what was stored there. False when nothing is left to
   * do: the conversation was deleted, or the turn was run again there.
   */
  const catchUp = async (id: string, itemId: string, ask?: (conversation: Conversation) => Conversation): Promise<boolean> => {
    const stored = await device.load(id).catch(() => null)
    if (!held(id)) return false
    if (!stored) return true
    const now = settle(stored)
    put(ask ? ask(now) : now, false)
    return !!ask || repeatable(now)?.id === itemId
  }

  /**
   * Starts the request loop for the unanswered turn of a conversation. `known` is the time of the state it builds on
   * (null: a new conversation). `ask` puts the question of the turn behind another state of the conversation; without
   * it, the turn is an earlier one that is run again.
   */
  const run = (id: string, itemId: string, known: number | null, ask?: (conversation: Conversation) => Conversation) => {
    const preferences = useAssistantPreferences.getState()
    // One list for the whole turn, for what it costs. The endpoints check each request against the list as it is
    // then: a model that is taken off the list in the middle of a turn is not asked again.
    const models = currentModels()
    const own = new AbortController()
    const { signal } = own
    controller = own
    set({ running: id })
    /** The turn is over for this window: the next question can be asked. */
    const over = () => {
      if (controller !== own) return
      controller = null
      set({ running: null })
    }
    const mark = (part: Partial<AssistantItem>, save: boolean) =>
      change(id, (conversation) => ({ ...conversation, items: conversation.items.map((item) => (item.kind === 'assistant' && item.id === itemId ? { ...item, ...part } : item)) }), save)
    // runTurn reports failures on the item itself; this only catches a defect in it.
    const defect = (error: unknown) => {
      console.error('[assistant]', error)
      mark({ state: 'failed', error: { code: 'server', message: error instanceof Error ? error.message : 'Unexpected error' } }, true)
    }
    /** Stopped while it waited for the other window. */
    let withdrawn = false
    const turn = async (waited: boolean) => {
      // What is stored can be newer than what this window shows, whatever it has been told: it is never written over.
      const stored = known === null ? undefined : (await device.summaries()).find((summary) => summary.id === id)
      const behind = waited || (!!stored && known !== null && stored.updated > known)
      if (behind ? !(await catchUp(id, itemId, ask)) : !held(id)) return
      holding.push(id)
      try {
        // Stored only now that the conversation belongs to this window: before, it could undo what another one has added.
        change(id, (conversation) => ({ ...conversation, messages: syncWebSearch(conversation.messages, preferences.webSearch, conversation.tools) }), true)
        await runTurn(
          {
            // A turn runs in a conversation that is held: removing one stops its turn first.
            get: () => held(id)!,
            update: (update, save) => change(id, update, save),
            requests: () => get().refreshRequests(),
            priceOf: (model) => priceOf(model, models),
          },
          { model: resolveModel(preferences.model, models).id, effort: preferences.effort, showThinking: preferences.showThinking, fallback: preferences.fallback },
          itemId,
          signal,
        ).catch(defect)
        over()
        // For the other windows it is over when they can read how it ended.
        await allWritten()
      } finally {
        holding.splice(holding.indexOf(id), 1)
      }
    }
    void others
      .hold(id, turn, signal)
      .catch((error: unknown) => {
        if (!signal.aborted) return defect(error)
        // Nothing was asked, and what the other window stores is what counts.
        withdrawn = true
        mark({ state: 'stopped' }, false)
      })
      .finally(() => {
        over()
        const ended = held(id)?.items.at(-1)
        // The model was taken off the list in another window, or in the other form of the application: this one has to know.
        if (ended?.kind === 'assistant' && ended.error?.code === 'unknown_model') void useAssistantServer.getState().look()
        if (withdrawn) void others.answering(id).then((still) => still && held(id) && answeredElsewhere(id))
      })
  }

  return {
    ready: false,
    persistent: true,
    summaries: [],
    loaded: {},
    running: null,
    elsewhere: [],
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
      // An answer that seems to be on its way was broken off, unless another window is still receiving it.
      const answering = isStreaming(stored) && (await others.answering(id))
      if (answering) answeredElsewhere(id)
      const conversation = answering ? stored : settle(stored)
      // A turn may have started this conversation in memory while it was loading.
      if (held(id)) return true
      put(conversation, false)
      // That it was broken off is stored, unless somebody goes on with it at this moment.
      if (conversation !== stored) void amend(id, () => change(id, (current) => current, true)).catch(() => undefined)
      return true
    },

    remove: async (id) => {
      if (get().running === id) get().stop()
      forget((other) => other === id)
      try {
        await device.remove(id)
      } catch (error) {
        // It is still there, and the list says so.
        await follow(id)
        throw error
      }
      others.tell({ kind: 'removed', id })
    },

    removeAll: async () => {
      get().stop()
      forget(() => true)
      try {
        await device.clear()
      } catch (error) {
        set({ summaries: await device.summaries() })
        throw error
      }
      others.tell({ kind: 'cleared' })
    },

    rename: async (id, title) => {
      const name = title.trim().slice(0, 120)
      // A conversation from the list may not be in memory yet.
      if (!name || !(await get().open(id))) return
      await amend(id, () => change(id, (conversation) => ({ ...conversation, title: name }), true))
    },

    send: (id, { text, images }) => {
      if (get().running || (id && get().elsewhere.includes(id))) return null
      const body = text.trim()
      if (!body && !images.length) return null
      const now = Date.now()
      const open = id ? held(id) : null
      if (id && !open) return null
      const preferences = useAssistantPreferences.getState()
      const question: Item = { kind: 'user', id: createId('question'), at: now, text: body, images: images.map((image) => image.id) }
      const answer: AssistantItem = { kind: 'assistant', id: createId('answer'), at: now, model: resolveModel(preferences.model, currentModels()).id, state: 'streaming', parts: [], kept: 0, usage: null }
      const ask = (before: Conversation): Conversation => {
        const base = withoutPaused(before)
        const note = contextNote(base, { language: getLanguage(), answer: preferences.answerLanguage, date: new Date(now).toISOString().slice(0, 10) })
        const blocks: ApiBlock[] = [...(note ? [{ type: 'text', text: note }] : []), ...images.map((image) => imageRef(image.id)), ...(body ? [{ type: 'text', text: body }] : [])]
        return {
          ...base,
          title: base.title || titleOf(body),
          updated: Date.now(),
          messages: appendUser(base.messages, blocks),
          images: { ...base.images, ...Object.fromEntries(images.map((image) => [image.id, image])) },
          items: [...base.items, question, answer],
          notes: [],
          statedLanguage: getLanguage(),
          statedAnswer: preferences.answerLanguage,
        }
      }
      // Instructions and tools are fixed here for the whole conversation (history.ts), the search limit with them.
      const conversation = ask(open ?? { ...newConversation(createId('chat'), now), system: buildSystemPrompt(PATTERNS), tools: buildTools(preferences.webSearchMax) })
      put(conversation, false)
      run(conversation.id, answer.id, open?.updated ?? null, ask)
      return conversation.id
    },

    retry: (id) => {
      const conversation = held(id)
      const last = conversation && repeatable(conversation)
      if (last && !get().running && !get().elsewhere.includes(id)) run(id, last.id, conversation.updated)
    },

    stop: () => controller?.abort(),

    exportConversations: async () => {
      const stored = await device.summaries().catch(() => [] as ConversationSummary[])
      // A database that cannot be read answers with what this session holds (persistence.ts): the backup would be
      // short without saying so. Whoever writes it is told, also when only the list, or only one conversation, failed.
      let incomplete = device.failed()
      const ids = new Set([...stored.map((summary) => summary.id), ...get().summaries.map((summary) => summary.id)])
      const conversations: Conversation[] = []
      for (const id of ids) {
        // What is in memory is at least as new as what is stored.
        const conversation = held(id) ?? (await device.load(id).catch(() => null))
        if (conversation) conversations.push(conversation)
        incomplete ||= device.failed()
      }
      if (!device.persistent()) set({ persistent: false })
      return { conversations: conversations.sort((a, b) => b.updated - a.updated), incomplete }
    },

    importConversations: async (incoming) => {
      const existing = new Map<string, number>()
      for (const summary of [...(await device.summaries().catch(() => [] as ConversationSummary[])), ...get().summaries]) existing.set(summary.id, Math.max(summary.updated, existing.get(summary.id) ?? 0))
      for (const conversation of Object.values(get().loaded)) existing.set(conversation.id, Math.max(conversation.updated, existing.get(conversation.id) ?? 0))
      const running = get().running
      const plan = planMerge(existing, incoming, new Set([...(running ? [running] : []), ...get().elsewhere]))
      const add: Conversation[] = []
      for (const conversation of plan.add) {
        // One that another window has begun to answer in stays as it is there.
        if (await others.briefly(conversation.id, () => store(conversation))) add.push(conversation)
      }
      set((state) => {
        const loaded = { ...state.loaded }
        for (const conversation of add) if (Object.hasOwn(loaded, conversation.id)) loaded[conversation.id] = settle(conversation)
        const added = new Set(add.map((conversation) => conversation.id))
        const summaries = [...add.map(summaryOf), ...state.summaries.filter((summary) => !added.has(summary.id))].sort((a, b) => b.updated - a.updated)
        return { loaded, summaries, persistent: device.persistent() }
      })
      return { added: add.length, kept: incoming.length - add.length, stored: device.persistent() }
    },

    confirmProposal: async (id, partId) => {
      if (!held(id)) return
      await amend(id, async () => {
        const part = proposalOf(held(id), partId)
        if (part?.state !== 'open') return
        const { proposal, check } = part
        const language = getLanguage()
        try {
          await addRequest({ slug: proposal.slug, name: proposal.name, language, markdown: buildRequestMarkdown(proposal, check.similar, language) })
        } catch (error) {
          if (!(error instanceof AssistantError && error.code === 'conflict')) throw error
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
          return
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
      })
      void get().refreshRequests().catch(() => {})
    },

    dismissProposal: async (id, partId) => {
      if (!held(id)) return
      await amend(id, () => {
        const part = proposalOf(held(id), partId)
        if (part?.state !== 'open') return
        change(
          id,
          (current) => ({ ...current, items: updateParts(current.items, partId, (entry) => ({ ...entry, state: 'dismissed' })), notes: [...current.notes, `The user dismissed your proposal "${part.proposal.name}". It was not saved.`] }),
          true,
        )
      })
    },

    removeRequest: async (slug) => {
      await deleteRequest(slug)
      await get().refreshRequests()
    },
  }
})
