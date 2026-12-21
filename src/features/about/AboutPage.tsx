import { Link } from 'react-router'
import { InfoIcon, KeyboardIcon } from 'lucide-react'
import { PATTERNS } from '@/registry/patterns'
import { NAME_STATUSES } from '@/registry/taxonomy'
import { GLOSSARY } from '@/content/glossary/entries'
import { useUi } from '@/stores/ui'
import { Page, PageHeader } from '@/app/layout/PageHeader'
import { Button } from '@/components/ui/button'
import { formatDate, formatNumber, useT } from '@/i18n'
import { desktopApp, type DesktopBuild } from '@/lib/desktop-app'

export function AboutPage() {
  const t = useT()
  const setShortcutsOpen = useUi((s) => s.setShortcutsOpen)
  const dataLink = (children: React.ReactNode) => (
    <Link to="/settings" className="font-medium text-accent-blue-text underline decoration-current/35 underline-offset-2 hover:decoration-current">
      {children}
    </Link>
  )
  return (
    <Page>
      <PageHeader
        title={t('About UI Live Dictionary')}
        icon={<InfoIcon />}
        description={t('An interactive reference for UI patterns, microinteractions, motion techniques and UX principles.')}
      />
      <div className="mt-6 grid gap-5 pb-10 md:grid-cols-2">
        <Card title={t('What this is')}>
          <p>
            {t(
              'A personal dictionary of interface techniques: {patterns} patterns, each with a live demonstration you can play automatically or try yourself, adjustable parameters, implementation examples generated from the current configuration, and a ready-to-use AI implementation prompt. {terms} glossary terms explain the vocabulary.',
              { patterns: formatNumber(PATTERNS.length), terms: formatNumber(GLOSSARY.length) },
            )}
          </p>
          <p>{t('The goal is to learn the correct technical names so techniques can be described precisely to designers, developers and coding assistants.')}</p>
        </Card>
        <Card title={t('How the demonstrations work')}>
          <p>
            {t(
              'Every demonstration is a real, interactive component. Automatic playback moves a simulated pointer that dispatches genuine pointer, mouse, keyboard, wheel and input events into the demo — the same code paths you use in Manual mode. Playback speed and pause apply to the demo’s own clock and to its CSS and Web Animations.',
            )}
          </p>
          <p>
            {desktopApp
              ? t('Simulated events are marked as untrusted by the browser engine, so they never trigger the application’s keyboard shortcuts or leave the preview canvas.')
              : t('Simulated events are marked as untrusted by the browser, so they never trigger the application’s keyboard shortcuts or leave the preview canvas.')}
          </p>
        </Card>
        <Card title={t('Terminology')}>
          <p>{t('Names follow the most widely recognised technical term. Each entry shows how established its name is:')}</p>
          <ul className="space-y-1">
            {Object.values(NAME_STATUSES).map((status) => (
              <li key={status.label}>
                <span className="font-medium text-foreground">{t(status.label)}</span> — {t(status.description)}
              </li>
            ))}
          </ul>
          <p>{t('The original supplied name of every pattern stays searchable, including its original spelling.')}</p>
        </Card>
        <Card title={t('Privacy & data')}>
          <p>
            {desktopApp
              ? t.rich(
                  'Everything runs locally in this application. Favorites, collections, notes, presets, settings and the conversations with the assistant are stored on this computer — there is no account, no analytics and no tracking. Use <link>Settings → Data</link> to export or import your data as JSON.',
                  { link: dataLink },
                )
              : t.rich(
                  'Everything runs locally in your browser. Favorites, collections, notes, presets, settings and the conversations with the assistant are stored in this browser — there is no account, no analytics and no tracking. Use <link>Settings → Data</link> to export or import your data as JSON.',
                  { link: dataLink },
                )}
          </p>
          <p>{t('The one exception is the assistant: what you send to it, and the images you attach, go to the Anthropic API to be answered. Nothing else leaves this computer.')}</p>
        </Card>
        <Card title={t('Design')}>
          <p>
            {t(
              'The interface follows the shared design language of the MyUsage, Agent Dashboard and News-Site applications: the same neutral oklch palette, blue accent, radius scale, sidebar proportions and Geist typeface.',
            )}
          </p>
        </Card>
        <Card title={t('Built with')}>
          <p>{t('React, TypeScript, Vite, Tailwind CSS, Radix UI primitives, Lucide icons, zustand, React Router, Sonner and the Geist typeface (SIL Open Font License).')}</p>
          <Button variant="outline" size="sm" className="mt-1 w-fit" onClick={() => setShortcutsOpen(true)}>
            <KeyboardIcon /> {t('Keyboard shortcuts')}
          </Button>
        </Card>
        {desktopApp ? <BuildCard build={desktopApp.build} /> : null}
      </div>
    </Page>
  )
}

/**
 * The desktop application is a copy of the library as it was when the application was built: this says how old
 * the copy is. New patterns arrive with a new build.
 */
function BuildCard({ build }: { build: DesktopBuild | null }) {
  const t = useT()
  const built = build ? new Date(build.built) : null
  const rows: Array<[label: string, value: string]> = []
  if (build) rows.push([t('Version'), build.version])
  if (built && !Number.isNaN(built.getTime())) rows.push([t('Built on'), formatDate(built, { dateStyle: 'long', timeStyle: 'short' })])
  if (build?.commit) rows.push([t('Commit'), build.commit.endsWith('+') ? t('{commit}, with changes that were not committed', { commit: build.commit.slice(0, -1) }) : build.commit])
  return (
    <Card title={t('This application')}>
      <p>{t('The desktop application contains the library as it was when the application was built. New patterns arrive with a new build.')}</p>
      {rows.length ? (
        <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1" data-build>
          {rows.map(([label, value]) => (
            <div key={label} className="contents">
              <dt>{label}</dt>
              <dd className="font-medium text-foreground tabular">{value}</dd>
            </div>
          ))}
        </dl>
      ) : (
        <p>{t('Nothing is known about this build.')}</p>
      )}
    </Card>
  )
}

function Card({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="flex flex-col gap-2.5 rounded-xl bg-card p-5 text-[13.5px] leading-relaxed text-muted-foreground ring-card">
      <h2 className="text-[14px] font-semibold text-foreground">{title}</h2>
      {children}
    </section>
  )
}
