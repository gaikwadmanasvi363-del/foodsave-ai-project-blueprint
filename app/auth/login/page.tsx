import { AuthFrame } from '@/components/auth-frame'
import { LoginForm } from '@/components/login-form'

export const metadata = { title: 'Sign in — FoodSave AI' }

export default function LoginPage() {
  return (
    <AuthFrame title="Welcome back" description="Sign in to post surplus food or pick up donations.">
      <LoginForm />
    </AuthFrame>
  )
}
