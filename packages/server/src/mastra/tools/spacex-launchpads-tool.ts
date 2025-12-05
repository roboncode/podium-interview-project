import { createTool } from "@mastra/core/tools";
import { z } from "zod";

const SPACEX_API_BASE = "https://api.spacexdata.com/v4";

interface Launchpad {
  id: string;
  name: string | null;
  full_name: string | null;
  status: "active" | "inactive" | "unknown" | "retired" | "lost" | "under construction";
  locality: string | null;
  region: string | null;
  timezone: string | null;
  latitude: number | null;
  longitude: number | null;
  launch_attempts: number;
  launch_successes: number;
  rockets: string[];
  launches: string[];
}

const launchpadSchema = z.object({
  id: z.string(),
  name: z.string().nullable(),
  full_name: z.string().nullable(),
  status: z.string(),
  locality: z.string().nullable(),
  region: z.string().nullable(),
  timezone: z.string().nullable(),
  latitude: z.number().nullable(),
  longitude: z.number().nullable(),
  launch_attempts: z.number(),
  launch_successes: z.number(),
  rockets: z.array(z.string()),
  launches: z.array(z.string()),
});

export const getSpacexLaunchpadsAllTool = createTool({
  id: "spacex-launchpads-all",
  description: "Get all SpaceX launchpads (Cape Canaveral, Kennedy Space Center, Vandenberg, etc.) with their location, status, and launch statistics",
  inputSchema: z.object({}),
  outputSchema: z.object({
    launchpads: z.array(launchpadSchema),
  }),
  execute: async () => {
    const response = await fetch(`${SPACEX_API_BASE}/launchpads`);
    if (!response.ok) {
      throw new Error(`Failed to fetch launchpads: ${response.statusText}`);
    }
    const launchpads = (await response.json()) as Launchpad[];
    return { launchpads };
  },
});

export const getSpacexLaunchpadByIdTool = createTool({
  id: "spacex-launchpad-by-id",
  description: "Get a specific SpaceX launchpad by its ID",
  inputSchema: z.object({
    id: z.string().describe("The ID of the launchpad to retrieve"),
  }),
  outputSchema: launchpadSchema,
  execute: async ({ context }) => {
    const response = await fetch(`${SPACEX_API_BASE}/launchpads/${context.id}`);
    if (!response.ok) {
      throw new Error(`Failed to fetch launchpad: ${response.statusText}`);
    }
    const launchpad = (await response.json()) as Launchpad;
    return launchpad;
  },
});
