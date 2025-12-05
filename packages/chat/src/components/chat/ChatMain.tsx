"use client"

import { Bot, Send, Square } from 'lucide-react'
import {
  Conversation,
  ConversationContent,
  ConversationEmptyState,
  ConversationScrollButton,
} from '@/components/ai-elements/conversation'
import {
  Message,
  MessageContent,
  MessageResponse,
} from '@/components/ai-elements/message'
import {
  PromptInput,
  PromptInputFooter,
  PromptInputSubmit,
  PromptInputTextarea,
  PromptInputTools,
} from '@/components/ai-elements/prompt-input'
import { Suspense, useCallback, useEffect, useRef, useState } from 'react'

import { Button } from '@/components/ui/button'
import { Loader2 } from 'lucide-react'
import { MessageActions } from './MessageActions'
import { ToolMessage } from './ToolMessage'
import { TooltipProvider } from '@/components/ui/tooltip'
import { generateId } from '@/lib/utils'
import { mastraClient } from '@/lib/mastra'
import { useThreadMessagesSuspense } from '@/hooks/use-threads'
import { useQueryClient } from '@tanstack/react-query'

interface ToolInfo {
  toolName: string
  toolCallId: string
  args?: Record<string, unknown>
  result?: unknown
}

interface ChatMessage {
  id: string
  role: 'user' | 'assistant'
  content: string
  tools?: ToolInfo[]
  createdAt: Date
}

interface ChatMainProps {
  agentId: string
  agentName?: string
  threadId?: string
  resourceId?: string
}

export function ChatMain(props: ChatMainProps) {
  return (
    <Suspense fallback={<ChatMainSkeleton agentName={props.agentName} />}>
      <ChatMainContent {...props} />
    </Suspense>
  )
}

function ChatMainSkeleton({ agentName = 'Assistant' }: { agentName?: string }) {
  return (
    <div className="flex h-full flex-col bg-background">
      <Conversation className="min-h-0 flex-1">
        <ConversationEmptyState
          title={`Chat with ${agentName}`}
          description="Loading..."
          icon={<Loader2 className="h-12 w-12 animate-spin" />}
        />
      </Conversation>
      <div className="shrink-0 bg-background p-4">
        <div className="mx-auto max-w-3xl">
          <PromptInput
            onSubmit={() => {}}
            className="rounded-xl border border-border bg-muted/30"
          >
            <PromptInputTextarea
              placeholder={`Message ${agentName}...`}
              className="min-h-[56px] resize-none border-0 bg-transparent focus-visible:ring-0"
              disabled
            />
            <PromptInputFooter className="p-2">
              <PromptInputTools />
              <div className="flex items-center gap-2">
                <PromptInputSubmit className="bg-secondary text-secondary-foreground hover:bg-secondary/80" disabled>
                  <Send className="h-4 w-4" />
                </PromptInputSubmit>
              </div>
            </PromptInputFooter>
          </PromptInput>
          <p className="mt-2 text-center text-xs text-muted-foreground">
            Press Enter to send, Shift+Enter for new line
          </p>
        </div>
      </div>
    </div>
  )
}

