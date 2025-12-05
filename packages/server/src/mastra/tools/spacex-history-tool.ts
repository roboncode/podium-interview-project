import { createTool } from "@mastra/core/tools";
import { z } from "zod";

const SPACEX_API_BASE = "https://api.spacexdata.com/v4";

interface HistoryEvent {
  id: string;
  title: string | null;
  event_date_utc: string | null;
  event_date_unix: number | null;
  details: string | null;
  links: {
    article: string | null;
  };
}

const historySchema = z.object({
  id: z.string(),
  title: z.string().nullable(),
  event_date_utc: z.string().nullable(),
  event_date_unix: z.number().nullable(),
  details: z.string().nullable(),
  links: z.object({
    article: z.string().nullable(),
  }),
});

export const getSpacexHistoryAllTool = createTool({
  id: "spacex-history-all",
  description: "Get all SpaceX historical events with their titles, dates, details, and article links",
  inputSchema: z.object({}),
  outputSchema: z.object({
    events: z.array(historySchema),
  }),
  execute: async () => {
    const response = await fetch(`${SPACEX_API_BASE}/history`);
    if (!response.ok) {
      throw new Error(`Failed to fetch history: ${response.statusText}`);
    }
    const events = (await response.json()) as HistoryEvent[];
    return { events };
  },
});

export const getSpacexHistoryByIdTool = createTool({
  id: "spacex-history-by-id",
  description: "Get a specific SpaceX historical event by its ID",
  inputSchema: z.object({
    id: z.string().describe("The ID of the history event to retrieve"),
  }),
  outputSchema: historySchema,
  execute: async ({ context }) => {
    const response = await fetch(`${SPACEX_API_BASE}/history/${context.id}`);
    if (!response.ok) {
      throw new Error(`Failed to fetch history event: ${response.statusText}`);
    }
    const event = (await response.json()) as HistoryEvent;
    return event;
  },
});
