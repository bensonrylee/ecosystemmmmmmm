'use client'
import { useState } from 'react'
import { ServiceCard } from '@/components/ui/cards/ServiceCard'
import { CategoryCard } from '@/components/ui/cards/CategoryCard'
import { FloatingNav } from '@/components/ui/navigation/FloatingNav'
import { Search, MapPin, Globe } from 'lucide-react'

// Mock data for demonstration
const mockLocalServices = [
  {
    id: '1',
    title: 'Deep House Cleaning',
    provider: 'Sarah Miller',
    rating: 4.9,
    reviewCount: 127,
    price: '$120',
    distance: '1.2km',
    availability: 'Available Now',
    isVerified: true
  },
  {
    id: '2',
    title: 'Personal Training Session',
    provider: 'Mike Johnson',
    rating: 5.0,
    reviewCount: 89,
    price: '$80/hr',
    distance: '0.8km',
    availability: '2pm Today',
    isVerified: true
  },
  {
    id: '3',
    title: 'Mobile Car Detailing',
    provider: 'AutoSpa Pro',
    rating: 4.8,
    reviewCount: 203,
    price: '$150',
    distance: '2.5km',
    availability: 'Tomorrow',
    isVerified: false
  }
]

const mockGlobalServices = [
  {
    id: '4',
    title: 'Full-Stack Development',
    provider: 'Tech Solutions Inc',
    rating: 4.9,
    reviewCount: 341,
    price: '$120/hr',
    availability: 'Available',
    isVerified: true
  },
  {
    id: '5',
    title: 'Logo Design & Branding',
    provider: 'Creative Studio',
    rating: 5.0,
    reviewCount: 256,
    price: '$500',
    availability: '24hr delivery',
    isVerified: true
  },
  {
    id: '6',
    title: 'SEO Optimization',
    provider: 'Digital Marketing Pro',
    rating: 4.7,
    reviewCount: 178,
    price: '$800/month',
    availability: 'Immediate Start',
    isVerified: false
  }
]

export default function ExplorePage() {
  const [mode, setMode] = useState<'local' | 'global'>('local')
  const [searchQuery, setSearchQuery] = useState('')
  
  const services = mode === 'local' ? mockLocalServices : mockGlobalServices
  
  return (
    <div className="min-h-screen bg-gradient-to-br from-black via-slate-900 to-blue-900">
      <FloatingNav />
      
      {/* Hero Section */}
      <div className="container mx-auto px-4 pt-24 pb-8">
        <div className="text-center mb-8">
          <h1 className="text-4xl md:text-5xl font-bold mb-4">
            <span className="neon-text">Find Anything, Book Everything</span>
          </h1>
          <p className="text-white/70 text-lg">
            The universal marketplace for all services, everywhere
          </p>
        </div>
        
        {/* Mode Toggle */}
        <div className="flex justify-center mb-8">
          <div className="glass-card rounded-full p-1 inline-flex">
            <button
              onClick={() => setMode('local')}
              className={`px-6 py-3 rounded-full transition-all flex items-center gap-2 ${
                mode === 'local'
                  ? 'neon-gradient text-black font-semibold'
                  : 'text-white/70 hover:text-white'
              }`}
            >
              <MapPin size={18} />
              Local
            </button>
            <button
              onClick={() => setMode('global')}
              className={`px-6 py-3 rounded-full transition-all flex items-center gap-2 ${
                mode === 'global'
                  ? 'neon-gradient text-black font-semibold'
                  : 'text-white/70 hover:text-white'
              }`}
            >
              <Globe size={18} />
              Global
            </button>
          </div>
        </div>

        {/* Search Bar */}
        <div className="max-w-2xl mx-auto mb-8">
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-white/50" size={20} />
            <input
              type="text"
              placeholder={mode === 'local' 
                ? "Search for local services, events, spaces..." 
                : "Search for global services, freelancers, experts..."}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full glass-card border border-white/10 rounded-full pl-12 pr-6 py-4 text-white placeholder-white/50 focus:outline-none focus:border-[#00FFAD]/50 transition-colors"
            />
          </div>
        </div>

        {/* Categories Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-4 mb-12">
          {mode === 'local' ? (
            <>
              <CategoryCard icon="🍽️" title="Food" subtitle="234 nearby" />
              <CategoryCard icon="🎉" title="Events" subtitle="45 today" />
              <CategoryCard icon="🏠" title="Home" subtitle="89 available" />
              <CategoryCard icon="🚗" title="Auto" subtitle="12 open" />
              <CategoryCard icon="💪" title="Fitness" subtitle="56 trainers" />
              <CategoryCard icon="💅" title="Beauty" subtitle="78 salons" />
              <CategoryCard icon="🐕" title="Pets" subtitle="23 services" />
              <CategoryCard icon="📚" title="Learn" subtitle="67 tutors" />
            </>
          ) : (
            <>
              <CategoryCard icon="💻" title="Dev" subtitle="1.2k experts" />
              <CategoryCard icon="🎨" title="Design" subtitle="890 artists" />
              <CategoryCard icon="📝" title="Writing" subtitle="567 writers" />
              <CategoryCard icon="📊" title="Business" subtitle="345 consultants" />
              <CategoryCard icon="🎥" title="Video" subtitle="234 editors" />
              <CategoryCard icon="🎵" title="Music" subtitle="456 producers" />
              <CategoryCard icon="📱" title="Mobile" subtitle="123 developers" />
              <CategoryCard icon="🤖" title="AI/ML" subtitle="89 specialists" />
            </>
          )}
        </div>

        {/* Available Services */}
        <div className="space-y-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-2xl font-bold">
              <span className="neon-green">
                {mode === 'local' ? 'Available Right Now' : 'Top Global Services'}
              </span>
            </h2>
            <button className="button-secondary text-sm">
              View All →
            </button>
          </div>
          
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {services.map((service) => (
              <ServiceCard key={service.id} {...service} />
            ))}
          </div>
        </div>

        {/* Featured Section */}
        <div className="mt-16 glass-card p-8 border border-[#00FFAD]/20">
          <div className="text-center">
            <h3 className="text-2xl font-bold mb-4">
              {mode === 'local' 
                ? '🎉 Community Events This Weekend' 
                : '🌟 Featured Global Opportunities'}
            </h3>
            <p className="text-white/70 mb-6">
              {mode === 'local'
                ? 'Discover local gatherings, workshops, and activities happening near you'
                : 'Premium projects and exclusive opportunities from verified clients'}
            </p>
            <button className="button-primary">
              Explore {mode === 'local' ? 'Events' : 'Opportunities'}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}