import { useUi } from '@/stores/ui'
import { Dialog, DialogBody, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog'
import { MOD } from '@/lib/utils'

const GROUPS: Array<{ title: string; items: Array<[string, string]> }> = [
  {
    title: 'Everywhere',
    items: [
      [`${MOD} K`, 'Open the command palette'],
      [`${MOD} B`, 'Toggle the sidebar'],
      ['?', 'Show keyboard shortcuts'],
      [',', 'Open settings'],
      ['Esc', 'Close the current overlay or inspector'],
    ],
  },
  {
    title: 'Library',
    items: [
      ['/', 'Focus search'],
      ['G', 'Grid view'],
      ['L', 'List view'],
      ['Q', 'Quick Look the selected pattern'],
      ['S', 'Surprise me — open a random pattern'],
      ['↓', 'From search: move into the results'],
    ],
  },
  {
    title: 'Inspector',
    items: [
      ['Space', 'Play or pause the demonstration'],
      ['R', 'Replay'],
      ['⇧ R', 'Reset'],
      ['F', 'Toggle favorite'],
      ['⇧ F', 'Fullscreen preview'],
      ['← →', 'Previous / next pattern (steps in Step Through)'],
    ],
  },
  {
    title: 'Quick Look',
    items: [
      ['← →', 'Previous / next pattern'],
      ['Space', 'Play or pause'],
      ['↵', 'Open the full inspector'],
      ['Q · Esc', 'Close'],
    ],
  },
]

export function ShortcutsDialog() {
  const open = useUi((s) => s.shortcutsOpen)
  const setOpen = useUi((s) => s.setShortcutsOpen)
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Keyboard shortcuts</DialogTitle>
          <DialogDescription>Shortcuts never fire while you type, or while a control or a demonstration has focus.</DialogDescription>
        </DialogHeader>
        <DialogBody className="grid gap-x-8 gap-y-5 sm:grid-cols-2">
          {GROUPS.map((group) => (
            <section key={group.title}>
              <h3 className="mb-2 text-[11px] font-semibold tracking-[0.06em] text-muted-foreground uppercase">{group.title}</h3>
              <dl className="space-y-1.5">
                {group.items.map(([keys, label]) => (
                  <div key={label} className="flex items-center justify-between gap-4 text-[13px]">
                    <dt className="text-foreground/90">{label}</dt>
                    <dd className="flex shrink-0 gap-1">
                      {keys.split(' ').map((key) => (
                        <kbd key={key} className="kbd">
                          {key}
                        </kbd>
                      ))}
                    </dd>
                  </div>
                ))}
              </dl>
            </section>
          ))}
        </DialogBody>
      </DialogContent>
    </Dialog>
  )
}
