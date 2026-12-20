import { useUi } from '@/stores/ui'
import { Dialog, DialogBody, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog'
import { MOD } from '@/lib/utils'
import { msg, useT } from '@/i18n'

const GROUPS: Array<{ title: string; items: Array<[string, string]> }> = [
  {
    title: msg('Everywhere'),
    items: [
      [`${MOD} K`, msg('Open the command palette')],
      [`${MOD} B`, msg('Toggle the sidebar')],
      ['?', msg('Show keyboard shortcuts')],
      [',', msg('Open settings')],
      ['Esc', msg('Close the current overlay or inspector')],
    ],
  },
  {
    title: msg('Library'),
    items: [
      ['/', msg('Focus search')],
      ['G', msg('Grid view')],
      ['L', msg('List view')],
      ['Q', msg('Quick Look the selected pattern')],
      ['S', msg('Surprise me — open a random pattern')],
      ['↓', msg('From search: move into the results')],
    ],
  },
  {
    title: msg('Inspector'),
    items: [
      ['Space', msg('Play or pause the demonstration')],
      ['R', msg('Replay')],
      ['⇧ R', msg('Reset')],
      ['F', msg('Toggle favorite')],
      ['⇧ F', msg('Fullscreen preview')],
      ['← →', msg('Previous / next pattern (steps in Step Through)')],
    ],
  },
  {
    title: msg('Quick Look'),
    items: [
      ['← →', msg('Previous / next pattern')],
      ['Space', msg('Play or pause')],
      ['↵', msg('Open the full inspector')],
      ['Q · Esc', msg('Close')],
    ],
  },
]

export function ShortcutsDialog() {
  const t = useT()
  const open = useUi((s) => s.shortcutsOpen)
  const setOpen = useUi((s) => s.setShortcutsOpen)
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>{t('Keyboard shortcuts')}</DialogTitle>
          <DialogDescription>{t('Shortcuts never fire while you type, or while a control or a demonstration has focus.')}</DialogDescription>
        </DialogHeader>
        <DialogBody className="grid gap-x-8 gap-y-5 sm:grid-cols-2">
          {GROUPS.map((group) => (
            <section key={group.title}>
              <h3 className="mb-2 text-[11px] font-semibold tracking-[0.06em] text-muted-foreground uppercase">{t(group.title)}</h3>
              <dl className="space-y-1.5">
                {group.items.map(([keys, label]) => (
                  <div key={label} className="flex items-center justify-between gap-4 text-[13px]">
                    <dt className="text-foreground/90">{t(label)}</dt>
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
