'use client'

import { useEffect, useState } from 'react'
import { cn } from '@/lib/utils'
import { formatTimeLeft } from '@/lib/format'

export function FreshnessMeter({
  preparedAt,
  safeUntil,
  initialNow,
  className,
}: {
  preparedAt: string
  safeUntil: string
  initialNow: number
  className?: string
}) {
  const [now, setNow] = useState(initialNow)

  useEffect(() => {
    setNow(Date.now())
    const t = setInterval(() => setNow(Date.now()), 30000)
    return () => clearInterval(t)
  }, [])

  const start = new Date(preparedAt).getTime()
  const end = new Date(safeUntil).getTime()
  const remaining = end - now
  const fraction = Math.max(0, Math.min(1, remaining / Math.max(1, end - start)))
  const hoursLeft = remaining / 3600000
  const tone = remaining <= 0 ? 'expired' : hoursLeft < 1.5 ? 'critical' : hoursLeft < 4 ? 'soon' : 'fresh'

  return (
    <div className={cn('flex flex-col gap-1.5', className)}>
      <div className="flex items-center justify-between text-xs">
        <span className="font-medium text-muted-foreground">Freshness</span>
        <span
          className={cn(
            'font-mono font-semibold tabular-nums',
            tone === 'fresh' && 'text-primary',
            tone === 'soon' && 'text-urgent-foreground',
            (tone === 'critical' || tone === 'expired') && 'text-destructive',
          )}
        >
          {formatTimeLeft(remaining)}
        </span>
      </div>
      <div
        className="h-2 w-full overflow-hidden rounded-full bg-muted"
        role="meter"
        aria-label="Time remaining until food is no longer safe"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(fraction * 100)}
      >
        <div
          className={cn(
            'h-full rounded-full transition-[width] duration-700',
            tone === 'fresh' && 'bg-primary',
            tone === 'soon' && 'bg-urgent',
            (tone === 'critical' || tone === 'expired') && 'bg-destructive',
          )}
          style={{ width: `${Math.max(3, fraction * 100)}%` }}
        />
      </div>
    </div>
  )
}
