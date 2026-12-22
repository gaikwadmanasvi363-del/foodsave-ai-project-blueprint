import { AppShell } from '@/components/app-shell'
import { DonationForm } from '@/components/donation-form'
import { requireRole } from '@/lib/session'

export const metadata = { title: 'Post surplus food — FoodSave AI' }

export default async function NewDonationPage() {
  const { profile } = await requireRole('donor')
  return (
    <AppShell
      profile={profile}
      title="Post surplus food"
      description="Be honest about the safe-until time. Listings disappear automatically when it passes."
    >
      <DonationForm defaultAddress={profile.address ?? ''} defaultCity={profile.city} />
    </AppShell>
  )
}
