import { createTool } from "@mastra/core/tools";
import { z } from "zod";

const SPACEX_API_BASE = "https://api.spacexdata.com/v4";

interface Payload {
  id: string;
  name: string | null;
  type: string | null;
  reused: boolean;
  launch: string | null;
  customers: string[];
  norad_ids: number[];
  nationalities: string[];
  manufacturers: string[];
  mass_kg: number | null;
  mass_lbs: number | null;
  orbit: string | null;
  reference_system: string | null;
  regime: string | null;
  longitude: number | null;
  semi_major_axis_km: number | null;
  eccentricity: number | null;
  periapsis_km: number | null;
  apoapsis_km: number | null;
  inclination_deg: number | null;
  period_min: number | null;
  lifespan_years: number | null;
  epoch: string | null;
  mean_motion: number | null;
  raan: number | null;
  arg_of_pericenter: number | null;
  mean_anomaly: number | null;
  dragon: {
    capsule: string | null;
    mass_returned_kg: number | null;
    mass_returned_lbs: number | null;
    flight_time_sec: number | null;
    manifest: string | null;
    water_landing: boolean | null;
    land_landing: boolean | null;
  };
}

// Simplified schema for list responses
const payloadSummarySchema = z.object({
  id: z.string(),
  name: z.string().nullable(),
  type: z.string().nullable(),
  reused: z.boolean(),
  launch: z.string().nullable(),
  customers: z.array(z.string()),
  nationalities: z.array(z.string()),
  manufacturers: z.array(z.string()),
  mass_kg: z.number().nullable(),
  orbit: z.string().nullable(),
  regime: z.string().nullable(),
});

// Full schema for single payload responses
const payloadFullSchema = z.object({
  id: z.string(),
  name: z.string().nullable(),
  type: z.string().nullable(),
  reused: z.boolean(),
  launch: z.string().nullable(),
  customers: z.array(z.string()),
  norad_ids: z.array(z.number()),
  nationalities: z.array(z.string()),
  manufacturers: z.array(z.string()),
  mass_kg: z.number().nullable(),
  mass_lbs: z.number().nullable(),
  orbit: z.string().nullable(),
  reference_system: z.string().nullable(),
  regime: z.string().nullable(),
  longitude: z.number().nullable(),
  semi_major_axis_km: z.number().nullable(),
  eccentricity: z.number().nullable(),
  periapsis_km: z.number().nullable(),
  apoapsis_km: z.number().nullable(),
  inclination_deg: z.number().nullable(),
  period_min: z.number().nullable(),
  lifespan_years: z.number().nullable(),
  epoch: z.string().nullable(),
  mean_motion: z.number().nullable(),
  raan: z.number().nullable(),
  arg_of_pericenter: z.number().nullable(),
  mean_anomaly: z.number().nullable(),
  dragon: z.object({
    capsule: z.string().nullable(),
    mass_returned_kg: z.number().nullable(),
    mass_returned_lbs: z.number().nullable(),
    flight_time_sec: z.number().nullable(),
    manifest: z.string().nullable(),
    water_landing: z.boolean().nullable(),
    land_landing: z.boolean().nullable(),
  }),
});

// Helper to convert full payload to summary
function toPayloadSummary(payload: Payload) {
  return {
    id: payload.id,
    name: payload.name,
    type: payload.type,
    reused: payload.reused,
    launch: payload.launch,
    customers: payload.customers,
    nationalities: payload.nationalities,
    manufacturers: payload.manufacturers,
    mass_kg: payload.mass_kg,
    orbit: payload.orbit,
    regime: payload.regime,
  };
}

// Cache for payloads
let payloadsCache: { data: Payload[]; timestamp: number } | null = null;
const CACHE_TTL = 300000; // 5 minute cache

async function fetchAllPayloads(): Promise<Payload[]> {
  if (payloadsCache && Date.now() - payloadsCache.timestamp < CACHE_TTL) {
    return payloadsCache.data;
  }

  const response = await fetch(`${SPACEX_API_BASE}/payloads`);
  if (!response.ok) {
    throw new Error(`Failed to fetch payloads: ${response.statusText}`);
  }
  const payloads = (await response.json()) as Payload[];
  payloadsCache = { data: payloads, timestamp: Date.now() };
  return payloads;
}

