'use client'

import { useCallback, useState } from 'react'
import {
  validateNavigationAction,
  type ChatbotNavigationAction,
} from './chatbot-navigation'

export interface ChatMessage {
  id: string
  role: 'user' | 'assistant'
  content: string
  navigation?: ChatbotNavigationAction | null
  isError?: boolean
}

export const SUGGESTED_QUESTIONS = [
  'Show me your works',
  'Tell me about your projects',
  'What are your skills?',
  'Tell me about your experience',
  'How can I contact you?',
  'Show me your AI projects',
] as const

const WELCOME_MESSAGE: ChatMessage = {
  id: 'welcome',
  role: 'assistant',
  content:
    "Hi! I'm Habib Nidal's AI portfolio assistant. Ask me about his AI automations, Zoho CRM/Books work, full-stack projects, skills, or ask me to jump to any section.",
}

interface UsePortfolioChatOptions {
  onNavigate: (action: ChatbotNavigationAction) => void
}

export function usePortfolioChat({ onNavigate }: UsePortfolioChatOptions) {
  const [messages, setMessages] = useState<ChatMessage[]>([WELCOME_MESSAGE])
  const [input, setInput] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const clearChat = useCallback(() => {
    setMessages([
      {
        ...WELCOME_MESSAGE,
        id: `welcome-${Date.now()}`,
      },
    ])
    setError(null)
    setInput('')
  }, [])

  const sendMessage = useCallback(
    async (rawText?: string) => {
      const text = (rawText ?? input).trim()
      if (!text || isLoading) return

      const userMessage: ChatMessage = {
        id: `user-${Date.now()}`,
        role: 'user',
        content: text,
      }

      const nextHistory = [...messages, userMessage]
      setMessages(nextHistory)
      if (rawText === undefined) {
        setInput('')
      }
      setError(null)
      setIsLoading(true)

      try {
        const apiMessages = nextHistory
          .filter((m) => m.id !== 'welcome' && !m.id.startsWith('welcome-') && !m.isError)
          .slice(-16)
          .map((m) => ({
            role: m.role,
            content:
              m.role === 'assistant' && m.content.length > 4000
                ? m.content.slice(0, 4000)
                : m.content,
          }))

        const response = await fetch('/api/chat', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ messages: apiMessages }),
        })

        const data = (await response.json().catch(() => ({}))) as {
          message?: string
          action?: unknown
          error?: string
        }

        if (!response.ok) {
          throw new Error(
            data.error || 'Something went wrong while contacting the assistant.',
          )
        }

        const safeAction = validateNavigationAction(data.action)
        const assistantMessage: ChatMessage = {
          id: `assistant-${Date.now()}`,
          role: 'assistant',
          content:
            typeof data.message === 'string' && data.message.trim()
              ? data.message.trim()
              : "I'm ready to help you explore Habib Nidal's portfolio.",
          navigation: safeAction,
        }

        setMessages((prev) => [...prev, assistantMessage])

        if (safeAction) {
          onNavigate(safeAction)
        }
      } catch (err) {
        const message =
          err instanceof Error
            ? err.message
            : 'Unable to reach the assistant right now. Please try again.'
        setError(message)
        setMessages((prev) => [
          ...prev,
          {
            id: `error-${Date.now()}`,
            role: 'assistant',
            content: message,
            isError: true,
          },
        ])
      } finally {
        setIsLoading(false)
      }
    },
    [input, isLoading, messages, onNavigate],
  )

  return {
    messages,
    input,
    setInput,
    isLoading,
    error,
    sendMessage,
    clearChat,
  }
}
