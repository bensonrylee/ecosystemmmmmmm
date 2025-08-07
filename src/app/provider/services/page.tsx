'use client'

import { useEffect, useState } from 'react'
import { useUser } from '@clerk/nextjs'
import Link from 'next/link'
import { getServices } from '@/lib/supabase/services'
import { Service } from '@/lib/supabase/types'

export default function ProviderServicesPage() {
  const { user } = useUser()
  const [services, setServices] = useState<Service[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const load = async () => {
      if (!user) return
      
      try {
        const data = await getServices({ providerId: user.id })
        setServices(data)
      } catch (error) {
        console.error('Error loading services:', error)
      } finally {
        setLoading(false)
      }
    }
    
    if (user) {
      load()
    }
  }, [user])


  const toggleServiceStatus = async (serviceId: string, currentStatus: boolean) => {
    try {
      const { createClient } = await import('@/lib/supabase/client')
      const supabase = createClient()
      
      const { error } = await supabase
        .from('services')
        .update({ is_active: !currentStatus })
        .eq('id', serviceId)
        .eq('provider_id', user?.id)

      if (error) throw error
      
      setServices(services.map(s => 
        s.id === serviceId ? { ...s, is_active: !currentStatus } : s
      ))
    } catch (error) {
      console.error('Error updating service status:', error)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-black pt-32 pb-20">
        <div className="max-w-7xl mx-auto px-6">
          <div className="animate-pulse">
            <div className="h-12 bg-gray-800 rounded-lg w-1/3 mb-8"></div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-64 bg-gray-800 rounded-xl"></div>
              ))}
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-black pt-32 pb-20">
      <div className="max-w-7xl mx-auto px-6">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-4xl font-bold bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
              My Services
            </h1>
            <p className="text-gray-400 mt-2">
              Manage your service listings and availability
            </p>
          </div>
          <Link
            href="/provider/services/new"
            className="px-6 py-3 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-xl font-semibold hover:from-purple-700 hover:to-pink-700 transition-all"
          >
            + Add Service
          </Link>
        </div>

        {services.length === 0 ? (
          <div className="glass-panel p-12 text-center">
            <div className="max-w-md mx-auto">
              <div className="text-6xl mb-4">📦</div>
              <h2 className="text-2xl font-bold text-white mb-2">
                No Services Yet
              </h2>
              <p className="text-gray-400 mb-6">
                Start offering your services to customers by creating your first listing.
              </p>
              <Link
                href="/provider/services/new"
                className="inline-block px-8 py-3 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-xl font-semibold hover:from-purple-700 hover:to-pink-700 transition-all"
              >
                Create Your First Service
              </Link>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {services.map((service) => (
              <div key={service.id} className="glass-panel p-6 hover:scale-105 transition-transform">
                <div className="flex justify-between items-start mb-4">
                  <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                    service.is_active 
                      ? 'bg-green-500/20 text-green-400' 
                      : 'bg-gray-500/20 text-gray-400'
                  }`}>
                    {service.is_active ? 'Active' : 'Inactive'}
                  </span>
                  <button
                    onClick={() => toggleServiceStatus(service.id, service.is_active)}
                    className="text-gray-400 hover:text-white transition-colors"
                  >
                    {service.is_active ? '⏸️' : '▶️'}
                  </button>
                </div>

                <h3 className="text-xl font-bold text-white mb-2">
                  {service.title}
                </h3>
                <p className="text-gray-400 text-sm mb-4 line-clamp-2">
                  {service.description}
                </p>

                <div className="flex items-center justify-between mb-4">
                  <span className="text-2xl font-bold text-purple-400">
                    ${(Number(service.price) / 100).toFixed(2)}
                  </span>
                  <span className="text-gray-500 text-sm">
                    {service.duration_minutes} min
                  </span>
                </div>

                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-400">
                    {service.category}
                  </span>
                  <div className="flex items-center gap-1">
                    <span className="text-yellow-400">⭐</span>
                    <span className="text-white">
                      New
                    </span>
                  </div>
                </div>

                <div className="mt-4 pt-4 border-t border-purple-500/20 flex gap-2">
                  <Link
                    href={`/provider/services/${service.id}/edit`}
                    className="flex-1 py-2 text-center bg-purple-600/20 text-purple-400 rounded-lg hover:bg-purple-600/30 transition-colors"
                  >
                    Edit
                  </Link>
                  <Link
                    href={`/provider/services/${service.id}/analytics`}
                    className="flex-1 py-2 text-center bg-blue-600/20 text-blue-400 rounded-lg hover:bg-blue-600/30 transition-colors"
                  >
                    Analytics
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}

        <div className="mt-12 glass-panel p-6">
          <h2 className="text-xl font-bold text-white mb-4">Quick Stats</h2>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="text-center">
              <div className="text-3xl font-bold text-purple-400">
                {services.length}
              </div>
              <div className="text-gray-400 text-sm">Total Services</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-green-400">
                {services.filter(s => s.is_active).length}
              </div>
              <div className="text-gray-400 text-sm">Active</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-yellow-400">
                0
              </div>
              <div className="text-gray-400 text-sm">Total Reviews</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-blue-400">
                N/A
              </div>
              <div className="text-gray-400 text-sm">Avg Rating</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}