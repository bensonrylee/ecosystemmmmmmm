import { 
  ref, 
  onValue, 
  set,
  onDisconnect,
  serverTimestamp,
  DataSnapshot,
  off
} from 'firebase/database'
import { database } from './config'

export interface UserPresence {
  userId: string
  status: 'online' | 'away' | 'offline'
  lastSeen: number
  device?: string
  location?: string
}

// Set user online status
export async function setUserOnline(userId: string): Promise<void> {
  const userStatusRef = ref(database, `presence/${userId}`)
  const connectedRef = ref(database, '.info/connected')

  onValue(connectedRef, async (snapshot: DataSnapshot) => {
    if (snapshot.val() === true) {
      // User is online
      await set(userStatusRef, {
        status: 'online',
        lastSeen: serverTimestamp(),
        device: getDeviceType()
      })

      // Set offline on disconnect
      onDisconnect(userStatusRef).set({
        status: 'offline',
        lastSeen: serverTimestamp()
      })
    }
  })
}

// Set user away status
export async function setUserAway(userId: string): Promise<void> {
  const userStatusRef = ref(database, `presence/${userId}`)
  
  await set(userStatusRef, {
    status: 'away',
    lastSeen: serverTimestamp(),
    device: getDeviceType()
  })
}

// Set user offline status
export async function setUserOffline(userId: string): Promise<void> {
  const userStatusRef = ref(database, `presence/${userId}`)
  
  await set(userStatusRef, {
    status: 'offline',
    lastSeen: serverTimestamp()
  })
}

// Subscribe to user presence
export function subscribeToUserPresence(
  userId: string,
  callback: (presence: UserPresence | null) => void
): () => void {
  const presenceRef = ref(database, `presence/${userId}`)
  
  const listener = (snapshot: DataSnapshot) => {
    const data = snapshot.val()
    if (data) {
      callback({
        userId,
        ...data,
        lastSeen: data.lastSeen || Date.now()
      })
    } else {
      callback(null)
    }
  }

  onValue(presenceRef, listener)

  return () => {
    off(presenceRef, 'value', listener)
  }
}

// Subscribe to multiple users' presence
export function subscribeToUsersPresence(
  userIds: string[],
  callback: (presences: Map<string, UserPresence>) => void
): () => void {
  const presences = new Map<string, UserPresence>()
  const unsubscribes: (() => void)[] = []

  userIds.forEach(userId => {
    const unsubscribe = subscribeToUserPresence(userId, (presence) => {
      if (presence) {
        presences.set(userId, presence)
      } else {
        presences.delete(userId)
      }
      callback(new Map(presences))
    })
    unsubscribes.push(unsubscribe)
  })

  return () => {
    unsubscribes.forEach(unsub => unsub())
  }
}

// Get device type
function getDeviceType(): string {
  if (typeof window === 'undefined') return 'server'
  
  const userAgent = window.navigator.userAgent
  
  if (/android/i.test(userAgent)) return 'android'
  if (/iPad|iPhone|iPod/.test(userAgent)) return 'ios'
  if (/mobile/i.test(userAgent)) return 'mobile'
  
  return 'desktop'
}

// Provider availability status
export interface ProviderAvailability {
  providerId: string
  isAvailable: boolean
  acceptingBookings: boolean
  currentBookings: number
  maxBookings: number
  nextAvailable?: number
  workingHours?: {
    start: string
    end: string
  }
}

// Set provider availability
export async function setProviderAvailability(
  providerId: string,
  availability: Partial<ProviderAvailability>
): Promise<void> {
  const availabilityRef = ref(database, `providerAvailability/${providerId}`)
  
  await update(availabilityRef, {
    ...availability,
    lastUpdate: serverTimestamp()
  })
}

// Toggle provider availability
export async function toggleProviderAvailability(
  providerId: string,
  isAvailable: boolean
): Promise<void> {
  const availabilityRef = ref(database, `providerAvailability/${providerId}/isAvailable`)
  await set(availabilityRef, isAvailable)
}

// Subscribe to provider availability
export function subscribeToProviderAvailability(
  providerId: string,
  callback: (availability: ProviderAvailability | null) => void
): () => void {
  const availabilityRef = ref(database, `providerAvailability/${providerId}`)
  
  const listener = (snapshot: DataSnapshot) => {
    const data = snapshot.val()
    if (data) {
      callback({
        providerId,
        ...data
      })
    } else {
      callback(null)
    }
  }

  onValue(availabilityRef, listener)

  return () => {
    off(availabilityRef, 'value', listener)
  }
}

// Activity tracking
export interface UserActivity {
  userId: string
  action: string
  timestamp: number
  metadata?: any
}

// Track user activity
export async function trackUserActivity(
  activity: Omit<UserActivity, 'timestamp'>
): Promise<void> {
  const activityRef = ref(database, `activity/${activity.userId}/${Date.now()}`)
  
  await set(activityRef, {
    ...activity,
    timestamp: serverTimestamp()
  })
}

// Get user's last activity
export async function getUserLastActivity(userId: string): Promise<UserActivity | null> {
  return new Promise((resolve) => {
    const activityRef = ref(database, `activity/${userId}`)
    
    onValue(activityRef, (snapshot: DataSnapshot) => {
      const data = snapshot.val()
      if (!data) {
        resolve(null)
        return
      }

      const activities = Object.entries(data)
        .map(([, activity]: [string, any]) => activity)
        .sort((a, b) => b.timestamp - a.timestamp)

      resolve(activities[0] || null)
    }, { onlyOnce: true })
  })
}

// Typing indicators for chat
export async function setTypingStatus(
  conversationId: string,
  userId: string,
  isTyping: boolean
): Promise<void> {
  const typingRef = ref(database, `typing/${conversationId}/${userId}`)
  
  if (isTyping) {
    await set(typingRef, {
      isTyping: true,
      timestamp: serverTimestamp()
    })
    
    // Auto-remove typing indicator after 5 seconds
    setTimeout(async () => {
      await set(typingRef, null)
    }, 5000)
  } else {
    await set(typingRef, null)
  }
}

// Subscribe to typing indicators
export function subscribeToTypingStatus(
  conversationId: string,
  callback: (typingUsers: string[]) => void
): () => void {
  const typingRef = ref(database, `typing/${conversationId}`)
  
  const listener = (snapshot: DataSnapshot) => {
    const data = snapshot.val()
    if (!data) {
      callback([])
      return
    }

    const typingUsers = Object.keys(data).filter(userId => 
      data[userId]?.isTyping === true
    )
    
    callback(typingUsers)
  }

  onValue(typingRef, listener)

  return () => {
    off(typingRef, 'value', listener)
  }
}

// Helper to update presence
function update(ref: any, updates: any) {
  return set(ref, updates)
}