import { createTool } from "@mastra/core/tools";
import { z } from "zod";

const SPACEX_API_BASE = "https://api.spacexdata.com/v4";

interface CrewMember {
  id: string;
  name: string | null;
  status: "active" | "inactive" | "retired" | "unknown";
  agency: string | null;
  image: string | null;
  wikipedia: string | null;
  launches: string[];
}

const crewSchema = z.object({
  id: z.string(),
  name: z.string().nullable(),
  status: z.string(),
  agency: z.string().nullable(),
  image: z.string().nullable(),
  wikipedia: z.string().nullable(),
  launches: z.array(z.string()),
});

export const getSpacexCrewAllTool = createTool({
  id: "spacex-crew-all",
  description: "Get all SpaceX Dragon crew members with their details including name, status, agency, and mission history",
  inputSchema: z.object({}),
  outputSchema: z.object({
    crew: z.array(crewSchema),
  }),
  execute: async () => {
    const response = await fetch(`${SPACEX_API_BASE}/crew`);
    if (!response.ok) {
      throw new Error(`Failed to fetch crew: ${response.statusText}`);
    }
    const crew = (await response.json()) as CrewMember[];
    return { crew };
  },
});

export const getSpacexCrewByIdTool = createTool({
  id: "spacex-crew-by-id",
  description: "Get a specific SpaceX Dragon crew member by their ID",
  inputSchema: z.object({
    id: z.string().describe("The ID of the crew member to retrieve"),
  }),
  outputSchema: crewSchema,
  execute: async ({ context }) => {
    const response = await fetch(`${SPACEX_API_BASE}/crew/${context.id}`);
    if (!response.ok) {
      throw new Error(`Failed to fetch crew member: ${response.statusText}`);
    }
    const crewMember = (await response.json()) as CrewMember;
    return crewMember;
  },
});
