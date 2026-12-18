import { Link } from 'react-router'
import { InfoIcon, KeyboardIcon } from 'lucide-react'
import { PATTERNS } from '@/registry/patterns'
import { NAME_STATUSES } from '@/registry/taxonomy'
import { GLOSSARY } from '@/content/glossary/entries'
import { useUi } from '@/stores/ui'
import { Page, PageHeader } from '@/app/layout/PageHeader'
import { Button } from '@/components/ui/button'

export function AboutPage() {
  const setShortcutsOpen = useUi((s) => s.setShortcutsOpen)
  return (
    <Page>
      <PageHeader title="About UI Live Dictionary" icon={<InfoIcon />} description="An interactive reference for UI patterns, microinteractions, motion techniques and UX principles." />
      <div className="mt-6 grid gap-5 pb-10 md:grid-cols-2">
        <Card title="What this is">
          <p>
            A personal dictionary of interface techniques: {PATTERNS.length} patterns, each with a live demonstration you can play automatically or try yourself, adjustable parameters,
            implementation examples generated from the current configuration, and a ready-to-use AI implementation prompt. {GLOSSARY.length} glossary terms explain the vocabulary.
          </p>
          <p>The goal is to learn the correct technical names so techniques can be described precisely to designers, developers and coding assistants.</p>
        </Card>
        <Card title="How the demonstrations work">
          <p>
            Every demonstration is a real, interactive component. Automatic playback moves a simulated pointer that dispatches genuine pointer, mouse, keyboard, wheel and input events
            into the demo — the same code paths you use in Manual mode. Playback speed and pause apply to the demo’s own clock and to its CSS and Web Animations.
          </p>
          <p>Simulated events are marked as untrusted by the browser, so they never trigger the application’s keyboard shortcuts or leave the preview canvas.</p>
        </Card>
        <Card title="Terminology">
          <p>Names follow the most widely recognised technical term. Each entry shows how established its name is:</p>
          <ul className="space-y-1">
            {Object.values(NAME_STATUSES).map((status) => (
              <li key={status.label}>
                <span className="font-medium text-foreground">{status.label}</span> — {status.description}
              </li>
            ))}
          </ul>
          <p>The original supplied name of every pattern stays searchable, including its original spelling.</p>
        </Card>
        <Card title="Privacy & data">
          <p>
            Everything runs locally in your browser. Favorites, collections, notes, presets and settings are stored in this browser’s local storage — there is no account, no server,
            no analytics and no tracking. Use <Link to="/settings" className="font-medium text-accent-blue-text underline decoration-current/35 underline-offset-2 hover:decoration-current">Settings → Data</Link> to export or import your data as JSON.
          </p>
        </Card>
        <Card title="Design">
          <p>
            The interface follows the shared design language of the MyUsage, Agent Dashboard and News-Site applications: the same neutral oklch palette, blue accent, radius scale,
            sidebar proportions and Geist typeface.
          </p>
        </Card>
        <Card title="Built with">
          <p>React, TypeScript, Vite, Tailwind CSS, Radix UI primitives, Lucide icons, zustand, React Router, Sonner and the Geist typeface (SIL Open Font License).</p>
          <Button variant="outline" size="sm" className="mt-1 w-fit" onClick={() => setShortcutsOpen(true)}>
            <KeyboardIcon /> Keyboard shortcuts
          </Button>
        </Card>
      </div>
    </Page>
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
