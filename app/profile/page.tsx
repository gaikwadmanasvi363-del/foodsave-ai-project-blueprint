import { redirect } from 'next/navigation'
import { AppShell } from '@/components/app-shell'
import { ProfileForm } from '@/components/profile-form'
import { getCurrentUser } from '@/lib/session'

export const metadata = { title: 'Profile — FoodSave AI' }

export default async function ProfilePage() {
  const { user, profile } = await getCurrentUser()
  if (!user) redirect('/auth/login')
  if (!profile) redirect('/auth/error?reason=profile')

  return (
    <AppShell profile={profile} title="Your profile" description={user.email ?? undefined}>
      <ProfileForm profile={profile} />
    </AppShell>
  )
}
