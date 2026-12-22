import { useEffect, useId, useRef, useState, type FormEvent } from 'react'
import { ArrowLeftIcon, ExternalLinkIcon, ListPlusIcon, Loader2Icon, PencilIcon, PlusIcon, RefreshCwIcon, Trash2Icon } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Input, Switch } from '@/components/ui/controls'
import { ConfirmDialog, Dialog, DialogBody, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Badge } from '@/components/ui/misc'
import { Row } from '@/features/settings/rows'
import { formatDate, formatList, formatNumber, useT, type Translator } from '@/i18n'
import { AssistantError, availableModels, getStatus, resetModels, saveModels } from './api'
import { nameFromId, priceLabel, useModels } from './models'
import { useAssistantPreferences } from './preferences'
import { LIMITS, MODELS, cleanModelName, isModelId, resolveModel, type AvailableModel, type ModelInfo, type ModelPrice } from './protocol'
import { useAssistantServer } from './server'
import { notRunningText, serverErrorText } from './wording'

/** Anthropic's price list: the API names the models it offers, but no prices. */
const PRICE_LIST = 'https://platform.claude.com/docs/en/about-claude/pricing'

/** What an ID and a name look like, for the empty fields. */
const EXAMPLE = MODELS[0]

const PRICES = ['input', 'output', 'cacheRead', 'cacheWrite'] as const satisfies ReadonlyArray<keyof ModelPrice>
type PriceKey = (typeof PRICES)[number]

interface Draft {
  id: string
  name: string
  fallback: boolean
  prices: Record<PriceKey, string>
}

type View =
  | { kind: 'list' }
  | { kind: 'lookup' }
  /** `editing`: the entry that is changed, null for a new one. `offered`: the draft comes from the API's list. */
  | { kind: 'form'; editing: ModelInfo | null; draft: Draft; offered: boolean }

function failureText(t: Translator, error: unknown): string {
  const code = error instanceof AssistantError ? error.code : 'server'
  if (code === 'no_key') return t('No API key is configured.')
  if (code === 'invalid_key') return t('The API key was not accepted.')
  if (code === 'forbidden') return t('The API key has no access to this model or feature.')
  if (code === 'network') return t('The Anthropic API could not be reached. Check the internet connection.')
  if (code === 'rate_limited') return t('The rate limit of the API was reached. Try again in a moment.')
  if (code === 'overloaded') return t('The API is overloaded right now. Try again in a moment.')
  if (code === 'unavailable') return notRunningText(t)
  return serverErrorText(t)
}

/** A price as it is typed, with a point or a comma before the decimals. null: nothing entered. NaN: not a price. */
export function readPrice(text: string): number | null {
  const value = text.trim().replace(',', '.')
  if (!value) return null
  const price = /^(?:\d+(?:\.\d*)?|\.\d+)$/.test(value) ? Number(value) : Number.NaN
  return price <= LIMITS.modelPrice ? price : Number.NaN
}

const priceText = (value: number | undefined) => (value === undefined ? '' : formatNumber(value, { useGrouping: false, maximumFractionDigits: 6 }))
const priceTexts = (price: ModelPrice | null | undefined): Record<PriceKey, string> => ({ input: priceText(price?.input), output: priceText(price?.output), cacheRead: priceText(price?.cacheRead), cacheWrite: priceText(price?.cacheWrite) })

/** Settings → AI assistant → Models: which models can be chosen, and what they cost. */
export function ModelsRow() {
  const t = useT()
  const server = useAssistantServer((state) => state.server)
  const look = useAssistantServer((state) => state.look)
  const [open, setOpen] = useState(false)
  const status = server.phase === 'ready' ? server.status.models : null
  const count = useModels().length

  return (
    <>
      <Row
        label={t('Models')}
        description={
          status?.unreadable ? (
            <span className="text-warning-text">{t('The file {location} could not be read as a list of models. The built-in list is used until you save one here or correct the file.', { location: status.location ?? '' })}</span>
          ) : status?.custom ? (
            t.n(count, 'Your own list with {count} model.', 'Your own list with {count} models.')
          ) : (
            t('The built-in list. Add, change or remove models yourself, for example when Anthropic releases a new one.')
          )
        }
      >
        <Button
          variant="outline"
          size="sm"
          disabled={!status}
          onClick={() => {
            // Another window, or the other form of the application, may have changed the list since it was read.
            void look()
            setOpen(true)
          }}
        >
          {t('Edit models…')}
        </Button>
      </Row>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-2xl" data-models-dialog="">
          {status ? (
            <ModelsEditor />
          ) : (
            // Without its server there is no list to show: the built-in one is not the one in use.
            <>
              <DialogHeader className="pr-12">
                <DialogTitle>{t('Models')}</DialogTitle>
              </DialogHeader>
              <DialogBody>
                <p className="text-sm">{notRunningText(t)}</p>
              </DialogBody>
            </>
          )}
        </DialogContent>
      </Dialog>
    </>
  )
}

