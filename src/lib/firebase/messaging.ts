import { 
  collection, 
  addDoc, 
  query, 
  where, 
  orderBy, 
  onSnapshot,
  updateDoc,
  doc,
  serverTimestamp,
  Timestamp,
  getDocs,
  limit,
  DocumentData,
  QueryDocumentSnapshot
} from 'firebase/firestore'
import { firestore } from './config'

export interface Message {
  id?: string
  conversationId: string
  senderId: string
  senderName: string
  senderAvatar?: string
  recipientId: string
  recipientName: string
  content: string
  timestamp: Timestamp | null
  read: boolean
  bookingId?: string
  type: 'text' | 'image' | 'system'
}

export interface Conversation {
  id: string
  participants: string[]
  participantNames: Record<string, string>
  participantAvatars: Record<string, string>
  lastMessage?: string
  lastMessageTime?: Timestamp
  unreadCount: Record<string, number>
  bookingId?: string
  serviceId?: string
  serviceTitle?: string
}

// Create or get conversation
export async function getOrCreateConversation(
  userId1: string,
  userId2: string,
  userName1: string,
  userName2: string,
  bookingId?: string,
  serviceInfo?: { id: string; title: string }
): Promise<string> {
  const participants = [userId1, userId2].sort()
  const conversationId = participants.join('_')

  // Check if conversation exists
  const conversationsRef = collection(firestore, 'conversations')
  const q = query(
    conversationsRef,
    where('participants', 'array-contains', userId1)
  )
  
  const snapshot = await getDocs(q)
  let existingConv = null
  
  snapshot.forEach((doc) => {
    const data = doc.data()
    if (data.participants.includes(userId2)) {
      existingConv = doc
    }
  })

  if (existingConv) {
    return existingConv.id
  }

  // Create new conversation
  const newConversation: Omit<Conversation, 'id'> = {
    participants,
    participantNames: {
      [userId1]: userName1,
      [userId2]: userName2
    },
    participantAvatars: {},
    unreadCount: {
      [userId1]: 0,
      [userId2]: 0
    },
    bookingId,
    serviceId: serviceInfo?.id,
    serviceTitle: serviceInfo?.title
  }

  const docRef = await addDoc(conversationsRef, newConversation)
  return docRef.id
}

// Send message
export async function sendMessage(
  message: Omit<Message, 'id' | 'timestamp'>
): Promise<void> {
  const messagesRef = collection(firestore, 'messages')
  
  await addDoc(messagesRef, {
    ...message,
    timestamp: serverTimestamp(),
    read: false
  })

  // Update conversation last message
  const conversationRef = doc(firestore, 'conversations', message.conversationId)
  await updateDoc(conversationRef, {
    lastMessage: message.content,
    lastMessageTime: serverTimestamp(),
    [`unreadCount.${message.recipientId}`]: (await getUnreadCount(message.conversationId, message.recipientId)) + 1
  })
}

// Get unread count
async function getUnreadCount(conversationId: string, userId: string): Promise<number> {
  const messagesRef = collection(firestore, 'messages')
  const q = query(
    messagesRef,
    where('conversationId', '==', conversationId),
    where('recipientId', '==', userId),
    where('read', '==', false)
  )
  
  const snapshot = await getDocs(q)
  return snapshot.size
}

// Mark messages as read
export async function markMessagesAsRead(
  conversationId: string,
  userId: string
): Promise<void> {
  const messagesRef = collection(firestore, 'messages')
  const q = query(
    messagesRef,
    where('conversationId', '==', conversationId),
    where('recipientId', '==', userId),
    where('read', '==', false)
  )
  
  const snapshot = await getDocs(q)
  const updates = snapshot.docs.map(doc => 
    updateDoc(doc.ref, { read: true })
  )
  
  await Promise.all(updates)
  
  // Reset unread count in conversation
  const conversationRef = doc(firestore, 'conversations', conversationId)
  await updateDoc(conversationRef, {
    [`unreadCount.${userId}`]: 0
  })
}

// Subscribe to messages
export function subscribeToMessages(
  conversationId: string,
  callback: (messages: Message[]) => void
): () => void {
  const messagesRef = collection(firestore, 'messages')
  const q = query(
    messagesRef,
    where('conversationId', '==', conversationId),
    orderBy('timestamp', 'asc')
  )

  const unsubscribe = onSnapshot(q, (snapshot) => {
    const messages: Message[] = []
    snapshot.forEach((doc) => {
      messages.push({
        id: doc.id,
        ...doc.data()
      } as Message)
    })
    callback(messages)
  })

  return unsubscribe
}

// Subscribe to conversations
export function subscribeToConversations(
  userId: string,
  callback: (conversations: Conversation[]) => void
): () => void {
  const conversationsRef = collection(firestore, 'conversations')
  const q = query(
    conversationsRef,
    where('participants', 'array-contains', userId),
    orderBy('lastMessageTime', 'desc')
  )

  const unsubscribe = onSnapshot(q, (snapshot) => {
    const conversations: Conversation[] = []
    snapshot.forEach((doc: QueryDocumentSnapshot<DocumentData>) => {
      conversations.push({
        id: doc.id,
        ...doc.data()
      } as Conversation)
    })
    callback(conversations)
  })

  return unsubscribe
}

// Get recent messages
export async function getRecentMessages(
  conversationId: string,
  limitCount: number = 50
): Promise<Message[]> {
  const messagesRef = collection(firestore, 'messages')
  const q = query(
    messagesRef,
    where('conversationId', '==', conversationId),
    orderBy('timestamp', 'desc'),
    limit(limitCount)
  )

  const snapshot = await getDocs(q)
  const messages: Message[] = []
  
  snapshot.forEach((doc) => {
    messages.push({
      id: doc.id,
      ...doc.data()
    } as Message)
  })

  return messages.reverse() // Return in chronological order
}

// Send system message
export async function sendSystemMessage(
  conversationId: string,
  recipientId: string,
  content: string,
  bookingId?: string
): Promise<void> {
  const message: Omit<Message, 'id' | 'timestamp'> = {
    conversationId,
    senderId: 'system',
    senderName: 'System',
    recipientId,
    recipientName: '',
    content,
    read: false,
    type: 'system',
    bookingId
  }

  await sendMessage(message)
}

// Delete conversation (soft delete by archiving)
export async function archiveConversation(
  conversationId: string,
  userId: string
): Promise<void> {
  const conversationRef = doc(firestore, 'conversations', conversationId)
  await updateDoc(conversationRef, {
    [`archived.${userId}`]: true,
    [`archivedAt.${userId}`]: serverTimestamp()
  })
}