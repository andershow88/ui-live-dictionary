import { useId } from 'react'
import { Switch } from '@/components/ui/controls'

/** The building blocks of a settings page: a titled group of rows, macOS-preferences style. */
export function Group({ title, id, children }: { title: string; id?: string; children: React.ReactNode }) {
  return (
    <section aria-label={title} id={id} className="scroll-mt-6">
      <h2 className="mb-2 px-1 text-[11px] font-semibold tracking-[0.06em] text-muted-foreground uppercase">{title}</h2>
      <div className="divide-y divide-separator overflow-hidden rounded-xl bg-card ring-card">{children}</div>
    </section>
  )
}

export function Row({ label, description, children }: { label: string; description?: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 px-4 py-3">
      <div className="min-w-0 flex-1 basis-[220px]">
        <div className="text-[13.5px] font-medium">{label}</div>
        {description ? <div className="mt-0.5 text-xs text-muted-foreground">{description}</div> : null}
      </div>
      <div className="shrink-0">{children}</div>
    </div>
  )
}

export function ToggleRow({ label, description, checked, onChange }: { label: string; description?: string; checked: boolean; onChange: (value: boolean) => void }) {
  // Not derived from the label: that changes with the language.
  const id = useId()
  return (
    <div className="flex items-center justify-between gap-6 px-4 py-3">
      <label htmlFor={id} className="min-w-0 flex-1 cursor-pointer">
        <div className="text-[13.5px] font-medium">{label}</div>
        {description ? <div className="mt-0.5 text-xs text-muted-foreground">{description}</div> : null}
      </label>
      <Switch id={id} checked={checked} onCheckedChange={onChange} />
    </div>
  )
}
