import Link from 'next/link'
import { Plus } from 'lucide-react'
import { cancelDonation } from '@/app/actions'
import { ActionButton } from '@/components/action-button'
import { AppShell } from '@/components/app-shell'
import { DonationCard } from '@/components/donation-card'
import { EmptyState, Stat } from '@/components/stat'
import { buttonVariants } from '@/components/ui/button'
import { requireRole } from '@/lib/session'
import { DONATION_WITH_PARTIES, type DonationWithParties } from '@/lib/types'

export const metadata = { title: 'My donations — FoodSave AI' }

export default async function DonorPage({ searchParams }: { searchParams: Promise<{ created?: string }> }) {
  const { created } = await searchParams
  const { supabase, profile } = await requireRole('donor')
  await supabase.rpc('expire_old_donations')

  const { data } = await supabase
    .from('food_donations')
    .select(DONATION_WITH_PARTIES)
    .eq('donor_id', profile.id)
    .order('created_at', { ascending: false })
    .limit(100)
    .returns<DonationWithParties[]>()

  const donations = data ?? []
  const now = Date.now()
  const active = donations.filter((d) => d.status === 'available' || d.status === 'accepted' || d.status === 'picked_up')
  const past = donations.filter((d) => !active.includes(d))
  const completed = donations.filter((d) => d.status === 'completed')
  const peopleServed = completed.reduce((sum, d) => sum + (d.people_served ?? 0), 0)

  return (
    <AppShell
      profile={profile}
      title={`Hi, ${profile.org_name || profile.full_name}`}
      description="Track your listings from posting to pickup."
      action={
        <Link href="/donor/new" className={buttonVariants({ size: 'lg', className: 'h-10' })}>
          <Plus data-icon="inline-start" aria-hidden="true" />
          Post surplus food
        </Link>
      }
    >
      {created && (
        <p role="status" className="rounded-xl bg-primary/10 px-4 py-3 text-sm font-medium text-primary">
          Your donation is live. Verified NGOs in {profile.city || 'your city'} have been notified.
        </p>
      )}

      <section aria-label="Your impact" className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <Stat label="Total posted" value={donations.length} />
        <Stat label="Active now" value={active.length} />
        <Stat label="Completed" value={completed.length} />
        <Stat label="People served" value={peopleServed} />
      </section>

      <section aria-labelledby="active" className="flex flex-col gap-4">
        <h2 id="active" className="text-xl font-semibold">
          Active listings
        </h2>
        {active.length === 0 ? (
          <EmptyState title="Nothing active right now">
            Have food left after service? Post it and nearby NGOs will see it immediately.
          </EmptyState>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {active.map((d) => (
              <DonationCard key={d.id} donation={d} now={now} showNgo showContact={d.status !== 'available'}>
                {d.status === 'available' && (
                  <ActionButton
                    action={cancelDonation}
                    id={d.id}
                    label="Cancel listing"
                    variant="outline"
                    confirm="Cancel this donation?"
                  />
                )}
                {d.status === 'accepted' && (
                  <p className="text-sm text-muted-foreground">Waiting for pickup by the NGO.</p>
                )}
                {d.status === 'picked_up' && (
                  <p className="text-sm text-muted-foreground">Picked up — being distributed.</p>
                )}
              </DonationCard>
            ))}
          </div>
        )}
      </section>

      {past.length > 0 && (
        <section aria-labelledby="history" className="flex flex-col gap-4">
          <h2 id="history" className="text-xl font-semibold">
            History
          </h2>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {past.map((d) => (
              <DonationCard key={d.id} donation={d} now={now} showNgo />
            ))}
          </div>
        </section>
      )}
    </AppShell>
  )
}
