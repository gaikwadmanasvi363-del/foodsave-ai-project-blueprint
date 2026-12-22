'use client'

import { useActionState } from 'react'
import { updateProfile } from '@/app/actions'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { fieldClass } from '@/lib/form-styles'
import type { Profile } from '@/lib/types'
import { cn } from '@/lib/utils'

export function ProfileForm({ profile }: { profile: Profile }) {
  const [state, formAction, pending] = useActionState(updateProfile, null)
  const isNgo = profile.role === 'ngo'

  return (
    <form action={formAction} className="flex max-w-2xl flex-col gap-5 rounded-2xl border bg-card p-6">
      <div className="grid gap-4 sm:grid-cols-2">
        <div className={fieldClass}>
          <Label htmlFor="full_name">Your name</Label>
          <Input id="full_name" name="full_name" defaultValue={profile.full_name} required maxLength={120} />
        </div>
        <div className={fieldClass}>
          <Label htmlFor="org_name">Organisation</Label>
          <Input id="org_name" name="org_name" defaultValue={profile.org_name} required maxLength={120} />
        </div>
        <div className={fieldClass}>
          <Label htmlFor="phone">Phone</Label>
          <Input id="phone" name="phone" type="tel" defaultValue={profile.phone ?? ''} maxLength={20} />
        </div>
        <div className={fieldClass}>
          <Label htmlFor="city">City</Label>
          <Input id="city" name="city" defaultValue={profile.city} required maxLength={80} />
        </div>
        <div className={cn(fieldClass, 'sm:col-span-2')}>
          <Label htmlFor="address">Address</Label>
          <Input id="address" name="address" defaultValue={profile.address ?? ''} maxLength={300} />
        </div>
        {isNgo && (
          <>
            <div className={fieldClass}>
              <Label htmlFor="daily_capacity">Meals per day</Label>
              <Input
                id="daily_capacity"
                name="daily_capacity"
                type="number"
                min={1}
                max={100000}
                defaultValue={profile.daily_capacity}
                required
              />
            </div>
            <label className="flex items-center gap-2 self-end pb-2 text-sm">
              <input
                type="checkbox"
                name="accepts_non_veg"
                defaultChecked={profile.accepts_non_veg}
                className="size-4 accent-primary"
              />
              We accept non-veg food
            </label>
          </>
        )}
      </div>
      {state?.error && (
        <p className="text-sm text-destructive" role="alert">
          {state.error}
        </p>
      )}
      {state?.ok && (
        <p className="text-sm text-primary" role="status">
          Profile saved.
        </p>
      )}
      <Button type="submit" size="lg" className="h-10 w-fit px-5" disabled={pending}>
        {pending ? 'Saving...' : 'Save changes'}
      </Button>
    </form>
  )
}
