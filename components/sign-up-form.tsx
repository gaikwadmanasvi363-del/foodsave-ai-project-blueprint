'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { HandHeart, Store } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { createClient } from '@/lib/supabase/client'
import { fieldClass } from '@/lib/form-styles'
import { cn } from '@/lib/utils'

type Role = 'donor' | 'ngo'

function signUpErrorMessage(error: { message: string; status?: number; code?: string }) {
  if (error.code === 'weak_password' || /password/i.test(error.message))
    return 'Please choose a stronger password (at least 8 characters).'
  if (error.status === 429 || error.code === 'over_email_send_rate_limit')
    return 'Too many sign-up attempts. Please wait a few minutes and try again.'
  if (error.code === 'email_address_invalid') return 'Please use a real email address.'
  return 'We could not create your account. Please try again.'
}

export function SignUpForm({ initialRole }: { initialRole: Role }) {
  const router = useRouter()
  const [role, setRole] = useState<Role>(initialRole)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = new FormData(e.currentTarget)
    const password = String(form.get('password'))
    if (password.length < 8) {
      setError('Password must be at least 8 characters.')
      return
    }
    setLoading(true)
    setError(null)
    const supabase = createClient()
    const { error } = await supabase.auth.signUp({
      email: String(form.get('email')),
      password,
      options: {
        emailRedirectTo:
          process.env.NEXT_PUBLIC_DEV_SUPABASE_REDIRECT_URL ?? `${window.location.origin}/auth/callback`,
        data: {
          role,
          full_name: String(form.get('full_name') ?? ''),
          org_name: String(form.get('org_name') ?? ''),
          phone: String(form.get('phone') ?? ''),
          city: String(form.get('city') ?? ''),
          address: String(form.get('address') ?? ''),
          ...(role === 'ngo'
            ? {
                daily_capacity: String(form.get('daily_capacity') ?? '50'),
                accepts_non_veg: form.get('accepts_non_veg') === 'on' ? 'true' : 'false',
              }
            : {}),
        },
      },
    })
    if (error) {
      setError(signUpErrorMessage(error))
      setLoading(false)
      return
    }
    router.push('/auth/sign-up-success')
  }

  const roles: { value: Role; label: string; hint: string; icon: typeof Store }[] = [
    { value: 'donor', label: 'I have surplus food', hint: 'Restaurant, hotel, hostel, event', icon: Store },
    { value: 'ngo', label: 'I distribute food', hint: 'NGO, shelter, community kitchen', icon: HandHeart },
  ]

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-5">
      <fieldset className="flex flex-col gap-2">
        <legend className="mb-2 text-sm font-medium">Account type</legend>
        <div className="grid gap-2 sm:grid-cols-2">
          {roles.map((r) => (
            <label
              key={r.value}
              className={cn(
                'flex cursor-pointer items-start gap-3 rounded-xl border p-3 transition-colors has-[:focus-visible]:ring-3 has-[:focus-visible]:ring-ring/50',
                role === r.value ? 'border-primary bg-primary/5' : 'hover:bg-muted',
              )}
            >
              <input
                type="radio"
                name="role"
                value={r.value}
                checked={role === r.value}
                onChange={() => setRole(r.value)}
                className="sr-only"
              />
              <r.icon className="mt-0.5 size-5 shrink-0 text-primary" aria-hidden="true" />
              <span className="flex flex-col">
                <span className="text-sm font-semibold">{r.label}</span>
                <span className="text-xs text-muted-foreground">{r.hint}</span>
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className={fieldClass}>
          <Label htmlFor="full_name">Your name</Label>
          <Input id="full_name" name="full_name" autoComplete="name" required maxLength={120} />
        </div>
        <div className={fieldClass}>
          <Label htmlFor="org_name">{role === 'ngo' ? 'NGO name' : 'Business name'}</Label>
          <Input id="org_name" name="org_name" autoComplete="organization" required maxLength={120} />
        </div>
        <div className={fieldClass}>
          <Label htmlFor="phone">Phone</Label>
          <Input id="phone" name="phone" type="tel" autoComplete="tel" maxLength={20} />
        </div>
        <div className={fieldClass}>
          <Label htmlFor="city">City</Label>
          <Input id="city" name="city" autoComplete="address-level2" required maxLength={80} placeholder="Pune" />
        </div>
        <div className={cn(fieldClass, 'sm:col-span-2')}>
          <Label htmlFor="address">Address</Label>
          <Input id="address" name="address" autoComplete="street-address" maxLength={300} />
        </div>
        {role === 'ngo' && (
          <>
            <div className={fieldClass}>
              <Label htmlFor="daily_capacity">Meals you can handle per day</Label>
              <Input id="daily_capacity" name="daily_capacity" type="number" min={1} max={99999} defaultValue={50} required />
            </div>
            <label className="flex items-center gap-2 self-end pb-2 text-sm">
              <input type="checkbox" name="accepts_non_veg" defaultChecked className="size-4 accent-primary" />
              We accept non-veg food
            </label>
          </>
        )}
        <div className={fieldClass}>
          <Label htmlFor="email">Email</Label>
          <Input id="email" name="email" type="email" autoComplete="email" required />
        </div>
        <div className={fieldClass}>
          <Label htmlFor="password">Password</Label>
          <Input id="password" name="password" type="password" autoComplete="new-password" required minLength={8} />
        </div>
      </div>

      {role === 'ngo' && (
        <p className="rounded-lg bg-secondary px-3 py-2 text-xs leading-relaxed text-secondary-foreground">
          NGO accounts are reviewed by an admin before they can accept donations.
        </p>
      )}
      {error && (
        <p className="text-sm text-destructive" role="alert">
          {error}
        </p>
      )}
      <Button type="submit" size="lg" className="h-10" disabled={loading}>
        {loading ? 'Creating account...' : 'Create account'}
      </Button>
      <p className="text-center text-sm text-muted-foreground">
        Already have an account?{' '}
        <Link href="/auth/login" className="font-medium text-primary underline-offset-4 hover:underline">
          Sign in
        </Link>
      </p>
    </form>
  )
}
