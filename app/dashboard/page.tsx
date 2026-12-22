import { redirect } from 'next/navigation'
import { getCurrentUser, homeForRole } from '@/lib/session'

export default async function DashboardPage() {
  const { user, profile } = await getCurrentUser()
  if (!user) redirect('/auth/login')
  if (!profile) redirect('/auth/error?reason=profile')
  redirect(homeForRole(profile.role))
}
