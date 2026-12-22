import Link from 'next/link'
import { AuthFrame } from '@/components/auth-frame'

export default async function AuthErrorPage({ searchParams }: { searchParams: Promise<{ reason?: string }> }) {
  const { reason } = await searchParams
  return (
    <AuthFrame title="Something went wrong">
      <p className="text-sm leading-relaxed text-muted-foreground">
        {reason === 'profile'
          ? 'Your account has no profile yet. Please sign out and create a new account.'
          : 'The link may have expired or was already used. Please try signing in again.'}
      </p>
      <Link href="/auth/login" className="text-sm font-medium text-primary underline-offset-4 hover:underline">
        Back to sign in
      </Link>
    </AuthFrame>
  )
}
