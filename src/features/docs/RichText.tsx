import { memo } from 'react'
import { linkGlossaryTerms } from '@/components/glossary/GlossaryTerm'

/**
 * Documentation text with technical terms linked to the glossary (spec §31): hovering or focusing
 * a dotted term shows its short definition with a link to the full entry. `inline code` spans
 * written with backticks are rendered as code.
 */
export const RichText = memo(function RichText({ text }: { text: string }) {
  const parts = text.split(/(`[^`]+`)/g)
  return (
    <>
      {parts.map((part, index) =>
        part.startsWith('`') && part.endsWith('`') && part.length > 2 ? (
          <code key={index} className="rounded-[5px] bg-muted px-1 py-px font-mono text-[0.88em]">
            {part.slice(1, -1)}
          </code>
        ) : (
          <span key={index}>{linkGlossaryTerms(part)}</span>
        ),
      )}
    </>
  )
})
