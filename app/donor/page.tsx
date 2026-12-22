
import Link from 'next/link'
import {
  Plus,
  Package,
  Clock3,
  CheckCircle2,
  Users,
  Leaf,
  ArrowUpRight,
  Heart,
} from 'lucide-react'

import { cancelDonation } from '@/app/actions'
import { ActionButton } from '@/components/action-button'
import { AppShell } from '@/components/app-shell'
import { DonationCard } from '@/components/donation-card'
import { EmptyState } from '@/components/stat'
import { buttonVariants } from '@/components/ui/button'
import { requireRole } from '@/lib/session'
import {
  DONATION_WITH_PARTIES,
  type DonationWithParties,
} from '@/lib/types'

export const metadata = { title: 'My donations — FoodSave AI' }

export default async function DonorPage({
  searchParams,
}: {
  searchParams: Promise<{ created?: string }>
}) {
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

  const active = donations.filter(
    (d) =>
      d.status === 'available' ||
      d.status === 'accepted' ||
      d.status === 'picked_up'
  )

  const past = donations.filter((d) => !active.includes(d))
  const completed = donations.filter((d) => d.status === 'completed')

  const peopleServed = completed.reduce(
    (sum, d) => sum + (d.people_served ?? 0),
    0
  )

  const stats = [
    {
      label: 'Total Donations',
      value: donations.length,
      icon: Package,
      color: 'bg-blue-50 text-blue-700',
    },
    {
      label: 'Active Listings',
      value: active.length,
      icon: Clock3,
      color: 'bg-amber-50 text-amber-700',
    },
    {
      label: 'Completed',
      value: completed.length,
      icon: CheckCircle2,
      color: 'bg-emerald-50 text-emerald-700',
    },
    {
      label: 'People Served',
      value: peopleServed,
      icon: Users,
      color: 'bg-purple-50 text-purple-700',
    },
  ]

  return (
    <AppShell
      profile={profile}
      title={`Welcome back, ${profile.org_name || profile.full_name}`}
      description="Manage your food donations and make every meal count."
      action={
        <Link
          href="/donor/new"
          className={buttonVariants({
            size: 'lg',
            className: 'h-11 rounded-xl shadow-sm',
          })}
        >
          <Plus className="mr-2 size-4" />
          Post Food
        </Link>
      }
    >
      <div className="space-y-8">

        {/* WELCOME BANNER */}
        <section className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-emerald-800 via-green-700 to-emerald-600 p-7 text-white shadow-lg sm:p-9">
          <div className="relative z-10 max-w-2xl">
            <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1.5 text-xs font-medium">
              <Leaf className="size-4" />
              FoodSave AI Donor Portal
            </div>

            <h2 className="text-2xl font-bold sm:text-3xl">
              Every donation creates a difference.
            </h2>

            <p className="mt-3 max-w-lg text-sm leading-6 text-green-50 sm:text-base">
              Your surplus food can become someone's next meal.
              Keep sharing, keep caring and help us reduce food waste.
            </p>

            <Link
              href="/donor/new"
              className="mt-6 inline-flex items-center rounded-xl bg-white px-5 py-3 text-sm font-semibold text-green-800 transition hover:bg-green-50"
            >
              Create a Donation
              <ArrowUpRight className="ml-2 size-4" />
            </Link>
          </div>

          <Leaf className="absolute -right-8 -top-10 size-64 rotate-12 text-white/10" />
          <Heart className="absolute bottom-7 right-12 size-16 text-white/10" />
        </section>

        {/* SUCCESS MESSAGE */}
        {created && (
          <div
            role="status"
            className="flex items-center gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-sm font-medium text-emerald-800"
          >
            <CheckCircle2 className="size-5 shrink-0" />
            Your donation is live. Verified NGOs in{' '}
            {profile.city || 'your city'} have been notified.
          </div>
        )}

        {/* STATISTICS */}
        <section aria-label="Donation statistics">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-xl font-bold text-gray-900">
                Your Impact
              </h2>
              <p className="mt-1 text-sm text-gray-500">
                Your contribution at a glance.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            {stats.map((stat) => (
              <div
                key={stat.label}
                className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
              >
                <div className="flex items-center justify-between">
                  <div className={`rounded-xl p-3 ${stat.color}`}>
                    <stat.icon className="size-5" />
                  </div>
                  <ArrowUpRight className="size-4 text-gray-300" />
                </div>

                <p className="mt-5 text-2xl font-bold text-gray-900 sm:text-3xl">
                  {stat.value.toLocaleString('en-IN')}
                </p>

                <p className="mt-1 text-sm text-gray-500">
                  {stat.label}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* ACTIVE DONATIONS */}
        <section
          aria-labelledby="active"
          className="space-y-5"
        >
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2
                id="active"
                className="text-xl font-bold text-gray-900"
              >
                Active Donations
              </h2>
              <p className="mt-1 text-sm text-gray-500">
                Track your current food listings and pickups.
              </p>
            </div>

            <span className="rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700">
              {active.length} Active
            </span>
          </div>

          {active.length === 0 ? (
            <EmptyState title="No active donations yet">
              Have extra food after service? Post your first donation
              and nearby NGOs can discover it.
            </EmptyState>
          ) : (
            <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
              {active.map((d) => (
                <DonationCard
                  key={d.id}
                  donation={d}
                  now={now}
                  showNgo
                  showContact={d.status !== 'available'}
                >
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
                    <p className="rounded-xl bg-blue-50 px-3 py-2 text-sm text-blue-700">
                      NGO accepted your donation. Waiting for pickup.
                    </p>
                  )}

                  {d.status === 'picked_up' && (
                    <p className="rounded-xl bg-emerald-50 px-3 py-2 text-sm text-emerald-700">
                      Food picked up and being distributed.
                    </p>
                  )}
                </DonationCard>
              ))}
            </div>
          )}
        </section>

        {/* DONATION HISTORY */}
        {past.length > 0 && (
          <section
            aria-labelledby="history"
            className="space-y-5"
          >
            <div>
              <h2
                id="history"
                className="text-xl font-bold text-gray-900"
              >
                Donation History
              </h2>
              <p className="mt-1 text-sm text-gray-500">
                Your previously completed and expired donations.
              </p>
            </div>

            <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
              {past.map((d) => (
                <DonationCard
                  key={d.id}
                  donation={d}
                  now={now}
                  showNgo
                />
              ))}
            </div>
          </section>
        )}

      </div>
    </AppShell>
  )
}
