import { 
  ref, 
  onValue, 
  set, 
  update,
  DataSnapshot,
  off
} from 'firebase/database'
import { database } from './config'

export interface RealtimeBooking {
  id: string
  status: 'pending' | 'confirmed' | 'in_progress' | 'completed' | 'cancelled' | 'refunded'
  customerId: string
  providerId: string
  serviceId: string
  lastUpdate: number
  location?: {
    lat: number
    lng: number
  }
  estimatedArrival?: number
  actualStart?: number
  actualEnd?: number
  providerNotes?: string
  customerNotes?: string
}

// Update booking status in real-time
export async function updateBookingStatus(
  bookingId: string,
  status: RealtimeBooking['status'],
  additionalData?: Partial<RealtimeBooking>
): Promise<void> {
  const bookingRef = ref(database, `bookings/${bookingId}`)
  
  await update(bookingRef, {
    status,
    lastUpdate: Date.now(),
    ...additionalData
  })
}

// Subscribe to booking updates
export function subscribeToBooking(
  bookingId: string,
  callback: (booking: RealtimeBooking | null) => void
): () => void {
  const bookingRef = ref(database, `bookings/${bookingId}`)
  
  const listener = (snapshot: DataSnapshot) => {
    const data = snapshot.val()
    if (data) {
      callback({ id: bookingId, ...data })
    } else {
      callback(null)
    }
  }

  onValue(bookingRef, listener)

  return () => {
    off(bookingRef, 'value', listener)
  }
}

// Subscribe to user's bookings
export function subscribeToUserBookings(
  userId: string,
  role: 'customer' | 'provider',
  callback: (bookings: RealtimeBooking[]) => void
): () => void {
  const bookingsRef = ref(database, 'bookings')
  
  const listener = (snapshot: DataSnapshot) => {
    const data = snapshot.val()
    if (!data) {
      callback([])
      return
    }

    const bookings: RealtimeBooking[] = []
    const field = role === 'customer' ? 'customerId' : 'providerId'

    Object.entries(data).forEach(([id, booking]: [string, any]) => {
      if (booking[field] === userId) {
        bookings.push({ id, ...booking })
      }
    })

    // Sort by last update, newest first
    bookings.sort((a, b) => b.lastUpdate - a.lastUpdate)
    callback(bookings)
  }

  onValue(bookingsRef, listener)

  return () => {
    off(bookingsRef, 'value', listener)
  }
}

// Update provider location for tracking
export async function updateProviderLocation(
  bookingId: string,
  location: { lat: number; lng: number }
): Promise<void> {
  const bookingRef = ref(database, `bookings/${bookingId}/location`)
  await set(bookingRef, location)
}

// Start service (provider arrives)
export async function startService(bookingId: string): Promise<void> {
  await updateBookingStatus(bookingId, 'in_progress', {
    actualStart: Date.now()
  })
}

// Complete service
export async function completeService(bookingId: string): Promise<void> {
  await updateBookingStatus(bookingId, 'completed', {
    actualEnd: Date.now()
  })
}

// Add provider notes
export async function addProviderNotes(
  bookingId: string,
  notes: string
): Promise<void> {
  const notesRef = ref(database, `bookings/${bookingId}/providerNotes`)
  await set(notesRef, notes)
}

// Add customer notes
export async function addCustomerNotes(
  bookingId: string,
  notes: string
): Promise<void> {
  const notesRef = ref(database, `bookings/${bookingId}/customerNotes`)
  await set(notesRef, notes)
}

// Track booking timeline events
export interface BookingEvent {
  id?: string
  bookingId: string
  type: 'created' | 'confirmed' | 'started' | 'completed' | 'cancelled' | 'message' | 'location_update'
  timestamp: number
  description: string
  userId: string
  data?: any
}

export async function addBookingEvent(
  event: Omit<BookingEvent, 'id' | 'timestamp'>
): Promise<void> {
  const eventsRef = ref(database, `bookingEvents/${event.bookingId}`)
  const newEventRef = ref(database, `bookingEvents/${event.bookingId}/${Date.now()}`)
  
  await set(newEventRef, {
    ...event,
    timestamp: Date.now()
  })
}

// Subscribe to booking events
export function subscribeToBookingEvents(
  bookingId: string,
  callback: (events: BookingEvent[]) => void
): () => void {
  const eventsRef = ref(database, `bookingEvents/${bookingId}`)
  
  const listener = (snapshot: DataSnapshot) => {
    const data = snapshot.val()
    if (!data) {
      callback([])
      return
    }

    const events: BookingEvent[] = Object.entries(data)
      .map(([id, event]: [string, any]) => ({
        id,
        ...event
      }))
      .sort((a, b) => a.timestamp - b.timestamp)

    callback(events)
  }

  onValue(eventsRef, listener)

  return () => {
    off(eventsRef, 'value', listener)
  }
}

// Get active bookings count for provider
export async function getActiveBookingsCount(providerId: string): Promise<number> {
  return new Promise((resolve) => {
    const bookingsRef = ref(database, 'bookings')
    
    onValue(bookingsRef, (snapshot: DataSnapshot) => {
      const data = snapshot.val()
      if (!data) {
        resolve(0)
        return
      }

      const activeCount = Object.values(data)
        .filter((booking: any) => 
          booking.providerId === providerId &&
          ['confirmed', 'in_progress'].includes(booking.status)
        ).length

      resolve(activeCount)
    }, { onlyOnce: true })
  })
}

// Set estimated arrival time
export async function setEstimatedArrival(
  bookingId: string,
  estimatedArrival: number
): Promise<void> {
  const arrivalRef = ref(database, `bookings/${bookingId}/estimatedArrival`)
  await set(arrivalRef, estimatedArrival)
}