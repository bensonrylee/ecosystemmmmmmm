'use client'
import { useState, useEffect } from 'react'
import { FloatingNav } from '@/components/ui/navigation/FloatingNav'
import { DollarSign, TrendingUp, Clock, CreditCard, Calendar, ArrowUpRight, ArrowDownRight } from 'lucide-react'
import { formatAmount } from '@/lib/stripe/utils'

interface EarningsData {
  totalEarnings: number
  pendingPayouts: number
  availableBalance: number
  monthlyEarnings: number
  weeklyGrowth: number
  upcomingPayouts: Array<{
    amount: number
    arrivalDate: string
    status: string
  }>
  recentTransactions: Array<{
    id: string
    amount: number
    description: string
    date: string
    status: string
    type: 'payment' | 'payout' | 'refund'
  }>
}

export default function ProviderEarnings() {
  const [earnings, setEarnings] = useState<EarningsData | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [timeRange, setTimeRange] = useState<'week' | 'month' | 'year'>('month')

  useEffect(() => {
    fetchEarnings()
  }, [timeRange])

  const fetchEarnings = async () => {
    setIsLoading(true)
    try {
      // TODO: Replace with actual API call
      // const response = await fetch(`/api/provider/earnings?range=${timeRange}`)
      // const data = await response.json()
      
      // Mock data for demonstration
      const mockData: EarningsData = {
        totalEarnings: 15780,
        pendingPayouts: 3250,
        availableBalance: 1890,
        monthlyEarnings: 5420,
        weeklyGrowth: 12.5,
        upcomingPayouts: [
          { amount: 1250, arrivalDate: '2024-01-05', status: 'pending' },
          { amount: 890, arrivalDate: '2024-01-08', status: 'pending' },
          { amount: 1110, arrivalDate: '2024-01-12', status: 'scheduled' },
        ],
        recentTransactions: [
          {
            id: '1',
            amount: 120,
            description: 'Deep House Cleaning - Sarah M.',
            date: '2024-01-02',
            status: 'completed',
            type: 'payment'
          },
          {
            id: '2',
            amount: 450,
            description: 'Payout to Bank Account',
            date: '2024-01-01',
            status: 'completed',
            type: 'payout'
          },
          {
            id: '3',
            amount: -80,
            description: 'Refund - Service Cancelled',
            date: '2023-12-30',
            status: 'completed',
            type: 'refund'
          },
        ]
      }
      
      setEarnings(mockData)
    } catch (error) {
      console.error('Error fetching earnings:', error)
    }
    setIsLoading(false)
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-black via-slate-900 to-blue-900 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#00FFAD]"></div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-black via-slate-900 to-blue-900">
      <FloatingNav />
      
      <div className="container mx-auto px-4 pt-24 pb-8">
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-3xl font-bold">
            Your <span className="neon-text">Earnings</span>
          </h1>
          
          <div className="flex gap-2">
            <button
              onClick={() => setTimeRange('week')}
              className={`px-4 py-2 rounded-lg transition-all ${
                timeRange === 'week' 
                  ? 'bg-gradient-to-r from-[#00FFAD] to-[#00D4FF] text-black' 
                  : 'glass-card hover:bg-white/10'
              }`}
            >
              Week
            </button>
            <button
              onClick={() => setTimeRange('month')}
              className={`px-4 py-2 rounded-lg transition-all ${
                timeRange === 'month' 
                  ? 'bg-gradient-to-r from-[#00FFAD] to-[#00D4FF] text-black' 
                  : 'glass-card hover:bg-white/10'
              }`}
            >
              Month
            </button>
            <button
              onClick={() => setTimeRange('year')}
              className={`px-4 py-2 rounded-lg transition-all ${
                timeRange === 'year' 
                  ? 'bg-gradient-to-r from-[#00FFAD] to-[#00D4FF] text-black' 
                  : 'glass-card hover:bg-white/10'
              }`}
            >
              Year
            </button>
          </div>
        </div>

        {/* Earnings Overview */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <div className="glass-card p-6">
            <div className="flex items-center justify-between mb-2">
              <DollarSign className="text-[#00FFAD]" size={24} />
              <span className="text-xs text-[#00FFAD]">+{earnings?.weeklyGrowth}%</span>
            </div>
            <div className="text-2xl font-bold">{formatAmount(earnings?.totalEarnings || 0, 'usd')}</div>
            <p className="text-sm text-white/70">Total Earnings</p>
          </div>
          
          <div className="glass-card p-6">
            <div className="flex items-center justify-between mb-2">
              <Clock className="text-[#00D4FF]" size={24} />
            </div>
            <div className="text-2xl font-bold">{formatAmount(earnings?.pendingPayouts || 0, 'usd')}</div>
            <p className="text-sm text-white/70">Pending Payouts</p>
          </div>
          
          <div className="glass-card p-6">
            <div className="flex items-center justify-between mb-2">
              <CreditCard className="text-[#B47EFF]" size={24} />
            </div>
            <div className="text-2xl font-bold">{formatAmount(earnings?.availableBalance || 0, 'usd')}</div>
            <p className="text-sm text-white/70">Available Balance</p>
          </div>
          
          <div className="glass-card p-6">
            <div className="flex items-center justify-between mb-2">
              <TrendingUp className="text-yellow-400" size={24} />
            </div>
            <div className="text-2xl font-bold">{formatAmount(earnings?.monthlyEarnings || 0, 'usd')}</div>
            <p className="text-sm text-white/70">This Month</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Upcoming Payouts */}
          <div className="glass-card p-6">
            <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
              <Calendar size={20} />
              Upcoming Payouts
            </h2>
            <div className="space-y-3">
              {earnings?.upcomingPayouts.map((payout, index) => (
                <div key={index} className="flex items-center justify-between p-3 bg-white/5 rounded-lg">
                  <div>
                    <div className="font-medium">{formatAmount(payout.amount, 'usd')}</div>
                    <div className="text-sm text-white/70">
                      Arrives {new Date(payout.arrivalDate).toLocaleDateString()}
                    </div>
                  </div>
                  <span className={`text-xs px-2 py-1 rounded-full ${
                    payout.status === 'pending' 
                      ? 'bg-yellow-500/20 text-yellow-400'
                      : 'bg-[#00FFAD]/20 text-[#00FFAD]'
                  }`}>
                    {payout.status}
                  </span>
                </div>
              ))}
              
              <button className="w-full button-secondary mt-4">
                Request Instant Payout
              </button>
            </div>
          </div>

          {/* Recent Transactions */}
          <div className="glass-card p-6">
            <h2 className="text-xl font-semibold mb-4">Recent Transactions</h2>
            <div className="space-y-3">
              {earnings?.recentTransactions.map((transaction) => (
                <div key={transaction.id} className="flex items-center justify-between p-3 bg-white/5 rounded-lg">
                  <div className="flex items-center gap-3">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                      transaction.type === 'payment' 
                        ? 'bg-[#00FFAD]/20'
                        : transaction.type === 'payout'
                        ? 'bg-[#00D4FF]/20'
                        : 'bg-red-500/20'
                    }`}>
                      {transaction.type === 'payment' ? (
                        <ArrowDownRight className="text-[#00FFAD]" size={16} />
                      ) : transaction.type === 'payout' ? (
                        <ArrowUpRight className="text-[#00D4FF]" size={16} />
                      ) : (
                        <ArrowUpRight className="text-red-400" size={16} />
                      )}
                    </div>
                    <div>
                      <div className="font-medium text-sm">{transaction.description}</div>
                      <div className="text-xs text-white/50">
                        {new Date(transaction.date).toLocaleDateString()}
                      </div>
                    </div>
                  </div>
                  <div className={`font-semibold ${
                    transaction.type === 'refund' ? 'text-red-400' : 'text-[#00FFAD]'
                  }`}>
                    {transaction.type === 'refund' ? '-' : '+'}{formatAmount(Math.abs(transaction.amount), 'usd')}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Stripe Connect Status */}
        <div className="mt-8 glass-card p-6 border border-[#00FFAD]/20">
          <h2 className="text-xl font-semibold mb-4">Payment Account Status</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="flex items-center gap-3">
              <div className="w-3 h-3 rounded-full bg-[#00FFAD]"></div>
              <span>Charges Enabled</span>
            </div>
            <div className="flex items-center gap-3">
              <div className="w-3 h-3 rounded-full bg-[#00FFAD]"></div>
              <span>Payouts Enabled</span>
            </div>
            <div className="flex items-center gap-3">
              <div className="w-3 h-3 rounded-full bg-[#00FFAD]"></div>
              <span>Identity Verified</span>
            </div>
          </div>
          <button className="mt-4 text-[#00FFAD] hover:text-[#00D4FF] transition-colors">
            Manage Stripe Account →
          </button>
        </div>
      </div>
    </div>
  )
}