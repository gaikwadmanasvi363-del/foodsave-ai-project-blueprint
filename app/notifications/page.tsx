import { redirect } from 'next/navigation'
import { markAllNotificationsRead } from '@/app/actions'
import { AppShell } from '@/components/app-shell'
import { EmptyState } from '@/components/stat'
import { Button } from '@/components/ui/button'
import { formatDateTime } from '@/lib/format'
import { getCurrentUser } from '@/lib/session'
import type { Notification } from '@/lib/types'
import { cn } from '@/lib/utils'

export const metadata = { title: 'Notifications — FoodSave AI' }

export default async function NotificationsPage() {
  const { supabase, user, profile } = await getCurrentUser()
  if (!user) redirect('/auth/login')
  if (!profile) redirect('/auth/error?reason=profile')

  const { data } = await supabase
    .from('notifications')
    .select('id, user_id, donation_id, type, message, is_read, created_at')
    .eq('user_id', user.id)
    .order('created_at', { ascending: false })
    .limit(100)
    .returns<Notification[]>()
  const items = data ?? []
  const unread = items.filter((n) => !n.is_read).length

  return (
    <AppShell
      profile={profile}
      title="Notifications"
      description={unread ? `${unread} unread` : 'You are all caught up.'}
      action={
        unread > 0 && (
          <form action={markAllNotificationsRead}>
            <Button type="submit" variant="outline" size="lg">
              Mark all as read
            </Button>
          </form>
        )
      }
    >
      {items.length === 0 ? (
        <EmptyState title="No notifications yet">Updates about your donations and pickups will appear here.</EmptyState>
      ) : (
        <ul className="flex max-w-3xl flex-col divide-y overflow-hidden rounded-2xl border bg-card">
          {items.map((n) => (
            <li key={n.id} className={cn('flex items-start gap-3 px-5 py-4', !n.is_read && 'bg-primary/5')}>
              <span
                className={cn('mt-1.5 size-2 shrink-0 rounded-full', n.is_read ? 'bg-border' : 'bg-primary')}
                aria-hidden="true"
              />
              <div className="flex flex-col gap-0.5">
                <p className={cn('text-sm leading-relaxed', !n.is_read && 'font-medium')}>
                  {!n.is_read && <span className="sr-only">Unread: </span>}
                  {n.message}
                </p>
                <time dateTime={n.created_at} className="text-xs text-muted-foreground">
                  {formatDateTime(n.created_at)}
                </time>
              </div>
            </li>
          ))}
        </ul>
      )}
    </AppShell>
  )
}
