import { useEffect, useState } from 'react'
import { FolderOpenIcon } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Row } from '@/features/settings/rows'
import { useT, type Translator } from '@/i18n'
import type { DesktopApp, DesktopChoice, DesktopSettings } from '@/lib/desktop-app'

/**
 * The two things the desktop application has to be told once, because it has no project folder around it: where
 * the API key is that it shares with other tools, and where the working copy of the library is. Both are chosen
 * with a dialog of the system; the window is told the places for display only (the home folder shortened).
 */
export function useDesktopSettings(app: DesktopApp | null) {
  const [settings, setSettings] = useState<DesktopSettings | null>(null)
  useEffect(() => {
    if (!app) return
    let current = true
    void app.settings.get().then(
      (value) => current && setSettings(value),
      () => undefined,
    )
    return () => {
      current = false
    }
  }, [app])
  return [settings, setSettings] as const
}

function refusal(t: Translator, reason: Extract<DesktopChoice, { status: 'refused' }>['reason']): string {
  if (reason === 'no-key') return t('This file contains no ANTHROPIC_API_KEY.')
  if (reason === 'not-a-project') return t('This folder is not the UI Live Dictionary project.')
  return t('The file could not be read.')
}

/** A place on this computer, shown so that a long one wraps instead of pushing the row apart. */
function Place({ children }: { children: string }) {
  return <span className="font-mono text-[11.5px] [overflow-wrap:anywhere] text-foreground/80">{children}</span>
}

interface RowProps {
  app: DesktopApp
  settings: DesktopSettings | null
  onChange: (settings: DesktopSettings) => void
}

/** Settings → AI assistant → Shared key file. `onKeyChange` runs when the assistant may have another key now. */
export function SharedKeyFileRow({ app, settings, onChange, onKeyChange }: RowProps & { onKeyChange: () => void }) {
  const t = useT()
  const [busy, setBusy] = useState(false)

  const choose = async () => {
    setBusy(true)
    try {
      const choice = await app.settings.chooseKeyFile()
      if (choice.status === 'refused') return void toast.error(refusal(t, choice.reason), { description: t('Nothing was changed.') })
      if (choice.status === 'cancelled') return
      onChange(choice.settings)
      onKeyChange()
      toast.success(t('Shared key file chosen'))
    } catch {
      toast.error(t('The file could not be chosen.'))
    } finally {
      setBusy(false)
    }
  }
  const forget = async () => {
    setBusy(true)
    try {
      onChange(await app.settings.clearKeyFile())
      onKeyChange()
      toast.success(t('Shared key file removed from the settings'))
    } catch {
      toast.error(t('The setting could not be changed.'))
    } finally {
      setBusy(false)
    }
  }

  return (
    <Row
      label={t('Shared key file')}
      description={
        settings?.keyFile ? (
          <>
            <Place>{settings.keyFile}</Place>
            <span className="mt-0.5 block">{t('The key is read from this file each time it is needed and never copied.')}</span>
          </>
        ) : (
          t('Optional. A file with ANTHROPIC_API_KEY that you share with other tools. Only its place is remembered: the key is read from it each time it is needed and never copied.')
        )
      }
    >
      <div className="flex flex-wrap justify-end gap-2">
        <Button variant="outline" size="sm" disabled={!settings || busy} onClick={() => void choose()}>
          {settings?.keyFile ? t('Choose another file…') : t('Choose…')}
        </Button>
        {settings?.keyFile ? (
          <Button variant="ghost" size="sm" disabled={busy} onClick={() => void forget()}>
            {t('Remove')}
          </Button>
        ) : null}
      </div>
    </Row>
  )
}

/** Settings → AI assistant → Project folder: where the pattern requests are written. */
export function ProjectFolderRow({ app, settings, onChange }: RowProps) {
  const t = useT()
  const [busy, setBusy] = useState(false)

  const choose = async () => {
    setBusy(true)
    try {
      const choice = await app.settings.chooseProjectFolder()
      if (choice.status === 'refused') return void toast.error(refusal(t, choice.reason), { description: t('It needs the project’s package.json and its src/patterns folder. Nothing was changed.') })
      if (choice.status === 'cancelled') return
      onChange(choice.settings)
      toast.success(t('Project folder chosen'))
    } catch {
      toast.error(t('The folder could not be chosen.'))
    } finally {
      setBusy(false)
    }
  }
  const forget = async () => {
    setBusy(true)
    try {
      onChange(await app.settings.clearProjectFolder())
      toast.success(t('Project folder removed from the settings'))
    } catch {
      toast.error(t('The setting could not be changed.'))
    } finally {
      setBusy(false)
    }
  }
  const show = () =>
    void app.settings.showRequestsFolder().catch(() => {
      toast.error(t('The folder could not be shown.'))
    })

  return (
    <Row
      label={t('Project folder')}
      description={
        <>
          {settings?.projectFolder
            ? t('Pattern requests are written into the project, where Claude Code finds them:')
            : t('Optional. Choose the folder of the UI Live Dictionary project, and pattern requests are written there, where Claude Code finds them. Until then they are kept here:')}{' '}
          {settings ? <Place>{settings.requestsFolder}</Place> : null}
        </>
      }
    >
      <div className="flex flex-wrap justify-end gap-2">
        <Button variant="outline" size="sm" disabled={!settings || busy} onClick={() => void choose()}>
          {settings?.projectFolder ? t('Choose another folder…') : t('Choose…')}
        </Button>
        {settings?.projectFolder ? (
          <Button variant="ghost" size="sm" disabled={busy} onClick={() => void forget()}>
            {t('Remove')}
          </Button>
        ) : null}
        <Button variant="ghost" size="sm" disabled={!settings} onClick={show}>
          <FolderOpenIcon />
          {t('Show in Finder')}
        </Button>
      </div>
    </Row>
  )
}
