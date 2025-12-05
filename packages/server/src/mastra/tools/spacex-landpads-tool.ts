import { createTool } from "@mastra/core/tools";
import { z } from "zod";

const SPACEX_API_BASE = "https://api.spacexdata.com/v4";

interface Landpad {
  id: string;
  name: string | null;
  full_name: string | null;
  status: "active" | "inactive" | "unknown" | "retired" | "lost" | "under construction";
  type: string | null;
  locality: string | null;
  region: string | null;
  latitude: number | null;
  longitude: number | null;
  landing_attempts: number;
  landing_successes: number;
  wikipedia: string | null;
  details: string | null;
  launches: string[];
}

const landpadSchema = z.object({
  id: z.string(),
  name: z.string().nullable(),
  full_name: z.string().nullable(),
  status: z.string(),
  type: z.string().nullable(),
  locality: z.string().nullable(),
  region: z.string().nullable(),
  latitude: z.number().nullable(),
  longitude: z.number().nullable(),
  landing_attempts: z.number(),
  landing_successes: z.number(),
  wikipedia: z.string().nullable(),
  details: z.string().nullable(),
  launches: z.array(z.string()),
});

export const getSpacexLandpadsAllTool = createTool({
  id: "spacex-landpads-all",
  description: "Get all SpaceX landing pads (LZ-1, LZ-2, drone ships) with their location, status, and landing statistics",
  inputSchema: z.object({}),
  outputSchema: z.object({
    landpads: z.array(landpadSchema),
  }),
  execute: async () => {
    const response = await fetch(`${SPACEX_API_BASE}/landpads`);
    if (!response.ok) {
      throw new Error(`Failed to fetch landpads: ${response.statusText}`);
    }
    const landpads = (await response.json()) as Landpad[];
    return { landpads };
  },
});

export const getSpacexLandpadByIdTool = createTool({
  id: "spacex-landpad-by-id",
  description: "Get a specific SpaceX landing pad by its ID",
  inputSchema: z.object({
    id: z.string().describe("The ID of the landpad to retrieve"),
  }),
  outputSchema: landpadSchema,
  execute: async ({ context }) => {
    const response = await fetch(`${SPACEX_API_BASE}/landpads/${context.id}`);
    if (!response.ok) {
      throw new Error(`Failed to fetch landpad: ${response.statusText}`);
    }
    const landpad = (await response.json()) as Landpad;
    return landpad;
  },
});
