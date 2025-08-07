export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string
          user_id: string
          email: string
          full_name: string | null
          avatar_url: string | null
          bio: string | null
          is_provider: boolean
          provider_status: 'pending' | 'active' | 'suspended' | null
          stripe_customer_id: string | null
          stripe_connect_id: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          email: string
          full_name?: string | null
          avatar_url?: string | null
          bio?: string | null
          is_provider?: boolean
          provider_status?: 'pending' | 'active' | 'suspended' | null
          stripe_customer_id?: string | null
          stripe_connect_id?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          email?: string
          full_name?: string | null
          avatar_url?: string | null
          bio?: string | null
          is_provider?: boolean
          provider_status?: 'pending' | 'active' | 'suspended' | null
          stripe_customer_id?: string | null
          stripe_connect_id?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      services: {
        Row: {
          id: string
          provider_id: string
          title: string
          description: string
          category: string
          subcategory: string | null
          price: number
          currency: string
          duration_minutes: number
          location_type: 'in_person' | 'online' | 'hybrid'
          location_details: Json | null
          images: string[]
          tags: string[]
          is_active: boolean
          max_bookings_per_day: number | null
          advance_booking_days: number
          cancellation_policy: string | null
          requirements: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          provider_id: string
          title: string
          description: string
          category: string
          subcategory?: string | null
          price: number
          currency?: string
          duration_minutes: number
          location_type: 'in_person' | 'online' | 'hybrid'
          location_details?: Json | null
          images?: string[]
          tags?: string[]
          is_active?: boolean
          max_bookings_per_day?: number | null
          advance_booking_days?: number
          cancellation_policy?: string | null
          requirements?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          provider_id?: string
          title?: string
          description?: string
          category?: string
          subcategory?: string | null
          price?: number
          currency?: string
          duration_minutes?: number
          location_type?: 'in_person' | 'online' | 'hybrid'
          location_details?: Json | null
          images?: string[]
          tags?: string[]
          is_active?: boolean
          max_bookings_per_day?: number | null
          advance_booking_days?: number
          cancellation_policy?: string | null
          requirements?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      bookings: {
        Row: {
          id: string
          service_id: string
          customer_id: string
          provider_id: string
          status: 'pending' | 'confirmed' | 'in_progress' | 'completed' | 'cancelled' | 'refunded'
          scheduled_date: string
          scheduled_time: string
          duration_minutes: number
          price: number
          currency: string
          platform_fee: number
          provider_earnings: number
          notes: string | null
          cancellation_reason: string | null
          stripe_payment_intent_id: string | null
          stripe_charge_id: string | null
          stripe_transfer_id: string | null
          stripe_refund_id: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          service_id: string
          customer_id: string
          provider_id: string
          status?: 'pending' | 'confirmed' | 'in_progress' | 'completed' | 'cancelled' | 'refunded'
          scheduled_date: string
          scheduled_time: string
          duration_minutes: number
          price: number
          currency?: string
          platform_fee: number
          provider_earnings: number
          notes?: string | null
          cancellation_reason?: string | null
          stripe_payment_intent_id?: string | null
          stripe_charge_id?: string | null
          stripe_transfer_id?: string | null
          stripe_refund_id?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          service_id?: string
          customer_id?: string
          provider_id?: string
          status?: 'pending' | 'confirmed' | 'in_progress' | 'completed' | 'cancelled' | 'refunded'
          scheduled_date?: string
          scheduled_time?: string
          duration_minutes?: number
          price?: number
          currency?: string
          platform_fee?: number
          provider_earnings?: number
          notes?: string | null
          cancellation_reason?: string | null
          stripe_payment_intent_id?: string | null
          stripe_charge_id?: string | null
          stripe_transfer_id?: string | null
          stripe_refund_id?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      reviews: {
        Row: {
          id: string
          booking_id: string
          service_id: string
          customer_id: string
          provider_id: string
          rating: number
          comment: string | null
          provider_response: string | null
          is_verified: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          booking_id: string
          service_id: string
          customer_id: string
          provider_id: string
          rating: number
          comment?: string | null
          provider_response?: string | null
          is_verified?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          booking_id?: string
          service_id?: string
          customer_id?: string
          provider_id?: string
          rating?: number
          comment?: string | null
          provider_response?: string | null
          is_verified?: boolean
          created_at?: string
          updated_at?: string
        }
      }
      messages: {
        Row: {
          id: string
          conversation_id: string
          sender_id: string
          recipient_id: string
          booking_id: string | null
          message: string
          is_read: boolean
          created_at: string
        }
        Insert: {
          id?: string
          conversation_id: string
          sender_id: string
          recipient_id: string
          booking_id?: string | null
          message: string
          is_read?: boolean
          created_at?: string
        }
        Update: {
          id?: string
          conversation_id?: string
          sender_id?: string
          recipient_id?: string
          booking_id?: string | null
          message?: string
          is_read?: boolean
          created_at?: string
        }
      }
      categories: {
        Row: {
          id: string
          name: string
          slug: string
          description: string | null
          icon: string | null
          parent_id: string | null
          is_active: boolean
          display_order: number
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          name: string
          slug: string
          description?: string | null
          icon?: string | null
          parent_id?: string | null
          is_active?: boolean
          display_order?: number
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          name?: string
          slug?: string
          description?: string | null
          icon?: string | null
          parent_id?: string | null
          is_active?: boolean
          display_order?: number
          created_at?: string
          updated_at?: string
        }
      }
      availability: {
        Row: {
          id: string
          provider_id: string
          service_id: string | null
          day_of_week: number
          start_time: string
          end_time: string
          is_available: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          provider_id: string
          service_id?: string | null
          day_of_week: number
          start_time: string
          end_time: string
          is_available?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          provider_id?: string
          service_id?: string | null
          day_of_week?: number
          start_time?: string
          end_time?: string
          is_available?: boolean
          created_at?: string
          updated_at?: string
        }
      }
      biomes: {
        Row: {
          id: string
          name: string
          slug: string
          description: string
          cover_image: string | null
          category: string
          is_public: boolean
          member_count: number
          creator_id: string
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          name: string
          slug: string
          description: string
          cover_image?: string | null
          category: string
          is_public?: boolean
          member_count?: number
          creator_id: string
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          name?: string
          slug?: string
          description?: string
          cover_image?: string | null
          category?: string
          is_public?: boolean
          member_count?: number
          creator_id?: string
          created_at?: string
          updated_at?: string
        }
      }
      biome_members: {
        Row: {
          id: string
          biome_id: string
          user_id: string
          role: 'admin' | 'moderator' | 'member'
          joined_at: string
        }
        Insert: {
          id?: string
          biome_id: string
          user_id: string
          role?: 'admin' | 'moderator' | 'member'
          joined_at?: string
        }
        Update: {
          id?: string
          biome_id?: string
          user_id?: string
          role?: 'admin' | 'moderator' | 'member'
          joined_at?: string
        }
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      [_ in never]: never
    }
  }
}

// Export commonly used types for convenience
export type Service = Database['public']['Tables']['services']['Row']
export type ServiceInsert = Database['public']['Tables']['services']['Insert']
export type ServiceUpdate = Database['public']['Tables']['services']['Update']

export type Profile = Database['public']['Tables']['profiles']['Row']
export type ProfileInsert = Database['public']['Tables']['profiles']['Insert']
export type ProfileUpdate = Database['public']['Tables']['profiles']['Update']

export type Booking = Database['public']['Tables']['bookings']['Row']
export type BookingInsert = Database['public']['Tables']['bookings']['Insert']
export type BookingUpdate = Database['public']['Tables']['bookings']['Update']

export type Review = Database['public']['Tables']['reviews']['Row']
export type ReviewInsert = Database['public']['Tables']['reviews']['Insert']
export type ReviewUpdate = Database['public']['Tables']['reviews']['Update']