/** The changes of this window, one after the other: Undo does not wait for the editor, and the editor can be closed and opened again. */
let lastChange: Promise<unknown> = Promise.resolve()

function ModelsEditor() {
  const t = useT()
  const models = useModels()
  const custom = useAssistantServer((state) => state.server.phase === 'ready' && state.server.status.models.custom)
  const setStatus = useAssistantServer((state) => state.set)
  const chosen = useAssistantPreferences((state) => state.model)
  const choose = useAssistantPreferences((state) => state.set)
  const [view, setView] = useState<View>({ kind: 'list' })
  const [busy, setBusy] = useState(false)
  const [resetting, setResetting] = useState(false)
  const box = useRef<HTMLDivElement>(null)
  /** Where the focus goes once the list is shown again: the control the other view was opened with, if it is still there. */
  const focusOnReturn = useRef<string | null>(null)

  useEffect(() => {
    const target = focusOnReturn.current
    if (view.kind !== 'list' || target === null) return
    focusOnReturn.current = null
    const control = box.current?.querySelector<HTMLElement>(target) ?? box.current?.querySelector<HTMLElement>('[data-models-add]')
    control?.focus()
  }, [view, models])

  const list = (target: string) => {
    focusOnReturn.current = target
    setView({ kind: 'list' })
  }

  /**
   * Changes the list as it is at this moment. It may be another one than the list shown here: a second window and the
   * other form of the application change the same file, and what was done there stays. `change` returns the list it was
   * given when there is nothing to do, and null when the id it needs has been taken.
   */
  const store = async (change: (list: readonly ModelInfo[]) => readonly ModelInfo[] | null): Promise<boolean> => {
    setBusy(true)
    const before = lastChange
    let through: () => void = () => {}
    lastChange = new Promise<void>((resolve) => (through = resolve))
    try {
      await before
      const status = await getStatus()
      const next = change(status.models.list)
      setStatus(next === null || next === status.models.list ? status : await saveModels(next))
      if (next === null) toast.error(t('The list of models could not be saved'), { description: t('This ID is on the list already.') })
      return next !== null
    } catch (error) {
      toast.error(t('The list of models could not be saved'), { description: failureText(t, error) })
      return false
    } finally {
      through()
      setBusy(false)
    }
  }

  const save = async (model: ModelInfo, editing: ModelInfo | null) => {
    const wasChosen = editing !== null && resolveModel(chosen, models).id === editing.id
    const renamed = editing !== null && editing.id !== model.id
    const entry: ModelInfo = { ...model, ...(editing?.replaces || renamed ? { replaces: [...(editing?.replaces ?? []), ...(renamed ? [editing.id] : [])] } : {}) }
    let at = -1
    const stored = await store((list) => {
      at = editing ? list.findIndex((other) => other.id === editing.id) : -1
      if (list.some((other, index) => other.id === entry.id && index !== at)) return null
      return at === -1 ? [...list, entry] : list.with(at, entry)
    })
    if (!stored) return
    if (wasChosen && renamed) choose({ model: model.id })
    toast.success(at === -1 ? t('{name} added', { name: model.name }) : t('{name} saved', { name: model.name }))
    list(`[data-model-edit="${model.id}"]`)
  }

  const remove = async (model: ModelInfo) => {
    const wasChosen = resolveModel(chosen, models).id === model.id
    let at = -1
    let left: readonly ModelInfo[] = models
    focusOnReturn.current = '[data-models-add]'
    const stored = await store((list) => {
      at = list.findIndex((other) => other.id === model.id)
      left = at === -1 ? list : list.toSpliced(at, 1)
      return left
    })
    if (!stored) focusOnReturn.current = null
    if (!stored || at === -1) return
    toast.success(t('{name} removed', { name: model.name }), {
      description: wasChosen ? t('The assistant answers with {name} now.', { name: resolveModel(chosen, left).name }) : undefined,
      // Back to its place in the list as it is then.
      action: { label: t('Undo'), onClick: () => void store((list) => (list.some((other) => other.id === model.id) ? list : list.toSpliced(at, 0, model))) },
    })
  }

  const reset = async () => {
    setBusy(true)
    try {
      setStatus(await resetModels())
      toast.success(t('The built-in list is back'))
    } catch (error) {
      toast.error(t('The list of models could not be saved'), { description: failureText(t, error) })
    } finally {
      setBusy(false)
    }
  }

  const edit = (editing: ModelInfo | null, draft: Draft, offered = false) => setView({ kind: 'form', editing, draft, offered })
  /** While something is being saved, a press does nothing. The buttons are not disabled for that moment: the focus would be lost. */
  const unlessBusy = (action: () => void) => () => {
    if (!busy) action()
  }

  return (
    <div ref={box} className="flex min-h-0 flex-1 flex-col">
      {view.kind === 'list' ? (
        <>
          <DialogHeader className="pr-12">
            <DialogTitle>{t('Models')}</DialogTitle>
            <DialogDescription>{t('The models the assistant can be asked. The list applies to the browser version and the Mac application on this computer.')}</DialogDescription>
          </DialogHeader>
          <DialogBody>
            <ul className="divide-y divide-separator overflow-hidden rounded-xl border" data-models-list="">
              {models.map((model) => (
                <li key={model.id} className="flex flex-wrap items-center gap-x-3 gap-y-1 px-3.5 py-2.5" data-model={model.id}>
                  <div className="min-w-0 flex-1 basis-[220px]">
                    <div className="text-[13.5px] font-medium [overflow-wrap:anywhere]">{model.name}</div>
                    <div className="font-mono text-[11.5px] [overflow-wrap:anywhere] text-muted-foreground">{model.id}</div>
                  </div>
                  <div className="text-xs text-muted-foreground tabular">{priceLabel(model) ?? t('No price: no cost estimate')}</div>
                  <div className="flex gap-1">
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      className="text-muted-foreground"
                      aria-label={t('Edit {name}', { name: model.name })}
                      data-model-edit={model.id}
                      onClick={unlessBusy(() => edit(model, { id: model.id, name: model.name, fallback: model.fallback, prices: priceTexts(model.price) }))}
                    >
                      <PencilIcon />
                    </Button>
                    <Button variant="ghost" size="icon-sm" className="text-muted-foreground" aria-label={t('Remove {name}', { name: model.name })} disabled={models.length === 1} onClick={unlessBusy(() => void remove(model))}>
                      <Trash2Icon />
                    </Button>
                  </div>
                </li>
              ))}
            </ul>
            <p className="mt-2.5 text-xs text-pretty text-muted-foreground">{t('Prices: US dollars per million tokens of input / output. They are only used to estimate what an answer costs.')}</p>
          </DialogBody>
          <DialogFooter className="flex-wrap justify-between">
            {custom ? (
              <Button variant="ghost" size="sm" onClick={unlessBusy(() => setResetting(true))}>
                {t('Restore the built-in list…')}
              </Button>
            ) : (
              <span />
            )}
            <div className="flex flex-wrap justify-end gap-2">
              <Button variant="outline" size="sm" disabled={models.length >= LIMITS.models} data-models-lookup="" onClick={unlessBusy(() => setView({ kind: 'lookup' }))}>
                <ListPlusIcon />
                {t('Look up at Anthropic')}
              </Button>
              <Button variant="outline" size="sm" disabled={models.length >= LIMITS.models} data-models-add="" onClick={unlessBusy(() => edit(null, { id: '', name: '', fallback: false, prices: priceTexts(null) }))}>
                <PlusIcon />
                {t('Add a model')}
              </Button>
            </div>
          </DialogFooter>
        </>
      ) : view.kind === 'lookup' ? (
        <Lookup
          models={models}
          onBack={() => list('[data-models-lookup]')}
          onPick={(offered, replaced) =>
            edit(replaced, { id: offered.id, name: cleanModelName(offered.name) ?? nameFromId(offered.id), fallback: replaced?.fallback ?? false, prices: priceTexts(replaced?.price) }, true)
          }
        />
      ) : (
        <ModelForm
          key={view.editing?.id ?? 'new'}
          view={view}
          models={models}
          busy={busy}
          onBack={() => (view.offered ? setView({ kind: 'lookup' }) : list(view.editing ? `[data-model-edit="${view.editing.id}"]` : '[data-models-add]'))}
          onSave={(model) => void save(model, view.editing)}
        />
      )}
      <ConfirmDialog
        open={resetting}
        onOpenChange={setResetting}
        title={t('Restore the built-in list?')}
        description={t('Your own list of models with its prices is removed from this computer. Conversations and statistics stay as they are.')}
        confirmLabel={t('Restore')}
        onConfirm={() => void reset()}
      />
    </div>
  )
}

