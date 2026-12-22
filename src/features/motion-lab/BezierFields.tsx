import { useState } from 'react'
import { Input } from '@/components/ui/controls'
import { clamp } from '@/lib/utils'
import { BEZIER_Y, type Bez } from './easing-data'
import { fmt } from './shared'

/** What a field takes: the points in time lie between 0 and 1, the values may go beyond the start and the end. Two decimals, as in the CSS. */
const settle = (index: number, value: number) => Math.round((index % 2 === 0 ? clamp(value, 0, 1) : clamp(value, BEZIER_Y[0], BEZIER_Y[1])) * 100) / 100

/**
 * The four numbers of a cubic-bezier. What is typed stands as it is until the field is left: "0." and "-" are the
 * beginning of a number, and for the browser no number at all.
 */
export function BezierFields({ value, onChange }: { value: Bez; onChange: (next: Bez) => void }) {
  const [draft, setDraft] = useState<{ index: number; text: string } | null>(null)
  return (
    <div className="grid grid-cols-4 gap-2">
      {(['x1', 'y1', 'x2', 'y2'] as const).map((name, index) => (
        <label key={name} className="space-y-1">
          <span className="block text-[11px] text-muted-foreground uppercase">{name}</span>
          <Input
            type="number"
            step={0.01}
            min={index % 2 === 0 ? 0 : BEZIER_Y[0]}
            max={index % 2 === 0 ? 1 : BEZIER_Y[1]}
            className="h-7 px-2 font-mono text-xs tabular-nums"
            aria-label={name}
            value={draft?.index === index ? draft.text : fmt(value[index], 2)}
            onChange={(event) => {
              const text = event.target.value
              setDraft({ index, text })
              const number = Number(text)
              if (!text.trim() || !Number.isFinite(number)) return
              const next = [...value] as Bez
              next[index] = settle(index, number)
              onChange(next)
            }}
            onBlur={() => setDraft(null)}
          />
        </label>
      ))}
    </div>
  )
}
