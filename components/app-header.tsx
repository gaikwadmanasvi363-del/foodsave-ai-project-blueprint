import Link from 'next/link'
import { Bell } from 'lucide-react'
import { signOut } from '@/app/actions'
import { Button } from '@/components/ui/button'
import { Logo } from './logo'
import type { Profile } from '@/lib/types'
import { createClient } from '@/lib/supabase/server'

const NAV: Record<Profile['role'], { href: string; label: string }[]> = {
  donor: [
    { href: '/donor', label: 'My donations' },
    { href: '/donor/new', label: 'Post food' },
  ],
  ngo: [
    { href: '/ngo', label: 'Available food' },
    { href: '/ngo?tab=pickups', label: 'My pickups' },
  ],
  admin: [
    { href: '/admin', label: 'Overview' },
    { href: '/admin?tab=ngos', label: 'NGOs' },
    { href: '/admin?tab=donations', label: 'Donations' },
  ],
}

export async function AppHeader({ profile }: { profile: Profile }) {
  const supabase = await createClient()
  const { count } = await supabase
    .from('notifications')
    .select('id', { count: 'exact', head: true })
    .eq('user_id', profile.id)
    .eq('is_read', false)

  return (
    <header className="border-b bg-card">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3">
        <div className="flex items-center gap-6">
          <Logo href="/dashboard" />
          <nav aria-label="Main" className="hidden items-center gap-1 md:flex">
            {NAV[profile.role].map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="rounded-lg px-3 py-1.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
              >
                {item.label}
              </Link>
            ))}
          </nav>
        </div>
        <div className="flex items-center gap-2">
          <Link
            href="/notifications"
            className="relative inline-flex size-9 items-center justify-center rounded-lg hover:bg-muted"
            aria-label={count ? `Notifications, ${count} unread` : 'Notifications'}
          >
            <Bell className="size-5" aria-hidden="true" />
            {!!count && (
              <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-urgent px-1 font-mono text-[10px] font-bold text-urgent-foreground">
                {count > 9 ? '9+' : count}
              </span>
            )}
          </Link>
          <Link
            href="/profile"
            className="hidden max-w-40 truncate rounded-lg px-2 py-1.5 text-sm font-medium hover:bg-muted sm:block"
          >
            {profile.org_name || profile.full_name || 'Profile'}
          </Link>
          <form action={signOut}>
            <Button type="submit" variant="outline" size="lg">
              Sign out
            </Button>
          </form>
        </div>
        <nav aria-label="Main mobile" className="flex w-full gap-1 overflow-x-auto md:hidden">
          {NAV[profile.role].map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="shrink-0 rounded-lg bg-muted px-3 py-1.5 text-sm font-medium"
            >
              {item.label}
            </Link>
          ))}
          <Link href="/profile" className="shrink-0 rounded-lg bg-muted px-3 py-1.5 text-sm font-medium">
            Profile
          </Link>
        </nav>
      </div>
    </header>
  )
}
