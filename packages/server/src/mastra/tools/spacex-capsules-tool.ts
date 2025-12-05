import { createTool } from "@mastra/core/tools";
import { z } from "zod";

const SPACEX_API_BASE = "https://api.spacexdata.com/v4";

interface Capsule {
  id: string;
  serial: string;
  status: "unknown" | "active" | "retired" | "destroyed";
  type: "Dragon 1.0" | "Dragon 1.1" | "Dragon 2.0";
  dragon: string | null;
  reuse_count: number;
  water_landings: number;
  land_landings: number;
  last_update: string | null;
  launches: string[];
}

export const getSpacexCapsulesAllTool = createTool({
  id: "spacex-capsules-all",
  description: "Get all SpaceX Dragon capsules with their details including serial number, status, type, reuse count, and landing history",
  inputSchema: z.object({}),
  outputSchema: z.object({
    capsules: z.array(
      z.object({
        id: z.string(),
        serial: z.string(),
        status: z.string(),
        type: z.string(),
        dragon: z.string().nullable(),
        reuse_count: z.number(),
        water_landings: z.number(),
        land_landings: z.number(),
        last_update: z.string().nullable(),
        launches: z.array(z.string()),
      })
    ),
  }),
  execute: async () => {
    const response = await fetch(`${SPACEX_API_BASE}/capsules`);
    if (!response.ok) {
      throw new Error(`Failed to fetch capsules: ${response.statusText}`);
    }
    const capsules = (await response.json()) as Capsule[];
    return { capsules };
  },
});

export const getSpacexCapsuleByIdTool = createTool({
  id: "spacex-capsule-by-id",
  description: "Get a specific SpaceX Dragon capsule by its ID",
  inputSchema: z.object({
    id: z.string().describe("The ID of the capsule to retrieve"),
  }),
  outputSchema: z.object({
    id: z.string(),
    serial: z.string(),
    status: z.string(),
    type: z.string(),
    dragon: z.string().nullable(),
    reuse_count: z.number(),
    water_landings: z.number(),
    land_landings: z.number(),
    last_update: z.string().nullable(),
    launches: z.array(z.string()),
  }),
  execute: async ({ context }) => {
    const response = await fetch(`${SPACEX_API_BASE}/capsules/${context.id}`);
    if (!response.ok) {
      throw new Error(`Failed to fetch capsule: ${response.statusText}`);
    }
    const capsule = (await response.json()) as Capsule;
    return capsule;
  },
});
