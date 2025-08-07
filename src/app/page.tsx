'use client'
import Link from 'next/link'
import { FloatingNav } from '@/components/ui/navigation/FloatingNav'
import { ArrowRight, Globe, MapPin, Shield, Zap, Users, Star } from 'lucide-react'

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-black via-slate-900 to-blue-900">
      <FloatingNav />
      
      {/* Hero Section */}
      <section className="container mx-auto px-4 pt-32 pb-20">
        <div className="text-center max-w-4xl mx-auto">
          <h1 className="text-5xl md:text-7xl font-bold mb-6">
            <span className="neon-text">The Universal</span>
            <br />
            Service Ecosystem
          </h1>
          <p className="text-xl md:text-2xl text-white/70 mb-8">
            Book anything, offer anything, instantly. The operating system for real-world interactions.
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center mb-12">
            <Link href="/explore" className="button-primary flex items-center justify-center gap-2">
              Start Exploring <ArrowRight size={18} />
            </Link>
            <Link href="/auth/sign-up" className="button-secondary">
              Become a Provider
            </Link>
          </div>
          
          {/* Stats */}
          <div className="grid grid-cols-3 gap-8 glass-card p-8 rounded-2xl">
            <div>
              <div className="text-3xl font-bold neon-green">10K+</div>
              <div className="text-sm text-white/70">Active Services</div>
            </div>
            <div>
              <div className="text-3xl font-bold neon-blue">50K+</div>
              <div className="text-sm text-white/70">Users</div>
            </div>
            <div>
              <div className="text-3xl font-bold neon-purple">4.9★</div>
              <div className="text-sm text-white/70">Avg Rating</div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="container mx-auto px-4 py-20">
        <h2 className="text-3xl md:text-4xl font-bold text-center mb-12">
          Everything You Need, <span className="neon-text">One Platform</span>
        </h2>
        
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          <div className="glass-card p-6 hover:scale-105 transition-transform">
            <div className="w-12 h-12 rounded-lg neon-gradient flex items-center justify-center text-black mb-4">
              <MapPin size={24} />
            </div>
            <h3 className="text-xl font-semibold mb-2">Local Services</h3>
            <p className="text-white/70">
              Find trusted professionals in your neighborhood. From home cleaning to personal training.
            </p>
          </div>
          
          <div className="glass-card p-6 hover:scale-105 transition-transform">
            <div className="w-12 h-12 rounded-lg neon-gradient flex items-center justify-center text-black mb-4">
              <Globe size={24} />
            </div>
            <h3 className="text-xl font-semibold mb-2">Global Marketplace</h3>
            <p className="text-white/70">
              Connect with freelancers and experts worldwide. Web development, design, consulting.
            </p>
          </div>
          
          <div className="glass-card p-6 hover:scale-105 transition-transform">
            <div className="w-12 h-12 rounded-lg neon-gradient flex items-center justify-center text-black mb-4">
              <Shield size={24} />
            </div>
            <h3 className="text-xl font-semibold mb-2">Secure Escrow</h3>
            <p className="text-white/70">
              Payment protection for every transaction. Funds released only when you&apos;re satisfied.
            </p>
          </div>
          
          <div className="glass-card p-6 hover:scale-105 transition-transform">
            <div className="w-12 h-12 rounded-lg neon-gradient-2 flex items-center justify-center text-black mb-4">
              <Zap size={24} />
            </div>
            <h3 className="text-xl font-semibold mb-2">Instant Booking</h3>
            <p className="text-white/70">
              Real-time availability. Book services instantly with automated scheduling.
            </p>
          </div>
          
          <div className="glass-card p-6 hover:scale-105 transition-transform">
            <div className="w-12 h-12 rounded-lg neon-gradient-2 flex items-center justify-center text-black mb-4">
              <Users size={24} />
            </div>
            <h3 className="text-xl font-semibold mb-2">Community Biomes</h3>
            <p className="text-white/70">
              Join interest-based groups. Organize events, share resources, build connections.
            </p>
          </div>
          
          <div className="glass-card p-6 hover:scale-105 transition-transform">
            <div className="w-12 h-12 rounded-lg neon-gradient-2 flex items-center justify-center text-black mb-4">
              <Star size={24} />
            </div>
            <h3 className="text-xl font-semibold mb-2">Trust System</h3>
            <p className="text-white/70">
              Verified profiles, reviews, and identity verification for complete peace of mind.
            </p>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="container mx-auto px-4 py-20">
        <h2 className="text-3xl md:text-4xl font-bold text-center mb-12">
          How It <span className="neon-text">Works</span>
        </h2>
        
        <div className="grid md:grid-cols-3 gap-8 max-w-4xl mx-auto">
          <div className="text-center">
            <div className="w-16 h-16 rounded-full neon-gradient flex items-center justify-center text-black font-bold text-2xl mx-auto mb-4">
              1
            </div>
            <h3 className="text-xl font-semibold mb-2">Search & Discover</h3>
            <p className="text-white/70">
              Find exactly what you need - locally or globally. Filter by location, price, availability.
            </p>
          </div>
          
          <div className="text-center">
            <div className="w-16 h-16 rounded-full neon-gradient flex items-center justify-center text-black font-bold text-2xl mx-auto mb-4">
              2
            </div>
            <h3 className="text-xl font-semibold mb-2">Book & Pay Securely</h3>
            <p className="text-white/70">
              Instant booking with escrow protection. Your payment is safe until service completion.
            </p>
          </div>
          
          <div className="text-center">
            <div className="w-16 h-16 rounded-full neon-gradient flex items-center justify-center text-black font-bold text-2xl mx-auto mb-4">
              3
            </div>
            <h3 className="text-xl font-semibold mb-2">Rate & Grow</h3>
            <p className="text-white/70">
              Leave reviews, build your reputation, and become part of the ecosystem.
            </p>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="container mx-auto px-4 py-20">
        <div className="glass-card p-12 text-center border border-[#00FFAD]/20">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            Ready to Join the <span className="neon-text">Revolution?</span>
          </h2>
          <p className="text-xl text-white/70 mb-8 max-w-2xl mx-auto">
            Whether you need a service or want to offer one, ECOSYSTEM is your universal platform for everything.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/explore" className="button-primary">
              Find Services
            </Link>
            <Link href="/provider/onboarding" className="button-secondary">
              Start Earning
            </Link>
          </div>
        </div>
      </section>
    </div>
  )
}