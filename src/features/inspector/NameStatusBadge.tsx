import { Badge } from '@/components/ui/misc'
import { NAME_STATUSES } from '@/registry/taxonomy'
import type { AnyPattern } from '@/registry/types'
import { useT } from '@/i18n'

/** How established the pattern's name is (established term, common industry term, descriptive name…). */
export function NameStatusBadge({ pattern }: { pattern: AnyPattern }) {
  const status = NAME_STATUSES[pattern.nameStatus]
  const t = useT()
  return (
    <Badge variant={pattern.nameStatus === 'established' || pattern.nameStatus === 'scientific' ? 'accent' : 'outline'} title={t(status.description)}>
      {t(status.label)}
    </Badge>
  )
}
