import { Badge } from '@/components/ui/misc'
import { NAME_STATUSES } from '@/registry/taxonomy'
import type { AnyPattern } from '@/registry/types'

/** How established the pattern's name is (established term, common industry term, descriptive name…). */
export function NameStatusBadge({ pattern }: { pattern: AnyPattern }) {
  const status = NAME_STATUSES[pattern.nameStatus]
  return (
    <Badge variant={pattern.nameStatus === 'established' || pattern.nameStatus === 'scientific' ? 'accent' : 'outline'} title={status.description}>
      {status.label}
    </Badge>
  )
}
