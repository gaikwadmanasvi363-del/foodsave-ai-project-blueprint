
import Link from 'next/link'
import {
  Users,
  Heart,
  Package,
  CheckCircle2,
  ShieldCheck,
  AlertCircle,
  TrendingUp,
  Activity,
  Leaf,
  ArrowUpRight,
  Building2,
} from 'lucide-react'

import { cancelDonation, setNgoVerified } from '@/app/actions'
import { ActionButton } from '@/components/action-button'
import { AppShell } from '@/components/app-shell'
import { StatusBadge } from '@/components/status-badge'
import { EmptyState } from '@/components/stat'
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

export default async function AdminPage({
  searchParams,
}: {
  searchParams: Promise<Search>
}) {
  const params = await searchParams

  const tab =
    params.tab === 'ngos' || params.tab === 'donations'
      ? params.tab
      : 'overview'

  const statusFilter =
    params.status && params.status in STATUS_LABELS
      ? (params.status as DonationStatus)
      : undefined

  const { supabase, profile } = await requireRole('admin')

  await supabase.rpc('expire_old_donations')

  let donationQuery = supabase
    .from('food_donations')
    .select(DONATION_WITH_PARTIES)
    .order('created_at', { ascending: false })
    .limit(500)

  if (statusFilter) {
    donationQuery = donationQuery.eq('status', statusFilter)
  }

  const [{ data: donationsData }, { data: usersData }] =
    await Promise.all([
      donationQuery.returns<DonationWithParties[]>(),
      supabase
        .from('profiles')
        .select(PROFILE_COLUMNS)
        .order('created_at', { ascending: false })
        .limit(500)
        .returns<Profile[]>(),
    ])

  const donations = donationsData ?? []
  const users = usersData ?? []

  const ngos = users.filter((u) => u.role === 'ngo')
  const donors = users.filter((u) => u.role === 'donor')

  const pendingNgos = ngos.filter((n) => !n.verified)
  const verifiedNgos = ngos.filter((n) => n.verified)

  const counts = donations.reduce<Record<string, number>>((acc, d) => {
    acc[d.status] = (acc[d.status] ?? 0) + 1
    return acc
  }, {})

  const served = donations.reduce(
    (sum, d) => sum + (d.people_served ?? 0),
    0
  )

  const finished = (counts.completed ?? 0) + (counts.expired ?? 0)

  const rescueRate = finished
    ? Math.round(((counts.completed ?? 0) / finished) * 100)
    : 0

  const tabs = [
    { key: 'overview', label: 'Overview', href: '/admin' },
    {
      key: 'ngos',
      label: `NGO Management (${pendingNgos.length})`,
      href: '/admin?tab=ngos',
    },
    {
      key: 'donations',
      label: 'Donations',
      href: '/admin?tab=donations',
    },
  ]

  const stats = [
    {
      label: 'Total Donors',
      value: donors.length,
      icon: Users,
      color: 'bg-blue-50 text-blue-700',
    },
    {
      label: 'Registered NGOs',
      value: ngos.length,
      icon: Building2,
      color: 'bg-purple-50 text-purple-700',
    },
    {
      label: 'Total Donations',
      value: donations.length,
      icon: Package,
      color: 'bg-amber-50 text-amber-700',
    },
    {
      label: 'People Served',
      value: served,
      icon: Heart,
      color: 'bg-emerald-50 text-emerald-700',
    },
  ]

  return (
    <AppShell
      profile={profile}
      title="Platform Administration"
      description="Monitor food redistribution, manage users and oversee platform activity."
    >
      <div className="space-y-8">

        {/* ADMIN WELCOME BANNER */}
        <section className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-emerald-950 via-green-800 to-emerald-600 p-7 text-white shadow-lg sm:p-9">
          <div className="relative z-10 max-w-2xl">

            <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1.5 text-xs font-semibold">
              <ShieldCheck className="size-4" />
              FoodSave AI Admin Control Centre
            </div>

            <h2 className="text-2xl font-bold sm:text-3xl">
              Welcome to your control centre.
            </h2>

            <p className="mt-3 max-w-xl text-sm leading-6 text-green-50 sm:text-base">
              Manage organizations, monitor donations and track
              the impact of food redistribution across your platform.
            </p>

            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                href="/admin?tab=ngos"
                className="inline-flex items-center rounded-xl bg-white px-5 py-3 text-sm font-semibold text-green-900 hover:bg-green-50"
              >
                Review NGOs
                <ArrowUpRight className="ml-2 size-4" />
              </Link>

              <Link
                href="/admin?tab=donations"
                className="inline-flex items-center rounded-xl border border-white/40 px-5 py-3 text-sm font-semibold text-white hover:bg-white/10"
              >
                View Donations
              </Link>
            </div>
          </div>

          <Activity className="absolute -right-6 -top-8 size-64 rotate-12 text-white/10" />
          <Leaf className="absolute bottom-7 right-12 size-16 text-white/15" />
        </section>

        {/* PENDING NGO ALERT */}
        {pendingNgos.length > 0 && (
          <section className="flex flex-col gap-4 rounded-2xl border border-amber-200 bg-amber-50 p-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3">
              <div className="rounded-xl bg-white p-3 text-amber-700">
                <AlertCircle className="size-6" />
              </div>

              <div>
                <h3 className="font-bold text-amber-950">
                  NGO verification required
                </h3>
                <p className="mt-1 text-sm text-amber-800">
                  {pendingNgos.length} organization(s) are waiting
                  for admin verification.
                </p>
              </div>
            </div>

            <Link
              href="/admin?tab=ngos"
              className="shrink-0 rounded-xl bg-amber-800 px-5 py-3 text-center text-sm font-semibold text-white hover:bg-amber-900"
            >
              Review applications
            </Link>
          </section>
        )}

        {/* ADMIN NAVIGATION */}
        <nav
          aria-label="Admin sections"
          className="flex flex-wrap gap-1 rounded-2xl border border-gray-100 bg-white p-2 shadow-sm"
        >
          {tabs.map((t) => (
            <Link
              key={t.key}
              href={t.href}
              aria-current={tab === t.key ? 'page' : undefined}
              className={cn(
                'rounded-xl px-4 py-3 text-sm font-semibold transition',
                tab === t.key
                  ? 'bg-emerald-700 text-white shadow-sm'
                  : 'text-gray-500 hover:bg-green-50 hover:text-green-800'
              )}
            >
              {t.label}
            </Link>
          ))}
        </nav>

        {/* OVERVIEW */}
        {tab === 'overview' && (
          <>
            <section>
              <div className="mb-5">
                <h2 className="text-xl font-bold text-gray-900">
                  Platform Overview
                </h2>
                <p className="mt-1 text-sm text-gray-500">
                  Your platform performance at a glance.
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

            {/* VERIFICATION SUMMARY */}
            <section className="grid gap-5 md:grid-cols-2">
              <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
                <div className="flex items-center gap-3">
                  <div className="rounded-xl bg-emerald-50 p-3 text-emerald-700">
                    <ShieldCheck className="size-6" />
                  </div>
                  <div>
                    <h3 className="font-bold text-gray-900">
                      Verified NGOs
                    </h3>
                    <p className="text-sm text-gray-500">
                      Approved organizations
                    </p>
                  </div>
                </div>

                <p className="mt-6 text-3xl font-bold text-emerald-700">
                  {verifiedNgos.length}
                </p>
                <p className="mt-1 text-sm text-gray-500">
                  Out of {ngos.length} registered NGOs
                </p>
              </div>

              <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
                <div className="flex items-center gap-3">
                  <div className="rounded-xl bg-amber-50 p-3 text-amber-700">
                    <Clock3Icon />
                  </div>
                  <div>
                    <h3 className="font-bold text-gray-900">
                      Pending Approvals
                    </h3>
                    <p className="text-sm text-gray-500">
                      NGOs awaiting review
                    </p>
                  </div>
                </div>

                <p className="mt-6 text-3xl font-bold text-amber-700">
                  {pendingNgos.length}
                </p>
                <p className="mt-1 text-sm text-gray-500">
                  Applications requiring attention
                </p>
              </div>
            </section>

            {/* DONATION STATUS */}
            <section className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
              <div className="mb-6 flex items-center justify-between">
                <div>
                  <h2 className="text-lg font-bold text-gray-900">
                    Donation Status Analytics
                  </h2>
                  <p className="mt-1 text-sm text-gray-500">
                    Distribution of all recorded donations.
                  </p>
                </div>
                <TrendingUp className="size-6 text-emerald-700" />
              </div>

              <div className="space-y-5">
                {(Object.keys(STATUS_LABELS) as DonationStatus[]).map((s) => {
                  const n = counts[s] ?? 0
                  const pct = donations.length
                    ? (n / donations.length) * 100
                    : 0

                  return (
                    <div key={s}>
                      <div className="mb-2 flex items-center justify-between text-sm">
                        <span className="font-medium text-gray-700">
                          {STATUS_LABELS[s]}
                        </span>
                        <span className="font-semibold tabular-nums text-gray-900">
                          {n}
                        </span>
                      </div>

                      <div
                        className="h-3 overflow-hidden rounded-full bg-gray-100"
                        role="progressbar"
                        aria-label={`${STATUS_LABELS[s]} donations`}
                        aria-valuenow={Math.round(pct)}
                        aria-valuemin={0}
                        aria-valuemax={100}
                      >
                        <div
                          className="h-full rounded-full bg-emerald-600 transition-all"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  )
                })}
              </div>
            </section>

            {/* RESCUE RATE */}
            <section className="rounded-2xl border border-emerald-100 bg-emerald-50 p-6">
              <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h3 className="font-bold text-emerald-950">
                    Food Rescue Performance
                  </h3>
                  <p className="mt-1 text-sm text-emerald-800">
                    Completed donations compared with completed and expired donations.
                  </p>
                </div>

                <div className="text-left sm:text-right">
                  <p className="text-4xl font-extrabold text-emerald-700">
                    {rescueRate}%
                  </p>
                  <p className="text-xs font-medium text-emerald-800">
                    Rescue rate
                  </p>
                </div>
              </div>

              <div className="mt-5 h-3 overflow-hidden rounded-full bg-white">
                <div
                  className="h-full rounded-full bg-emerald-600"
                  style={{ width: `${rescueRate}%` }}
                />
              </div>
            </section>
          </>
        )}

        {/* NGO MANAGEMENT */}
        {tab === 'ngos' && (
          <section className="space-y-5">
            <div>
              <h2 className="text-xl font-bold text-gray-900">
                NGO Management
              </h2>
              <p className="mt-1 text-sm text-gray-500">
                Review applications and manage organization verification.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="rounded-2xl border border-gray-100 bg-white p-5">
                <p className="text-sm text-gray-500">Verified NGOs</p>
                <p className="mt-2 text-3xl font-bold text-emerald-700">
                  {verifiedNgos.length}
                </p>
              </div>

              <div className="rounded-2xl border border-gray-100 bg-white p-5">
                <p className="text-sm text-gray-500">Pending NGOs</p>
                <p className="mt-2 text-3xl font-bold text-amber-700">
                  {pendingNgos.length}
                </p>
              </div>
            </div>

            {ngos.length === 0 ? (
              <EmptyState title="No NGOs registered yet" />
            ) : (
              <div className="overflow-x-auto rounded-2xl border border-gray-100 bg-white shadow-sm">
                <table className="w-full text-left text-sm">
                  <thead className="bg-gray-50 text-xs uppercase tracking-wide text-gray-500">
                    <tr>
                      <th className="px-5 py-4">Organization</th>
                      <th className="px-5 py-4">City</th>
                      <th className="px-5 py-4">Capacity</th>
                      <th className="px-5 py-4">Joined</th>
                      <th className="px-5 py-4">Status</th>
                      <th className="px-5 py-4">Action</th>
                    </tr>
                  </thead>

                  <tbody>
                    {ngos.map((n) => (
                      <tr
                        key={n.id}
                        className="border-t border-gray-100 transition hover:bg-green-50/50"
                      >
                        <td className="px-5 py-4">
                          <div className="font-semibold text-gray-900">
                            {n.org_name || '—'}
                          </div>
                          <div className="mt-1 text-xs text-gray-500">
                            {n.full_name}
                            {n.phone ? ` · ${n.phone}` : ''}
                          </div>
                        </td>

                        <td className="px-5 py-4 text-gray-600">
                          {n.city || '—'}
                        </td>

                        <td className="px-5 py-4 font-medium tabular-nums">
                          {n.daily_capacity}/day
                        </td>

                        <td className="px-5 py-4 text-gray-500">
                          {formatDateTime(n.created_at)}
                        </td>

                        <td className="px-5 py-4">
                          <span
                            className={cn(
                              'inline-flex rounded-full px-3 py-1 text-xs font-semibold',
                              n.verified
                                ? 'bg-emerald-50 text-emerald-700'
                                : 'bg-amber-50 text-amber-800'
                            )}
                          >
                            {n.verified ? 'Verified' : 'Pending'}
                          </span>
                        </td>

                        <td className="px-5 py-4">
                          <ActionButton
                            action={setNgoVerified}
                            id={n.id}
                            extra={{
                              verified: n.verified ? 'false' : 'true',
                            }}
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

        {/* DONATION MANAGEMENT */}
        {tab === 'donations' && (
          <section className="space-y-5">
            <div>
              <h2 className="text-xl font-bold text-gray-900">
                Donation Management
              </h2>
              <p className="mt-1 text-sm text-gray-500">
                Monitor food listings and their current status.
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              {[undefined, ...(Object.keys(STATUS_LABELS) as DonationStatus[])].map((s) => (
                <Link
                  key={s ?? 'all'}
                  href={
                    s
                      ? `/admin?tab=donations&status=${s}`
                      : '/admin?tab=donations'
                  }
                  aria-current={statusFilter === s ? 'page' : undefined}
                  className={cn(
                    'rounded-full border px-4 py-2 text-xs font-semibold transition',
                    statusFilter === s
                      ? 'border-emerald-700 bg-emerald-700 text-white'
                      : 'border-gray-200 bg-white text-gray-600 hover:bg-green-50'
                  )}
                >
                  {s ? STATUS_LABELS[s] : 'All Donations'}
                </Link>
              ))}
            </div>

            {donations.length === 0 ? (
              <EmptyState title="No donations match this filter" />
            ) : (
              <div className="overflow-x-auto rounded-2xl border border-gray-100 bg-white shadow-sm">
                <table className="w-full text-left text-sm">
                  <thead className="bg-gray-50 text-xs uppercase tracking-wide text-gray-500">
                    <tr>
                      <th className="px-5 py-4">Food</th>
                      <th className="px-5 py-4">Donor</th>
    