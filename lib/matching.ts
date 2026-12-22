import type { Donation, Profile } from './types'

export type ScoredDonation<T extends Donation = Donation> = T & {
  match_score: number
  match_reason: string
}

const HOUR = 60 * 60 * 1000

function clamp(n: number, min = 0, max = 1) {
  return Math.min(max, Math.max(min, n))
}

/**
 * Explainable rule-based ranking: urgency (45%), same city (35%), capacity fit (20%).
 * Non-veg food is excluded for NGOs that only accept vegetarian food.
 */
export function scoreDonation<T extends Donation>(
  donation: T,
  ngo: Pick<Profile, 'city' | 'daily_capacity' | 'accepts_non_veg'>,
  now: number,
): ScoredDonation<T> | null {
  if (!donation.is_veg && !ngo.accepts_non_veg) return null

  const hoursLeft = (new Date(donation.safe_until).getTime() - now) / HOUR
  if (hoursLeft <= 0) return null

  const urgency = clamp(1 - hoursLeft / 12)
  const sameCity =
    donation.city.trim().toLowerCase() === ngo.city.trim().toLowerCase() && ngo.city.trim() !== ''
  const cityScore = sameCity ? 1 : 0.2
  const qty = Number(donation.quantity)
  const capacityFit = donation.unit === 'meals' ? (qty <= ngo.daily_capacity ? 1 : ngo.daily_capacity / qty) : 0.8

  const score = 0.45 * urgency + 0.35 * cityScore + 0.2 * capacityFit

  const reasons: string[] = []
  if (hoursLeft < 2) reasons.push('expires very soon')
  else if (hoursLeft < 5) reasons.push(`expires in ${Math.round(hoursLeft)}h`)
  if (sameCity) reasons.push(`in ${donation.city}`)
  else reasons.push(`in ${donation.city} (another city)`)
  if (donation.unit === 'meals') {
    reasons.push(qty <= ngo.daily_capacity ? 'fits your daily capacity' : 'larger than your daily capacity')
  }

  return {
    ...donation,
    match_score: Math.round(score * 100) / 100,
    match_reason: reasons.join(' · '),
  }
}
