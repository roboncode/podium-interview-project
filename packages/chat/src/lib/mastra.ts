import { MastraClient } from '@mastra/client-js'
import { env } from '@/env'

export const mastraClient = new MastraClient({
  baseUrl: env.VITE_MASTRA_API_URL,
  retries: 0,
})
