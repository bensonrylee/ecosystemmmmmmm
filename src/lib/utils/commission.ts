// Commission calculation system for ECOSYSTEM platform
// Competitive 10%/8% model vs competitors' 15-20%

import { CommissionTier } from '@/lib/types/database'

// Commission tiers configuration
export const COMMISSION_TIERS: Record<string, CommissionTier> = {
  founding: {
    name: 'Founding Provider',
    rate: 0.08, // 8% for first 1000 providers
    benefits: [
      'Reduced 8% commission rate (lifetime)',
      'Priority customer support',
      'Featured listing placement',
      'Advanced analytics dashboard',
      'Early access to new features',
      'Founding provider badge',
      'Priority in search results'
    ],
    isFoundingProvider: true
  },
  standard: {
    name: 'Standard Provider', 
    rate: 0.10, // 10% standard rate
    benefits: [
      'Competitive 10% commission rate',
      'Full platform access',
      'Basic analytics',
      'Standard customer support',
      'All core features'
    ],
    isFoundingProvider: false
  }
}

// Competitive analysis - your advantage
export const COMPETITOR_RATES = {
  fiverr: 0.20,      // 20% - You save 50-60%!
  upwork: 0.20,      // 20% - You save 50-60%!
  thumbtack: 0.15,   // 15% - You save 33-47%!
  taskrabbit: 0.15,  // 15% - You save 33-47%!
  rover: 0.20,       // 20% - You save 50-60%!
  handy: 0.20,       // 20% - You save 50-60%!
  ecosystem: 0.10,   // 10% (8% founding) - Best in market!
}

// Calculate commission and fees
export function calculateCommission(
  amount: number, // Amount in cents
  isFoundingProvider: boolean = false
): {
  subtotal: number
  platformFee: number
  providerEarnings: number
  taxes: number
  total: number
  tier: CommissionTier
  commissionRate: number
} {
  const tier = isFoundingProvider ? COMMISSION_TIERS.founding : COMMISSION_TIERS.standard
  const commissionRate = tier.rate
  const taxRate = 0.13 // 13% HST for Ontario - adjust based on location
  
  const subtotal = amount
  const platformFee = Math.round(subtotal * commissionRate)
  const providerEarnings = subtotal - platformFee
  const taxes = Math.round(subtotal * taxRate)
  const total = subtotal + taxes
  
  return {
    subtotal,
    platformFee,
    providerEarnings,
    taxes,
    total,
    tier,
    commissionRate
  }
}

// Calculate competitive advantage
export function getCompetitiveAdvantage(
  amount: number, 
  isFoundingProvider: boolean = false
): {
  ecosystemFee: number
  competitorAvgFee: number
  savings: number
  savingsPercent: number
  vsCompetitors: Record<string, { fee: number; savings: number }>
} {
  const ecosystemRate = isFoundingProvider ? 0.08 : 0.10
  const competitorAvgRate = 0.175 // Average of major competitors
  
  const ecosystemFee = Math.round(amount * ecosystemRate)
  const competitorAvgFee = Math.round(amount * competitorAvgRate)
  const savings = competitorAvgFee - ecosystemFee
  const savingsPercent = ((savings / competitorAvgFee) * 100)
  
  // Calculate savings vs each competitor
  const vsCompetitors: Record<string, { fee: number; savings: number }> = {}
  Object.entries(COMPETITOR_RATES).forEach(([platform, rate]) => {
    if (platform !== 'ecosystem') {
      const competitorFee = Math.round(amount * rate)
      vsCompetitors[platform] = {
        fee: competitorFee,
        savings: competitorFee - ecosystemFee
      }
    }
  })
  
  return {
    ecosystemFee,
    competitorAvgFee,
    savings,
    savingsPercent,
    vsCompetitors
  }
}

// Format commission display
export function formatCommissionDisplay(
  calculation: ReturnType<typeof calculateCommission>
): {
  subtotalDisplay: string
  platformFeeDisplay: string
  providerEarningsDisplay: string
  taxesDisplay: string
  totalDisplay: string
  commissionPercentDisplay: string
} {
  return {
    subtotalDisplay: `$${(calculation.subtotal / 100).toFixed(2)}`,
    platformFeeDisplay: `$${(calculation.platformFee / 100).toFixed(2)}`,
    providerEarningsDisplay: `$${(calculation.providerEarnings / 100).toFixed(2)}`,
    taxesDisplay: `$${(calculation.taxes / 100).toFixed(2)}`,
    totalDisplay: `$${(calculation.total / 100).toFixed(2)}`,
    commissionPercentDisplay: `${(calculation.commissionRate * 100).toFixed(0)}%`
  }
}

// Check if provider qualifies for founding rate
export async function checkFoundingProviderStatus(userId: string): Promise<boolean> {
  try {
    const { createClient } = await import('@/lib/supabase/client')
    const supabase = createClient()
    
    // Check if user is in first 1000 providers
    const { data: profile } = await supabase
      .from('profiles')
      .select('created_at, is_provider')
      .eq('user_id', userId)
      .single()
    
    if (!profile || !profile.is_provider) {
      return false
    }
    
    // Count how many providers registered before this user
    const { count } = await supabase
      .from('profiles')
      .select('*', { count: 'exact', head: true })
      .eq('is_provider', true)
      .lt('created_at', profile.created_at)
    
    // First 1000 providers get founding rate
    return (count || 0) < 1000
  } catch (error) {
    console.error('Error checking founding provider status:', error)
    return false
  }
}

// Marketing message for providers
export function getMarketingMessage(isFoundingProvider: boolean): string {
  if (isFoundingProvider) {
    return "🎉 Founding Provider: You're saving 60% compared to other platforms with our exclusive 8% rate!"
  }
  return "💰 Save 50% or more compared to other platforms with our competitive 10% commission rate!"
}

// Calculate annual savings
export function calculateAnnualSavings(
  monthlyEarnings: number,
  isFoundingProvider: boolean = false
): {
  vsEcosystem: number
  vsFiverr: number
  vsUpwork: number
  vsAverage: number
  message: string
} {
  const ecosystemRate = isFoundingProvider ? 0.08 : 0.10
  const annualEarnings = monthlyEarnings * 12
  
  const vsEcosystem = Math.round(annualEarnings * ecosystemRate)
  const vsFiverr = Math.round(annualEarnings * COMPETITOR_RATES.fiverr) - vsEcosystem
  const vsUpwork = Math.round(annualEarnings * COMPETITOR_RATES.upwork) - vsEcosystem
  const vsAverage = Math.round(annualEarnings * 0.175) - vsEcosystem
  
  const message = `With ECOSYSTEM, you'll save $${(vsAverage / 100).toFixed(0)} per year compared to other platforms!`
  
  return {
    vsEcosystem,
    vsFiverr,
    vsUpwork,
    vsAverage,
    message
  }
}