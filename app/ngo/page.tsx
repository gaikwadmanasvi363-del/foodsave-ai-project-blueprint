import Link from 'next/link'
import { acceptDonation, markPickedUp, releaseDonation } from '@/app/actions'
import { ActionButton } from '@/components/action-button'
import { AppShell } from '@/components/app-shell'
import { CompleteForm } from '@/components/complete-form'
import { DonationCard } from '@/components/donation-card'
import { NgoFilters } from '@/components/ngo-filters'
import { EmptyState, Stat } from '@/components/stat'
import { scoreDonation } from '@/lib/matching'
import { requireRole } from '@/lib/session'
import { CATEGORY_LABELS, DONATION_WITH_PARTIES, type DonationWithParties, type FoodCategory } from '@/lib/types'
import { cn } from '@/lib/utils'

export const metadata = { title: 'NGO dashboard — FoodSave AI' }

type Search = { tab?: string; category?: string; city?: string; sort?: string }

export default async function NgoPage({ searchParams }: { searchParams: Promise<Search> }) {
  const params = await searchParams
  const tab = params.tab === 'pickups' ? 'pickups' : 'available'
  const { supabase, profile } = await requireRole('ngo')
  await supabase.rpc('expire_old_donations')
  const now = Date.now()

  const [{ data: available }, { data: mine }] = await Promise.all([
    supabase
      .from('food_donations')
      .select(DONATION_WITH_PARTIES)
      .eq('status', 'available')
      .gt('safe_until', new Date(now).toISOString())
      .order('safe_until', { ascending: true })
      .limit(200)
      .returns<DonationWithParties[]>(),
    supabase
      .from('food_donations')
      .select(DONATION_WITH_PARTIES)
      .eq('accepted_by', profile.id)
      .order('accepted_at', { ascending: false })
      .limit(100)
      .returns<DonationWithParties[]>(),
  ])

  const category = params.category && params.category in CATEGORY_LABELS ? (params.category as FoodCategory) : undefined
  const cityFilter = params.city?.trim().toLowerCase().slice(0, 80)
  const sort = params.sort === 'deadline' || params.sort === 'newest' ? params.sort : 'recommended'

  const scored = (available ?? [])
    .map((d) => scoreDonation(d, profile, now))
    .filter((d): d is NonNullable<typeof d> => d !== null)
    .filter((d) => !category || d.category === category)
    .filter((d) => !cityFilter || d.city.toLowerCase().includes(cityFilter))
    .sort((a, b) => {
      if (sort === 'deadline') return new Date(a.safe_until).getTime() - new Date(b.safe_until).getTime()
      if (sort === 'newest') return new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
      return b.match_score - a.match_score
    })

  const pickups = mine ?? []
  const activePickups = pickups.filter((d) => d.status === 'accepted' || d.status === 'picked_up')
  const donePickups = pickups.filter((d) => !activePickups.includes(d))
  const served = pickups.reduce((s, d) => s + (d.people_served ?? 0), 0)

  return (
    <AppShell
      profile={profile}
      title={profile.org_name || 'NGO dashboard'}
      description={`Food is ranked for ${profile.city || 'your city'} and your capacity of ${profile.daily_capacity} meals a day.`}
    >
      {!profile.verified && (
        <p role="status" className="rounded-xl bg-urgent/25 px-4 py-3 text-sm font-medium leading-relaxed text-urgent-foreground">
          Your NGO is awaiting admin verification. Once verified you will see available food and can accept pickups.
        </p>
      )}

      <section aria-label="Your impact" className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <Stat label="Available now" value={scored.length} />
        <Stat label="Active pickups" value={activePickups.length} />
        <Stat label="Completed" value={pickups.filter((d) => d.status === 'completed').length} />
        <Stat label="People served" value={served} />
      </section>

      <nav aria-label="Dashboard sections" className="flex gap-1 rounded-xl bg-muted p-1 self-start">
        {[
          { key: 'available', label: 'Available food', href: '/ngo' },
          { key: 'pickups', label: `My pickups (${activePickups.length})`, href: '/ngo?tab=pickups' },
        ].map((t) => (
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

      {tab === 'available' ? (
        <section aria-label="Available food" className="flex flex-col gap-4">
          <NgoFilters category={category} city={params.city ?? ''} sort={sort} />
          {scored.length === 0 ? (
            <EmptyState title="No food available right now">
              {profile.verified
                ? 'New donations in your city will show up here and in your notifications.'
                : 'Available food is shown after your NGO is verified.'}
            </EmptyState>
          ) : (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {scored.map((d) => (
                <DonationCard key={d.id} donation={d} now={now} showDonor>
                  <ActionButton action={acceptDonation} id={d.id} label="Accept pickup" pendingLabel="Accepting..." />
                </DonationCard>
              ))}
            </div>
          )}
        </section>
      ) : (
        <section aria-label="My pickups" className="flex flex-col gap-6">
          {activePickups.length === 0 ? (
            <EmptyState title="No active pickups">Accept a donation from Available food to see it here.</EmptyState>
          ) : (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {activePickups.map((d) => (
                <DonationCard key={d.id} donation={d} now={now} showDonor showContact>
                  {d.status === 'accepted' ? (
                    <>
                      <ActionButton action={markPickedUp} id={d.id} label="Mark picked up" />
                      <ActionButton
                        action={releaseDonation}
                        id={d.id}
                        label="Can't make it"
                        variant="outline"
                        confirm="Release this donation so another NGO can pick it up?"
                      />
                    </>
                  ) : (
                    <CompleteForm id={d.id} suggested={d.unit === 'meals' ? Math.round(Number(d.quantity)) : 0} />
                  )}
                </DonationCard>
              ))}
            </div>
          )}
          {donePickups.length > 0 && (
            <div className="flex flex-col gap-4">
              <h2 className="text-xl font-semibold">History</h2>
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {donePickups.map((d) => (
                  <DonationCard key={d.id} donation={d} now={now} showDonor />
                ))}
              </div>
            </div>
          )}
        </section>
      )}
    </AppShell>
  )
}
