import { createServerSupabaseClient, createServiceSupabaseClient } from './server'
import { createClient } from './client'
import type { Database } from './types'
import { currentUser } from '@clerk/nextjs/server'

type Profile = Database['public']['Tables']['profiles']['Row']
type ProfileInsert = Database['public']['Tables']['profiles']['Insert']
type ProfileUpdate = Database['public']['Tables']['profiles']['Update']

// Sync Clerk user with Supabase profile
export async function syncUserProfile(clerkUserId: string, email: string, fullName?: string | null) {
  const supabase = await createServiceSupabaseClient()
  
  // Check if profile exists
  const { data: existingProfile } = await supabase
    .from('profiles')
    .select('id')
    .eq('user_id', clerkUserId)
    .single()

  if (existingProfile) {
    // Update existing profile
    const { data, error } = await supabase
      .from('profiles')
      .update({
        email,
        full_name: fullName,
        updated_at: new Date().toISOString()
      })
      .eq('user_id', clerkUserId)
      .select()
      .single()

    if (error) {
      console.error('Error updating profile:', error)
      throw error
    }

    return data
  } else {
    // Create new profile
    const { data, error } = await supabase
      .from('profiles')
      .insert({
        user_id: clerkUserId,
        email,
        full_name: fullName
      })
      .select()
      .single()

    if (error) {
      console.error('Error creating profile:', error)
      throw error
    }

    return data
  }
}

export async function getProfile(userId: string) {
  const supabase = createClient()
  
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('user_id', userId)
    .single()

  if (error) {
    console.error('Error fetching profile:', error)
    return null
  }

  return data
}

export async function getProfileById(id: string) {
  const supabase = createClient()
  
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', id)
    .single()

  if (error) {
    console.error('Error fetching profile by ID:', error)
    return null
  }

  return data
}

export async function updateProfile(userId: string, updates: Partial<ProfileUpdate>) {
  const supabase = await createServerSupabaseClient()
  
  const { data, error } = await supabase
    .from('profiles')
    .update(updates)
    .eq('user_id', userId)
    .select()
    .single()

  if (error) {
    console.error('Error updating profile:', error)
    throw new Error('Failed to update profile')
  }

  return data
}

export async function becomeProvider(userId: string) {
  const supabase = await createServerSupabaseClient()
  
  const { data, error } = await supabase
    .from('profiles')
    .update({
      is_provider: true,
      provider_status: 'pending'
    })
    .eq('user_id', userId)
    .select()
    .single()

  if (error) {
    console.error('Error updating provider status:', error)
    throw new Error('Failed to become provider')
  }

  return data
}

export async function updateProviderStatus(userId: string, status: 'pending' | 'active' | 'suspended') {
  const supabase = await createServiceSupabaseClient()
  
  const { data, error } = await supabase
    .from('profiles')
    .update({ provider_status: status })
    .eq('user_id', userId)
    .select()
    .single()

  if (error) {
    console.error('Error updating provider status:', error)
    throw new Error('Failed to update provider status')
  }

  return data
}

export async function updateStripeCustomerId(userId: string, stripeCustomerId: string) {
  const supabase = await createServiceSupabaseClient()
  
  const { data, error } = await supabase
    .from('profiles')
    .update({ stripe_customer_id: stripeCustomerId })
    .eq('user_id', userId)
    .select()
    .single()

  if (error) {
    console.error('Error updating Stripe customer ID:', error)
    throw new Error('Failed to update Stripe customer ID')
  }

  return data
}

export async function updateStripeConnectId(userId: string, stripeConnectId: string) {
  const supabase = await createServiceSupabaseClient()
  
  const { data, error } = await supabase
    .from('profiles')
    .update({ 
      stripe_connect_id: stripeConnectId,
      provider_status: 'active' // Activate provider when Stripe account is connected
    })
    .eq('user_id', userId)
    .select()
    .single()

  if (error) {
    console.error('Error updating Stripe Connect ID:', error)
    throw new Error('Failed to update Stripe Connect ID')
  }

  return data
}

export async function getProviders(filters?: {
  category?: string
  location?: string
  limit?: number
}) {
  const supabase = createClient()
  
  let query = supabase
    .from('profiles')
    .select(`
      *,
      services(count)
    `)
    .eq('is_provider', true)
    .eq('provider_status', 'active')

  if (filters?.limit) {
    query = query.limit(filters.limit)
  }

  const { data, error } = await query

  if (error) {
    console.error('Error fetching providers:', error)
    return []
  }

  return data || []
}

export async function getProviderStats(userId: string) {
  const supabase = createClient()
  
  // Get profile
  const { data: profile } = await supabase
    .from('profiles')
    .select('id')
    .eq('user_id', userId)
    .single()

  if (!profile) return null

  // Get stats
  const [services, bookings, reviews] = await Promise.all([
    supabase
      .from('services')
      .select('id')
      .eq('provider_id', profile.id)
      .eq('is_active', true),
    supabase
      .from('bookings')
      .select('status, provider_earnings')
      .eq('provider_id', profile.id),
    supabase
      .from('reviews')
      .select('rating')
      .eq('provider_id', profile.id)
  ])

  const totalServices = services.data?.length || 0
  const totalBookings = bookings.data?.length || 0
  const completedBookings = bookings.data?.filter(b => b.status === 'completed').length || 0
  const totalEarnings = bookings.data?.reduce((sum, b) => {
    if (b.status === 'completed') {
      return sum + (b.provider_earnings || 0)
    }
    return sum
  }, 0) || 0
  
  const ratings = reviews.data?.map(r => r.rating) || []
  const averageRating = ratings.length > 0 
    ? ratings.reduce((sum, r) => sum + r, 0) / ratings.length 
    : 0

  return {
    totalServices,
    totalBookings,
    completedBookings,
    totalEarnings,
    averageRating,
    totalReviews: ratings.length
  }
}

// Middleware to ensure user profile exists
export async function ensureUserProfile() {
  const user = await currentUser()
  
  if (!user) return null

  const profile = await syncUserProfile(
    user.id,
    user.emailAddresses[0]?.emailAddress || '',
    user.fullName
  )

  return profile
}