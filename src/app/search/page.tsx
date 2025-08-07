'use client'

import { useState, useEffect, useCallback } from 'react'
import { useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { getServices } from '@/lib/supabase/services'
import { Service } from '@/lib/types/database'
import { 
  getCurrentLocation, 
  sortByDistance, 
  filterByRadius,
  formatDistance,
  calculateDistance,
  getCityCoordinates,
  type Coordinates 
} from '@/lib/utils/location'

const categories = [
  'All Categories',
  'Home Services',
  'Personal Care',
  'Fitness & Wellness',
  'Education & Tutoring',
  'Technology',
  'Creative Services',
  'Pet Care',
  'Events & Entertainment',
  'Consulting',
  'Other'
]

const priceRanges = [
  { label: 'Any Price', min: 0, max: Infinity },
  { label: 'Under $50', min: 0, max: 50 },
  { label: '$50 - $100', min: 50, max: 100 },
  { label: '$100 - $200', min: 100, max: 200 },
  { label: '$200+', min: 200, max: Infinity }
]

const sortOptions = [
  { label: 'Relevance', value: 'relevance' },
  { label: 'Distance', value: 'distance' },
  { label: 'Price: Low to High', value: 'price_asc' },
  { label: 'Price: High to Low', value: 'price_desc' },
  { label: 'Rating: High to Low', value: 'rating_desc' },
  { label: 'Most Reviews', value: 'reviews_desc' }
]

export default function SearchPage() {
  const searchParams = useSearchParams()
  const initialQuery = searchParams.get('q') || ''
  
  const [query, setQuery] = useState(initialQuery)
  const [services, setServices] = useState<Service[]>([])
  const [filteredServices, setFilteredServices] = useState<Service[]>([])
  const [loading, setLoading] = useState(true)
  
  const [filters, setFilters] = useState({
    category: 'All Categories',
    priceRange: priceRanges[0],
    serviceType: 'all',
    sortBy: 'relevance',
    onlyAvailable: false,
    nearMe: false,
    radius: 50 // km
  })

  const [showFilters, setShowFilters] = useState(false)
  const [userLocation, setUserLocation] = useState<Coordinates | null>(null)
  const [locationError, setLocationError] = useState<string>('')

  useEffect(() => {
    loadServices()
  }, [])

  useEffect(() => {
    applyFilters()
  }, [services, query, filters, applyFilters])

  const loadServices = async () => {
    try {
      setLoading(true)
      const data = await getServices()
      setServices(data)
    } catch (error) {
      console.error('Error loading services:', error)
    } finally {
      setLoading(false)
    }
  }

  const applyFilters = useCallback(() => {
    let filtered = [...services]

    // Apply search query
    if (query) {
      const searchLower = query.toLowerCase()
      filtered = filtered.filter(service => 
        service.title.toLowerCase().includes(searchLower) ||
        service.description.toLowerCase().includes(searchLower) ||
        service.category.toLowerCase().includes(searchLower)
      )
    }

    // Apply category filter
    if (filters.category !== 'All Categories') {
      filtered = filtered.filter(service => service.category === filters.category)
    }

    // Apply price range filter
    filtered = filtered.filter(service => 
      service.price >= filters.priceRange.min && 
      service.price <= filters.priceRange.max
    )

    // Apply service type filter
    if (filters.serviceType !== 'all') {
      filtered = filtered.filter(service => service.service_type === filters.serviceType)
    }

    // Apply availability filter
    if (filters.onlyAvailable) {
      filtered = filtered.filter(service => service.is_active)
    }

    // Apply location filter
    if (filters.nearMe && userLocation) {
      filtered = filterByRadius(filtered, userLocation, filters.radius)
    }

    // Apply sorting
    switch (filters.sortBy) {
      case 'price_asc':
        filtered.sort((a, b) => a.price - b.price)
        break
      case 'price_desc':
        filtered.sort((a, b) => b.price - a.price)
        break
      case 'rating_desc':
        filtered.sort((a, b) => b.rating - a.rating)
        break
      case 'reviews_desc':
        filtered.sort((a, b) => b.review_count - a.review_count)
        break
      case 'distance':
        if (userLocation) {
          filtered = sortByDistance(filtered, userLocation)
        }
        break
      default:
        // Relevance - prioritize exact matches
        if (query) {
          filtered.sort((a, b) => {
            const aExact = a.title.toLowerCase() === query.toLowerCase() ? 1 : 0
            const bExact = b.title.toLowerCase() === query.toLowerCase() ? 1 : 0
            return bExact - aExact
          })
        }
    }

    setFilteredServices(filtered)
  }, [services, query, filters, userLocation])

  const handleLocationToggle = async () => {
    if (filters.nearMe) {
      setFilters({ ...filters, nearMe: false })
      setUserLocation(null)
      setLocationError('')
    } else {
      try {
        const location = await getCurrentLocation()
        setUserLocation(location.coords)
        setFilters({ ...filters, nearMe: true, sortBy: 'distance' })
        setLocationError('')
      } catch (error) {
        setLocationError('Unable to get your location. Please enable location services.')
        console.error('Location error:', error)
      }
    }
  }

  const getDistanceText = (service: Service): string | null => {
    if (!userLocation || !service.location?.city) return null
    const serviceCoords = getCityCoordinates(service.location.city)
    if (!serviceCoords) return null
    const distance = calculateDistance(userLocation, serviceCoords)
    return formatDistance(distance)
  }

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    applyFilters()
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-black pt-32 pb-20">
        <div className="max-w-7xl mx-auto px-6">
          <div className="animate-pulse">
            <div className="h-12 bg-gray-800 rounded-lg w-1/3 mb-8"></div>
            <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-6">
              {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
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
        <div className="mb-8">
          <h1 className="text-4xl font-bold mb-4 bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
            Search Services
          </h1>
          
          <form onSubmit={handleSearch} className="flex gap-4 mb-6">
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search for services..."
              className="flex-1 px-6 py-3 bg-black/50 border border-purple-500/30 rounded-xl focus:outline-none focus:border-purple-500 text-white"
            />
            <button
              type="submit"
              className="px-8 py-3 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-xl font-semibold hover:from-purple-700 hover:to-pink-700 transition-all"
            >
              Search
            </button>
            <button
              type="button"
              onClick={() => setShowFilters(!showFilters)}
              className="px-6 py-3 bg-gray-800 text-white rounded-xl font-semibold hover:bg-gray-700 transition-all md:hidden"
            >
              Filters
            </button>
          </form>

          <div className="flex gap-8">
            <div className={`${showFilters ? 'block' : 'hidden'} md:block w-full md:w-64 space-y-6`}>
              <div className="glass-panel p-6">
                <h3 className="text-lg font-semibold text-white mb-4">Filters</h3>
                
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">
                      Category
                    </label>
                    <select
                      value={filters.category}
                      onChange={(e) => setFilters({ ...filters, category: e.target.value })}
                      className="w-full px-3 py-2 bg-black/50 border border-purple-500/30 rounded-lg focus:outline-none focus:border-purple-500 text-white text-sm"
                    >
                      {categories.map((cat) => (
                        <option key={cat} value={cat}>
                          {cat}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">
                      Price Range
                    </label>
                    <select
                      value={filters.priceRange.label}
                      onChange={(e) => {
                        const range = priceRanges.find(r => r.label === e.target.value)
                        if (range) setFilters({ ...filters, priceRange: range })
                      }}
                      className="w-full px-3 py-2 bg-black/50 border border-purple-500/30 rounded-lg focus:outline-none focus:border-purple-500 text-white text-sm"
                    >
                      {priceRanges.map((range) => (
                        <option key={range.label} value={range.label}>
                          {range.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">
                      Service Type
                    </label>
                    <select
                      value={filters.serviceType}
                      onChange={(e) => setFilters({ ...filters, serviceType: e.target.value })}
                      className="w-full px-3 py-2 bg-black/50 border border-purple-500/30 rounded-lg focus:outline-none focus:border-purple-500 text-white text-sm"
                    >
                      <option value="all">All Types</option>
                      <option value="in_person">In Person</option>
                      <option value="virtual">Virtual</option>
                      <option value="hybrid">Hybrid</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">
                      Sort By
                    </label>
                    <select
                      value={filters.sortBy}
                      onChange={(e) => setFilters({ ...filters, sortBy: e.target.value })}
                      className="w-full px-3 py-2 bg-black/50 border border-purple-500/30 rounded-lg focus:outline-none focus:border-purple-500 text-white text-sm"
                    >
                      {sortOptions.map((option) => (
                        <option key={option.value} value={option.value}>
                          {option.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="flex items-center gap-2 text-sm text-gray-300">
                      <input
                        type="checkbox"
                        checked={filters.onlyAvailable}
                        onChange={(e) => setFilters({ ...filters, onlyAvailable: e.target.checked })}
                        className="rounded border-purple-500/30 bg-black/50 text-purple-500 focus:ring-purple-500"
                      />
                      Available Now
                    </label>
                  </div>

                  <div className="space-y-2">
                    <label className="flex items-center gap-2 text-sm text-gray-300">
                      <input
                        type="checkbox"
                        checked={filters.nearMe}
                        onChange={handleLocationToggle}
                        className="rounded border-purple-500/30 bg-black/50 text-purple-500 focus:ring-purple-500"
                      />
                      Near Me
                    </label>
                    {filters.nearMe && (
                      <div className="ml-6">
                        <label className="block text-xs text-gray-400 mb-1">
                          Within
                        </label>
                        <select
                          value={filters.radius}
                          onChange={(e) => setFilters({ ...filters, radius: parseInt(e.target.value) })}
                          className="w-full px-2 py-1 bg-black/50 border border-purple-500/30 rounded text-white text-xs"
                        >
                          <option value="5">5 km</option>
                          <option value="10">10 km</option>
                          <option value="25">25 km</option>
                          <option value="50">50 km</option>
                          <option value="100">100 km</option>
                        </select>
                      </div>
                    )}
                    {locationError && (
                      <p className="text-xs text-red-400 ml-6">{locationError}</p>
                    )}
                  </div>

                  <button
                    onClick={() => {
                      setFilters({
                        category: 'All Categories',
                        priceRange: priceRanges[0],
                        serviceType: 'all',
                        sortBy: 'relevance',
                        onlyAvailable: false,
                        nearMe: false,
                        radius: 50
                      })
                      setQuery('')
                      setUserLocation(null)
                      setLocationError('')
                    }}
                    className="w-full py-2 bg-gray-800 text-white rounded-lg hover:bg-gray-700 transition-colors text-sm"
                  >
                    Clear Filters
                  </button>
                </div>
              </div>
            </div>

            <div className="flex-1">
              <div className="flex justify-between items-center mb-4">
                <p className="text-gray-400">
                  Found {filteredServices.length} services
                  {query && ` for "${query}"`}
                </p>
              </div>

              {filteredServices.length === 0 ? (
                <div className="glass-panel p-12 text-center">
                  <div className="text-6xl mb-4">🔍</div>
                  <h2 className="text-2xl font-bold text-white mb-2">
                    No Services Found
                  </h2>
                  <p className="text-gray-400 mb-6">
                    Try adjusting your filters or search terms
                  </p>
                  <button
                    onClick={() => {
                      setQuery('')
                      setFilters({
                        category: 'All Categories',
                        priceRange: priceRanges[0],
                        serviceType: 'all',
                        sortBy: 'relevance',
                        onlyAvailable: false
                      })
                    }}
                    className="px-6 py-3 bg-purple-600 text-white rounded-xl hover:bg-purple-700 transition-colors"
                  >
                    Clear All Filters
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {filteredServices.map((service) => (
                    <Link
                      key={service.id}
                      href={`/book/${service.id}`}
                      className="glass-panel p-6 hover:scale-105 transition-transform cursor-pointer"
                    >
                      {service.image_url && (
                        <img
                          src={service.image_url}
                          alt={service.title}
                          className="w-full h-48 object-cover rounded-lg mb-4"
                        />
                      )}
                      
                      <div className="flex justify-between items-start mb-2">
                        <h3 className="text-xl font-bold text-white flex-1">
                          {service.title}
                        </h3>
                        {service.is_active && (
                          <span className="px-2 py-1 bg-green-500/20 text-green-400 text-xs rounded-full">
                            Available
                          </span>
                        )}
                      </div>
                      
                      <p className="text-gray-400 text-sm mb-3 line-clamp-2">
                        {service.description}
                      </p>
                      
                      <div className="flex items-center justify-between mb-3">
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
                      
                      <div className="mt-3 pt-3 border-t border-purple-500/20 flex justify-between items-center">
                        <span className="text-xs text-gray-500 capitalize">
                          {service.location_type}
                        </span>
                        {filters.nearMe && getDistanceText(service) && (
                          <span className="text-xs text-purple-400 font-semibold">
                            📍 {getDistanceText(service)}
                          </span>
                        )}
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}