import { ActivityIcon, BoxIcon, GaugeIcon, LayersIcon, SplineIcon, WavesIcon } from 'lucide-react'
import { useSearchParams } from 'react-router'
import { SegmentedControl } from '@/components/ui/segmented'
import { CurvesTool } from './CurvesTool'
import { DurationTool } from './DurationTool'
import { EasingTool } from './EasingTool'
import { SpringTool } from './SpringTool'
import { StaggerTool } from './StaggerTool'
import { TransformTool } from './TransformTool'

const TOOLS = [
  { value: 'easing', label: 'Easing', icon: <SplineIcon />, Component: EasingTool },
  { value: 'spring', label: 'Spring', icon: <WavesIcon />, Component: SpringTool },
  { value: 'duration', label: 'Duration', icon: <GaugeIcon />, Component: DurationTool },
  { value: 'stagger', label: 'Stagger', icon: <LayersIcon />, Component: StaggerTool },
  { value: 'transform', label: 'Transform', icon: <BoxIcon />, Component: TransformTool },
  { value: 'curves', label: 'Curve comparison', icon: <ActivityIcon />, Component: CurvesTool },
] as const

type ToolId = (typeof TOOLS)[number]['value']

export function MotionLabPage() {
  const [params, setParams] = useSearchParams()
  const requested = params.get('tool')
  const tool = (TOOLS.find((t) => t.value === requested)?.value ?? 'easing') as ToolId
  const Active = TOOLS.find((t) => t.value === tool)!.Component

  return (
    <div className="mx-auto w-full max-w-[1280px] px-[var(--page-padding)] py-6">
      <h1 className="text-[20px] font-semibold tracking-tight">Motion Lab</h1>
      <p className="mt-1 text-sm text-muted-foreground">
        Experiment with the mathematics behind interface motion: easing curves, springs, durations, staggering and transforms. Every tool shows live previews,
        exact values and code you can copy.
      </p>
      <div className="mt-5 mb-5 overflow-x-auto pb-1">
        <SegmentedControl
          aria-label="Motion Lab tool"
          value={tool}
          onValueChange={(next) => setParams({ tool: next }, { replace: true })}
          options={TOOLS.map(({ value, label, icon }) => ({ value, label: <span className="inline-flex items-center gap-1.5 [&>svg]:size-3.5">{icon}{label}</span> }))}
        />
      </div>
      <Active key={tool} />
    </div>
  )
}
