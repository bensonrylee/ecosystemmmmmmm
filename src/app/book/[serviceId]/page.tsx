'use client'
import { useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { FloatingNav } from '@/components/ui/navigation/FloatingNav'
import { CalendarView } from '@/components/ui/booking/CalendarView'
import { PaymentFlow } from '@/components/ui/payments/PaymentFlow'
import { MapPin, Clock, Star, Shield, Check } from 'lucide-react'

// Mock service data - would come from API
const mockService = {
  id: '1',
  title: 'Deep House Cleaning',
  provider: {
    id: 'acct_1234567890',
    name: 'Sarah Miller',
    avatar: '👩',
    rating: 4.9,
    reviewCount: 127,
    verified: true,
  },
  price: 120,
  duration: '3 hours',
  location: 'Within 5km radius',
  description: 'Professional deep cleaning service for your entire home. Includes all rooms, appliances, and detailed attention to every corner.',
  includes: [
    'Living areas & bedrooms',
    'Kitchen deep clean',
    'Bathroom sanitization',
    'Floor mopping & vacuuming',
    'Window cleaning (interior)',
    'Eco-friendly products',
  ],
  availableDates: [
    new Date(2024, 0, 5),
    new Date(2024, 0, 6),
    new Date(2024, 0, 8),
    new Date(2024, 0, 10),
    new Date(2024, 0, 12),
    new Date(2024, 0, 15),
  ],
  timeSlots: ['9:00 AM', '12:00 PM', '3:00 PM', '6:00 PM'],
}

export default function BookingPage() {
  const params = useParams()
  const router = useRouter()
  const serviceId = params.serviceId as string
  
  const [step, setStep] = useState<'details' | 'schedule' | 'payment' | 'confirmation'>('details')
  const [selectedDate, setSelectedDate] = useState<Date | null>(null)
  const [selectedTime, setSelectedTime] = useState<string | null>(null)
  const [bookingId] = useState(`booking_${Date.now()}`)

  const handleDateSelect = (date: Date) => {
    setSelectedDate(date)
  }

  const handleTimeSelect = (time: string) => {
    setSelectedTime(time)
  }

  const handlePaymentSuccess = () => {
    setStep('confirmation')
  }

  const canProceedToPayment = selectedDate && selectedTime

  return (
    <div className="min-h-screen bg-gradient-to-br from-black via-slate-900 to-blue-900">
      <FloatingNav />
      
      <div className="container mx-auto px-4 pt-24 pb-8">
        {/* Progress Steps */}
        <div className="flex items-center justify-center mb-8">
          <div className="flex items-center gap-4">
            <div className={`flex items-center gap-2 ${step === 'details' ? 'text-[#00FFAD]' : 'text-white/50'}`}>
              <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                step === 'details' ? 'bg-gradient-to-r from-[#00FFAD] to-[#00D4FF] text-black' : 'bg-white/10'
              }`}>
                1
              </div>
              <span className="hidden md:inline">Details</span>
            </div>
            
            <div className="w-12 h-0.5 bg-white/20"></div>
            
            <div className={`flex items-center gap-2 ${step === 'schedule' ? 'text-[#00FFAD]' : 'text-white/50'}`}>
              <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                step === 'schedule' ? 'bg-gradient-to-r from-[#00FFAD] to-[#00D4FF] text-black' : 'bg-white/10'
              }`}>
                2
              </div>
              <span className="hidden md:inline">Schedule</span>
            </div>
            
            <div className="w-12 h-0.5 bg-white/20"></div>
            
            <div className={`flex items-center gap-2 ${step === 'payment' ? 'text-[#00FFAD]' : 'text-white/50'}`}>
              <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                step === 'payment' ? 'bg-gradient-to-r from-[#00FFAD] to-[#00D4FF] text-black' : 'bg-white/10'
              }`}>
                3
              </div>
              <span className="hidden md:inline">Payment</span>
            </div>
          </div>
        </div>

        <div className="max-w-4xl mx-auto">
          {step === 'details' && (
            <div className="grid md:grid-cols-2 gap-8">
              {/* Service Details */}
              <div className="space-y-6">
                <div className="glass-card p-6">
                  <h1 className="text-2xl font-bold mb-4">{mockService.title}</h1>
                  
                  <div className="flex items-center gap-4 mb-4">
                    <div className="w-12 h-12 rounded-xl bg-gradient-to-r from-[#00FFAD] to-[#00D4FF] flex items-center justify-center text-2xl">
                      {mockService.provider.avatar}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-semibold">{mockService.provider.name}</span>
                        {mockService.provider.verified && (
                          <Shield className="text-[#00FFAD]" size={16} />
                        )}
                      </div>
                      <div className="flex items-center gap-2 text-sm text-white/70">
                        <Star size={14} className="text-yellow-400 fill-yellow-400" />
                        {mockService.provider.rating} ({mockService.provider.reviewCount} reviews)
                      </div>
                    </div>
                  </div>
                  
                  <p className="text-white/70 mb-4">{mockService.description}</p>
                  
                  <div className="space-y-2">
                    <div className="flex items-center gap-2 text-sm">
                      <Clock size={16} className="text-[#00FFAD]" />
                      Duration: {mockService.duration}
                    </div>
                    <div className="flex items-center gap-2 text-sm">
                      <MapPin size={16} className="text-[#00FFAD]" />
                      Service Area: {mockService.location}
                    </div>
                  </div>
                </div>
                
                <div className="glass-card p-6">
                  <h3 className="font-semibold mb-3">What&apos;s Included</h3>
                  <div className="space-y-2">
                    {mockService.includes.map((item, index) => (
                      <div key={index} className="flex items-center gap-2 text-sm text-white/70">
                        <Check className="text-[#00FFAD]" size={16} />
                        {item}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
              
              {/* Pricing Summary */}
              <div className="space-y-6">
                <div className="glass-card p-6 sticky top-24">
                  <h3 className="text-xl font-semibold mb-4">Booking Summary</h3>
                  
                  <div className="space-y-3 mb-6">
                    <div className="flex justify-between">
                      <span>Service Price</span>
                      <span className="font-semibold">${mockService.price}</span>
                    </div>
                    <div className="flex justify-between text-sm text-white/70">
                      <span>Platform Fee (7%)</span>
                      <span>${(mockService.price * 0.07).toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between text-sm text-white/70">
                      <span>Tax (13% HST)</span>
                      <span>${(mockService.price * 1.07 * 0.13).toFixed(2)}</span>
                    </div>
                    <div className="border-t border-white/10 pt-3">
                      <div className="flex justify-between text-lg font-semibold">
                        <span>Total</span>
                        <span className="text-[#00FFAD]">
                          ${(mockService.price * 1.07 * 1.13).toFixed(2)}
                        </span>
                      </div>
                    </div>
                  </div>
                  
                  <button
                    onClick={() => setStep('schedule')}
                    className="w-full button-primary"
                  >
                    Continue to Schedule
                  </button>
                  
                  <p className="text-xs text-white/50 text-center mt-4">
                    Free cancellation up to 24 hours before service
                  </p>
                </div>
              </div>
            </div>
          )}

          {step === 'schedule' && (
            <div className="space-y-6">
              <h2 className="text-2xl font-bold text-center mb-6">
                Select Date & Time
              </h2>
              
              <div className="grid md:grid-cols-2 gap-6">
                <CalendarView
                  availableDates={mockService.availableDates}
                  selectedDate={selectedDate || undefined}
                  onDateSelect={handleDateSelect}
                />
                
                <div className="glass-card p-6">
                  <h3 className="font-semibold mb-4">Available Time Slots</h3>
                  {selectedDate ? (
                    <div className="grid grid-cols-2 gap-3">
                      {mockService.timeSlots.map((time) => (
                        <button
                          key={time}
                          onClick={() => handleTimeSelect(time)}
                          className={`p-3 rounded-lg transition-all ${
                            selectedTime === time
                              ? 'bg-gradient-to-r from-[#00FFAD] to-[#00D4FF] text-black font-semibold'
                              : 'glass-card hover:bg-white/10'
                          }`}
                        >
                          {time}
                        </button>
                      ))}
                    </div>
                  ) : (
                    <p className="text-white/50 text-center py-8">
                      Select a date to see available times
                    </p>
                  )}
                </div>
              </div>
              
              <div className="flex gap-4 justify-center">
                <button
                  onClick={() => setStep('details')}
                  className="button-secondary"
                >
                  Back
                </button>
                <button
                  onClick={() => setStep('payment')}
                  disabled={!canProceedToPayment}
                  className={`button-primary ${!canProceedToPayment ? 'opacity-50 cursor-not-allowed' : ''}`}
                >
                  Continue to Payment
                </button>
              </div>
            </div>
          )}

          {step === 'payment' && (
            <div className="max-w-2xl mx-auto">
              <h2 className="text-2xl font-bold text-center mb-6">
                Secure Payment
              </h2>
              
              <PaymentFlow
                serviceTitle={mockService.title}
                providerName={mockService.provider.name}
                providerId={mockService.provider.id}
                serviceId={serviceId}
                bookingId={bookingId}
                totalAmount={mockService.price}
                onPaymentSuccess={handlePaymentSuccess}
              />
              
              <button
                onClick={() => setStep('schedule')}
                className="w-full button-secondary mt-4"
              >
                Back to Schedule
              </button>
            </div>
          )}

          {step === 'confirmation' && (
            <div className="text-center space-y-6">
              <div className="w-20 h-20 rounded-full bg-gradient-to-r from-[#00FFAD] to-[#00D4FF] flex items-center justify-center mx-auto">
                <Check size={40} className="text-black" />
              </div>
              
              <h2 className="text-3xl font-bold">
                Booking <span className="neon-text">Confirmed!</span>
              </h2>
              
              <p className="text-xl text-white/70">
                Your service has been booked successfully
              </p>
              
              <div className="glass-card p-6 max-w-md mx-auto text-left">
                <h3 className="font-semibold mb-3">Booking Details</h3>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-white/70">Service:</span>
                    <span>{mockService.title}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-white/70">Provider:</span>
                    <span>{mockService.provider.name}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-white/70">Date:</span>
                    <span>{selectedDate?.toLocaleDateString()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-white/70">Time:</span>
                    <span>{selectedTime}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-white/70">Booking ID:</span>
                    <span className="font-mono text-xs">{bookingId}</span>
                  </div>
                </div>
              </div>
              
              <div className="flex gap-4 justify-center">
                <button
                  onClick={() => router.push('/dashboard')}
                  className="button-primary"
                >
                  Go to Dashboard
                </button>
                <button
                  onClick={() => router.push('/chat')}
                  className="button-secondary"
                >
                  Message Provider
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}