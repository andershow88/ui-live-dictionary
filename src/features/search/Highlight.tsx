import { useMemo } from 'react'
import { highlightSegments } from './search'

/** Renders text with the words that match the current query highlighted (spec §12). */
export function Highlight({ text, query }: { text: string; query: string }) {
  const segments = useMemo(() => (query.trim() ? highlightSegments(text, query) : null), [text, query])
  if (!segments) return <>{text}</>
  return (
    <>
      {segments.map((segment, index) =>
        segment.match ? (
          <mark key={index} className="rounded-[3px] bg-[color-mix(in_oklch,var(--chart-1)_18%,transparent)] px-px text-inherit">
            {segment.text}
          </mark>
        ) : (
          <span key={index}>{segment.text}</span>
        ),
      )}
    </>
  )
}
