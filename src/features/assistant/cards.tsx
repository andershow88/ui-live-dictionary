import { useState } from 'react'
import { Link } from 'react-router'
import { CheckCircle2Icon, ChevronDownIcon, CircleSlashIcon, CopyPlusIcon, FileTextIcon, LanguagesIcon, SparklesIcon, TerminalIcon } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Badge, CopyButton } from '@/components/ui/misc'
import { PatternPreview } from '@/features/library/PatternPreview'
import { LANGUAGES, useT } from '@/i18n'
import { cn } from '@/lib/utils'
import { getCategory } from '@/registry/categories'
import { usePatternLookup } from '@/registry/localize'
import type { AnyPattern } from '@/registry/types'
import { AssistantError } from './api'
import { notRunningText } from './wording'
import { buildPrompt } from './request-template'
import { AnsweredElsewhere, useAssistant } from './store'
import type { Part } from './types'

/** A library pattern inside the conversation: the same live preview as in the library, and a link to the pattern. */
export function ThreadPatternCard({ pattern, compact = false }: { pattern: AnyPattern; compact?: boolean }) {
  const t = useT()
  const [hovered, setHovered] = useState(false)
  const category = getCategory(pattern.categories[0])
  return (
    <article
      className="group relative flex h-full flex-col overflow-hidden rounded-xl bg-card shadow-xs ring-card transition-shadow duration-(--duration-small) ease-(--ease-out) hover:shadow-md"
      onPointerEnter={(event) => event.pointerType !== 'touch' && setHovered(true)}
      onPointerLeave={() => setHovered(false)}
      data-assistant-pattern={pattern.slug}
    >
      {/* No shared view-transition name: the same pattern can appear several times in one conversation. */}
      <PatternPreview pattern={pattern} hovered={hovered} transitionName={false} className={cn('border-b border-separator', compact ? 'h-[120px]' : 'h-[150px]')} />
      <div className="flex flex-1 flex-col px-3 pt-2.5 pb-2.5">
        <h4 className="text-[13.5px] leading-snug font-semibold tracking-[-0.01em]">
          <Link
            to={`/patterns/${pattern.slug}`}
            className="outline-none after:absolute after:inset-0 after:z-10 after:content-[''] focus-visible:after:rounded-xl focus-visible:after:outline-2 focus-visible:after:outline-offset-2 focus-visible:after:outline-(--focus)"
          >
            {pattern.name}
          </Link>
        </h4>
        {compact ? null : <p className="mt-0.5 line-clamp-2 text-[12.5px] leading-[1.4] text-muted-foreground">{pattern.shortDescription}</p>}
        {category ? (
          <div className="mt-auto flex items-center gap-1.5 pt-2 text-[11.5px] text-muted-foreground">
            <category.icon className="size-3.5 shrink-0" strokeWidth={1.8} aria-hidden />
            <span className="truncate">{t(category.label)}</span>
          </div>
        ) : null}
      </div>
    </article>
  )
}

export function PatternStrip({ slugs, compact = false, label }: { slugs: readonly string[]; compact?: boolean; label?: string }) {
  const t = useT()
  const lookup = usePatternLookup()
  const patterns = slugs.map((slug) => lookup(slug)).filter((pattern): pattern is AnyPattern => !!pattern)
  if (!patterns.length) return null
  return (
    <ul className={cn('grid gap-3', compact ? 'grid-cols-[repeat(auto-fill,minmax(min(100%,172px),1fr))]' : 'grid-cols-[repeat(auto-fill,minmax(min(100%,224px),1fr))]')} aria-label={label ?? t('Patterns from the library')}>
      {patterns.map((pattern) => (
        <li key={pattern.slug}>
          <ThreadPatternCard pattern={pattern} compact={compact} />
        </li>
      ))}
    </ul>
  )
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <div className="text-[11px] font-semibold tracking-[0.06em] text-muted-foreground uppercase">{label}</div>
      <div className="mt-1 text-[13.5px] leading-relaxed">{children}</div>
    </div>
  )
}

