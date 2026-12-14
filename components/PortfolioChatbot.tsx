'use client'

import { useEffect, useRef, useState } from 'react'
import {
  ArrowUpRight,
  Compass,
  MessageSquare,
  RotateCcw,
  Send,
  Sparkles,
  X,
} from 'lucide-react'
import {
  describeNavigationAction,
  type ChatbotNavigationAction,
} from '@/lib/chatbot-navigation'
import { SUGGESTED_QUESTIONS, usePortfolioChat } from '@/lib/use-portfolio-chat'

interface PortfolioChatbotProps {
  onNavigate: (action: ChatbotNavigationAction) => void
}

export function PortfolioChatbot({ onNavigate }: PortfolioChatbotProps) {
  const [isOpen, setIsOpen] = useState(false)
  const messagesContainerRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  const { messages, input, setInput, isLoading, sendMessage, clearChat } =
    usePortfolioChat({
      onNavigate,
    })

  useEffect(() => {
    if (!isOpen || !messagesContainerRef.current) return
    const el = messagesContainerRef.current
    el.scrollTo({
      top: el.scrollHeight,
      behavior: 'smooth',
    })
  }, [messages, isLoading, isOpen])

  useEffect(() => {
    if (!isOpen) return
    const timer = setTimeout(() => {
      inputRef.current?.focus()
    }, 180)
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsOpen(false)
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => {
      clearTimeout(timer)
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [isOpen])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    void sendMessage()
  }

  const showSuggestions = messages.length <= 1 && !isLoading

  return (
    <div className="chatbot-root" aria-live="polite">
      {/* Chat Window */}
      <section
        id="portfolio-chatbot-dialog"
        className={isOpen ? 'chatbot-panel is-open' : 'chatbot-panel'}
        role="dialog"
        aria-label="Habib Nidal Portfolio AI Assistant"
        aria-hidden={!isOpen}
      >
        <header className="chatbot-header">
          <div className="chatbot-header-meta">
            <span className="chatbot-avatar" aria-hidden="true">
              <Sparkles size={15} />
            </span>
            <div>
              <div className="chatbot-title-row">
                <strong>Habib AI</strong>
                <span className="chatbot-online-pill">
                  <span className="chatbot-online-dot" />
                  Assistant
                </span>
              </div>
              <small>Projects, Skills &amp; Navigation</small>
            </div>
          </div>

          <div className="chatbot-header-actions">
            <button
              type="button"
              className="chatbot-icon-btn"
              onClick={clearChat}
              disabled={isLoading || messages.length <= 1}
              title="Clear conversation"
              aria-label="Clear conversation"
            >
              <RotateCcw size={15} />
            </button>
            <button
              type="button"
              className="chatbot-icon-btn"
              onClick={() => setIsOpen(false)}
              title="Close assistant"
              aria-label="Close assistant"
            >
              <X size={16} />
            </button>
          </div>
        </header>

        <div
          ref={messagesContainerRef}
          className="chatbot-messages"
          role="log"
          aria-label="Chat history"
        >
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`chatbot-msg-row ${msg.role === 'user' ? 'is-user' : 'is-ai'}`}
            >
              <div
                className={`chatbot-bubble ${
                  msg.role === 'user'
                    ? 'bubble-user'
                    : msg.isError
                      ? 'bubble-error'
                      : 'bubble-ai'
                }`}
              >
                <p>{msg.content}</p>
                {msg.navigation && (
                  <button
                    type="button"
                    className="chatbot-nav-chip"
                    onClick={() => {
                      onNavigate(msg.navigation!)
                      if (typeof window !== 'undefined' && window.innerWidth <= 640) {
                        setIsOpen(false)
                      }
                    }}
                  >
                    <Compass size={12} />
                    <span>Navigated to {describeNavigationAction(msg.navigation)}</span>
                    <ArrowUpRight size={12} />
                  </button>
                )}
              </div>
            </div>
          ))}

          {isLoading && (
            <div className="chatbot-msg-row is-ai">
              <div
                className="chatbot-bubble bubble-ai chatbot-typing"
                aria-label="Assistant is typing"
              >
                <span />
                <span />
                <span />
              </div>
            </div>
          )}

          {showSuggestions && (
            <div className="chatbot-suggestions" aria-label="Suggested questions">
              <p className="chatbot-suggestions-label">Try asking</p>
              <div className="chatbot-suggestion-list">
                {SUGGESTED_QUESTIONS.map((question) => (
                  <button
                    key={question}
                    type="button"
                    className="chatbot-suggestion-btn"
                    onClick={() => void sendMessage(question)}
                  >
                    {question}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        <form className="chatbot-input-bar" onSubmit={handleSubmit}>
          <input
            ref={inputRef}
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask about projects, skills, or say 'take me to contact'..."
            aria-label="Ask the portfolio assistant"
            maxLength={2000}
            disabled={isLoading}
          />
          <button
            type="submit"
            className="chatbot-send-btn"
            disabled={isLoading || !input.trim()}
            aria-label="Send message"
            title="Send message"
          >
            <Send size={15} />
          </button>
        </form>
      </section>

      {/* Floating Launcher Button */}
      <button
        type="button"
        className={isOpen ? 'chatbot-launcher is-open' : 'chatbot-launcher'}
        onClick={() => setIsOpen((prev) => !prev)}
        aria-expanded={isOpen}
        aria-controls="portfolio-chatbot-dialog"
        aria-label={isOpen ? 'Close AI portfolio assistant' : 'Open AI portfolio assistant'}
      >
        <span className="chatbot-launcher-icon">
          {isOpen ? <X size={19} /> : <MessageSquare size={19} />}
        </span>
        <span className="chatbot-launcher-label">
          {isOpen ? 'Close' : 'Ask AI'}
        </span>
        {!isOpen && <span className="chatbot-launcher-dot" aria-hidden="true" />}
      </button>
    </div>
  )
}
