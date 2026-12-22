import { redirect } from 'next/navigation'
import { createClient } from './supabase/server'
import { PROFILE_COLUMNS, type Profile, type UserRole } from './types'

export async function getCurrentUser() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return { supabase, user: null, profile: null }

  const { data: profile } = await supabase
    .from('profiles')
    .select(PROFILE_COLUMNS)
    .eq('id', user.id)
    .maybeSingle<Profile>()

  return { supabase, user, profile }
}

export async function requireRole(role: UserRole) {
  const ctx = await getCurrentUser()
  if (!ctx.user) redirect('/auth/login')
  if (!ctx.profile) redirect('/auth/error?reason=profile')
  if (ctx.profile.role !== role) redirect('/dashboard')
  return { supabase: ctx.supabase, user: ctx.user, profile: ctx.profile }
}

export function homeForRole(role: UserRole) {
  return role === 'admin' ? '/admin' : role === 'ngo' ? '/ngo' : '/donor'
}
