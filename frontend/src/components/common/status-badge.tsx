import { Badge } from '@/components/ui/badge'
import type { JobStatus, IrrigationPriority, IrrigationStatus } from '@/types'
import { capitalize } from '@/lib/utils'

const statusVariants: Record<string, 'default' | 'secondary' | 'success' | 'warning' | 'destructive' | 'outline'> = {
  active: 'success',
  inactive: 'secondary',
  archived: 'outline',
  completed: 'success',
  processing: 'warning',
  queued: 'secondary',
  failed: 'destructive',
  pending: 'warning',
  applied: 'success',
  dismissed: 'secondary',
  low: 'secondary',
  medium: 'warning',
  high: 'destructive',
  critical: 'destructive',
}

interface StatusBadgeProps {
  status: string
  className?: string
}

export function StatusBadge({ status, className }: StatusBadgeProps) {
  const variant = statusVariants[status] ?? 'outline'
  return (
    <Badge variant={variant} className={className}>
      {capitalize(status)}
    </Badge>
  )
}

export function JobStatusBadge({ status }: { status: JobStatus }) {
  return <StatusBadge status={status} />
}

export function PriorityBadge({ priority }: { priority: IrrigationPriority }) {
  return <StatusBadge status={priority} />
}

export function IrrigationStatusBadge({ status }: { status: IrrigationStatus }) {
  return <StatusBadge status={status} />
}
