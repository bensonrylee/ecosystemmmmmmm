'use client'
import { useState } from 'react'
import Link from 'next/link'
import { Home, Search, Plus, MessageCircle, User, Menu, X } from 'lucide-react'
import { useUser } from '@clerk/nextjs'
import NotificationBell from '@/components/notifications/NotificationBell'

export function FloatingNav() {
  const { isSignedIn } = useUser()
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)

  return (
    <>
      {/* Desktop Navigation */}
      <nav className="hidden md:flex fixed top-4 left-1/2 -translate-x-1/2 glass-card px-2 py-2 z-50">
        <div className="flex items-center gap-1">
          <Link 
            href="/" 
            className="px-4 py-2 rounded-lg hover:bg-white/10 transition-colors flex items-center gap-2"
          >
            <Home size={18} />
            <span className="text-sm font-medium">Home</span>
          </Link>
          <Link 
            href="/explore" 
            className="px-4 py-2 rounded-lg hover:bg-white/10 transition-colors flex items-center gap-2"
          >
            <Search size={18} />
            <span className="text-sm font-medium">Explore</span>
          </Link>
          <Link 
            href="/request" 
            className="px-4 py-2 rounded-lg neon-gradient text-black font-semibold flex items-center gap-2"
          >
            <Plus size={18} />
            <span className="text-sm">Create</span>
          </Link>
          <Link 
            href="/chat" 
            className="px-4 py-2 rounded-lg hover:bg-white/10 transition-colors flex items-center gap-2"
          >
            <MessageCircle size={18} />
            <span className="text-sm font-medium">Messages</span>
          </Link>
          {isSignedIn && <NotificationBell />}
          {isSignedIn ? (
            <Link 
              href="/dashboard" 
              className="px-4 py-2 rounded-lg hover:bg-white/10 transition-colors flex items-center gap-2"
            >
              <User size={18} />
              <span className="text-sm font-medium">Profile</span>
            </Link>
          ) : (
            <Link 
              href="/auth/sign-in" 
              className="px-4 py-2 rounded-lg hover:bg-white/10 transition-colors flex items-center gap-2"
            >
              <User size={18} />
              <span className="text-sm font-medium">Sign In</span>
            </Link>
          )}
        </div>
      </nav>

      {/* Mobile Navigation Toggle */}
      <button
        onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
        className="md:hidden fixed top-4 right-4 glass-card p-3 z-50"
      >
        {isMobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
      </button>

      {/* Mobile Navigation Menu */}
      {isMobileMenuOpen && (
        <div className="md:hidden fixed inset-0 bg-black/90 backdrop-blur-xl z-40">
          <nav className="flex flex-col items-center justify-center h-full gap-6">
            <Link 
              href="/" 
              onClick={() => setIsMobileMenuOpen(false)}
              className="text-2xl font-medium hover:text-[#00FFAD] transition-colors"
            >
              Home
            </Link>
            <Link 
              href="/explore" 
              onClick={() => setIsMobileMenuOpen(false)}
              className="text-2xl font-medium hover:text-[#00FFAD] transition-colors"
            >
              Explore
            </Link>
            <Link 
              href="/request" 
              onClick={() => setIsMobileMenuOpen(false)}
              className="text-2xl font-medium hover:text-[#00FFAD] transition-colors"
            >
              Create
            </Link>
            <Link 
              href="/chat" 
              onClick={() => setIsMobileMenuOpen(false)}
              className="text-2xl font-medium hover:text-[#00FFAD] transition-colors"
            >
              Messages
            </Link>
            {isSignedIn ? (
              <Link 
                href="/dashboard" 
                onClick={() => setIsMobileMenuOpen(false)}
                className="text-2xl font-medium hover:text-[#00FFAD] transition-colors"
              >
                Profile
              </Link>
            ) : (
              <Link 
                href="/auth/sign-in" 
                onClick={() => setIsMobileMenuOpen(false)}
                className="text-2xl font-medium hover:text-[#00FFAD] transition-colors"
              >
                Sign In
              </Link>
            )}
          </nav>
        </div>
      )}
    </>
  )
}