/**
 * A pattern the model proposes to add. Nothing is saved until the user confirms here; the application has
 * already checked it against every pattern and every open request.
 */
export function ProposalCard({ conversationId, part, onShowRequests }: { conversationId: string; part: Extract<Part, { type: 'proposal' }>; onShowRequests: () => void }) {
  const t = useT()
  const lookup = usePatternLookup()
  const confirm = useAssistant((state) => state.confirmProposal)
  const dismiss = useAssistant((state) => state.dismissProposal)
  /** Another window is receiving an answer in this conversation: until that is over, nothing can be decided here. */
  const elsewhere = useAssistant((state) => state.elsewhere.includes(conversationId))
  const [open, setOpen] = useState(part.state === 'open')
  const [saving, setSaving] = useState(false)
  const { proposal, check, state } = part
  const category = getCategory(proposal.category)
  const existing = check.exact?.kind === 'pattern' ? lookup(check.exact.slug) : undefined
  const file = `pattern-requests/${proposal.slug}.md`

  const reason = (error: unknown) =>
    error instanceof AnsweredElsewhere
      ? t('This conversation is being answered in another window.')
      : error instanceof AssistantError && error.code === 'unavailable'
        ? notRunningText(t)
        : error instanceof Error
          ? error.message
          : undefined
  const save = async () => {
    setSaving(true)
    try {
      await confirm(conversationId, part.id)
    } catch (error) {
      toast.error(t('The request could not be saved'), { description: reason(error) })
    } finally {
      setSaving(false)
    }
  }

  return (
    <section className={cn('overflow-hidden rounded-xl border bg-card shadow-xs', state === 'dismissed' && 'opacity-70')} aria-label={t('Proposal: {name}', { name: proposal.name })} data-proposal={state}>
      <header className="flex flex-wrap items-start gap-x-3 gap-y-2 px-4 pt-3.5 pb-3">
        <div className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg bg-chip-on text-accent-blue-text">
          <CopyPlusIcon className="size-4" aria-hidden />
        </div>
        <div className="min-w-0 flex-1">
          <div className="text-[11px] font-semibold tracking-[0.06em] text-muted-foreground uppercase">{t('Proposal for a new pattern')}</div>
          <h3 className="mt-0.5 text-[15px] leading-snug font-semibold tracking-tight">{proposal.name}</h3>
          <p className="mt-1 text-[13.5px] leading-relaxed text-muted-foreground">{proposal.summary}</p>
          <div className="mt-2 flex flex-wrap items-center gap-1.5">
            {category ? <Badge variant="outline">{t(category.label)}</Badge> : null}
            <Badge variant="outline" title={proposal.nameStatus === 'established' ? t('The model considers this name an established term.') : t('There is no established term; the model chose a descriptive name.')}>
              {proposal.nameStatus === 'established' ? t('Established term') : t('Descriptive name')}
            </Badge>
          </div>
        </div>
      </header>

      {state === 'duplicate' ? (
        <div className="border-t bg-[color-mix(in_oklch,var(--warning)_9%,transparent)] px-4 py-3">
          <div className="flex items-start gap-2 text-[13.5px]">
            <CircleSlashIcon className="mt-0.5 size-4 shrink-0 text-warning-text" aria-hidden />
            <div className="min-w-0">
              <div className="font-medium">
                {check.exact?.kind === 'request'
                  ? t('Not added: “{name}” is already noted as a request.', { name: check.exact.name })
                  : check.exact
                    ? t('Not added: the library already has this as “{name}”.', { name: existing?.name ?? check.exact.name })
                    : t('Not added: it exists already.')}
              </div>
              {part.conflict ? <div className="mt-0.5 text-xs text-muted-foreground">{part.conflict}</div> : null}
            </div>
          </div>
          {existing ? (
            <div className="mt-3 max-w-[260px]">
              <ThreadPatternCard pattern={existing} />
            </div>
          ) : null}
        </div>
      ) : (
        <>
          <div className="border-t">
            <button
              type="button"
              className="flex w-full items-center justify-between gap-2 px-4 py-2 text-left text-[13px] font-medium text-muted-foreground transition-colors duration-(--duration-hover) hover:text-foreground"
              aria-expanded={open}
              onClick={() => setOpen(!open)}
            >
              {t('Details of the proposal')}
              <ChevronDownIcon className={cn('size-4 transition-transform duration-(--duration-small)', open && 'rotate-180')} aria-hidden />
            </button>
            {open ? (
              <div className="grid gap-4 px-4 pt-1 pb-4">
                <Field label={t('What it is')}>{proposal.description}</Field>
                <Field label={t('Behaviour')}>
                  <ul className="list-disc space-y-0.5 pl-5 marker:text-muted-foreground">
                    {proposal.behaviour.map((entry) => (
                      <li key={entry}>{entry}</li>
                    ))}
                  </ul>
                </Field>
                <Field label={t('Use cases')}>
                  <ul className="list-disc space-y-0.5 pl-5 marker:text-muted-foreground">
                    {proposal.useCases.map((entry) => (
                      <li key={entry}>{entry}</li>
                    ))}
                  </ul>
                </Field>
                {proposal.aliases.length ? <Field label={t('Also known as')}>{proposal.aliases.join(' · ')}</Field> : null}
              </div>
            ) : null}
          </div>

          <div className="border-t bg-muted/30 px-4 py-3">
            <div className="text-[11px] font-semibold tracking-[0.06em] text-muted-foreground uppercase">{t('Closest patterns in the library')}</div>
            {check.similar.length ? (
              <>
                <p className="mt-1 mb-2.5 text-[13px] leading-relaxed text-muted-foreground">{t('Compare before you decide: if one of these already covers it, the library does not need a new pattern.')}</p>
                <PatternStrip slugs={check.similar} compact label={t('Closest patterns in the library')} />
                <p className="mt-3 text-[13.5px] leading-relaxed">
                  <span className="font-medium">{t('How it differs')}:</span> {proposal.difference}
                </p>
              </>
            ) : (
              <p className="mt-1 text-[13px] text-muted-foreground">{t('The check found no similar pattern in the library.')}</p>
            )}
            {check.requested.length ? (
              <p className="mt-2 text-[13px] text-warning-text">{t('Similar requests are already noted: {names}', { names: check.requested.map((request) => request.name).join(', ') })}</p>
            ) : null}
          </div>

          <footer className="flex flex-wrap items-center gap-x-3 gap-y-2 border-t px-4 py-3">
            {state === 'open' ? (
              <>
                <Button variant="accent" size="sm" onClick={() => void save()} disabled={saving || elsewhere}>
                  <CopyPlusIcon />
                  {saving ? t('Saving…') : t('Add as a request')}
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => void dismiss(conversationId, part.id).catch((error: unknown) => toast.error(t('The proposal could not be dismissed'), { description: reason(error) }))}
                  disabled={saving || elsewhere}
                >
                  {t('Dismiss')}
                </Button>
                <p className="min-w-[200px] flex-1 text-xs text-muted-foreground">
                  {elsewhere ? t('This conversation is being answered in another window.') : t('Saves a request with a build prompt for Claude Code. The pattern itself is built from that prompt, not here.')}
                </p>
              </>
            ) : state === 'saved' ? (
              <>
                <span className="inline-flex items-center gap-1.5 text-[13px] font-medium text-success-text">
                  <CheckCircle2Icon className="size-4" aria-hidden />
                  {t('Saved as a request')}
                </span>
                <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-[11.5px] text-muted-foreground">{file}</code>
                <span className="flex-1" />
                <CopyButton text={() => buildPrompt(proposal, check.similar, t.language)} label={t('Copy build prompt')} size="sm" />
                <Button variant="ghost" size="sm" onClick={onShowRequests}>
                  {t('Show requests')}
                </Button>
              </>
            ) : (
              <span className="text-[13px] text-muted-foreground">{t('Dismissed. Nothing was saved.')}</span>
            )}
          </footer>
        </>
      )}
    </section>
  )
}

