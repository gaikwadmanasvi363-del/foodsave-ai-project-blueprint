import { Leaf, MapPin, Phone, Sparkles } from 'lucide-react'
import { FreshnessMeter } from './freshness-meter'
import { StatusBadge } from './status-badge'
import { formatDateTime, formatQuantity } from '@/lib/format'
import { CATEGORY_LABELS, UNIT_LABELS, type DonationWithParties } from '@/lib/types'

type Props = {
  donation: DonationWithParties & { match_score?: number; match_reason?: string }
  now: number
  showDonor?: boolean
  showNgo?: boolean
  showContact?: boolean
  children?: React.ReactNode
}

export function DonationCard({ donation: d, now, showDonor, showNgo, showContact, children }: Props) {
  const live = d.status === 'available' || d.status === 'accepted'

  return (
    <article className="flex flex-col gap-4 rounded-2xl border bg-card p-5 text-card-foreground">
      <header className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 flex-col gap-1">
          <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
            <span>{CATEGORY_LABELS[d.category]}</span>
            <span aria-hidden="true">·</span>
            <span className="inline-flex items-center gap-1">
              <Leaf className="size-3" aria-hidden="true" />
              {d.is_veg ? 'Veg' : 'Non-veg'}
            </span>
          </div>
          <h3 className="text-lg font-semibold leading-tight text-pretty">{d.food_name}</h3>
          <p className="font-mono text-sm font-medium">{formatQuantity(d.quantity, UNIT_LABELS[d.unit])}</p>
        </div>
        <StatusBadge status={d.status} />
      </header>

      {d.match_reason && (
        <p className="flex items-start gap-2 rounded-lg bg-secondary px-3 py-2 text-xs leading-relaxed text-secondary-foreground">
          <Sparkles className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
          <span>
            <span className="font-semibold">Match {Math.round((d.match_score ?? 0) * 100)}%</span> — {d.match_reason}
          </span>
        </p>
      )}

      {live && <FreshnessMeter preparedAt={d.prepared_at} safeUntil={d.safe_until} initialNow={now} />}

      {d.description && <p className="text-sm leading-relaxed text-muted-foreground">{d.description}</p>}

      <dl className="flex flex-col gap-1.5 text-sm">
        <div className="flex items-start gap-2">
          <MapPin className="mt-0.5 size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
          <dt className="sr-only">Pickup address</dt>
          <dd className="leading-relaxed">
            {d.pickup_address}, {d.city}
          </dd>
        </div>
        {showDonor && d.donor && (
          <div className="flex items-start gap-2 text-muted-foreground">
            <dt className="shrink-0">From</dt>
            <dd className="font-medium text-foreground">{d.donor.org_name || d.donor.full_name}</dd>
          </div>
        )}
        {showNgo && d.ngo && (
          <div className="flex items-start gap-2 text-muted-foreground">
            <dt className="shrink-0">NGO</dt>
            <dd className="font-medium text-foreground">{d.ngo.org_name || d.ngo.full_name}</dd>
          </div>
        )}
        {showContact && (d.donor?.phone || d.ngo?.phone) && (
          <div className="flex items-start gap-2">
            <Phone className="mt-0.5 size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
            <dt className="sr-only">Contact phone</dt>
            <dd>{showDonor ? d.donor?.phone : d.ngo?.phone}</dd>
          </div>
        )}
        {d.handling_notes && (
          <div className="flex items-start gap-2 text-muted-foreground">
            <dt className="shrink-0">Handling</dt>
            <dd className="text-foreground">{d.handling_notes}</dd>
          </div>
        )}
        <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
          <span>Prepared {formatDateTime(d.prepared_at)}</span>
          <span>Safe until {formatDateTime(d.safe_until)}</span>
          {d.people_served != null && <span>Served {d.people_served} people</span>}
        </div>
      </dl>

      {children && <footer className="flex flex-wrap items-start gap-2 border-t pt-4">{children}</footer>}
    </article>
  )
}