/* ———————————————————— One model ———————————————————— */

function ModelForm({ view, models, busy, onBack, onSave }: { view: Extract<View, { kind: 'form' }>; models: readonly ModelInfo[]; busy: boolean; onBack: () => void; onSave: (model: ModelInfo) => void }) {
  const t = useT()
  const { editing, offered } = view
  const [draft, setDraft] = useState(view.draft)
  const [errors, setErrors] = useState<{ id?: string; name?: string; price?: string }>({})
  const ids = { id: useId(), name: useId(), fallback: useId(), idHint: useId(), idError: useId(), nameError: useId(), priceHint: useId(), priceError: useId() }
  const form = useRef<HTMLFormElement>(null)
  const id = draft.id.trim()
  const labels: Record<PriceKey, string> = { input: t('Input'), output: t('Output'), cacheRead: t('Cache read'), cacheWrite: t('Cache write') }

  // What is entered is judged when it is saved; the field with the first problem gets the focus.
  useEffect(() => {
    if (errors.id || errors.name || errors.price) form.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus()
  }, [errors])

  const submit = (event: FormEvent) => {
    event.preventDefault()
    if (busy) return
    const prices = PRICES.map((key) => readPrice(draft.prices[key]))
    const name = draft.name.trim() ? cleanModelName(draft.name) : nameFromId(id)
    const found = {
      id: !isModelId(id)
        ? t('Enter the ID as Anthropic writes it, for example {example}.', { example: EXAMPLE.id })
        : models.some((model) => model.id === id && model.id !== editing?.id)
          ? t('This ID is on the list already.')
          : undefined,
      name: name === null ? t('The name is too long or contains characters that cannot be shown.') : undefined,
      price: prices.some(Number.isNaN) ? t('Enter prices as numbers from 0 to {max}.', { max: formatNumber(LIMITS.modelPrice) }) : prices.some((price) => price === null) && prices.some((price) => price !== null) ? t('Enter all four prices, or none.') : undefined,
    }
    setErrors(found)
    if (found.id || found.name || found.price || name === null) return
    const [input, output, cacheRead, cacheWrite] = prices
    onSave({ id, name, fallback: draft.fallback, price: input === null || output === null || cacheRead === null || cacheWrite === null ? null : { input, output, cacheRead, cacheWrite } })
  }

  return (
    <form ref={form} className="flex min-h-0 flex-1 flex-col" onSubmit={submit} noValidate>
      <DialogHeader className="pr-12">
        <DialogTitle>{editing ? t('Change {name}', { name: editing.name }) : t('Add a model')}</DialogTitle>
        <DialogDescription className="sr-only">{t('ID, name and prices of the model.')}</DialogDescription>
      </DialogHeader>
      <DialogBody className="space-y-4">
        <div>
          <label htmlFor={ids.id} className="text-[13px] font-medium">
            {t('Model ID')}
          </label>
          <Input
            id={ids.id}
            autoFocus
            value={draft.id}
            onChange={(event) => setDraft({ ...draft, id: event.target.value })}
            className="mt-1 font-mono text-[13px]"
            placeholder={EXAMPLE.id}
            autoComplete="off"
            autoCapitalize="none"
            spellCheck={false}
            maxLength={LIMITS.modelIdChars}
            aria-invalid={!!errors.id}
            aria-describedby={errors.id ? `${ids.idError} ${ids.idHint}` : ids.idHint}
          />
          <p id={ids.idHint} className="mt-1 text-xs text-muted-foreground">
            {editing && id && id !== editing.id
              ? t('It takes the place of {id}: where that model was chosen, this one answers from now on.', { id: editing.id })
              : t('The name the API knows the model by.')}
          </p>
          <FieldError id={ids.idError} text={errors.id} />
        </div>
        <div>
          <label htmlFor={ids.name} className="text-[13px] font-medium">
            {t('Name')}
          </label>
          <Input
            id={ids.name}
            value={draft.name}
            onChange={(event) => setDraft({ ...draft, name: event.target.value })}
            className="mt-1"
            placeholder={isModelId(id) ? nameFromId(id) : EXAMPLE.name}
            autoComplete="off"
            maxLength={LIMITS.modelNameChars}
            aria-invalid={!!errors.name}
            aria-describedby={errors.name ? ids.nameError : undefined}
          />
          <FieldError id={ids.nameError} text={errors.name} />
        </div>
        <fieldset className="min-w-0">
          <legend className="text-[13px] font-medium">{t('Prices in US dollars per million tokens')}</legend>
          <div className="mt-1.5 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
            {PRICES.map((key) => (
              <label key={key} className="block text-xs text-muted-foreground">
                {labels[key]}
                <Input
                  value={draft.prices[key]}
                  onChange={(event) => setDraft({ ...draft, prices: { ...draft.prices, [key]: event.target.value } })}
                  className="mt-1 text-foreground tabular"
                  inputMode="decimal"
                  autoComplete="off"
                  maxLength={12}
                  aria-invalid={!!errors.price && (Number.isNaN(readPrice(draft.prices[key])) || readPrice(draft.prices[key]) === null)}
                  aria-describedby={errors.price ? `${ids.priceError} ${ids.priceHint}` : ids.priceHint}
                />
              </label>
            ))}
          </div>
          <p id={ids.priceHint} className="mt-1.5 text-xs text-pretty text-muted-foreground">
            {offered && editing
              ? t('The API names no prices. These are the prices of {name}: compare them with the price list.', { name: editing.name })
              : t('Optional. Without all four prices the cost of an answer is not estimated.')}{' '}
            <a href={PRICE_LIST} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-accent-blue-text hover:underline">
              {t('Anthropic’s price list')}
              <ExternalLinkIcon className="size-3" aria-hidden />
            </a>
          </p>
          <FieldError id={ids.priceError} text={errors.price} />
        </fieldset>
        <div className="flex items-start justify-between gap-6">
          <label htmlFor={ids.fallback} className="min-w-0 flex-1 cursor-pointer">
            <span className="block text-[13px] font-medium">{t('Another model may answer when a request is declined')}</span>
            <span className="mt-0.5 block text-xs text-pretty text-muted-foreground">{t('Only some models support this. If the API rejects requests because of “fallbacks”, turn it off.')}</span>
          </label>
          <Switch id={ids.fallback} checked={draft.fallback} onCheckedChange={(fallback) => setDraft({ ...draft, fallback })} />
        </div>
      </DialogBody>
      <DialogFooter>
        <Button variant="ghost" size="sm" className="mr-auto" onClick={onBack}>
          <ArrowLeftIcon />
          {t('Back')}
        </Button>
        <Button type="submit" size="sm" aria-disabled={busy || undefined}>
          {busy ? <Loader2Icon className="animate-spin" /> : null}
          {t('Save')}
        </Button>
      </DialogFooter>
    </form>
  )
}

