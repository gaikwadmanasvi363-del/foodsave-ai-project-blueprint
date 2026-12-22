import { cn } from '@/lib/utils'
import { STATUS_LABELS, type DonationStatus } from '@/lib/types'

const STYLES: Record<DonationStatus, string> = {
  available: 'bg-primary/10 text-primary',
  accepted: 'bg-urgent/25 text-urgent-foreground',
  picked_up: 'bg-secondary text-secondary-foreground',
  completed: 'bg-primary text-primary-foreground',
  expired: 'bg-muted text-muted-foreground',
  cancelled: 'bg-destructive/10 text-destructive',
}

export function StatusBadge({ status }: { status: DonationStatus }) {
  return (
    <span
      className={cn(
        'inline-flex h-6 items-center rounded-full px-2.5 text-xs font-semibold',
        STYLES[status],
      )}
    >
      {STATUS_LABELS[status]}
    </span>
  )
}
