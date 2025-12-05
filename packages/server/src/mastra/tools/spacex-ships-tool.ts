import { createTool } from "@mastra/core/tools";
import { z } from "zod";

const SPACEX_API_BASE = "https://api.spacexdata.com/v4";

interface Ship {
  id: string;
  name: string;
  legacy_id: string | null;
  model: string | null;
  type: string | null;
  roles: string[];
  active: boolean;
  imo: number | null;
  mmsi: number | null;
  abs: number | null;
  class: number | null;
  mass_kg: number | null;
  mass_lbs: number | null;
  year_built: number | null;
  home_port: string | null;
  status: string | null;
  speed_kn: number | null;
  course_deg: number | null;
  latitude: number | null;
  longitude: number | null;
  last_ais_update: string | null;
  link: string | null;
  image: string | null;
  launches: string[];
}

const shipSchema = z.object({
  id: z.string(),
  name: z.string(),
  legacy_id: z.string().nullable(),
  model: z.string().nullable(),
  type: z.string().nullable(),
  roles: z.array(z.string()),
  active: z.boolean(),
  imo: z.number().nullable(),
  mmsi: z.number().nullable(),
  abs: z.number().nullable(),
  class: z.number().nullable(),
  mass_kg: z.number().nullable(),
  mass_lbs: z.number().nullable(),
  year_built: z.number().nullable(),
  home_port: z.string().nullable(),
  status: z.string().nullable(),
  speed_kn: z.number().nullable(),
  course_deg: z.number().nullable(),
  latitude: z.number().nullable(),
  longitude: z.number().nullable(),
  last_ais_update: z.string().nullable(),
  link: z.string().nullable(),
  image: z.string().nullable(),
  launches: z.array(z.string()),
});

export const getSpacexShipsAllTool = createTool({
  id: "spacex-ships-all",
  description: "Get all SpaceX fleet ships (drone ships, recovery vessels, support ships) with their details including location, roles, and mission history",
  inputSchema: z.object({}),
  outputSchema: z.object({
    ships: z.array(shipSchema),
  }),
  execute: async () => {
    const response = await fetch(`${SPACEX_API_BASE}/ships`);
    if (!response.ok) {
      throw new Error(`Failed to fetch ships: ${response.statusText}`);
    }
    const ships = (await response.json()) as Ship[];
    return { ships };
  },
});

export const getSpacexShipByIdTool = createTool({
  id: "spacex-ship-by-id",
  description: "Get a specific SpaceX fleet ship by its ID",
  inputSchema: z.object({
    id: z.string().describe("The ID of the ship to retrieve"),
  }),
  outputSchema: shipSchema,
  execute: async ({ context }) => {
    const response = await fetch(`${SPACEX_API_BASE}/ships/${context.id}`);
    if (!response.ok) {
      throw new Error(`Failed to fetch ship: ${response.statusText}`);
    }
    const ship = (await response.json()) as Ship;
    return ship;
  },
});