/** The place is always there, so that a screen reader announces what appears in it. */
function FieldError({ id, text }: { id: string; text: string | undefined }) {
  return (
    <p id={id} role="alert" className={text ? 'mt-1 text-xs font-medium text-error-text' : 'sr-only'}>
      {text}
    </p>
  )
}

/* ———————————————————— What the API offers ———————————————————— */

type Offer = { phase: 'loading' } | { phase: 'failed'; text: string } | { phase: 'ready'; models: AvailableModel[] }

/**
 * The entry a model of the API would take the place of: the only one of its family on the list, unless that is the
 * newer one. With two of a family on the list it is not for the application to say which.
 */
export function replaceable(offered: AvailableModel, all: readonly AvailableModel[], models: readonly ModelInfo[]): ModelInfo | null {
  if (!offered.line) return null
  const family = models.filter((model) => all.find((other) => other.id === model.id)?.line === offered.line)
  if (family.length !== 1) return null
  const released = all.find((other) => other.id === family[0].id)?.released
  return offered.released && released && offered.released <= released ? null : family[0]
}

function Lookup({ models, onBack, onPick }: { models: readonly ModelInfo[]; onBack: () => void; onPick: (offered: AvailableModel, replaced: ModelInfo | null) => void }) {
  const t = useT()
  const [offer, setOffer] = useState<Offer>({ phase: 'loading' })
  const [attempt, setAttempt] = useState(0)
  const heading = useRef<HTMLHeadingElement>(null)

  // The control this view was opened with is gone: the reading starts at its heading.
  useEffect(() => heading.current?.focus(), [])
  useEffect(() => {
    const controller = new AbortController()
    availableModels(controller.signal).then(
      (list) => setOffer({ phase: 'ready', models: list }),
      (error: unknown) => {
        if (!controller.signal.aborted) setOffer({ phase: 'failed', text: failureText(t, error) })
      },
    )
    return () => controller.abort()
    // A new language does not ask the API again.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [attempt])

  return (
    <>
      <DialogHeader className="pr-12">
        <DialogTitle ref={heading} tabIndex={-1} className="outline-none">
          {t('Models at Anthropic')}
        </DialogTitle>
        <DialogDescription>{t('The models your API key can use, the newest first. Asking for the list is free.')}</DialogDescription>
      </DialogHeader>
      <DialogBody>
        <div role="status">
          {offer.phase === 'loading' ? (
            <p className="flex items-center gap-2 py-6 text-sm text-muted-foreground">
              <Loader2Icon className="size-4 animate-spin" aria-hidden />
              {t('Asking Anthropic…')}
            </p>
          ) : offer.phase === 'failed' ? (
            <p className="py-4 text-sm font-medium text-error-text">{offer.text}</p>
          ) : (
            <span className="sr-only">{t.n(offer.models.length, '{count} model', '{count} models')}</span>
          )}
        </div>
        {offer.phase === 'failed' ? (
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              setOffer({ phase: 'loading' })
              setAttempt((count) => count + 1)
            }}
          >
            <RefreshCwIcon />
            {t('Try again')}
          </Button>
        ) : null}
        {offer.phase === 'ready' ? (
          <ul className="divide-y divide-separator overflow-hidden rounded-xl border" data-models-offered="">
            {offer.models.map((offered) => {
              const listed = models.some((model) => model.id === offered.id)
              const unusable = offered.missing.includes('thinking') || offered.missing.includes('effort')
              const replaced = listed || unusable ? null : replaceable(offered, offer.models, models)
              const lacks = [...(offered.missing.includes('images') ? [t('images')] : []), ...(offered.missing.includes('search') ? [t('web search')] : [])]
              return (
                <li key={offered.id} className="flex flex-wrap items-center gap-x-3 gap-y-1.5 px-3.5 py-2.5" data-offered={offered.id}>
                  <div className="min-w-0 flex-1 basis-[240px]">
                    <div className="flex flex-wrap items-center gap-x-2 text-[13.5px] font-medium [overflow-wrap:anywhere]">
                      {offered.name}
                      {offered.deprecated ? <Badge variant="outline">{t('Being retired')}</Badge> : null}
                    </div>
                    <div className="text-xs text-muted-foreground">
                      <span className="font-mono text-[11.5px] [overflow-wrap:anywhere]">{offered.id}</span>
                      {offered.released ? ` · ${t('since {date}', { date: formatDate(new Date(`${offered.released}T12:00:00Z`)) })}` : ''}
                    </div>
                    {unusable ? (
                      <div className="mt-0.5 text-xs text-muted-foreground">{t('Cannot be used here: it does not support the thinking modes of the assistant.')}</div>
                    ) : lacks.length ? (
                      <div className="mt-0.5 text-xs text-muted-foreground">{t('Does not support: {features}.', { features: formatList(lacks) })}</div>
                    ) : null}
                  </div>
                  {listed ? (
                    <span className="text-xs text-muted-foreground">{t('On your list')}</span>
                  ) : unusable ? null : (
                    <div className="flex flex-wrap justify-end gap-1.5">
                      {replaced ? (
                        <Button variant="outline" size="sm" aria-label={t('Replace {old} with {name}', { old: replaced.name, name: offered.name })} onClick={() => onPick(offered, replaced)}>
                          {t('Replace {old}', { old: replaced.name })}
                        </Button>
                      ) : null}
                      <Button variant="outline" size="sm" aria-label={t('Add {name}', { name: offered.name })} onClick={() => onPick(offered, null)}>
                        {t('Add')}
                      </Button>
                    </div>
                  )}
                </li>
              )
            })}
          </ul>
        ) : null}
      </DialogBody>
      <DialogFooter>
        <Button variant="ghost" size="sm" className="mr-auto" onClick={onBack}>
          <ArrowLeftIcon />
          {t('Back')}
        </Button>
      </DialogFooter>
    </>
  )
}
