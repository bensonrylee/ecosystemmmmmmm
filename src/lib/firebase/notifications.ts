import { 
  ref, 
  push, 
  onValue, 
  set, 
  update,
  query,
  orderByChild,
  limitToLast,
  DataSnapshot,
  off
} from 'firebase/database'
import { database } from './config'
import { adminMessaging } from './admin'

export interface Notification {
  id?: string
  userId: string
  title: string
  body: string
  type: 'booking' | 'payment' | 'message' | 'review' | 'system'
  data?: Record<string, any>
  read: boolean
  createdAt: number
  link?: string
}

export interface PushSubscription {
  userId: string
  token: string
  platform: 'web' | 'ios' | 'android'
  createdAt: number
  updatedAt: number
}

// Send notification
export async function sendNotification(
  notification: Omit<Notification, 'id' | 'createdAt' | 'read'>
): Promise<void> {
  const notificationsRef = ref(database, `notifications/${notification.userId}`)
  const newNotificationRef = push(notificationsRef)
  
  await set(newNotificationRef, {
    ...notification,
    read: false,
    createdAt: Date.now()
  })

  // Send push notification if user has token
  await sendPushNotification(notification.userId, {
    title: notification.title,
    body: notification.body,
    data: notification.data
  })
}

// Send push notification
async function sendPushNotification(
  userId: string,
  payload: {
    title: string
    body: string
    data?: Record<string, any>
  }
): Promise<void> {
  try {
    // Get user's push tokens
    const tokensRef = ref(database, `pushTokens/${userId}`)
    
    return new Promise((resolve) => {
      onValue(tokensRef, async (snapshot: DataSnapshot) => {
        const tokens = snapshot.val()
        if (!tokens) {
          resolve()
          return
        }

        const tokenList = Object.values(tokens).map((t: any) => t.token)
        
        if (tokenList.length === 0) {
          resolve()
          return
        }

        // Send via Firebase Admin SDK
        try {
          await adminMessaging.sendMulticast({
            tokens: tokenList,
            notification: {
              title: payload.title,
              body: payload.body
            },
            data: payload.data,
            webpush: {
              notification: {
                icon: '/icon-192x192.png',
                badge: '/badge-72x72.png',
                vibrate: [200, 100, 200]
              }
            }
          })
        } catch (error) {
          console.error('Error sending push notification:', error)
        }
        
        resolve()
      }, { onlyOnce: true })
    })
  } catch (error) {
    console.error('Error in sendPushNotification:', error)
  }
}

// Subscribe to notifications
export function subscribeToNotifications(
  userId: string,
  callback: (notifications: Notification[]) => void
): () => void {
  const notificationsRef = ref(database, `notifications/${userId}`)
  const notificationsQuery = query(
    notificationsRef,
    orderByChild('createdAt'),
    limitToLast(50)
  )

  const listener = (snapshot: DataSnapshot) => {
    const data = snapshot.val()
    if (!data) {
      callback([])
      return
    }

    const notifications: Notification[] = Object.entries(data)
      .map(([id, notification]: [string, any]) => ({
        id,
        ...notification
      }))
      .sort((a, b) => b.createdAt - a.createdAt)

    callback(notifications)
  }

  onValue(notificationsQuery, listener)

  // Return unsubscribe function
  return () => {
    off(notificationsQuery, 'value', listener)
  }
}

// Mark notification as read
export async function markNotificationAsRead(
  userId: string,
  notificationId: string
): Promise<void> {
  const notificationRef = ref(database, `notifications/${userId}/${notificationId}`)
  await update(notificationRef, { read: true })
}

// Mark all notifications as read
export async function markAllNotificationsAsRead(userId: string): Promise<void> {
  const notificationsRef = ref(database, `notifications/${userId}`)
  
  return new Promise((resolve) => {
    onValue(notificationsRef, async (snapshot: DataSnapshot) => {
      const notifications = snapshot.val()
      if (!notifications) {
        resolve()
        return
      }

      const updates: Record<string, any> = {}
      Object.keys(notifications).forEach(id => {
        updates[`${id}/read`] = true
      })

      await update(notificationsRef, updates)
      resolve()
    }, { onlyOnce: true })
  })
}

// Save push token
export async function savePushToken(
  userId: string,
  token: string,
  platform: 'web' | 'ios' | 'android' = 'web'
): Promise<void> {
  const tokenRef = ref(database, `pushTokens/${userId}/${token}`)
  await set(tokenRef, {
    token,
    platform,
    createdAt: Date.now(),
    updatedAt: Date.now()
  })
}

// Remove push token
export async function removePushToken(
  userId: string,
  token: string
): Promise<void> {
  const tokenRef = ref(database, `pushTokens/${userId}/${token}`)
  await set(tokenRef, null)
}

// Send booking notifications
export async function sendBookingNotifications(
  type: 'created' | 'confirmed' | 'cancelled' | 'completed',
  booking: {
    id: string
    customerId: string
    providerId: string
    serviceName: string
    date: string
    time: string
  }
): Promise<void> {
  const notifications: Array<Omit<Notification, 'id' | 'createdAt' | 'read'>> = []

  switch (type) {
    case 'created':
      // Notify provider
      notifications.push({
        userId: booking.providerId,
        title: 'New Booking Request',
        body: `You have a new booking request for ${booking.serviceName} on ${booking.date} at ${booking.time}`,
        type: 'booking',
        data: { bookingId: booking.id, action: 'new' },
        link: `/dashboard/bookings/${booking.id}`
      })
      break

    case 'confirmed':
      // Notify customer
      notifications.push({
        userId: booking.customerId,
        title: 'Booking Confirmed',
        body: `Your booking for ${booking.serviceName} on ${booking.date} at ${booking.time} has been confirmed`,
        type: 'booking',
        data: { bookingId: booking.id, action: 'confirmed' },
        link: `/bookings/${booking.id}`
      })
      break

    case 'cancelled':
      // Notify both parties
      notifications.push({
        userId: booking.customerId,
        title: 'Booking Cancelled',
        body: `Your booking for ${booking.serviceName} on ${booking.date} has been cancelled`,
        type: 'booking',
        data: { bookingId: booking.id, action: 'cancelled' },
        link: `/bookings/${booking.id}`
      })
      notifications.push({
        userId: booking.providerId,
        title: 'Booking Cancelled',
        body: `The booking for ${booking.serviceName} on ${booking.date} has been cancelled`,
        type: 'booking',
        data: { bookingId: booking.id, action: 'cancelled' },
        link: `/dashboard/bookings/${booking.id}`
      })
      break

    case 'completed':
      // Notify customer to leave review
      notifications.push({
        userId: booking.customerId,
        title: 'Service Completed',
        body: `How was your experience with ${booking.serviceName}? Leave a review`,
        type: 'review',
        data: { bookingId: booking.id, action: 'review_request' },
        link: `/bookings/${booking.id}/review`
      })
      break
  }

  // Send all notifications
  await Promise.all(notifications.map(sendNotification))
}

// Get unread notification count
export async function getUnreadNotificationCount(userId: string): Promise<number> {
  return new Promise((resolve) => {
    const notificationsRef = ref(database, `notifications/${userId}`)
    
    onValue(notificationsRef, (snapshot: DataSnapshot) => {
      const notifications = snapshot.val()
      if (!notifications) {
        resolve(0)
        return
      }

      const unreadCount = Object.values(notifications)
        .filter((n: any) => !n.read)
        .length

      resolve(unreadCount)
    }, { onlyOnce: true })
  })
}