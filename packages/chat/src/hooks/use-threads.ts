import { useQuery, useSuspenseQuery } from '@tanstack/react-query'
import { mastraClient } from '@/lib/mastra'

export function useThreads(resourceId: string, agentId: string) {
  return useQuery({
    queryKey: ['threads', resourceId, agentId],
    queryFn: async () => {
      const threads = await mastraClient.getMemoryThreads({ resourceId, agentId })
      return threads
    },
    enabled: !!resourceId && !!agentId,
    retry: false,
    refetchOnWindowFocus: false,
  })
}

export function useThreadMessages(threadId: string, agentId: string) {
  return useQuery({
    queryKey: ['thread-messages', threadId, agentId],
    queryFn: async () => {
      try {
        const thread = mastraClient.getMemoryThread(threadId, agentId)
        const result = await thread.getMessages()
        return result.messages || result.uiMessages || []
      } catch {
        // Thread doesn't exist yet (new chat), return empty array
        return []
      }
    },
    enabled: !!threadId && !!agentId,
    retry: false,
    refetchOnWindowFocus: false,
    staleTime: 1000 * 60, // Consider data fresh for 1 minute
  })
}

export function useThreadMessagesSuspense(threadId: string, agentId: string) {
  return useSuspenseQuery({
    queryKey: ['thread-messages', threadId, agentId],
    queryFn: async () => {
      try {
        const thread = mastraClient.getMemoryThread(threadId, agentId)
        const result = await thread.getMessages()
        return result.messages || result.uiMessages || []
      } catch {
        // Thread doesn't exist yet (new chat), return empty array
        return []
      }
    },
    retry: false,
    refetchOnWindowFocus: false,
    staleTime: 1000 * 60, // Consider data fresh for 1 minute
  })
}
