import { createFileRoute, redirect } from '@tanstack/react-router'
import { generateId } from '@/lib/utils'

const AGENT_ID = 'spacexAgent'

export const Route = createFileRoute('/')({
  beforeLoad: () => {
    const threadId = generateId()
    throw redirect({
      to: '/agents/$agentId/chat/$threadId',
      params: { agentId: AGENT_ID, threadId },
    })
  },
})
