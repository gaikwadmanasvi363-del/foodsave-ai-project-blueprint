
import Link from 'next/link'
import {
  ArrowRight,
  Clock3,
  CheckCircle2,
  MapPin,
  Package,
  Users,
  Leaf,
  Heart,
  Sparkles,
  Truck,
  ShieldCheck,
} from 'lucide-react'

import {
  acceptDonation,
  markPickedUp,
  releaseDonation,
} from '@/app/actions'

import { ActionButton } from '@/components/action-button'
import { AppShell } from '@/components/app-shell'
import { CompleteForm } from '@/components/complete-form'
import { DonationCard } from '@/components/donation-card'
import { NgoFilters } from '@/components/ngo-filters'
import { EmptyState } from '@/components/stat'
import { scoreDonation } from '@/lib/matching'
import { requireRole } from '@/lib/session'

import {
  CATEGORY_LABELS,
  DONATION_WITH_PARTIES,
  type DonationWithParties,
  type FoodCategory,
} from '@/lib/types'

import { cn } from '@/lib/utils'

export const metadata = {
  title: 'NGO Dashboard — FoodSave AI',
}

type Search = {
  tab?: string
  category?: string
  city?: string
  sort?: string
}

export default async function NgoPage({
  searchParams,
}: {
  searchParams: Promise<Search>
}) {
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

  const category =
    params.category && params.category in CATEGORY_LABELS
      ? (params.category as FoodCategory)
      : undefined

  const cityFilter = params.city?.trim().toLowerCase().slice(0, 80)

  const sort =
    params.sort === 'deadline' || params.sort === 'newest'
      ? params.sort
      : 'recommended'

  const scored = (available ?? [])
    .map((d) => scoreDonation(d, profile, now))
    .filter((d): d is NonNullable<typeof d> => d !== null)
    .filter((d) => !category || d.category === category)
    .filter(
      (d) =>
        !cityFilter || d.city.toLowerCase().includes(cityFilter)
    )
    .sort((a, b) => {
      if (sort === 'deadline') {
        return (
          new Date(a.safe_until).getTime() -
          new Date(b.safe_until).getTime()
        )
      }

      if (sort === 'newest') {
        return (
          new Date(b.created_at).getTime() -
          new Date(a.created_at).getTime()
        )
      }

      return b.match_score - a.match_score
    })

  const pickups = mine ?? []

  const activePickups = pickups.filter(
    (d) => d.status === 'accepted' || d.status === 'picked_up'
  )

  const donePickups = pickups.filter(
    (d) => !activePickups.includes(d)
  )

  const completed = pickups.filter(
    (d) => d.status === 'completed'
  )

  const served = pickups.reduce(
    (sum, d) => sum + (d.people_served ?? 0),
    0
  )

  const stats = [
    {
      label: 'Available Food',
      value: scored.length,
      icon: Package,
      color: 'bg-blue-50 text-blue-700',
    },
    {
      label: 'Active Pickups',
      value: activePickups.length,
      icon: Truck,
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
      value: served,
      icon: Users,
      color: 'bg-purple-50 text-purple-700',
    },
  ]

  return (
    <AppShell
      profile={profile}
      title={profile.org_name || 'NGO Dashboard'}
      description="Discover surplus food, manage pickups and create a bigger impact."
    >
      <div className="space-y-8">

        {/* WELCOME BANNER */}
        <section className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-emerald-900 via-green-800 to-emerald-600 p-7 text-white shadow-lg sm:p-9">
          <div className="relative z-10 max-w-2xl">

            <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1.5 text-xs font-semibold">
              <Leaf className="size-4" />
              FoodSave AI NGO Portal
            </div>

            <h2 className="text-2xl font-bold sm:text-3xl">
              Together, we can feed more people.
            </h2>

            <p className="mt-3 max-w-lg text-sm leading-6 text-green-50 sm:text-base">
              Find nearby food donations, discover suitable matches
              and manage your collection activities from one place.
            </p>

            <Link
              href="/ngo?tab=available"
              className="mt-6 inline-flex items-center rounded-xl bg-white px-5 py-3 text-sm font-semibold text-green-900 transition hover:bg-green-50"
            >
              Explore available food
              <ArrowRight className="ml-2 size-4" />
            </Link>
          </div>

          <Heart className="absolute -right-5 -top-8 size-64 rotate-12 text-white/10" />
          <Sparkles className="absolute bottom-8 right-12 size-14 text-white/20" />
        </section>

        {/* VERIFICATION STATUS */}
        {!profile.verified && (
          <section
            role="status"
            className="flex gap-4 rounded-2xl border border-amber-200 bg-amber-50 p-5 text-amber-900"
          >
            <ShieldCheck className="size-6 shrink-0 text-amber-700" />
            <div>
              <h3 className="font-bold">Verification pending</h3>
              <p className="mt-1 text-sm leading-6">
                Your NGO is awaiting admin verification.
                Once verified, you can access and accept available food donations.
              </p>
            </div>
          </section>
        )}

        {profile.verified && (
          <div className="flex items-center gap-2 rounded-xl border border-green-100 bg-green-50 px-4 py-3 text-sm font-medium text-green-800">
            <CheckCircle2 className="size-5" />
            Your NGO account is verified.
          </div>
        )}

        {/* STATISTICS */}
        <section aria-label="NGO impact statistics">

          <div className="mb-4">
            <h2 className="text-xl font-bold text-gray-900">
              Your Impact
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              A summary of your food rescue activities.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            {stats.map((stat) => (
              <div
                key={stat.label}
                className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
              >
                <div className={`inline-flex rounded-xl p-3 ${stat.color}`}>
                  <stat.icon className="size-5" />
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

        {/* NGO INFORMATION */}
        <section className="grid gap-4 md:grid-cols-2">

          <div className="flex items-center gap-4 rounded-2xl border border-gray-100 bg-white p-5">
            <div className="rounded-xl bg-green-50 p-3 text-green-700">
              <MapPin className="size-6" />
            </div>
            <div>
              <p className="text-xs text-gray-500">Service location</p>
              <p className="font-semibold text-gray-900">
                {profile.city || 'Location not specified'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4 rounded-2xl border border-gray-100 bg-white p-5">
            <div className="rounded-xl bg-blue-50 p-3 text-blue-700">
              <Users className="size-6" />
            </div>
            <div>
              <p className="text-xs text-gray-500">Daily meal capacity</p>
              <p className="font-semibold text-gray-900">
                {profile.daily_capacity.toLocaleString('en-IN')} meals
              </p>
            </div>
          </div>

        </section>

        {/* TABS */}
        <section className="space-y-6">

          <div className="flex flex-wrap items-center justify-between gap-4">

            <div>
              <h2 className="text-xl font-bold text-gray-900">
                Food Management
              </h2>
              <p className="mt-1 text-sm text-gray-500">
                Discover donations and manage your collections.
              </p>
            </div>

            <nav
              aria-label="Dashboard sections"
              className="flex gap-1 rounded-xl bg-gray-100 p-1"
            >
              {[
                {
                  key: 'available',
                  label: 'Available Food',
                  href: '/ngo',
                },
                {
                  key: 'pickups',
                  label: `My Pickups (${activePickups.length})`,
                  href: '/ngo?tab=pickups',
                },
              ].map((item) => (
                <Link
                  key={item.key}
                  href={item.href}
                  aria-current={tab === item.key ? 'page' : undefined}
                  className={cn(
                    'rounded-lg px-4 py-2.5 text-sm font-semibold transition',
                    tab === item.key
                      ? 'bg-white text-green-800 shadow-sm'
                      : 'text-gray-500 hover:text-gray-900'
                  )}
                >
                  {item.label}
                </Link>
              ))}
            </nav>

          </div>

          {/* AVAILABLE FOOD */}
          {tab === 'available' ? (
            <section
              aria-label="Available food"
              className="space-y-5"
            >

              <div className="rounded-2xl border border-gray-100 bg-white p-4 shadow-sm">
                <NgoFilters
                  category={category}
                  city={params.city ?? ''}
                  sort={sort}
                />
              </div>

              <div className="flex items-center justify-between">
                <h3 className="font-semibold text-gray-900">
                  Available Donations
                </h3>

                <span className="rounded-full bg-green-50 px-3 py-1 text-xs font-semibold text-green-700">
                  {scored.length} results
                </span>
              </div>

              {scored.length === 0 ? (
                <EmptyState title="No food available right now">
                  {profile.verified
                    ? 'New donations in your city will show up here and in your notifications.'
                    : 'Available food is shown after your NGO is verified.'}
                </EmptyState>
              ) : (
                <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
                  {scored.map((d) => (
                    <DonationCard
                      key={d.id}
                      donation={d}
                      now={now}
                      showDonor
                    >
                      <ActionButton
                        action={acceptDonation}
                        id={d.id}
                        label="Accept pickup"
                        pendingLabel="Accepting..."
                      />
                    </DonationCard>
                  ))}
                </div>
              )}

            </section>
          ) : (

            /* MY PICKUPS */
            <section
              aria-label="My pickups"
              className="space-y-7"
            >

              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-semibold text-gray-900">
                    Current Pickups
                  </h3>
                  <p className="mt-1 text-sm text-gray-500">
                    Track your accepted food donations.
                  </p>
                </div>

                <span className="rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-700">
                  {activePickups.length} Active
                </span>
              </div>

              {activePickups.length === 0 ? (
                <EmptyState title="No active pickups">
                  Accept a donation from Available Food to see it here.
                </EmptyState>
              ) : (
                <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
                  {activePickups.map((d) => (
                    <DonationCard
                      key={d.id}
                      donation={d}
                      now={now}
                      showDonor
                      showContact
                    >
                      {d.status === 'accepted' ? (
                        <>
                          <ActionButton
                            action={markPickedUp}
                            id={d.id}
                            label="Mark picked up"
                          />

                          <ActionButton
                            action={releaseDonation}
                            id={d.id}
                            label="Can't make it"
                            variant="outline"
                            confirm="Release this donation so another NGO can pick it up?"
                          />
                        </>
                      ) : (
                        <CompleteForm
                          id={d.id}
                          suggested={
                            d.unit === 'meals'
                              ? Math.round(Number(d.quantity))
                              : 0
                          }
                        />
                      )}
                    </DonationCard>
                  ))}
                </div>
              )}

              {/* HISTORY */}
              {donePickups.length > 0 && (
                <section className="space-y-5">
                  <div>
                    <h3 className="text-lg font-bold text-gray-900">
                      Pickup History
                    </h3>
                    <p className="mt-1 text-sm text-gray-500">
                      Your previous completed and expired donations.
                    </p>
                  </div>

                  <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
                    {donePickups.map((d) => (
                      <DonationCard
                        key={d.id}
                        donation={d}
                        now={now}
                        showDonor
                      />
                    ))}
                  </div>
                </section>
              )}

            </section>
          )}

        </section>

        {/* BOTTOM MESSAGE */}
        <section className="rounded-2xl border border-green-100 bg-green-50 p-6">
          <div className="flex items-start gap-4">
            <div className="rounded-xl bg-white p-3 text-green-700">
              <Heart className="size-6" />
            </div>
            <div>
              <h3 className="font-bold text-green-900">
                Every pickup makes a difference.
              </h3>
              <p className="mt-1 text-sm leading-6 text-green-800">
                Thank you for helping redistribute surplus food and
                supporting communities in need.
              </p>
            </div>
          </div>
        </section>

      </div>
    </AppShell>
  )
}