function ChatMainContent({
  agentId,
  agentName = 'Assistant',
  threadId,
  resourceId,
}: ChatMainProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const abortControllerRef = useRef<AbortController | null>(null)
  const queryClient = useQueryClient()

  // Load existing messages for this thread (suspense-enabled)
  const { data: threadMessages } = useThreadMessagesSuspense(
    threadId || '',
    agentId
  )

  // Transform and set messages when thread messages are loaded
  useEffect(() => {
    if (threadMessages && Array.isArray(threadMessages) && threadMessages.length > 0) {
      // First pass: collect all tool calls and results
      const toolCallsMap = new Map<string, ToolInfo>()

      threadMessages.forEach((msg) => {
        const content = msg.content as unknown
        if (Array.isArray(content)) {
          (content as Array<Record<string, unknown>>).forEach((item) => {
            if (item.type === 'tool-call' && item.toolCallId) {
              toolCallsMap.set(item.toolCallId as string, {
                toolCallId: item.toolCallId as string,
                toolName: (item.toolName as string) || 'unknown',
                args: item.args as Record<string, unknown>,
              })
            }
            if (item.type === 'tool-result' && item.toolCallId) {
              const existing = toolCallsMap.get(item.toolCallId as string)
              if (existing) {
                existing.result = item.result
              } else {
                toolCallsMap.set(item.toolCallId as string, {
                  toolCallId: item.toolCallId as string,
                  toolName: (item.toolName as string) || 'unknown',
                  result: item.result,
                })
              }
            }
          })
        }
      })

      // Second pass: build messages with tools appearing BEFORE the text response
      const transformedMessages: ChatMessage[] = []
      let pendingTools: ToolInfo[] = []

      threadMessages.forEach((msg) => {
        const msgRole = msg.role as string
        const content = msg.content as unknown

        // Skip tool role messages (we've already collected them)
        if (msgRole === 'tool') return

        // Check if this is a tool-call message
        const isToolCallMsg = Array.isArray(content) &&
          (content as Array<Record<string, unknown>>).some((item) => item.type === 'tool-call')

        if (isToolCallMsg) {
          // Collect the tools from this message
          (content as Array<Record<string, unknown>>).forEach((item) => {
            if (item.type === 'tool-call' && item.toolCallId) {
              const toolInfo = toolCallsMap.get(item.toolCallId as string)
              if (toolInfo) {
                pendingTools.push(toolInfo)
              }
            }
          })
          return
        }

        // Extract text content
        const textContent = typeof content === 'string'
          ? content
          : Array.isArray(content)
            ? (content as Array<Record<string, unknown>>)
                .filter((c) => typeof c === 'string' || c.type === 'text')
                .map((c) => typeof c === 'string' ? c : (c.text as string) || '')
                .join('')
            : ''

        // For user messages, just add them
        if (msgRole === 'user') {
          if (textContent.trim()) {
            transformedMessages.push({
              id: (msg as { id?: string }).id || generateId(),
              role: 'user',
              content: textContent,
              createdAt: new Date((msg as { createdAt?: string | Date }).createdAt || Date.now()),
            })
          }
          return
        }

        // For assistant messages, attach any pending tools
        if (msgRole === 'assistant') {
          // Skip empty assistant messages with no tools
          if (!textContent.trim() && pendingTools.length === 0) {
            return
          }

          transformedMessages.push({
            id: (msg as { id?: string }).id || generateId(),
            role: 'assistant',
            content: textContent,
            tools: pendingTools.length > 0 ? [...pendingTools] : undefined,
            createdAt: new Date((msg as { createdAt?: string | Date }).createdAt || Date.now()),
          })
          pendingTools = []
        }
      })

      setMessages(transformedMessages)
    } else {
      setMessages([])
    }
  }, [threadMessages])

  const handleSubmit = useCallback(
    async ({ text }: { text: string }) => {
      if (!text.trim() || isLoading) return

      const userMessage: ChatMessage = {
        id: crypto.randomUUID(),
        role: 'user',
        content: text.trim(),
        createdAt: new Date(),
      }

      setMessages(prev => [...prev, userMessage])
      setIsLoading(true)

      const assistantMessage: ChatMessage = {
        id: crypto.randomUUID(),
        role: 'assistant',
        content: '',
        createdAt: new Date(),
      }

      setMessages(prev => [...prev, assistantMessage])

      try {
        abortControllerRef.current = new AbortController()
        const agent = mastraClient.getAgent(agentId)

        const response = await agent.stream(userMessage.content, {
          threadId,
          resourceId: resourceId || agentId,
        })

        let fullContent = ''
        const toolsMap = new Map<string, ToolInfo>()

        await response.processDataStream({
          onChunk: async (chunk) => {
            if (chunk.type === 'text-delta') {
              const text = (chunk.payload as { text?: string })?.text || ''
              fullContent += text
              setMessages(prev =>
                prev.map(msg =>
                  msg.id === assistantMessage.id
                    ? { ...msg, content: fullContent }
                    : msg
                )
              )
            } else if (chunk.type === 'tool-call') {
              const payload = chunk.payload as {
                toolCallId: string
                toolName: string
                args?: Record<string, unknown>
              }
              toolsMap.set(payload.toolCallId, {
                toolCallId: payload.toolCallId,
                toolName: payload.toolName,
                args: payload.args,
              })
              // Update assistant message with tools
              setMessages(prev =>
                prev.map(msg =>
                  msg.id === assistantMessage.id
                    ? { ...msg, tools: Array.from(toolsMap.values()) }
                    : msg
                )
              )
            } else if (chunk.type === 'tool-result') {
              const payload = chunk.payload as {
                toolCallId: string
                toolName: string
                result: unknown
              }
              const existing = toolsMap.get(payload.toolCallId)
              if (existing) {
                existing.result = payload.result
              } else {
                toolsMap.set(payload.toolCallId, {
                  toolCallId: payload.toolCallId,
                  toolName: payload.toolName,
                  result: payload.result,
                })
              }
              // Update assistant message with tool results
              setMessages(prev =>
                prev.map(msg =>
                  msg.id === assistantMessage.id
                    ? { ...msg, tools: Array.from(toolsMap.values()) }
                    : msg
                )
              )
            }
          },
        })

      } catch (err) {
        console.error('Error sending message:', err)
        setMessages(prev => prev.filter(msg => msg.id !== assistantMessage.id))
      } finally {
        setIsLoading(false)
        abortControllerRef.current = null
        // Invalidate threads query so the new chat appears in the sidebar
        // This is important for new threads that Mastra creates on first message
        queryClient.invalidateQueries({ queryKey: ['threads', resourceId || agentId, agentId] })
      }
    },
    [agentId, threadId, resourceId, isLoading, queryClient]
  )

  const handleStop = useCallback(() => {
    abortControllerRef.current?.abort()
    setIsLoading(false)
  }, [])

  return (
    <div className="flex h-full flex-col bg-background">
      <Conversation className="min-h-0 flex-1">
        {messages.length === 0 ? (
          <ConversationEmptyState
            title={`Chat with ${agentName}`}
            description="Start a conversation by typing a message below"
            icon={<Bot className="h-12 w-12" />}
          />
        ) : (
          <TooltipProvider>
            <ConversationContent className="mx-auto max-w-4xl px-4 py-8">
              {messages.map(message => (
                <div key={message.id} className="space-y-1">
                  {message.role === 'user' ? (
                    <div className="group flex flex-col items-end gap-1">
                      <Message from="user">
                        <MessageContent className="ml-auto max-w-[85%] rounded-2xl bg-primary px-4 py-2 text-primary-foreground">
                          <p>{message.content}</p>
                        </MessageContent>
                      </Message>
                      <MessageActions content={message.content} variant="user" />
                    </div>
                  ) : (
                    <div className="flex flex-col">
                      {/* Tools appear BEFORE the assistant response */}
                      {message.tools?.map(tool => (
                        <ToolMessage key={tool.toolCallId} tool={tool} className="mb-2" />
                      ))}
                      <Message from="assistant" className="max-w-none">
                        <MessageContent className="max-w-none overflow-visible">
                          {message.content === '' && isLoading ? (
                            <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
                          ) : message.content ? (
                            <MessageResponse>{message.content}</MessageResponse>
                          ) : null}
                        </MessageContent>
                      </Message>
                      {message.content && (
                        <MessageActions content={message.content} variant="assistant" className='mt-2' />
                      )}
                    </div>
                  )}
                </div>
              ))}
            </ConversationContent>
          </TooltipProvider>
        )}
        <ConversationScrollButton />
      </Conversation>

      <div className="shrink-0 bg-background p-4">
        <div className="mx-auto max-w-3xl">
          <PromptInput
            onSubmit={handleSubmit}
            className="rounded-xl border border-border bg-muted/30"
          >
            <PromptInputTextarea
              placeholder={`Message ${agentName}...`}
              className="min-h-[56px] resize-none border-0 bg-transparent focus-visible:ring-0"
            />
            <PromptInputFooter className="p-2">
              <PromptInputTools />
              <div className="flex items-center gap-2">
                {isLoading ? (
                  <Button
                    type="button"
                    size="icon-sm"
                    variant="ghost"
                    onClick={handleStop}
                    className="text-muted-foreground hover:text-foreground"
                  >
                    <Square className="h-4 w-4" />
                  </Button>
                ) : (
                  <PromptInputSubmit className="bg-secondary text-secondary-foreground hover:bg-secondary/80">
                    <Send className="h-4 w-4" />
                  </PromptInputSubmit>
                )}
              </div>
            </PromptInputFooter>
          </PromptInput>
          <p className="mt-2 text-center text-xs text-muted-foreground">
            Press Enter to send, Shift+Enter for new line
          </p>
        </div>
      </div>
    </div>
  )
}
