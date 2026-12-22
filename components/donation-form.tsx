'use client'

import { useActionState, useState } from 'react'
import { createDonation } from '@/app/actions'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { fieldClass, selectClass } from '@/lib/form-styles'
import { CATEGORY_LABELS, UNIT_LABELS } from '@/lib/types'
import { cn } from '@/lib/utils'

function toLocalInput(date: Date) {
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`
}

const QUICK_WINDOWS = [2, 4, 6, 12]

export function DonationForm({ defaultAddress, defaultCity }: { defaultAddress: string; defaultCity: string }) {
  const [state, formAction, pending] = useActionState(createDonation, null)
  const [defaults] = useState(() => {
    const now = new Date()
    return {
      prepared: toLocalInput(new Date(now.getTime() - 30 * 60000)),
      safe: toLocalInput(new Date(now.getTime() + 4 * 3600000)),
      tzOffset: now.getTimezoneOffset(),
    }
  })
  const [safeUntil, setSafeUntil] = useState(defaults.safe)

  return (
    <form action={formAction} className="flex max-w-3xl flex-col gap-6 rounded-2xl border bg-card p-6">
      <input type="hidden" name="tz_offset" value={defaults.tzOffset} />

      <div className="grid gap-4 sm:grid-cols-2">
        <div className={cn(fieldClass, 'sm:col-span-2')}>
          <Label htmlFor="food_name">What food is it?</Label>
          <Input id="food_name" name="food_name" required maxLength={120} placeholder="Veg biryani, dal and rotis" />
        </div>
        <div className={fieldClass}>
          <Label htmlFor="category">Category</Label>
          <select id="category" name="category" required className={selectClass} defaultValue="cooked_meal">
            {Object.entries(CATEGORY_LABELS).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </div>
        <fieldset className={fieldClass}>
          <legend className="mb-1.5 text-sm font-medium">Type</legend>
          <div className="flex gap-4 pt-1.5 text-sm">
            <label className="flex items-center gap-2">
              <input type="radio" name="is_veg" value="true" defaultChecked className="size-4 accent-primary" />
              Vegetarian
            </label>
            <label className="flex items-center gap-2">
              <input type="radio" name="is_veg" value="false" className="size-4 accent-primary" />
              Non-veg
            </label>
          </div>
        </fieldset>
        <div className={fieldClass}>
          <Label htmlFor="quantity">Quantity</Label>
          <Input id="quantity" name="quantity" type="number" min={0.1} max={100000} step="any" required defaultValue={20} />
        </div>
        <div className={fieldClass}>
          <Label htmlFor="unit">Unit</Label>
          <select id="unit" name="unit" required className={selectClass} defaultValue="meals">
            {Object.entries(UNIT_LABELS).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </div>
        <div className={fieldClass}>
          <Label htmlFor="prepared_at">Prepared at</Label>
          <Input id="prepared_at" name="prepared_at" type="datetime-local" required defaultValue={defaults.prepared} />
        </div>
        <div className={fieldClass}>
          <Label htmlFor="safe_until">Safe to eat until</Label>
          <Input
            id="safe_until"
            name="safe_until"
            type="datetime-local"
            required
            value={safeUntil}
            onChange={(e) => setSafeUntil(e.target.value)}
          />
          <div className="flex flex-wrap gap-1.5" aria-label="Quick safe-until presets">
            {QUICK_WINDOWS.map((h) => (
              <button
                key={h}
                type="button"
                onClick={() => setSafeUntil(toLocalInput(new Date(Date.now() + h * 3600000)))}
                className="rounded-md bg-muted px-2 py-1 text-xs font-medium hover:bg-secondary"
              >
                +{h}h
              </button>
            ))}
          </div>
        </div>
        <div className={cn(fieldClass, 'sm:col-span-2')}>
          <Label htmlFor="description">Description (optional)</Label>
          <Textarea id="description" name="description" maxLength={1000} rows={3} placeholder="Packed in 4 steel containers, still warm." />
        </div>
        <div className={cn(fieldClass, 'sm:col-span-2')}>
          <Label htmlFor="handling_notes">Handling notes (optional)</Label>
          <Input id="handling_notes" name="handling_notes" maxLength={500} placeholder="Keep refrigerated, contains nuts" />
        </div>
        <div className={fieldClass}>
          <Label htmlFor="pickup_address">Pickup address</Label>
          <Input id="pickup_address" name="pickup_address" required maxLength={300} defaultValue={defaultAddress} />
        </div>
        <div className={fieldClass}>
          <Label htmlFor="city">City</Label>
          <Input id="city" name="city" required maxLength={80} defaultValue={defaultCity} />
        </div>
      </div>

      <label className="flex items-start gap-3 rounded-xl bg-secondary p-4 text-sm leading-relaxed text-secondary-foreground">
        <input type="checkbox" name="safety_declared" required className="mt-1 size-4 shrink-0 accent-primary" />
        I confirm this food was prepared and stored hygienically and is safe to eat until the time above.
      </label>

      {state?.error && (
        <p className="text-sm text-destructive" role="alert">
          {state.error}
        </p>
      )}
      <Button type="submit" size="lg" className="h-11 w-full sm:w-fit sm:px-6" disabled={pending}>
        {pending ? 'Posting...' : 'Post donation'}
      </Button>
    </form>
  )
}
