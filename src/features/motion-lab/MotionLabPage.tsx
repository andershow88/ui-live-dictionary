import { ActivityIcon, BoxIcon, GaugeIcon, LayersIcon, SplineIcon, WavesIcon } from 'lucide-react'
import { useSearchParams } from 'react-router'
import { SegmentedControl } from '@/components/ui/segmented'
import { msg, useT } from '@/i18n'
import { CurvesTool } from './CurvesTool'
import { DurationTool } from './DurationTool'
import { EasingTool } from './EasingTool'
import { SpringTool } from './SpringTool'
import { StaggerTool } from './StaggerTool'
import { TransformTool } from './TransformTool'

const TOOLS = [
  { value: 'easing', label: msg('Easing'), icon: <SplineIcon />, Component: EasingTool },
  { value: 'spring', label: msg('Spring'), icon: <WavesIcon />, Component: SpringTool },
  { value: 'duration', label: msg('Duration'), icon: <GaugeIcon />, Component: DurationTool },
  { value: 'stagger', label: msg('Stagger'), icon: <LayersIcon />, Component: StaggerTool },
  { value: 'transform', label: msg('Transform'), icon: <BoxIcon />, Component: TransformTool },
  { value: 'curves', label: msg('Curve comparison'), icon: <ActivityIcon />, Component: CurvesTool },
] as const

type ToolId = (typeof TOOLS)[number]['value']

export function MotionLabPage() {
  const [params, setParams] = useSearchParams()
  const t = useT()
  const requested = params.get('tool')
  const tool = (TOOLS.find((entry) => entry.value === requested)?.value ?? 'easing') as ToolId
  const Active = TOOLS.find((entry) => entry.value === tool)!.Component

  return (
    <div className="mx-auto w-full max-w-[1280px] px-[var(--page-padding)] py-6">
      <h1 className="text-[20px] font-semibold tracking-tight">{t('Motion Lab')}</h1>
      <p className="mt-1 text-sm text-muted-foreground">
        {t(
          'Experiment with the mathematics behind interface motion: easing curves, springs, durations, staggering and transforms. Every tool shows live previews, exact values and code you can copy.',
        )}
      </p>
      <div className="mt-5 mb-5 overflow-x-auto pb-1">
        <SegmentedControl
          aria-label={t('Motion Lab tool')}
          value={tool}
          onValueChange={(next) => setParams({ tool: next }, { replace: true })}
          options={TOOLS.map(({ value, label, icon }) => ({ value, label: <span className="inline-flex items-center gap-1.5 [&>svg]:size-3.5">{icon}{t(label)}</span> }))}
        />
      </div>
      <Active key={tool} />
    </div>
  )
}
