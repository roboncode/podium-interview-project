import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { MoreVertical, PenLine, Plus, Trash2 } from 'lucide-react'
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip'

import { Button } from '@/components/ui/button'
import { ScrollArea } from '@/components/ui/scroll-area'
import { cn } from '@/lib/utils'

export interface ChatThread {
  id: string
  title: string
  updatedAt: Date
}

interface ChatSidebarProps {
  threads: ChatThread[]
  activeThreadId?: string
  onSelectThread: (threadId: string) => void
  onNewChat: () => void
  onDeleteThread?: (threadId: string) => void
  onRenameThread?: (threadId: string, newTitle: string) => void
}

function formatTimestamp(date: Date): string {
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  }) + ' at ' + date.toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    second: '2-digit',
    hour12: true,
  })
}

export function ChatSidebar({
  threads,
  activeThreadId,
  onSelectThread,
  onNewChat,
  onDeleteThread,
  onRenameThread,
}: ChatSidebarProps) {
  const groupThreadsByDate = (threads: ChatThread[]) => {
    const groups: { [key: string]: ChatThread[] } = {
      Today: [],
      Yesterday: [],
      'Previous 7 Days': [],
      'Previous 30 Days': [],
      Older: [],
    }

    const now = new Date()
    threads.forEach(thread => {
      const diff = now.getTime() - thread.updatedAt.getTime()
      const days = Math.floor(diff / (1000 * 60 * 60 * 24))

      if (days === 0) groups['Today'].push(thread)
      else if (days === 1) groups['Yesterday'].push(thread)
      else if (days < 7) groups['Previous 7 Days'].push(thread)
      else if (days < 30) groups['Previous 30 Days'].push(thread)
      else groups['Older'].push(thread)
    })

    return groups
  }

  const groupedThreads = groupThreadsByDate(threads)

  return (
    <TooltipProvider>
      <div className="flex h-full w-64 flex-col bg-sidebar border-r border-sidebar-border">
        <div className="flex h-14 items-center justify-between px-4">
          <h2 className="text-sm font-semibold text-sidebar-foreground">Chats</h2>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="icon-sm"
                onClick={onNewChat}
                className="text-sidebar-foreground hover:bg-sidebar-accent"
              >
                <Plus className="h-4 w-4" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>New chat</TooltipContent>
          </Tooltip>
        </div>

        <ScrollArea className="flex-1 px-2">
          {Object.entries(groupedThreads).map(([group, groupThreads]) => {
            if (groupThreads.length === 0) return null

            return (
              <div key={group} className="mb-4">
                <div className="px-2 py-1.5">
                  <span className="text-xs font-medium text-sidebar-foreground/60">
                    {group}
                  </span>
                </div>
                <div className="space-y-0.5">
                  {groupThreads.map(thread => (
                    <div
                      key={thread.id}
                      className={cn(
                        'group relative rounded-lg px-2 py-1.5 cursor-pointer transition-colors',
                        activeThreadId === thread.id
                          ? 'bg-sidebar-accent text-sidebar-accent-foreground'
                          : 'hover:bg-sidebar-accent/50 text-sidebar-foreground'
                      )}
                      onClick={() => onSelectThread(thread.id)}
                    >
                      <span className="block truncate text-xs">{thread.title}</span>
                      <span className="block truncate text-[10px] text-sidebar-foreground/50 mt-0.5">
                        {formatTimestamp(thread.updatedAt)}
                      </span>

                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button
                            variant="ghost"
                            size="icon-sm"
                            className="absolute right-3 top-1/2 -translate-y-1/2 h-6 w-6 opacity-0 group-hover:opacity-100 transition-opacity bg-sidebar-accent"
                            onClick={e => e.stopPropagation()}
                          >
                            <MoreVertical className="h-3.5 w-3.5" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="w-40">
                          <DropdownMenuItem
                            onClick={e => {
                              e.stopPropagation()
                              const newTitle = prompt('Rename chat', thread.title)
                              if (newTitle) onRenameThread?.(thread.id, newTitle)
                            }}
                          >
                            <PenLine className="mr-2 h-4 w-4" />
                            Rename
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            onClick={e => {
                              e.stopPropagation()
                              onDeleteThread?.(thread.id)
                            }}
                            className="text-muted-foreground"
                          >
                            <Trash2 className="mr-2 h-4 w-4" />
                            Delete
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  ))}
                </div>
              </div>
            )
          })}

          {threads.length === 0 && (
            <div className="flex flex-col items-center justify-center py-8 text-center">
              <p className="text-sm text-sidebar-foreground/60">No conversations yet</p>
              <p className="text-xs text-sidebar-foreground/40 mt-1">
                Start a new chat to begin
              </p>
            </div>
          )}
        </ScrollArea>
      </div>
    </TooltipProvider>
  )
}
