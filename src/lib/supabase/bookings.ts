import { createServerSupabaseClient } from './server'
import { createClient } from './client'
import type { Database } from './types'

type Booking = Database['public']['Tables']['bookings']['Row']
type BookingInsert = Database['public']['Tables']['bookings']['Insert']
type BookingUpdate = Database['public']['Tables']['bookings']['Update']

export async function createBooking(booking: BookingInsert) {
  const supabase = await createServerSupabaseClient()
  
  const { data, error } = await supabase
    .from('bookings')
    .insert(booking)
    .select()
    .single()

  if (error) {
    console.error('Error creating booking:', error)
    throw new Error('Failed to create booking')
  }

  return data
}

export async function updateBooking(id: string, updates: BookingUpdate) {
  const supabase = await createServerSupabaseClient()
  
  const { data, error } = await supabase
    .from('bookings')
    .update(updates)
    .eq('id', id)
    .select()
    .single()

  if (error) {
    console.error('Error updating booking:', error)
    throw new Error('Failed to update booking')
  }

  return data
}

export async function getBookingById(id: string) {
  const supabase = createClient()
  
  const { data, error } = await supabase
    .from('bookings')
    .select(`
      *,
      service:services(
        id,
        title,
        description,
        price,
        duration_minutes,
        location_type,
        location_details
      ),
      customer:profiles!bookings_customer_id_fkey(
        id,
        full_name,
        email,
        avatar_url
      ),
      provider:profiles!bookings_provider_id_fkey(
        id,
        full_name,
        email,
        avatar_url,
        stripe_connect_id
      )
    `)
    .eq('id', id)
    .single()

  if (error) {
    console.error('Error fetching booking:', error)
    return null
  }

  return data
}

export async function getUserBookings(userId: string, role: 'customer' | 'provider' = 'customer') {
  const supabase = createClient()
  
  // First get the profile ID from the user ID
  const { data: profile } = await supabase
    .from('profiles')
    .select('id')
    .eq('user_id', userId)
    .single()

  if (!profile) return []

  const column = role === 'customer' ? 'customer_id' : 'provider_id'
  
  const { data, error } = await supabase
    .from('bookings')
    .select(`
      *,
      service:services(
        id,
        title,
        description,
        price,
        duration_minutes,
        location_type,
        images
      ),
      customer:profiles!bookings_customer_id_fkey(
        id,
        full_name,
        email,
        avatar_url
      ),
      provider:profiles!bookings_provider_id_fkey(
        id,
        full_name,
        email,
        avatar_url
      )
    `)
    .eq(column, profile.id)
    .order('scheduled_date', { ascending: false })

  if (error) {
    console.error('Error fetching user bookings:', error)
    return []
  }

  return data || []
}

export async function getUpcomingBookings(userId: string, role: 'customer' | 'provider' = 'customer') {
  const supabase = createClient()
  
  // First get the profile ID from the user ID
  const { data: profile } = await supabase
    .from('profiles')
    .select('id')
    .eq('user_id', userId)
    .single()

  if (!profile) return []

  const column = role === 'customer' ? 'customer_id' : 'provider_id'
  const today = new Date().toISOString().split('T')[0]
  
  const { data, error } = await supabase
    .from('bookings')
    .select(`
      *,
      service:services(
        id,
        title,
        description,
        location_type,
        location_details
      ),
      customer:profiles!bookings_customer_id_fkey(
        full_name,
        email,
        avatar_url
      ),
      provider:profiles!bookings_provider_id_fkey(
        full_name,
        email,
        avatar_url
      )
    `)
    .eq(column, profile.id)
    .gte('scheduled_date', today)
    .in('status', ['confirmed', 'pending'])
    .order('scheduled_date', { ascending: true })
    .order('scheduled_time', { ascending: true })
    .limit(10)

  if (error) {
    console.error('Error fetching upcoming bookings:', error)
    return []
  }

  return data || []
}

export async function cancelBooking(id: string, reason?: string) {
  const supabase = await createServerSupabaseClient()
  
  const updates: BookingUpdate = {
    status: 'cancelled',
    cancellation_reason: reason
  }
  
  const { data, error } = await supabase
    .from('bookings')
    .update(updates)
    .eq('id', id)
    .select()
    .single()

  if (error) {
    console.error('Error cancelling booking:', error)
    throw new Error('Failed to cancel booking')
  }

  return data
}

