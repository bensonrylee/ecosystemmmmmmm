'use client'

import { useState, useEffect } from 'react'
import { subscribeToConversations, Conversation } from '@/lib/firebase/messaging'
import ChatWindow from './ChatWindow'
import { formatDistanceToNow } from 'date-fns'

interface ChatInterfaceProps {
  userId: string
}

export default function ChatInterface({ userId }: ChatInterfaceProps) {
  const [conversations, setConversations] = useState<Conversation[]>([])
  const [selectedConversation, setSelectedConversation] = useState<Conversation | null>(null)

  useEffect(() => {
    const unsubscribe = subscribeToConversations(userId, (convs) => {
      setConversations(convs)
    })

    return () => unsubscribe()
  }, [userId])

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 h-[600px]">
      {/* Conversations List */}
      <div className="md:col-span-1 bg-black/40 backdrop-blur-xl rounded-2xl border border-white/10 overflow-hidden">
        <div className="p-4 border-b border-white/10">
          <h2 className="text-xl font-semibold text-white">Conversations</h2>
        </div>
        <div className="overflow-y-auto h-[calc(100%-60px)]">
          {conversations.length === 0 ? (
            <div className="p-8 text-center text-gray-400">
              <p>No conversations yet</p>
              <p className="text-sm mt-2">Start chatting when you book a service</p>
            </div>
          ) : (
            conversations.map((conv) => {
              const otherUserId = conv.participants.find(p => p !== userId) || ''
              const otherUserName = conv.participantNames[otherUserId] || 'Unknown'
              const unreadCount = conv.unreadCount[userId] || 0

              return (
                <button
                  key={conv.id}
                  onClick={() => setSelectedConversation(conv)}
                  className={`w-full p-4 hover:bg-white/5 transition-colors border-b border-white/5 text-left ${
                    selectedConversation?.id === conv.id ? 'bg-white/10' : ''
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between mb-1">
                        <p className="text-white font-medium truncate">
                          {otherUserName}
                        </p>
                        {unreadCount > 0 && (
                          <span className="bg-blue-500 text-white text-xs rounded-full px-2 py-0.5">
                            {unreadCount}
                          </span>
                        )}
                      </div>
                      {conv.serviceTitle && (
                        <p className="text-gray-400 text-xs mb-1">
                          {conv.serviceTitle}
                        </p>
                      )}
                      {conv.lastMessage && (
                        <p className="text-gray-400 text-sm truncate">
                          {conv.lastMessage}
                        </p>
                      )}
                      {conv.lastMessageTime && (
                        <p className="text-gray-500 text-xs mt-1">
                          {formatDistanceToNow(conv.lastMessageTime.toDate(), {
                            addSuffix: true
                          })}
                        </p>
                      )}
                    </div>
                  </div>
                </button>
              )
            })
          )}
        </div>
      </div>

      {/* Chat Window */}
      <div className="md:col-span-2">
        {selectedConversation ? (
          <ChatWindow
            conversationId={selectedConversation.id}
            recipientId={selectedConversation.participants.find(p => p !== userId) || ''}
            recipientName={
              selectedConversation.participantNames[
                selectedConversation.participants.find(p => p !== userId) || ''
              ] || 'Unknown'
            }
            recipientAvatar={
              selectedConversation.participantAvatars[
                selectedConversation.participants.find(p => p !== userId) || ''
              ]
            }
            bookingId={selectedConversation.bookingId}
          />
        ) : (
          <div className="h-full bg-black/40 backdrop-blur-xl rounded-2xl border border-white/10 flex items-center justify-center">
            <div className="text-center text-gray-400">
              <svg
                className="w-16 h-16 mx-auto mb-4 opacity-50"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={1}
                  d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
                />
              </svg>
              <p className="text-lg">Select a conversation</p>
              <p className="text-sm mt-2">Choose a chat from the list to start messaging</p>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}