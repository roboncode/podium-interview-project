import { useState, useCallback, useRef } from 'react'
import { mastraClient } from '@/lib/mastra'
import type { Message } from '@/types/chat'

interface UseChatOptions {
  agentId: string
  threadId?: string
  resourceId?: string
  onError?: (error: Error) => void
}

export function useChat({ agentId, threadId, resourceId, onError }: UseChatOptions) {
  const [messages, setMessages] = useState<Message[]>([])
  const [input, setInput] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<Error | null>(null)
  const abortControllerRef = useRef<AbortController | null>(null)

  const sendMessage = useCallback(async (content: string) => {
    if (!content.trim() || isLoading) return

    const userMessage: Message = {
      id: crypto.randomUUID(),
      role: 'user',
      content: content.trim(),
      createdAt: new Date(),
    }

    setMessages(prev => [...prev, userMessage])
    setInput('')
    setIsLoading(true)
    setError(null)

    const assistantMessage: Message = {
      id: crypto.randomUUID(),
      role: 'assistant',
      content: '',
      createdAt: new Date(),
    }

    setMessages(prev => [...prev, assistantMessage])

    try {
      abortControllerRef.current = new AbortController()
      const agent = mastraClient.getAgent(agentId)

      // Use simple string format for messages
      const response = await agent.stream(userMessage.content, {
        threadId,
        resourceId,
      })

      let fullContent = ''

      response.processDataStream({
        onChunk: async (chunk) => {
          if (chunk.type === 'text-delta') {
            const text = chunk.payload?.text || ''
            fullContent += text
            setMessages(prev =>
              prev.map(msg =>
                msg.id === assistantMessage.id
                  ? { ...msg, content: fullContent }
                  : msg
              )
            )
          }
        },
      })

    } catch (err) {
      const error = err instanceof Error ? err : new Error('Failed to send message')
      setError(error)
      onError?.(error)
      setMessages(prev => prev.filter(msg => msg.id !== assistantMessage.id))
    } finally {
      setIsLoading(false)
      abortControllerRef.current = null
    }
  }, [agentId, threadId, resourceId, messages, isLoading, onError])

  const stop = useCallback(() => {
    abortControllerRef.current?.abort()
    setIsLoading(false)
  }, [])

  const clearMessages = useCallback(() => {
    setMessages([])
    setError(null)
  }, [])

  const handleSubmit = useCallback((e?: React.FormEvent) => {
    e?.preventDefault()
    sendMessage(input)
  }, [input, sendMessage])

  return {
    messages,
    input,
    setInput,
    isLoading,
    error,
    sendMessage,
    handleSubmit,
    stop,
    clearMessages,
    setMessages,
  }
}
