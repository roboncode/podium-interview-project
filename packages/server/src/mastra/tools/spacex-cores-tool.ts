import { createTool } from "@mastra/core/tools";
import { z } from "zod";

const SPACEX_API_BASE = "https://api.spacexdata.com/v4";

interface Core {
  id: string;
  serial: string;
  block: number | null;
  status: "active" | "inactive" | "unknown" | "expended" | "lost" | "retired";
  reuse_count: number;
  rtls_attempts: number;
  rtls_landings: number;
  asds_attempts: number;
  asds_landings: number;
  last_update: string | null;
  launches: string[];
}

const coreSchema = z.object({
  id: z.string(),
  serial: z.string(),
  block: z.number().nullable(),
  status: z.string(),
  reuse_count: z.number(),
  rtls_attempts: z.number(),
  rtls_landings: z.number(),
  asds_attempts: z.number(),
  asds_landings: z.number(),
  last_update: z.string().nullable(),
  launches: z.array(z.string()),
});

export const getSpacexCoresAllTool = createTool({
  id: "spacex-cores-all",
  description: "Get all SpaceX first stage cores with their details including serial number, status, reuse count, and landing statistics (RTLS and ASDS)",
  inputSchema: z.object({}),
  outputSchema: z.object({
    cores: z.array(coreSchema),
  }),
  execute: async () => {
    const response = await fetch(`${SPACEX_API_BASE}/cores`);
    if (!response.ok) {
      throw new Error(`Failed to fetch cores: ${response.statusText}`);
    }
    const cores = (await response.json()) as Core[];
    return { cores };
  },
});

export const getSpacexCoreByIdTool = createTool({
  id: "spacex-core-by-id",
  description: "Get a specific SpaceX first stage core by its ID",
  inputSchema: z.object({
    id: z.string().describe("The ID of the core to retrieve"),
  }),
  outputSchema: coreSchema,
  execute: async ({ context }) => {
    const response = await fetch(`${SPACEX_API_BASE}/cores/${context.id}`);
    if (!response.ok) {
      throw new Error(`Failed to fetch core: ${response.statusText}`);
    }
    const core = (await response.json()) as Core;
    return core;
  },
});
