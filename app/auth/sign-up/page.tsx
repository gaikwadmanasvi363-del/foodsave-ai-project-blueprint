import { AuthFrame } from '@/components/auth-frame'
import { SignUpForm } from '@/components/sign-up-form'

export const metadata = { title: 'Create account — FoodSave AI' }

export default async function SignUpPage({ searchParams }: { searchParams: Promise<{ role?: string }> }) {
  const { role } = await searchParams
  return (
    <AuthFrame
      wide
      title="Join FoodSave AI"
      description="Donors post surplus food in under a minute. NGOs get ranked, nearby pickups."
    >
      <SignUpForm initialRole={role === 'ngo' ? 'ngo' : 'donor'} />
    </AuthFrame>
  )
}
