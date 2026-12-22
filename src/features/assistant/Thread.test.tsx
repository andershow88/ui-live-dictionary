import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { cleanup, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { TooltipProvider } from '@/components/ui/tooltip'
import { Thread, type ThreadActions } from './Thread'
import type { AssistantItem, AssistantState, Conversation, Part, Proposal } from './types'

const actions: ThreadActions = { onAsk: () => {}, onRetry: () => {}, onShowRequests: () => {} }

const proposal: Proposal = {
  name: 'Mention Autocomplete',
  nameStatus: 'descriptive',
  slug: 'mention-autocomplete',
  category: 'forms-input',
  summary: 'Typing @ opens a list of people that filters while typing.',
  description: 'A list of people opens at the caret after an @ sign.',
  behaviour: ['Opens after @', 'Filters while typing'],
  useCases: ['Comments', 'Chat'],
  aliases: ['@-mention'],
  closest: ['tooltip'],
  difference: 'It inserts a reference into the text.',
}

function answer(parts: Part[], state: AssistantState = 'done', extra: Partial<AssistantItem> = {}): AssistantItem {
  return { kind: 'assistant', id: `answer-${state}-${parts.length}`, at: 2, model: 'claude-fable-5-2', state, parts, kept: parts.length, usage: { input: 1200, output: 80, cacheRead: 0, cacheWrite: 0, searches: 0, requests: 1, cost: 0.0128 }, ...extra }
}

function conversation(...items: AssistantItem[]): Conversation {
  return {
    id: 'c1',
    title: 'A question',
    created: 1,
    updated: 2,
    system: null,
    tools: null,
    messages: [],
    items: [{ kind: 'user', id: 'question', at: 1, text: 'Do we have this?', images: [] }, ...items],
    images: {},
    notes: [],
    statedLanguage: 'en',
  }
}

function show(...items: AssistantItem[]) {
  return render(
    <MemoryRouter>
      <TooltipProvider>
        <Thread conversation={conversation(...items)} busy={false} actions={actions} />
      </TooltipProvider>
    </MemoryRouter>,
  )
}

describe('thread', () => {
  // React reports duplicate keys, invalid nesting and similar mistakes through console.error.
  let errors: ReturnType<typeof vi.spyOn>
  beforeEach(() => {
    errors = vi.spyOn(console, 'error').mockImplementation(() => {})
  })
  afterEach(() => {
    cleanup()
    errors.mockRestore()
  })

  it('shows a tool it does not know with a neutral sign, also one with a name every object has', () => {
    // An answer kept from another version, or a tool the model made up: `icons['constructor']` is a function, not an icon.
    for (const name of ['constructor', 'toString', '__proto__', 'brew_coffee', '']) {
      const { container, unmount } = show(answer([{ type: 'activity', id: 'toolu_9', state: 'done', activity: { tool: 'other', name } }]))
      expect(errors, name).not.toHaveBeenCalled()
      expect(container.querySelectorAll('svg.lucide-brain').length, name).toBeGreaterThan(0)
      unmount()
    }
  })

  it('shows every kind of part of one answer without a rendering error', () => {
    // A tool call gives its id to the line that reports it and to what it shows: two parts, one id.
    show(
      answer([
        { type: 'thinking', text: 'The user describes a list that opens at the caret.' },
        { type: 'activity', id: 'toolu_1', state: 'done', activity: { tool: 'search_library', queries: ['mention', 'autocomplete'], found: 3 } },
        { type: 'activity', id: 'toolu_2', state: 'done', activity: { tool: 'show_patterns', shown: 1, unknown: [] } },
        { type: 'patterns', id: 'toolu_2', slugs: ['tooltip'] },
        { type: 'activity', id: 'toolu_3', state: 'done', activity: { tool: 'propose_pattern', name: proposal.name, outcome: 'shown' } },
        { type: 'proposal', id: 'toolu_3', proposal, check: { exact: null, similar: ['tooltip'], requested: [] }, state: 'open' },
        { type: 'activity', id: 'toolu_4', state: 'done', activity: { tool: 'deliver_prompt', title: 'Mention autocomplete' } },
        { type: 'prompt', id: 'toolu_4', title: 'Mention autocomplete', language: 'en', prompt: 'Build a mention autocomplete.', patterns: ['tooltip'] },
        { type: 'activity', id: 'srvtoolu_5', state: 'done', activity: { tool: 'web_search', query: 'mention autocomplete', sources: [{ url: 'https://example.com/a', title: 'A source' }], failed: false } },
        { type: 'fallback', from: 'claude-fable-5-2', to: 'claude-opus-5-5' },
        { type: 'text', text: 'The library has **no** such pattern.', sources: [{ url: 'https://example.com/b', title: 'Another source' }] },
      ]),
    )
    expect(errors).not.toHaveBeenCalled()
    expect(screen.getByText('Do we have this?')).toBeInTheDocument()
    expect(screen.getByText(/Searched the library/)).toBeInTheDocument()
    expect(screen.getByRole('region', { name: 'Proposal: Mention Autocomplete' })).toHaveAttribute('data-proposal', 'open')
    expect(screen.getByRole('button', { name: 'Add as a request' })).toBeInTheDocument()
    expect(screen.getByRole('region', { name: 'Prompt: Mention autocomplete' })).toHaveTextContent('Build a mention autocomplete.')
    // A source link reads "1 Another source example.com": number, title, host.
    expect(screen.getByRole('link', { name: /Another source/ })).toHaveAttribute('href', 'https://example.com/b')
    expect(document.querySelectorAll('[data-assistant-pattern="tooltip"]').length).toBeGreaterThan(0)
  })

  it('shows a proposal in each of its states', () => {
    const check = { exact: null, similar: [], requested: [] }
    show(
      answer([
        { type: 'proposal', id: 'p1', proposal, check, state: 'saved' },
        { type: 'proposal', id: 'p2', proposal: { ...proposal, name: 'Second', slug: 'second' }, check, state: 'dismissed' },
        { type: 'proposal', id: 'p3', proposal: { ...proposal, name: 'Tooltip', slug: 'tooltip' }, check: { exact: { kind: 'pattern', slug: 'tooltip', name: 'Tooltip', reason: 'name' }, similar: [], requested: [] }, state: 'duplicate' },
        { type: 'proposal', id: 'p4', proposal: { ...proposal, name: 'Fourth', slug: 'fourth' }, check: { exact: { kind: 'request', slug: 'fourth', name: 'Fourth', reason: 'slug' }, similar: [], requested: [] }, state: 'duplicate', conflict: 'Saved a moment ago.' },
      ]),
    )
    expect(errors).not.toHaveBeenCalled()
    expect(screen.getByText('Saved as a request')).toBeInTheDocument()
    expect(screen.getByText('pattern-requests/mention-autocomplete.md')).toBeInTheDocument()
    expect(screen.getByText('Dismissed. Nothing was saved.')).toBeInTheDocument()
    expect(screen.getByText('Not added: the library already has this as “Tooltip”.')).toBeInTheDocument()
    expect(screen.getByText('Not added: “Fourth” is already noted as a request.')).toBeInTheDocument()
    // Only an open proposal can be confirmed.
    expect(screen.queryByRole('button', { name: 'Add as a request' })).toBeNull()
  })

  it.each<[AssistantState, RegExp, string | null]>([
    ['stopped', /You stopped this answer/, 'Try again'],
    ['failed', /The assistant server reported an error/, 'Try again'],
    ['declined', /A safety filter declined this request/, null],
    ['truncated', /The answer reached the length limit/, 'Continue'],
    ['exhausted', /without a final answer/, 'Continue'],
  ])('explains an answer that ended as %s', (state, text, button) => {
    show(answer([{ type: 'text', text: 'What arrived so far.', sources: [] }], state, state === 'failed' ? { error: { code: 'server', message: 'upstream said no', requestId: 'req_1' } } : {}))
    expect(errors).not.toHaveBeenCalled()
    expect(screen.getByText(text)).toBeInTheDocument()
    expect(screen.getByText('What arrived so far.')).toBeInTheDocument()
    if (button) expect(screen.getByRole('button', { name: button })).toBeInTheDocument()
  })

  it('shows numbers only for an answer that reached the model', () => {
    show(answer([{ type: 'text', text: 'Short.', sources: [] }], 'failed', { usage: { input: 0, output: 0, cacheRead: 0, cacheWrite: 0, searches: 0, requests: 0, cost: 0 }, error: { code: 'rate_limited', message: 'slow down' } }))
    expect(screen.queryByText(/ in · /)).toBeNull()
    cleanup()
    show(answer([{ type: 'text', text: 'Short.', sources: [] }]))
    expect(screen.getByText(/1\.2K in · 80 out/)).toBeInTheDocument()
    expect(errors).not.toHaveBeenCalled()
  })

  it('marks a running tool call and a waiting answer', () => {
    show(answer([{ type: 'activity', id: 'toolu_9', state: 'running', activity: { tool: 'other', name: 'search_library' } }], 'streaming', { usage: null }))
    expect(document.querySelector('[data-activity][data-state="running"]')).not.toBeNull()
    cleanup()
    show(answer([], 'streaming', { usage: null }))
    expect(document.querySelector('[data-waiting]')).not.toBeNull()
    expect(errors).not.toHaveBeenCalled()
  })
})
