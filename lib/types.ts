export type UserRole = 'donor' | 'ngo' | 'admin'

export type FoodCategory =
  | 'cooked_meal'
  | 'bakery'
  | 'raw_produce'
  | 'packaged'
  | 'dairy'
  | 'beverages'
  | 'other'

export type QuantityUnit = 'meals' | 'kg' | 'packets' | 'litres'

export type DonationStatus =
  | 'available'
  | 'accepted'
  | 'picked_up'
  | 'completed'
  | 'expired'
  | 'cancelled'

export type Profile = {
  id: string
  role: UserRole
  full_name: string
  org_name: string
  phone: string | null
  city: string
  address: string | null
  daily_capacity: number
  accepts_non_veg: boolean
  verified: boolean
  created_at: string
}

export type Donation = {
  id: string
  donor_id: string
  food_name: string
  description: string | null
  category: FoodCategory
  is_veg: boolean
  quantity: number
  unit: QuantityUnit
  prepared_at: string
  safe_until: string
  handling_notes: string | null
  pickup_address: string
  city: string
  safety_declared: boolean
  status: DonationStatus
  accepted_by: string | null
  accepted_at: string | null
  picked_up_at: string | null
  completed_at: string | null
  people_served: number | null
  created_at: string
}

export type DonationWithParties = Donation & {
  donor?: Pick<Profile, 'org_name' | 'full_name' | 'phone'> | null
  ngo?: Pick<Profile, 'org_name' | 'full_name' | 'phone'> | null
}

export type Notification = {
  id: string
  user_id: string
  donation_id: string | null
  type: string
  message: string
  is_read: boolean
  created_at: string
}

export const CATEGORY_LABELS: Record<FoodCategory, string> = {
  cooked_meal: 'Cooked meal',
  bakery: 'Bakery',
  raw_produce: 'Raw produce',
  packaged: 'Packaged',
  dairy: 'Dairy',
  beverages: 'Beverages',
  other: 'Other',
}

export const UNIT_LABELS: Record<QuantityUnit, string> = {
  meals: 'meals',
  kg: 'kg',
  packets: 'packets',
  litres: 'litres',
}

export const STATUS_LABELS: Record<DonationStatus, string> = {
  available: 'Available',
  accepted: 'Accepted',
  picked_up: 'Picked up',
  completed: 'Completed',
  expired: 'Expired',
  cancelled: 'Cancelled',
}

export const DONATION_COLUMNS =
  'id, donor_id, food_name, description, category, is_veg, quantity, unit, prepared_at, safe_until, handling_notes, pickup_address, city, safety_declared, status, accepted_by, accepted_at, picked_up_at, completed_at, people_served, created_at'

export const DONATION_WITH_PARTIES = `${DONATION_COLUMNS}, donor:profiles!food_donations_donor_id_fkey(org_name, full_name, phone), ngo:profiles!food_donations_accepted_by_fkey(org_name, full_name, phone)`

export const PROFILE_COLUMNS =
  'id, role, full_name, org_name, phone, city, address, daily_capacity, accepts_non_veg, verified, created_at'
