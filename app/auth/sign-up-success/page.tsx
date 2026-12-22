import Link from 'next/link'
import { AuthFrame } from '@/components/auth-frame'

export default function SignUpSuccessPage() {
  return (
    <AuthFrame title="Check your email" description="We sent you a confirmation link.">
      <p className="text-sm leading-relaxed text-muted-foreground">
        Click the link in the email to activate your account, then sign in. It can take a minute to arrive.
      </p>
      <Link href="/auth/login" className="text-sm font-medium text-primary underline-offset-4 hover:underline">
        Go to sign in
      </Link>
    </AuthFrame>
  )
}
