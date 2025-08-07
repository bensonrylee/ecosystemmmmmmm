'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useUser } from '@clerk/nextjs'

export default function ProviderOnboarding() {
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const router = useRouter()
  const { user } = useUser()

  const handleBecomeProvider = async () => {
    if (!user) return

    setIsLoading(true)
    setError(null)

    try {
      const response = await fetch('/api/profiles/provider', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Failed to become provider')
      }

      // Redirect to Stripe onboarding if URL provided
      if (data.onboardingUrl) {
        window.location.href = data.onboardingUrl
      } else {
        // Already onboarded, go to provider dashboard
        router.push('/dashboard/provider')
      }
    } catch (err) {
      console.error('Error becoming provider:', err)
      setError(err instanceof Error ? err.message : 'Something went wrong')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="max-w-2xl mx-auto p-6">
      <div className="bg-black/40 backdrop-blur-xl rounded-2xl border border-white/10 p-8">
        <h2 className="text-3xl font-bold text-white mb-6">
          Become a Provider
        </h2>
        
        <div className="space-y-6 text-gray-300">
          <div>
            <h3 className="text-xl font-semibold text-white mb-3">
              Start Earning on ECOSYSTEM
            </h3>
            <p>
              Join thousands of providers offering services on our platform. 
              Set your own schedule, prices, and build your business.
            </p>
          </div>

          <div className="space-y-4">
            <h4 className="text-lg font-semibold text-white">What you&apos;ll get:</h4>
            <ul className="space-y-2">
              <li className="flex items-start">
                <span className="text-green-400 mr-2">✓</span>
                <span>Access to millions of potential customers</span>
              </li>
              <li className="flex items-start">
                <span className="text-green-400 mr-2">✓</span>
                <span>Secure payment processing with escrow protection</span>
              </li>
              <li className="flex items-start">
                <span className="text-green-400 mr-2">✓</span>
                <span>Keep 93% of your earnings (7% platform fee)</span>
              </li>
              <li className="flex items-start">
                <span className="text-green-400 mr-2">✓</span>
                <span>Professional dashboard to manage your services</span>
              </li>
              <li className="flex items-start">
                <span className="text-green-400 mr-2">✓</span>
                <span>Real-time messaging with customers</span>
              </li>
            </ul>
          </div>

          <div className="bg-yellow-500/10 border border-yellow-500/20 rounded-lg p-4">
            <p className="text-yellow-400 text-sm">
              <strong>Note:</strong> You&apos;ll be redirected to Stripe to complete your provider account setup. 
              This is required for payment processing and usually takes 5-10 minutes.
            </p>
          </div>

          {error && (
            <div className="bg-red-500/10 border border-red-500/20 rounded-lg p-4">
              <p className="text-red-400">{error}</p>
            </div>
          )}

          <button
            onClick={handleBecomeProvider}
            disabled={isLoading || !user}
            className="w-full py-3 px-6 bg-gradient-to-r from-blue-500 to-purple-600 text-white font-semibold rounded-lg hover:from-blue-600 hover:to-purple-700 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isLoading ? 'Setting up...' : 'Continue to Provider Setup'}
          </button>
        </div>
      </div>
    </div>
  )
}