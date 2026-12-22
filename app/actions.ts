'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { z } from 'zod'
import { createClient } from '@/lib/supabase/server'

export type ActionState = { error?: string; ok?: boolean } | null

const RPC_ERRORS: Record<string, string> = {
  NOT_VERIFIED_NGO: 'Your NGO must be verified by an admin before accepting donations.',
  DONATION_UNAVAILABLE: 'This donation was already accepted or has expired.',
  INVALID_TRANSITION: 'This action is not allowed for the donation in its current state.',
  VALIDATION_ERROR: 'Please enter a valid number.',
  FORBIDDEN: 'You do not have permission to do that.',
  NOT_FOUND: 'Not found.',
}

function friendly(message: string | undefined) {
  if (!message) return 'Something went wrong. Please try again.'
  const key = Object.keys(RPC_ERRORS).find((k) => message.includes(k))
  return key ? RPC_ERRORS[key] : 'Something went wrong. Please try again.'
}

const uuid = z.string().uuid()

function revalidateApp() {
  revalidatePath('/', 'layout')
}

const donationSchema = z
  .object({
    food_name: z.string().trim().min(1, 'Food name is required').max(120),
    description: z.string().trim().max(1000).optional(),
    category: z.enum(['cooked_meal', 'bakery', 'raw_produce', 'packaged', 'dairy', 'beverages', 'other']),
    is_veg: z.enum(['true', 'false']).transform((v) => v === 'true'),
    quantity: z.coerce.number().positive('Quantity must be greater than 0').max(100000),
    unit: z.enum(['meals', 'kg', 'packets', 'litres']),
    prepared_at: z.string().min(1, 'Prepared time is required'),
    safe_until: z.string().min(1, 'Safe-until time is required'),
    tz_offset: z.coerce.number().int().min(-840).max(840),
    handling_notes: z.string().trim().max(500).optional(),
    pickup_address: z.string().trim().min(1, 'Pickup address is required').max(300),
    city: z.string().trim().min(1, 'City is required').max(80),
    safety_declared: z.literal('on', { message: 'You must confirm the food is safe to eat' }),
  })

// datetime-local values have no zone; convert using the browser's offset.
function localToIso(value: string, tzOffsetMinutes: number) {
  const asUtc = new Date(`${value}:00Z`).getTime()
  if (Number.isNaN(asUtc)) return null
  return new Date(asUtc + tzOffsetMinutes * 60000).toISOString()
}

export async function createDonation(_: ActionState, formData: FormData): Promise<ActionState> {
  const parsed = donationSchema.safeParse(Object.fromEntries(formData))
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? 'Invalid input' }
  const d = parsed.data

  const prepared = localToIso(d.prepared_at, d.tz_offset)
  const safeUntil = localToIso(d.safe_until, d.tz_offset)
  if (!prepared || !safeUntil) return { error: 'Please enter valid dates' }
  if (new Date(safeUntil) <= new Date(prepared)) return { error: 'Safe-until must be after the prepared time' }
  if (new Date(safeUntil).getTime() <= Date.now() + 15 * 60000)
    return { error: 'Safe-until must be at least 15 minutes from now' }
  if (new Date(prepared).getTime() > Date.now() + 5 * 60000) return { error: 'Prepared time cannot be in the future' }

  const supabase = await createClient()
  const { error } = await supabase.from('food_donations').insert({
    food_name: d.food_name,
    description: d.description || null,
    category: d.category,
    is_veg: d.is_veg,
    quantity: d.quantity,
    unit: d.unit,
    prepared_at: prepared,
    safe_until: safeUntil,
    handling_notes: d.handling_notes || null,
    pickup_address: d.pickup_address,
    city: d.city,
    safety_declared: true,
  })
  if (error) {
    console.error('[createDonation]', error.message)
    return { error: 'Could not create the donation. Only donor accounts can post food.' }
  }

  revalidateApp()
  redirect('/donor?created=1')
}

async function callRpc(fn: string, args: Record<string, unknown>): Promise<ActionState> {
  const supabase = await createClient()
  const { error } = await supabase.rpc(fn, args)
  if (error) return { error: friendly(error.message) }
  revalidateApp()
  return { ok: true }
}

function idFrom(formData: FormData) {
  const parsed = uuid.safeParse(formData.get('id'))
  return parsed.success ? parsed.data : null
}

export async function acceptDonation(_: ActionState, formData: FormData) {
  const id = idFrom(formData)
  if (!id) return { error: 'Invalid donation' }
  return callRpc('accept_donation', { p_donation: id })
}

export async function releaseDonation(_: ActionState, formData: FormData) {
  const id = idFrom(formData)
  if (!id) return { error: 'Invalid donation' }
  return callRpc('release_donation', { p_donation: id })
}

export async function markPickedUp(_: ActionState, formData: FormData) {
  const id = idFrom(formData)
  if (!id) return { error: 'Invalid donation' }
  return callRpc('mark_picked_up', { p_donation: id })
}

export async function markCompleted(_: ActionState, formData: FormData) {
  const id = idFrom(formData)
  const people = z.coerce.number().int().min(0).max(1000000).safeParse(formData.get('people_served'))
  if (!id) return { error: 'Invalid donation' }
  if (!people.success) return { error: 'Enter how many people were served' }
  return callRpc('mark_completed', { p_donation: id, p_people_served: people.data })
}

export async function cancelDonation(_: ActionState, formData: FormData) {
  const id = idFrom(formData)
  if (!id) return { error: 'Invalid donation' }
  return callRpc('cancel_donation', { p_donation: id })
}

export async function setNgoVerified(_: ActionState, formData: FormData) {
  const id = idFrom(formData)
  if (!id) return { error: 'Invalid NGO' }
  return callRpc('admin_set_ngo_verified', { p_ngo: id, p_verified: formData.get('verified') === 'true' })
}

export async function markAllNotificationsRead() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return
  await supabase.from('notifications').update({ is_read: true }).eq('user_id', user.id).eq('is_read', false)
  revalidateApp()
}

const profileSchema = z.object({
  full_name: z.string().trim().min(1, 'Name is required').max(120),
  org_name: z.string().trim().min(1, 'Organisation name is required').max(120),
  phone: z.string().trim().max(20).optional(),
  city: z.string().trim().min(1, 'City is required').max(80),
  address: z.string().trim().max(300).optional(),
  daily_capacity: z.coerce.number().int().min(1).max(100000).optional(),
  accepts_non_veg: z.string().optional(),
})

export async function updateProfile(_: ActionState, formData: FormData): Promise<ActionState> {
  const parsed = profileSchema.safeParse(Object.fromEntries(formData))
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? 'Invalid input' }
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return { error: 'Please sign in again' }

  const p = parsed.data
  const update: Record<string, unknown> = {
    full_name: p.full_name,
    org_name: p.org_name,
    phone: p.phone || null,
    city: p.city,
    address: p.address || null,
  }
  if (p.daily_capacity !== undefined) {
    update.daily_capacity = p.daily_capacity
    update.accepts_non_veg = p.accepts_non_veg === 'on'
  }
  const { error } = await supabase.from('profiles').update(update).eq('id', user.id)
  if (error) return { error: 'Could not save your profile' }
  revalidateApp()
  return { ok: true }
}

export async function signOut() {
  const supabase = await createClient()
  await supabase.auth.signOut()
  redirect('/')
}
