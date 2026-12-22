import { AppHeader } from './app-header'
import type { Profile } from '@/lib/types'

export function AppShell({
  profile,
  title,
  description,
  action,
  children,
}: {
  profile: Profile
  title: string
  description?: string
  action?: React.ReactNode
  children: React.ReactNode
}) {
  return (
    <div className="min-h-dvh">
      <AppHeader profile={profile} />
      <main className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="flex flex-col gap-1">
            <h1 className="text-3xl font-bold text-balance">{title}</h1>
            {description && <p className="text-sm leading-relaxed text-muted-foreground">{description}</p>}
          </div>
          {action}
        </div>
        {children}
      </main>
    </div>
  )
}
