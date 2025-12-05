import { createFileRoute } from '@tanstack/react-router'
import { ChatPage } from '@/components/chat/ChatPage'

export const Route = createFileRoute('/agents/$agentId/chat/$threadId/')({
  component: ChatRouteComponent,
})

function ChatRouteComponent() {
  const { agentId, threadId } = Route.useParams()

  return <ChatPage agentId={agentId} threadId={threadId} />
}
