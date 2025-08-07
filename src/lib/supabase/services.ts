import { createServerSupabaseClient, createServiceSupabaseClient } from './server'
import { createClient } from './client'
import type { Database } from './types'

type Service = Database['public']['Tables']['services']['Row']
type ServiceInsert = Database['public']['Tables']['services']['Insert']
type ServiceUpdate = Database['public']['Tables']['services']['Update']
type Profile = Database['public']['Tables']['profiles']['Row']

// Service management functions
export async function getServices(filters?: {
  category?: string
  location_type?: string
  min_price?: number
  max_price?: number
  provider_id?: string
}) {
  const supabase = createClient()
  
  let query = supabase
    .from('services')
    .select(`
      *,
      provider:profiles!services_provider_id_fkey(
        id,
        full_name,
        avatar_url,
        bio
      )
    `)
    .eq('is_active', true)

  if (filters?.category) {
    query = query.eq('category', filters.category)
  }
  if (filters?.location_type) {
    query = query.eq('location_type', filters.location_type)
  }
  if (filters?.min_price) {
    query = query.gte('price', filters.min_price)
  }
  if (filters?.max_price) {
    query = query.lte('price', filters.max_price)
  }
  if (filters?.provider_id) {
    query = query.eq('provider_id', filters.provider_id)
  }

  const { data, error } = await query

  if (error) {
    console.error('Error fetching services:', error)
    return []
  }

  return data || []
}

export async function getServiceById(id: string) {
  const supabase = createClient()
  
  const { data, error } = await supabase
    .from('services')
    .select(`
      *,
      provider:profiles!services_provider_id_fkey(
        id,
        user_id,
        full_name,
        avatar_url,
        bio,
        stripe_connect_id
      ),
      reviews(
        id,
        rating,
        comment,
        created_at,
        customer:profiles!reviews_customer_id_fkey(
          full_name,
          avatar_url
        )
      )
    `)
    .eq('id', id)
    .single()

  if (error) {
    console.error('Error fetching service:', error)
    return null
  }

  return data
}

export async function createService(service: ServiceInsert) {
  const supabase = await createServerSupabaseClient()
  
  const { data, error } = await supabase
    .from('services')
    .insert(service)
    .select()
    .single()

  if (error) {
    console.error('Error creating service:', error)
    throw new Error('Failed to create service')
  }

  return data
}

export async function updateService(id: string, updates: ServiceUpdate) {
  const supabase = await createServerSupabaseClient()
  
  const { data, error } = await supabase
    .from('services')
    .update(updates)
    .eq('id', id)
    .select()
    .single()

  if (error) {
    console.error('Error updating service:', error)
    throw new Error('Failed to update service')
  }

  return data
}

export async function deleteService(id: string) {
  const supabase = await createServerSupabaseClient()
  
  const { error } = await supabase
    .from('services')
    .update({ is_active: false })
    .eq('id', id)

  if (error) {
    console.error('Error deleting service:', error)
    throw new Error('Failed to delete service')
  }

  return true
}

export async function searchServices(searchTerm: string) {
  const supabase = createClient()
  
  const { data, error } = await supabase
    .from('services')
    .select(`
      *,
      provider:profiles!services_provider_id_fkey(
        id,
        full_name,
        avatar_url
      )
    `)
    .eq('is_active', true)
    .or(`title.ilike.%${searchTerm}%,description.ilike.%${searchTerm}%,tags.cs.{${searchTerm}}`)
    .limit(20)

  if (error) {
    console.error('Error searching services:', error)
    return []
  }

  return data || []
}

export async function getTrendingServices(limit = 10) {
  const supabase = createClient()
  
  // Get services with most bookings in last 30 days
  const { data, error } = await supabase
    .from('services')
    .select(`
      *,
      provider:profiles!services_provider_id_fkey(
        id,
        full_name,
        avatar_url
      ),
      bookings(count)
    `)
    .eq('is_active', true)
    .order('bookings.count', { ascending: false })
    .limit(limit)

  if (error) {
    console.error('Error fetching trending services:', error)
    return []
  }

  return data || []
}

export async function getServicesByCategory(category: string, limit = 20) {
  const supabase = createClient()
  
  const { data, error } = await supabase
    .from('services')
    .select(`
      *,
      provider:profiles!services_provider_id_fkey(
        id,
        full_name,
        avatar_url
      )
    `)
    .eq('is_active', true)
    .eq('category', category)
    .limit(limit)

  if (error) {
    console.error('Error fetching services by category:', error)
    return []
  }

  return data || []
}

export async function getProviderServices(providerId: string) {
  const supabase = createClient()
  
  const { data, error } = await supabase
    .from('services')
    .select('*')
    .eq('provider_id', providerId)
    .order('created_at', { ascending: false })

  if (error) {
    console.error('Error fetching provider services:', error)
    return []
  }

  return data || []
}

export async function getServiceAvailability(serviceId: string, date: string) {
  const supabase = createClient()
  
  // Get provider availability for the day
  const dayOfWeek = new Date(date).getDay()
  
  const { data: availability, error: availError } = await supabase
    .from('availability')
    .select('*')
    .eq('service_id', serviceId)
    .eq('day_of_week', dayOfWeek)
    .eq('is_available', true)

  if (availError) {
    console.error('Error fetching availability:', availError)
    return []
  }

  // Get existing bookings for that date
  const { data: bookings, error: bookingError } = await supabase
    .from('bookings')
    .select('scheduled_time, duration_minutes')
    .eq('service_id', serviceId)
    .eq('scheduled_date', date)
    .in('status', ['confirmed', 'in_progress'])

  if (bookingError) {
    console.error('Error fetching bookings:', bookingError)
    return []
  }

  // Calculate available time slots
  // This is a simplified version - you'd want more sophisticated logic
  return {
    availability: availability || [],
    bookings: bookings || []
  }
}