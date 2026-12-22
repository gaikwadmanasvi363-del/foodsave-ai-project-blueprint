import Link from 'next/link'
import { cancelDonation, setNgoVerified } from '@/app/actions'
import { ActionButton } from '@/components/action-button'
import { AppShell } from '@/components/app-shell'
import { StatusBadge } from '@/components/status-badge'
import { EmptyState, Stat } from '@/components/stat'
import { formatDateTime, formatQuantity } from '@/lib/format'
import { requireRole } from '@/lib/session'
import {
  DONATION_WITH_PARTIES,
  PROFILE_COLUMNS,
  STATUS_LABELS,
  type DonationStatus,
  type DonationWithParties,
  type Profile,
} from '@/lib/types'
import { cn } from '@/lib/utils'

export const metadata = { title: 'Admin — FoodSave AI' }

type Search = { tab?: string; status?: string }

export default async function AdminPage({ searchParams }: { searchParams: Promise<Search> }) {
  const params = await searchParams
  const tab = params.tab === 'ngos' || params.tab === 'donations' ? params.tab : 'overview'
  const statusFilter =
    params.status && params.status in STATUS_LABELS ? (params.status as DonationStatus) : undefined

  const { supabase, profile } = await requireRole('admin')
  await supabase.rpc('expire_old_donations')

  let donationQuery = supabase
    .from('food_donations')
    .select(DONATION_WITH_PARTIES)
    .order('created_at', { ascending: false })
    .limit(500)
  if (statusFilter) donationQuery = donationQuery.eq('status', statusFilter)

  const [{ data: donationsData }, { data: usersData }] = await Promise.all([
    donationQuery.returns<DonationWithParties[]>(),
    supabase.from('profiles').select(PROFILE_COLUMNS).order('created_at', { ascending: false }).limit(500).returns<Profile[]>(),
  ])
  const donations = donationsData ?? []
  const users = usersData ?? []
  const ngos = users.filter((u) => u.role === 'ngo')

  const counts = donations.reduce<Record<string, number>>((acc, d) => {
    acc[d.status] = (acc[d.status] ?? 0) + 1
    return acc
  }, {})
  const served = donations.reduce((s, d) => s + (d.people_served ?? 0), 0)
  const finished = (counts.completed ?? 0) + (counts.expired ?? 0)
  const rescueRate = finished ? Math.round(((counts.completed ?? 0) / finished) * 100) : 0

  const tabs = [
    { key: 'overview', label: 'Overview', href: '/admin' },
    { key: 'ngos', label: `NGOs (${ngos.filter((n) => !n.verified).length} pending)`, href: '/admin?tab=ngos' },
    { key: 'donations', label: 'Donations', href: '/admin?tab=donations' },
  ]

  return (
    <AppShell profile={profile} title="Admin" description="Verify NGOs and keep an eye on every donation.">
      <nav aria-label="Admin sections" className="flex flex-wrap gap-1 self-start rounded-xl bg-muted p-1">
        {tabs.map((t) => (
          <Link
            key={t.key}
            href={t.href}
            aria-current={tab === t.key ? 'page' : undefined}
            className={cn(
              'rounded-lg px-4 py-2 text-sm font-medium',
              tab === t.key ? 'bg-card text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground',
            )}
          >
            {t.label}
          </Link>
        ))}
      </nav>

      {tab === 'overview' && (
        <>
          <section aria-label="Platform stats" className="grid grid-cols-2 gap-3 md:grid-cols-4">
            <Stat label="Donors" value={users.filter((u) => u.role === 'donor').length} />
            <Stat label="NGOs" value={ngos.length} hint={`${ngos.filter((n) => n.verified).length} verified`} />
            <Stat label="Donations" value={donations.length} hint={`${counts.available ?? 0} available now`} />
            <Stat label="People served" value={served} hint={`${rescueRate}% rescued vs expired`} />
          </section>
          <section aria-labelledby="by-status" className="flex flex-col gap-3 rounded-2xl border bg-card p-5">
            <h2 id="by-status" className="text-lg font-semibold">
              Donations by status
            </h2>
            <ul className="flex flex-col gap-2">
              {(Object.keys(STATUS_LABELS) as DonationStatus[]).map((s) => {
                const n = counts[s] ?? 0
                const pct = donations.length ? (n / donations.length) * 100 : 0
                return (
                  <li key={s} className="flex items-center gap-3 text-sm">
                    <span className="w-24 shrink-0">{STATUS_LABELS[s]}</span>
                    <div className="h-2 flex-1 overflow-hidden rounded-full bg-muted" aria-hidden="true">
                      <div className="h-full rounded-full bg-primary" style={{ width: `${pct}%` }} />
                    </div>
                    <span className="w-10 text-right font-mono tabular-nums">{n}</span>
                  </li>
                )
              })}
            </ul>
          </section>
        </>
      )}

      {tab === 'ngos' && (
        <section aria-label="NGOs" className="flex flex-col gap-3">
          {ngos.length === 0 ? (
            <EmptyState title="No NGOs registered yet" />
          ) : (
            <div className="overflow-x-auto rounded-2xl border bg-card">
              <table className="w-full text-left text-sm">
                <thead className="border-b text-xs uppercase tracking-wide text-muted-foreground">
                  <tr>
                    <th scope="col" className="px-4 py-3 font-medium">NGO</th>
                    <th scope="col" className="px-4 py-3 font-medium">City</th>
                    <th scope="col" className="px-4 py-3 font-medium">Capacity</th>
                    <th scope="col" className="px-4 py-3 font-medium">Joined</th>
                    <th scope="col" className="px-4 py-3 font-medium">Status</th>
                    <th scope="col" className="px-4 py-3 font-medium"><span className="sr-only">Actions</span></th>
                  </tr>
                </thead>
                <tbody>
                  {ngos.map((n) => (
                    <tr key={n.id} className="border-b last:border-0">
                      <td className="px-4 py-3">
                        <div className="font-medium">{n.org_name || '—'}</div>
                        <div className="text-xs text-muted-foreground">
                          {n.full_name}
                          {n.phone ? ` · ${n.phone}` : ''}
                        </div>
                      </td>
                      <td className="px-4 py-3">{n.city || '—'}</td>
                      <td className="px-4 py-3 font-mono tabular-nums">{n.daily_capacity}/day</td>
                      <td className="px-4 py-3 text-muted-foreground">{formatDateTime(n.created_at)}</td>
                      <td className="px-4 py-3">
                        <span
                          className={cn(
                            'inline-flex h-6 items-center rounded-full px-2.5 text-xs font-semibold',
                            n.verified ? 'bg-primary/10 text-primary' : 'bg-urgent/25 text-urgent-foreground',
                          )}
                        >
                          {n.verified ? 'Verified' : 'Pending'}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <ActionButton
                          action={setNgoVerified}
                          id={n.id}
                          extra={{ verified: n.verified ? 'false' : 'true' }}
                          label={n.verified ? 'Revoke' : 'Verify'}
                          variant={n.verified ? 'outline' : 'default'}
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}

      {tab === 'donations' && (
        <section aria-label="Donations" className="flex flex-col gap-3">
          <nav aria-label="Filter by status" className="flex flex-wrap gap-1.5">
            {[undefined, ...(Object.keys(STATUS_LABELS) as DonationStatus[])].map((s) => (
              <Link
                key={s ?? 'all'}
                href={s ? `/admin?tab=donations&status=${s}` : '/admin?tab=donations'}
                aria-current={statusFilter === s ? 'page' : undefined}
                className={cn(
                  'rounded-full border px-3 py-1 text-xs font-medium',
                  statusFilter === s ? 'border-primary bg-primary text-primary-foreground' : 'bg-card hover:bg-muted',
                )}
              >
                {s ? STATUS_LABELS[s] : 'All'}
              </Link>
            ))}
          </nav>
          {donations.length === 0 ? (
            <EmptyState title="No donations match" />
          ) : (
            <div className="overflow-x-auto rounded-2xl border bg-card">
              <table className="w-full text-left text-sm">
                <thead className="border-b text-xs uppercase tracking-wide text-muted-foreground">
                  <tr>
                    <th scope="col" className="px-4 py-3 font-medium">Food</th>
                    <th scope="col" className="px-4 py-3 font-medium">Donor</th>
                    <th scope="col" className="px-4 py-3 font-medium">NGO</th>
                    <th scope="col" className="px-4 py-3 font-medium">Safe until</th>
                    <th scope="col" className="px-4 py-3 font-medium">Status</th>
                    <th scope="col" className="px-4 py-3 font-medium"><span className="sr-only">Actions</span></th>
                  </tr>
                </thead>
                <tbody>
                  {donations.map((d) => (
                    <tr key={d.id} className="border-b last:border-0">
                      <td className="px-4 py-3">
                        <div className="font-medium">{d.food_name}</div>
                        <div className="font-mono text-xs text-muted-foreground">
                          {formatQuantity(d.quantity, d.unit)} · {d.city}
                        </div>
                      </td>
                      <td className="px-4 py-3">{d.donor?.org_name || '—'}</td>
                      <td className="px-4 py-3">{d.ngo?.org_name || '—'}</td>
                      <td className="px-4 py-3 text-muted-foreground">{formatDateTime(d.safe_until)}</td>
                      <td className="px-4 py-3">
                        <StatusBadge status={d.status} />
                      </td>
                      <td className="px-4 py-3">
                        {['available', 'accepted', 'picked_up'].includes(d.status) && (
                          <ActionButton
                            action={cancelDonation}
                            id={d.id}
                            label="Cancel"
                            variant="outline"
                            confirm="Cancel this donation for everyone?"
                          />
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}
    </AppShell>
  )
}
