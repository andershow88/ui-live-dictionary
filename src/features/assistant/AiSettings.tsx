import { useEffect, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router'
import { ChartColumnIcon, CheckCircle2Icon, CircleAlertIcon, Loader2Icon } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Input, Select } from '@/components/ui/controls'
import { SegmentedControl } from '@/components/ui/segmented'
import { ConfirmDialog } from '@/components/ui/dialog'
import { HoldButton } from '@/components/ui/hold'
import { Group, Row, ToggleRow } from '@/features/settings/rows'
import { LANGUAGES, formatNumber, useT, type Translator } from '@/i18n'
import { desktopApp } from '@/lib/desktop-app'
import { AssistantError, removeKey, saveKey, testConnection } from './api'
import { ProjectFolderRow, SharedKeyFileRow, useDesktopSettings } from './DesktopSettings'
import { EffortGauge } from './EffortGauge'
import { ModelsRow } from './ModelSettings'
import { modelNote, useChosenModel, useCustomModels, useModels } from './models'
import { useAssistantPreferences } from './preferences'
import { LIMITS, type AssistantStatus } from './protocol'
import { useAssistantServer } from './server'
import type { AnswerLanguage } from './types'
import { notRunningText, restartText, serverErrorText } from './wording'

function keyOrigin(t: Translator, status: AssistantStatus): string {
  const { source, location } = status.key
  if (!status.key.configured || !source) return t('No API key found.')
  if (source === 'settings') return t('Using the key saved here ({location}).', { location: location ?? '' })
  if (source === 'environment') return t('Using the key from the environment variable {location}.', { location: location ?? '' })
  return t('Using the shared key from the file {location}.', { location: location ?? '' })
}

function failureText(t: Translator, error: unknown): string {
  const code = error instanceof AssistantError ? error.code : 'server'
  if (code === 'no_key') return t('No API key is configured.')
  if (code === 'invalid_key') return t('The API key was not accepted.')
  if (code === 'forbidden') return t('The API key has no access to this model or feature.')
  if (code === 'network') return t('The Anthropic API could not be reached. Check the internet connection.')
  if (code === 'unavailable') return notRunningText(t)
  if (code === 'rate_limited') return t('The rate limit of the API was reached. Try again in a moment.')
  if (code === 'overloaded') return t('The API is overloaded right now. Try again in a moment.')
  if (code === 'bad_request') return t('This does not look like an Anthropic API key.')
  return serverErrorText(t)
}

