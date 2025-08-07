'use client'
import { useState, useEffect } from 'react'
import { loadStripe } from '@stripe/stripe-js'
import {
  Elements,
  CardElement,
  useStripe,
  useElements
} from '@stripe/react-stripe-js'
import { Shield, Clock, AlertCircle } from 'lucide-react'

const stripePromise = loadStripe(process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY!)

interface PaymentFlowProps {
  serviceTitle: string
  providerName: string
  providerId: string
  serviceId: string
  bookingId: string
  totalAmount: number
  onPaymentSuccess: () => void
}

const cardElementOptions = {
  style: {
    base: {
      fontSize: '16px',
      color: '#ffffff',
      '::placeholder': {
        color: 'rgba(255, 255, 255, 0.5)',
      },
    },
    invalid: {
      color: '#ff6b6b',
    },
  },
}

function PaymentForm({
  serviceTitle,
  providerId,
  serviceId,
  bookingId,
  totalAmount,
  onPaymentSuccess
}: PaymentFlowProps) {
  const stripe = useStripe()
  const elements = useElements()
  const [isProcessing, setIsProcessing] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [pricing, setPricing] = useState<{
    basePrice: number;
    platformFee: number;
    tax: number;
    total: number;
    currency: string;
  } | null>(null)
  const [clientSecret, setClientSecret] = useState<string | null>(null)
  
  useEffect(() => {
    // Create payment intent on mount
    createPaymentIntent()
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [totalAmount])
  
  const createPaymentIntent = async () => {
    try {
      const response = await fetch('/api/stripe/payments/create-intent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          amount: totalAmount,
          providerId,
          serviceId,
          serviceName: serviceTitle,
          bookingId,
        })
      })
      
      if (!response.ok) {
        throw new Error('Failed to create payment intent')
      }
      
      const data = await response.json()
      setClientSecret(data.clientSecret)
      setPricing(data.pricing)
    } catch (err) {
      console.error('Error creating payment intent:', err)
      setError((err as Error).message || 'Failed to initialize payment')
    }
  }
  
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!stripe || !elements || !clientSecret) return
    
    setIsProcessing(true)
    setError(null)
    
    try {
      // Get card element
      const cardElement = elements.getElement(CardElement)
      if (!cardElement) {
        throw new Error('Card element not found')
      }
      
      // Confirm payment
      const result = await stripe.confirmCardPayment(clientSecret, {
        payment_method: {
          card: cardElement,
        }
      })
      
      if (result.error) {
        setError(result.error.message || 'Payment failed')
      } else if (result.paymentIntent?.status === 'requires_capture') {
        // Payment authorized and held in escrow
        console.log('Payment held in escrow:', result.paymentIntent.id)
        onPaymentSuccess()
      } else if (result.paymentIntent?.status === 'succeeded') {
        // Payment succeeded (immediate capture)
        onPaymentSuccess()
      }
    } catch (error) {
      console.error('Payment failed:', error)
      setError((error as Error).message || 'Payment failed. Please try again.')
    }
    
    setIsProcessing(false)
  }
  
  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Booking Summary */}
      <div className="glass-card p-6">
        <h3 className="text-lg font-semibold mb-4">Booking Summary</h3>
        <div className="space-y-2">
          <div className="flex justify-between">
            <span>{serviceTitle}</span>
            <span>${totalAmount}</span>
          </div>
          {pricing && (
            <>
              <div className="flex justify-between text-sm text-white/70">
                <span>Platform Fee (7%)</span>
                <span>${(pricing.platformFee / 100).toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-sm text-white/70">
                <span>Tax (13% HST)</span>
                <span>${(pricing.tax / 100).toFixed(2)}</span>
              </div>
              <div className="border-t border-white/10 pt-2 mt-2">
                <div className="flex justify-between font-semibold">
                  <span>Total</span>
                  <span>${(pricing.total / 100).toFixed(2)}</span>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
      
      {/* Escrow Protection */}
      <div className="glass-card p-4 border border-[#00FFAD]/30">
        <div className="flex items-center gap-3">
          <Shield className="text-[#00FFAD]" size={20} />
          <div>
            <h4 className="font-semibold text-[#00FFAD]">Secure Escrow Payment</h4>
            <p className="text-sm text-white/70">
              Payment held until service completion • Automatic dispute protection
            </p>
          </div>
        </div>
      </div>
      
      {/* Payment Method */}
      <div className="glass-card p-6">
        <h3 className="text-lg font-semibold mb-4">Payment Method</h3>
        <div className="p-4 bg-white/5 rounded-lg border border-white/10">
          <CardElement options={cardElementOptions} />
        </div>
      </div>
      
      {/* Error Message */}
      {error && (
        <div className="flex items-center gap-2 p-4 bg-red-500/10 border border-red-500/30 rounded-lg">
          <AlertCircle className="text-red-500" size={20} />
          <span className="text-red-500">{error}</span>
        </div>
      )}
      
      {/* Submit Button */}
      <button
        type="submit"
        disabled={!stripe || isProcessing || !clientSecret}
        className={`
          w-full py-4 px-6 rounded-xl font-semibold text-black transition-all
          ${isProcessing || !stripe || !clientSecret
            ? 'bg-white/20 cursor-not-allowed' 
            : 'bg-gradient-to-r from-[#00FFAD] to-[#00D4FF] hover:scale-105 hover:shadow-xl hover:shadow-[#00FFAD]/30'
          }
        `}
      >
        {isProcessing ? (
          <div className="flex items-center justify-center gap-2">
            <Clock className="animate-spin" size={20} />
            Processing...
          </div>
        ) : (
          `Confirm & Pay ${pricing ? '$' + (pricing.total / 100).toFixed(2) : ''}`
        )}
      </button>
      
      <p className="text-xs text-white/50 text-center">
        By proceeding, you agree to our Terms of Service and Escrow Policy
      </p>
    </form>
  )
}

export function PaymentFlow(props: PaymentFlowProps) {
  return (
    <Elements stripe={stripePromise}>
      <PaymentForm {...props} />
    </Elements>
  )
}