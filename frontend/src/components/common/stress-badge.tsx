import { Badge } from '@/components/ui/badge'
import type { StressLevel } from '@/types'
import { capitalize } from '@/lib/utils'
import { cn } from '@/lib/utils'

const stressConfig: Record<StressLevel, { variant: 'success' | 'secondary' | 'warning' | 'destructive'; color: string }> = {
  no_stress: { variant: 'success', color: 'bg-green-500' },
  low: { variant: 'secondary', color: 'bg-lime-500' },
  moderate: { variant: 'warning', color: 'bg-amber-500' },
  high: { variant: 'destructive', color: 'bg-orange-500' },
  severe: { variant: 'destructive', color: 'bg-red-600' },
}

interface StressBadgeProps {
  level: StressLevel
  showDot?: boolean
  className?: string
}

export function StressBadge({ level, showDot = true, className }: StressBadgeProps) {
  const config = stressConfig[level]
  return (
    <Badge variant={config.variant} className={cn('gap-1.5', className)}>
      {showDot && <span className={cn('h-2 w-2 rounded-full', config.color)} />}
      {capitalize(level)}
    </Badge>
  )
}

export function HealthScoreBar({ score, className }: { score: number; className?: string }) {
  const color =
    score >= 80 ? 'bg-green-500' : score >= 60 ? 'bg-amber-500' : score >= 40 ? 'bg-orange-500' : 'bg-red-500'

  return (
    <div className={cn('flex items-center gap-2', className)}>
      <div className="flex-1 h-2 rounded-full bg-muted overflow-hidden">
        <div className={cn('h-full rounded-full transition-all', color)} style={{ width: `${score}%` }} />
      </div>
      <span className="text-sm font-medium w-8 text-right">{score}</span>
    </div>
  )
}