/** Settings → AI assistant. The same values can be changed in the assistant's message field. */
export function AiSettings() {
  const t = useT()
  const location = useLocation()
  const server = useAssistantServer((state) => state.server)
  const refresh = useAssistantServer((state) => state.refresh)
  const setStatus = useAssistantServer((state) => state.set)
  const preferences = useAssistantPreferences()
  const models = useModels()
  const custom = useCustomModels()
  const model = useChosenModel(preferences.model)
  const [key, setKey] = useState('')
  const [busy, setBusy] = useState<'save' | 'remove' | 'test' | null>(null)
  const [test, setTest] = useState<{ ok: boolean; text: string } | null>(null)
  const [clearing, setClearing] = useState(false)
  const [removing, setRemoving] = useState(false)
  const [desktop, setDesktop] = useDesktopSettings(desktopApp)
  const section = useRef<HTMLDivElement>(null)
  // Held on the button, or confirmed in the dialog a click opens.
  const deleteConversations = () => {
    // The conversation store is part of the assistant itself and is only loaded when it is needed.
    void import('./store')
      .then((module) => module.useAssistant.getState().removeAll())
      .then(
        () => toast.success(t('All conversations deleted')),
        () => toast.error(t('The conversations could not be deleted')),
      )
  }

  useEffect(() => void refresh(), [refresh])
  // Linked from the assistant when the key is missing: /settings#ai.
  useEffect(() => {
    if (location.hash === '#ai') section.current?.scrollIntoView({ block: 'start' })
  }, [location.hash])

  const status = server.phase === 'ready' ? server.status : null
  const available = !!status && !status.mock

  const run = async (kind: 'save' | 'remove' | 'test', action: () => Promise<void>) => {
    setBusy(kind)
    setTest(null)
    try {
      await action()
    } catch (error) {
      if (kind === 'test') setTest({ ok: false, text: failureText(t, error) })
      else toast.error(failureText(t, error))
    } finally {
      setBusy(null)
    }
  }

  // Held on the button, or confirmed in the dialog a click opens. The key cannot be taken back: it never reaches the page.
  const removeOwnKey = () =>
    void run('remove', async () => {
      setStatus(await removeKey())
      toast.success(t('Own API key removed'))
    })

  return (
    <div ref={section} className="scroll-mt-6">
      <Group title={t('AI assistant')} id="ai">
        <Row
          label={t('Connection')}
          description={
            server.phase === 'loading'
              ? t('Checking…')
              : server.phase === 'unavailable'
                ? desktopApp
                  ? `${notRunningText(t)} ${restartText(t)}`
                  : t('The local server is not running: the assistant is available when the application is started with npm run dev or npm run preview.')
                : status!.mock
                  ? t('Test mode: the server answers from a script and calls no AI model.')
                  : keyOrigin(t, status!)
          }
        >
          <div className="flex flex-wrap items-center justify-end gap-2.5">
            {test ? (
              <span className={test.ok ? 'inline-flex items-center gap-1.5 text-xs font-medium text-success-text' : 'inline-flex max-w-[260px] items-center gap-1.5 text-xs font-medium text-error-text'} role="status">
                {test.ok ? <CheckCircle2Icon className="size-3.5 shrink-0" aria-hidden /> : <CircleAlertIcon className="size-3.5 shrink-0" aria-hidden />}
                {test.text}
              </span>
            ) : null}
            <Button
              variant="outline"
              size="sm"
              disabled={!available || !status?.key.configured || busy !== null}
              onClick={() =>
                void run('test', async () => {
                  await testConnection()
                  setTest({ ok: true, text: t('The API accepted the key.') })
                })
              }
            >
              {busy === 'test' ? <Loader2Icon className="animate-spin" /> : null}
              {t('Test connection')}
            </Button>
          </div>
        </Row>

        <Row
          label={t('Own API key')}
          description={
            desktopApp
              ? t('Optional. Saved on this computer, in a file that only you can read, and never shown again. It takes precedence over a shared key.')
              : t('Optional. Saved on this computer outside the project folder and never shown again. It takes precedence over a shared key, and it never reaches the browser after saving.')
          }
        >
          <form
            className="flex flex-wrap items-center justify-end gap-2"
            onSubmit={(event) => {
              event.preventDefault()
              const value = key.trim()
              if (!value) return
              void run('save', async () => {
                setStatus(await saveKey(value))
                setKey('')
                toast.success(t('API key saved'))
              })
            }}
          >
            <Input
              type="password"
              value={key}
              onChange={(event) => setKey(event.target.value)}
              placeholder={'sk-ant-…'}
              aria-label={t('Own API key')}
              autoComplete="off"
              spellCheck={false}
              disabled={!available}
              className="w-[220px] font-mono text-[13px]"
            />
            <Button type="submit" variant="outline" size="sm" disabled={!available || !key.trim() || busy !== null}>
              {busy === 'save' ? <Loader2Icon className="animate-spin" /> : null}
              {t('Save')}
            </Button>
            {status?.key.source === 'settings' ? (
              <HoldButton type="button" variant="ghost" size="sm" disabled={busy !== null} hint={t('Hold to remove at once. A click asks first.')} onAsk={() => setRemoving(true)} onConfirm={removeOwnKey}>
                {t('Remove')}
              </HoldButton>
            ) : null}
          </form>
        </Row>

        {desktopApp ? <SharedKeyFileRow app={desktopApp} settings={desktop} onChange={setDesktop} onKeyChange={() => void refresh()} /> : null}

        <Row label={t('Model')} description={<span className="[overflow-wrap:anywhere]">{modelNote(t, model, custom)}</span>}>
          <Select value={model.id} onValueChange={(value) => preferences.set({ model: value })} aria-label={t('Model')} triggerClassName="w-[200px]" options={models.map((entry) => ({ value: entry.id, label: entry.name }))} />
        </Row>
        <ModelsRow />

        <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 px-4 py-4">
          <div className="min-w-0 flex-1 basis-[220px]">
            <div className="text-[13.5px] font-medium">{t('Thinking mode')}</div>
            <div className="mt-0.5 text-xs text-muted-foreground">{t('How deeply the model thinks before and while it answers. More depth takes longer and costs more tokens.')}</div>
          </div>
          <div className="w-[260px] max-w-full shrink-0">
            <EffortGauge value={preferences.effort} onChange={(effort) => preferences.set({ effort })} />
          </div>
        </div>

        <Row label={t('Answer language')} description={t('Automatic answers in the language you write in. Prompts for Claude Code follow the application language unless you choose another one for a prompt.')}>
          {/* The names of the languages are never translated. */}
          <SegmentedControl<AnswerLanguage>
            value={preferences.answerLanguage}
            onValueChange={(answerLanguage) => preferences.set({ answerLanguage })}
            aria-label={t('Answer language')}
            size="sm"
            options={[{ value: 'auto', label: t('Automatic') }, ...LANGUAGES.map((language) => ({ value: language.id, label: <span lang={language.id}>{language.label}</span> }))]}
          />
        </Row>

        <ToggleRow
          label={t('Allow web search')}
          description={t('The model may search the web for current facts and cites what it finds. Each search is billed by the API.')}
          checked={preferences.webSearch}
          onChange={(webSearch) => preferences.set({ webSearch })}
        />
        <Row
          label={t('Web searches per request')}
          description={t('The most searches the model may run in one request to the API; an answer can take several requests. A conversation keeps the limit it started with.')}
        >
          <Select
            value={String(preferences.webSearchMax)}
            onValueChange={(value) => preferences.set({ webSearchMax: Number(value) })}
            aria-label={t('Web searches per request')}
            triggerClassName="w-[88px]"
            options={Array.from({ length: LIMITS.webSearchMaxUses }, (_, index) => ({ value: String(index + 1), label: formatNumber(index + 1) }))}
          />
        </Row>
        <ToggleRow
          label={t('Show the thought process')}
          description={t('A summary of the model’s reasoning above its answer, folded by default.')}
          checked={preferences.showThinking}
          onChange={(showThinking) => preferences.set({ showThinking })}
        />
        <ToggleRow
          label={t('Answer with another model when a request is declined')}
          description={t('If a safety filter of the chosen model declines a request, the API may let another model answer. The conversation says when that happened.')}
          checked={preferences.fallback}
          onChange={(fallback) => preferences.set({ fallback })}
        />

        <Row label={t('Usage and cost')} description={t('Requests, tokens and estimated cost over time. Counted on this computer, without the content of any request.')}>
          <Button asChild variant="outline" size="sm">
            <Link to="/assistant/statistics">
              <ChartColumnIcon />
              {t('Open the statistics')}
            </Link>
          </Button>
        </Row>

        {desktopApp ? <ProjectFolderRow app={desktopApp} settings={desktop} onChange={setDesktop} /> : null}

        <Row
          label={t('Conversations')}
          description={
            desktopApp
              ? t('Conversations and their images are stored in this application, on this device. Answers are billed to the account behind the API key.')
              : t('Conversations and their images are stored in this browser, on this device. Answers are billed to the account behind the API key.')
          }
        >
          <div className="flex flex-wrap justify-end gap-2">
            <Button variant="outline" size="sm" onClick={() => preferences.reset()}>
              {t('Reset AI settings')}
            </Button>
            <HoldButton variant="destructive" size="sm" onAsk={() => setClearing(true)} onConfirm={deleteConversations}>
              {t('Delete all conversations')}
            </HoldButton>
          </div>
        </Row>
      </Group>

      <ConfirmDialog
        open={clearing}
        onOpenChange={setClearing}
        title={t('Delete all conversations?')}
        description={t('Every conversation with the assistant and its images are removed from this device. Saved pattern requests are kept. This cannot be undone.')}
        onConfirm={deleteConversations}
      />

      <ConfirmDialog
        open={removing}
        onOpenChange={setRemoving}
        title={t('Remove your own API key?')}
        description={t('The key saved on this computer is deleted. It is never shown again, so you would have to enter it again. Requests then use the key from the environment variable or the shared key from a file, if there is one. Otherwise the assistant has no key.')}
        confirmLabel={t('Remove')}
        onConfirm={removeOwnKey}
      />
    </div>
  )
}