/** A finished prompt for Claude Code, ready to copy. */
export function PromptCard({ part, onAsk, busy }: { part: Extract<Part, { type: 'prompt' }>; onAsk: (text: string) => void; busy: boolean }) {
  const t = useT()
  const lookup = usePatternLookup()
  const other = part.language === 'de' ? 'en' : 'de'
  const based = part.patterns.map((slug) => lookup(slug)).filter((pattern): pattern is AnyPattern => !!pattern)
  const languageName = (id: string) => LANGUAGES.find((language) => language.id === id)?.label ?? id
  return (
    <section className="overflow-hidden rounded-xl border bg-card shadow-xs" aria-label={t('Prompt: {title}', { title: part.title })} data-prompt-card>
      <header className="flex items-center gap-2.5 border-b py-2 pr-2 pl-3.5">
        <TerminalIcon className="size-4 shrink-0 text-muted-foreground" aria-hidden />
        <div className="min-w-0 flex-1">
          <div className="text-[11px] font-semibold tracking-[0.06em] text-muted-foreground uppercase">{t('Prompt for Claude Code')}</div>
          <h3 className="truncate text-[13.5px] font-semibold">{part.title}</h3>
        </div>
        <Badge variant="outline" lang={part.language}>
          {languageName(part.language)}
        </Badge>
        <CopyButton text={part.prompt} variant="accent" size="sm" />
      </header>
      <pre className="max-h-[380px] overflow-auto px-3.5 py-3 font-mono text-[12.5px] leading-[1.65] break-words whitespace-pre-wrap" tabIndex={0} role="region" aria-label={t('Prompt text')} lang={part.language}>
        {part.prompt}
      </pre>
      <footer className="flex flex-wrap items-center gap-x-3 gap-y-1.5 border-t bg-muted/30 px-3.5 py-2 text-xs text-muted-foreground">
        {based.length ? (
          <span className="min-w-0">
            {t('Based on')}:{' '}
            {based.map((pattern, index) => (
              <span key={pattern.slug}>
                {index ? ', ' : ''}
                <Link to={`/patterns/${pattern.slug}`} className="font-medium text-foreground underline decoration-border underline-offset-2 hover:decoration-foreground">
                  {pattern.name}
                </Link>
              </span>
            ))}
          </span>
        ) : null}
        <span className="flex-1" />
        <Button
          variant="ghost"
          size="xs"
          disabled={busy}
          onClick={() => onAsk(other === 'de' ? t('Give me this prompt in German as well.') : t('Give me this prompt in English as well.'))}
        >
          <LanguagesIcon />
          <span lang={other}>{other === 'de' ? t('Also in German') : t('Also in English')}</span>
        </Button>
      </footer>
    </section>
  )
}

/** The prompt while the model is still writing it. */
export function PromptDraft({ text }: { text: string }) {
  const t = useT()
  return (
    <section className="overflow-hidden rounded-xl border border-dashed bg-card" aria-label={t('The prompt is being written')}>
      <header className="flex items-center gap-2 border-b border-dashed px-3.5 py-2 text-[13px] text-muted-foreground">
        <FileTextIcon className="size-4" aria-hidden />
        {t('Writing the prompt…')}
        <SparklesIcon className="ml-auto size-3.5 animate-pulse" aria-hidden />
      </header>
      <pre className="max-h-[240px] overflow-hidden px-3.5 py-3 font-mono text-[12.5px] leading-[1.65] break-words whitespace-pre-wrap text-muted-foreground">{text.length > 1400 ? `…${text.slice(-1400)}` : text}</pre>
    </section>
  )
}
