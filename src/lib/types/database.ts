// Unified type definitions for the ECOSYSTEM platform
// These types match the Supabase database schema exactly

import type { Database } from '@/lib/supabase/types'

// Base database types from Supabase
export type Profile = Database['public']['Tables']['profiles']['Row']
export type ProfileInsert = Database['public']['Tables']['profiles']['Insert']
export type ProfileUpdate = Database['public']['Tables']['profiles']['Update']

export type Service = Database['public']['Tables']['services']['Row']
export type ServiceInsert = Database['public']['Tables']['services']['Insert']
export type ServiceUpdate = Database['public']['Tables']['services']['Update']

export type Booking = Database['public']['Tables']['bookings']['Row']
export type BookingInsert = Database['public']['Tables']['bookings']['Insert']
export type BookingUpdate = Database['public']['Tables']['bookings']['Update']

export type Review = Database['public']['Tables']['reviews']['Row']
export type ReviewInsert = Database['public']['Tables']['reviews']['Insert']
export type ReviewUpdate = Database['public']['Tables']['reviews']['Update']

export type Message = Database['public']['Tables']['messages']['Row']
export type MessageInsert = Database['public']['Tables']['messages']['Insert']
export type MessageUpdate = Database['public']['Tables']['messages']['Update']

export type Category = Database['public']['Tables']['categories']['Row']
export type CategoryInsert = Database['public']['Tables']['categories']['Insert']
export type CategoryUpdate = Database['public']['Tables']['categories']['Update']

export type Availability = Database['public']['Tables']['availability']['Row']
export type AvailabilityInsert = Database['public']['Tables']['availability']['Insert']
export type AvailabilityUpdate = Database['public']['Tables']['availability']['Update']

export type Biome = Database['public']['Tables']['biomes']['Row']
export type BiomeInsert = Database['public']['Tables']['biomes']['Insert']
export type BiomeUpdate = Database['public']['Tables']['biomes']['Update']

export type BiomeMember = Database['public']['Tables']['biome_members']['Row']
export type BiomeMemberInsert = Database['public']['Tables']['biome_members']['Insert']
export type BiomeMemberUpdate = Database['public']['Tables']['biome_members']['Update']

// Extended types with relationships
export interface ServiceWithProvider extends Service {
  provider?: Profile
  reviews?: Review[]
}

export interface BookingWithDetails extends Booking {
  service?: Service
  customer?: Profile
  provider?: Profile
}

export interface ReviewWithDetails extends Review {
  customer?: Profile
  provider?: Profile
  booking?: Booking
}

export interface MessageWithSender extends Message {
  sender?: Profile
}

// Helper types for the application
export type ServiceType = 'in_person' | 'online' | 'hybrid'
export type BookingStatus = 'pending' | 'confirmed' | 'in_progress' | 'completed' | 'cancelled' | 'refunded'
export type ProviderStatus = 'pending' | 'active' | 'suspended'
export type BiomeRole = 'admin' | 'moderator' | 'member'

// Commission tier types
export interface CommissionTier {
  name: string
  rate: number // Decimal (0.08 for 8%, 0.10 for 10%)
  benefits: string[]
  isFoundingProvider?: boolean
}

// Location type for services
export interface ServiceLocation {
  city?: string
  province?: string
  country?: string
  coordinates?: {
    lat: number
    lng: number
  }
  radius?: number // Service radius in km
}

// Pricing types
export interface PricingInfo {
  amount: number // In cents
  currency: string
  type: 'fixed' | 'hourly' | 'custom'
}

// Platform fee calculation
export interface FeeCalculation {
  subtotal: number
  platformFee: number
  providerEarnings: number
  taxes: number
  total: number
  commissionRate: number
}

// Search filters
export interface ServiceFilters {
  category?: string
  subcategory?: string
  minPrice?: number
  maxPrice?: number
  locationType?: ServiceType
  providerId?: string
  searchQuery?: string
  isActive?: boolean
  nearMe?: boolean
  radius?: number // km
  coordinates?: {
    lat: number
    lng: number
  }
}

// Booking time slot
export interface TimeSlot {
  date: string
  time: string
  available: boolean
  duration: number // minutes
}

// Provider stats
export interface ProviderStats {
  totalServices: number
  activeServices: number
  totalBookings: number
  completedBookings: number
  averageRating: number
  totalReviews: number
  totalEarnings: number
  platformFees: number
}

// Customer stats
export interface CustomerStats {
  totalBookings: number
  completedBookings: number
  totalSpent: number
  reviewsGiven: number
}

// Notification types for real-time updates
export type NotificationType = 
  | 'booking_new'
  | 'booking_confirmed'
  | 'booking_cancelled'
  | 'booking_completed'
  | 'payment_received'
  | 'payment_refunded'
  | 'review_received'
  | 'message_received'
  | 'system_alert'

// Export all types
export type {
  Database,
  ServiceType as LocationType, // Alias for backward compatibility
}