export async function confirmBooking(id: string) {
  const supabase = await createServerSupabaseClient()
  
  const { data, error } = await supabase
    .from('bookings')
    .update({ status: 'confirmed' })
    .eq('id', id)
    .select()
    .single()

  if (error) {
    console.error('Error confirming booking:', error)
    throw new Error('Failed to confirm booking')
  }

  return data
}

export async function completeBooking(id: string) {
  const supabase = await createServerSupabaseClient()
  
  const { data, error } = await supabase
    .from('bookings')
    .update({ status: 'completed' })
    .eq('id', id)
    .select()
    .single()

  if (error) {
    console.error('Error completing booking:', error)
    throw new Error('Failed to complete booking')
  }

  return data
}

export async function updateBookingPaymentInfo(
  id: string,
  paymentInfo: {
    stripe_payment_intent_id?: string
    stripe_charge_id?: string
    stripe_transfer_id?: string
    stripe_refund_id?: string
  }
) {
  const supabase = await createServerSupabaseClient()
  
  const { data, error } = await supabase
    .from('bookings')
    .update(paymentInfo)
    .eq('id', id)
    .select()
    .single()

  if (error) {
    console.error('Error updating booking payment info:', error)
    throw new Error('Failed to update payment information')
  }

  return data
}

export async function getBookingStats(providerId: string) {
  const supabase = createClient()
  
  // Get profile ID from user ID
  const { data: profile } = await supabase
    .from('profiles')
    .select('id')
    .eq('user_id', providerId)
    .single()

  if (!profile) return null

  // Get booking statistics
  const { data: stats, error } = await supabase
    .from('bookings')
    .select('status, price, platform_fee, provider_earnings')
    .eq('provider_id', profile.id)

  if (error) {
    console.error('Error fetching booking stats:', error)
    return null
  }

  const totalBookings = stats?.length || 0
  const completedBookings = stats?.filter(b => b.status === 'completed').length || 0
  const totalEarnings = stats?.reduce((sum, b) => {
    if (b.status === 'completed') {
      return sum + (b.provider_earnings || 0)
    }
    return sum
  }, 0) || 0
  const totalRevenue = stats?.reduce((sum, b) => {
    if (b.status === 'completed') {
      return sum + (b.price || 0)
    }
    return sum
  }, 0) || 0
  const platformFees = stats?.reduce((sum, b) => {
    if (b.status === 'completed') {
      return sum + (b.platform_fee || 0)
    }
    return sum
  }, 0) || 0

  return {
    totalBookings,
    completedBookings,
    totalEarnings,
    totalRevenue,
    platformFees,
    completionRate: totalBookings > 0 ? (completedBookings / totalBookings) * 100 : 0
  }
}

export async function checkBookingConflict(
  serviceId: string,
  date: string,
  time: string,
  duration: number
): Promise<boolean> {
  const supabase = createClient()
  
  const { data, error } = await supabase
    .from('bookings')
    .select('id, scheduled_time, duration_minutes')
    .eq('service_id', serviceId)
    .eq('scheduled_date', date)
    .in('status', ['confirmed', 'in_progress'])

  if (error) {
    console.error('Error checking booking conflict:', error)
    return true // Assume conflict on error for safety
  }

  if (!data || data.length === 0) return false

  // Check for time conflicts
  const requestedStart = new Date(`${date}T${time}`)
  const requestedEnd = new Date(requestedStart.getTime() + duration * 60000)

  for (const booking of data) {
    const bookingStart = new Date(`${date}T${booking.scheduled_time}`)
    const bookingEnd = new Date(bookingStart.getTime() + booking.duration_minutes * 60000)

    // Check if times overlap
    if (
      (requestedStart >= bookingStart && requestedStart < bookingEnd) ||
      (requestedEnd > bookingStart && requestedEnd <= bookingEnd) ||
      (requestedStart <= bookingStart && requestedEnd >= bookingEnd)
    ) {
      return true // Conflict found
    }
  }

  return false
}