export const getSpacexPayloadsAllTool = createTool({
  id: "spacex-payloads-all",
  description: `Get SpaceX launch payloads with optional filtering and pagination.
Use this for questions about payloads launched by SpaceX.
Returns summarized data (use getSpacexPayloadByIdTool for full orbital parameters).`,
  inputSchema: z.object({
    type: z.string().optional().describe("Filter by payload type (e.g., 'Satellite', 'Dragon Boilerplate', 'Crew Dragon')"),
    customer: z.string().optional().describe("Filter by customer name (partial match)"),
    orbit: z.string().optional().describe("Filter by orbit type (e.g., 'LEO', 'GTO', 'ISS')"),
    limit: z.number().min(1).max(100).optional().default(50).describe("Maximum payloads to return (default 50, max 100)"),
    offset: z.number().min(0).optional().default(0).describe("Number of payloads to skip for pagination"),
  }),
  outputSchema: z.object({
    payloads: z.array(payloadSummarySchema),
    pagination: z.object({
      total: z.number(),
      returned: z.number(),
      offset: z.number(),
      limit: z.number(),
      hasMore: z.boolean(),
    }),
    filters_applied: z.object({
      type: z.string().optional(),
      customer: z.string().optional(),
      orbit: z.string().optional(),
    }),
  }),
  execute: async ({ context }) => {
    const allPayloads = await fetchAllPayloads();

    // Apply filters
    let filtered = allPayloads;
    if (context.type) {
      filtered = filtered.filter((p) =>
        p.type?.toLowerCase().includes(context.type!.toLowerCase())
      );
    }
    if (context.customer) {
      filtered = filtered.filter((p) =>
        p.customers.some((c) =>
          c.toLowerCase().includes(context.customer!.toLowerCase())
        )
      );
    }
    if (context.orbit) {
      filtered = filtered.filter((p) =>
        p.orbit?.toLowerCase().includes(context.orbit!.toLowerCase())
      );
    }

    // Apply pagination
    const limit = context.limit ?? 50;
    const offset = context.offset ?? 0;
    const paginated = filtered.slice(offset, offset + limit);

    return {
      payloads: paginated.map(toPayloadSummary),
      pagination: {
        total: filtered.length,
        returned: paginated.length,
        offset,
        limit,
        hasMore: offset + limit < filtered.length,
      },
      filters_applied: {
        type: context.type,
        customer: context.customer,
        orbit: context.orbit,
      },
    };
  },
});

export const getSpacexPayloadStatsTool = createTool({
  id: "spacex-payload-stats",
  description: `Get SpaceX payload statistics.
Use this for questions like "How many payloads has SpaceX launched?" or "What types of payloads does SpaceX launch?".`,
  inputSchema: z.object({}),
  outputSchema: z.object({
    total_payloads: z.number(),
    total_mass_kg: z.number(),
    reused_payloads: z.number(),
    by_type: z.array(
      z.object({
        type: z.string(),
        count: z.number(),
      })
    ),
    by_orbit: z.array(
      z.object({
        orbit: z.string(),
        count: z.number(),
      })
    ),
    top_customers: z.array(
      z.object({
        customer: z.string(),
        count: z.number(),
      })
    ),
  }),
  execute: async () => {
    const payloads = await fetchAllPayloads();

    // Calculate total mass
    const totalMass = payloads.reduce((sum, p) => sum + (p.mass_kg || 0), 0);

    // Group by type
    const typeMap = new Map<string, number>();
    payloads.forEach((p) => {
      const type = p.type || "Unknown";
      typeMap.set(type, (typeMap.get(type) || 0) + 1);
    });
    const byType = Array.from(typeMap.entries())
      .map(([type, count]) => ({ type, count }))
      .sort((a, b) => b.count - a.count);

    // Group by orbit
    const orbitMap = new Map<string, number>();
    payloads.forEach((p) => {
      const orbit = p.orbit || "Unknown";
      orbitMap.set(orbit, (orbitMap.get(orbit) || 0) + 1);
    });
    const byOrbit = Array.from(orbitMap.entries())
      .map(([orbit, count]) => ({ orbit, count }))
      .sort((a, b) => b.count - a.count);

    // Top customers
    const customerMap = new Map<string, number>();
    payloads.forEach((p) => {
      p.customers.forEach((c) => {
        customerMap.set(c, (customerMap.get(c) || 0) + 1);
      });
    });
    const topCustomers = Array.from(customerMap.entries())
      .map(([customer, count]) => ({ customer, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 15);

    return {
      total_payloads: payloads.length,
      total_mass_kg: Math.round(totalMass),
      reused_payloads: payloads.filter((p) => p.reused).length,
      by_type: byType,
      by_orbit: byOrbit,
      top_customers: topCustomers,
    };
  },
});

export const getSpacexPayloadByIdTool = createTool({
  id: "spacex-payload-by-id",
  description: "Get full details for a specific SpaceX payload by its ID, including complete orbital parameters.",
  inputSchema: z.object({
    id: z.string().describe("The ID of the payload to retrieve"),
  }),
  outputSchema: payloadFullSchema,
  execute: async ({ context }) => {
    const response = await fetch(`${SPACEX_API_BASE}/payloads/${context.id}`);
    if (!response.ok) {
      throw new Error(`Failed to fetch payload: ${response.statusText}`);
    }
    const payload = (await response.json()) as Payload;
    return payload;
  },
});
