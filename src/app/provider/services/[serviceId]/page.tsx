'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { useUser } from '@clerk/nextjs'
import Link from 'next/link'
import { Service } from '@/lib/supabase/types'

export default function ServiceDetailPage() {
  const params = useParams()
  const router = useRouter()
  const { user } = useUser()
  const [service, setService] = useState<Service | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const load = async () => {
      try {
        const { createClient } = await import('@/lib/supabase/client')
        const supabase = createClient()
        
        const { data, error } = await supabase
          .from('services')
          .select('*')
          .eq('id', params.serviceId)
          .single()

        if (error) throw error
        
        if (data.provider_id !== user?.id) {
          router.push('/provider/services')
          return
        }
        
        setService(data)
      } catch (error) {
        console.error('Error loading service:', error)
        router.push('/provider/services')
      } finally {
        setLoading(false)
      }
    }
    
    if (params.serviceId) {
      load()
    }
  }, [params.serviceId, user, router])


  if (loading) {
    return (
      <div className="min-h-screen bg-black pt-32 pb-20">
        <div className="max-w-4xl mx-auto px-6">
          <div className="animate-pulse">
            <div className="h-12 bg-gray-800 rounded-lg w-1/2 mb-4"></div>
            <div className="h-64 bg-gray-800 rounded-xl"></div>
          </div>
        </div>
      </div>
    )
  }

  if (!service) {
    return null
  }

  return (
    <div className="min-h-screen bg-black pt-32 pb-20">
      <div className="max-w-4xl mx-auto px-6">
        <div className="mb-6">
          <Link
            href="/provider/services"
            className="text-purple-400 hover:text-purple-300 transition-colors"
          >
            ← Back to Services
          </Link>
        </div>

        <div className="glass-panel p-8">
          <div className="flex justify-between items-start mb-6">
            <div>
              <h1 className="text-3xl font-bold text-white mb-2">
                {service.title}
              </h1>
              <span className={`inline-block px-3 py-1 rounded-full text-xs font-semibold ${
                service.is_active 
                  ? 'bg-green-500/20 text-green-400' 
                  : 'bg-gray-500/20 text-gray-400'
              }`}>
                {service.is_active ? 'Active' : 'Inactive'}
              </span>
            </div>
            <div className="flex gap-2">
              <Link
                href={`/provider/services/${service.id}/edit`}
                className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
              >
                Edit
              </Link>
              <Link
                href={`/provider/services/${service.id}/analytics`}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                Analytics
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
            <div>
              <h2 className="text-lg font-semibold text-gray-300 mb-4">Service Details</h2>
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-gray-400">Category</span>
                  <span className="text-white">{service.category}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">Price</span>
                  <span className="text-white font-bold">${service.price}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">Duration</span>
                  <span className="text-white">{service.duration} minutes</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">Service Type</span>
                  <span className="text-white capitalize">{service.service_type.replace('_', ' ')}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">Max Daily Bookings</span>
                  <span className="text-white">{service.max_bookings_per_day}</span>
                </div>
              </div>
            </div>

            <div>
              <h2 className="text-lg font-semibold text-gray-300 mb-4">Performance</h2>
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-gray-400">Rating</span>
                  <div className="flex items-center gap-1">
                    <span className="text-yellow-400">⭐</span>
                    <span className="text-white font-bold">{service.rating.toFixed(1)}</span>
                  </div>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">Reviews</span>
                  <span className="text-white">{service.review_count}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">Created</span>
                  <span className="text-white">
                    {new Date(service.created_at).toLocaleDateString()}
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className="mb-8">
            <h2 className="text-lg font-semibold text-gray-300 mb-4">Description</h2>
            <p className="text-gray-400 whitespace-pre-wrap">
              {service.description}
            </p>
          </div>

          {service.location && (
            <div className="mb-8">
              <h2 className="text-lg font-semibold text-gray-300 mb-4">Location</h2>
              <p className="text-gray-400">
                {service.location.city}, {service.location.province}, {service.location.country}
              </p>
            </div>
          )}

          {service.image_url && (
            <div>
              <h2 className="text-lg font-semibold text-gray-300 mb-4">Service Image</h2>
              <img
                src={service.image_url}
                alt={service.title}
                className="w-full rounded-xl"
              />
            </div>
          )}
        </div>

        <div className="mt-8 glass-panel p-6">
          <h2 className="text-xl font-bold text-white mb-4">Quick Actions</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <button
              onClick={() => router.push(`/provider/services/${service.id}/availability`)}
              className="p-4 bg-purple-600/20 border border-purple-500/30 rounded-lg hover:bg-purple-600/30 transition-colors"
            >
              <div className="text-purple-400 text-2xl mb-2">📅</div>
              <div className="text-white font-semibold">Manage Availability</div>
            </button>
            <button
              onClick={() => router.push(`/provider/services/${service.id}/bookings`)}
              className="p-4 bg-blue-600/20 border border-blue-500/30 rounded-lg hover:bg-blue-600/30 transition-colors"
            >
              <div className="text-blue-400 text-2xl mb-2">📋</div>
              <div className="text-white font-semibold">View Bookings</div>
            </button>
            <button
              onClick={() => router.push(`/provider/services/${service.id}/reviews`)}
              className="p-4 bg-green-600/20 border border-green-500/30 rounded-lg hover:bg-green-600/30 transition-colors"
            >
              <div className="text-green-400 text-2xl mb-2">⭐</div>
              <div className="text-white font-semibold">Manage Reviews</div>
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}