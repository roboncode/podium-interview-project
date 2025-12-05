"use client"

import { useState, useCallback, useMemo } from 'react'
import { useNavigate } from '@tanstack/react-router'
import { Menu, Plus, Rocket } from 'lucide-react'
import { ChatSidebar, type ChatThread } from './ChatSidebar'
import { ChatMain } from './ChatMain'
import { Button } from '@/components/ui/button'
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip'
import { useThreads } from '@/hooks/use-threads'
import { cn, generateId } from '@/lib/utils'

const AGENT_ID = 'spacexAgent'
const AGENT_NAME = 'SpaceX Agent'

interface ChatPageProps {
  agentId: string
  threadId: string
}

export function ChatPage({ agentId: _agentId, threadId }: ChatPageProps) {
  const navigate = useNavigate()
  const [sidebarOpen, setSidebarOpen] = useState(true)

  const agentId = AGENT_ID

  const { data: threadsData } = useThreads(agentId, agentId)

  // Transform API threads to our ChatThread format
  const threads = useMemo<ChatThread[]>(() => {
    if (!threadsData) return []
    // Handle different response formats
    const threadList = Array.isArray(threadsData) ? threadsData : []
    return threadList.map((thread) => ({
      id: thread.id,
      title: thread.title || `Chat ${thread.id.slice(0, 8)}`,
      updatedAt: thread.updatedAt instanceof Date
        ? thread.updatedAt
        : new Date(thread.updatedAt || thread.createdAt || Date.now()),
    }))
  }, [threadsData])

  const handleNewChat = useCallback(() => {
    const newThreadId = generateId()
    navigate({ to: '/agents/$agentId/chat/$threadId', params: { agentId, threadId: newThreadId } })
  }, [navigate, agentId])

  const handleSelectThread = useCallback((selectedThreadId: string) => {
    navigate({ to: '/agents/$agentId/chat/$threadId', params: { agentId, threadId: selectedThreadId } })
  }, [navigate, agentId])

  const handleDeleteThread = useCallback((deletedThreadId: string) => {
    // If we're deleting the current thread, navigate to a new one
    if (deletedThreadId === threadId) {
      handleNewChat()
    }
    // Note: actual deletion would require an API call
  }, [threadId, handleNewChat])

  const handleRenameThread = useCallback((renamedThreadId: string, newTitle: string) => {
    // Note: actual rename would require an API call
    console.log('Rename thread:', renamedThreadId, newTitle)
  }, [])

  return (
    <TooltipProvider>
      <div className="flex h-screen w-full overflow-hidden bg-background">
        {/* Sidebar */}
        <div
          className={cn(
            'transition-all duration-300 ease-in-out',
            sidebarOpen ? 'w-64' : 'w-0'
          )}
        >
          <div
            className={cn(
              'h-full transition-opacity duration-300',
              sidebarOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'
            )}
          >
            <ChatSidebar
              threads={threads}
              activeThreadId={threadId}
              onSelectThread={handleSelectThread}
              onNewChat={handleNewChat}
              onDeleteThread={handleDeleteThread}
              onRenameThread={handleRenameThread}
            />
          </div>
        </div>

        {/* Main Content */}
        <div className="flex flex-1 flex-col overflow-hidden">
          {/* Header */}
          <header className="flex h-14 items-center justify-between px-4">
            <div className="flex items-center gap-2">
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    onClick={() => setSidebarOpen(!sidebarOpen)}
                    aria-label={sidebarOpen ? 'Close sidebar' : 'Open sidebar'}
                  >
                    <Menu className="h-4 w-4" />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>
                  {sidebarOpen ? 'Close sidebar' : 'Open sidebar'}
                </TooltipContent>
              </Tooltip>

              {!sidebarOpen && (
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button variant="ghost" size="icon-sm" onClick={handleNewChat} aria-label="New chat">
                      <Plus className="h-4 w-4" />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>New chat</TooltipContent>
                </Tooltip>
              )}
            </div>

            {/* Agent Name */}
            <div className="flex items-center gap-2 text-sm font-medium">
              <Rocket className="h-4 w-4" />
              <span>{AGENT_NAME}</span>
            </div>

            <div className="w-8" />
          </header>

          {/* Chat Area */}
          <main className="flex-1 overflow-hidden">
            <ChatMain
              key={threadId}
              agentId={agentId}
              agentName={AGENT_NAME}
              threadId={threadId}
              resourceId={agentId}
            />
          </main>
        </div>
      </div>
    </TooltipProvider>
  )
}
