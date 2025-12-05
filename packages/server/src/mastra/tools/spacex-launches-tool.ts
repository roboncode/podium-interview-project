import { createTool } from "@mastra/core/tools";
import { z } from "zod";
import { createErrorResponse, errorResponseSchema } from "./spacex-error-utils";

const SPACEX_API_BASE = "https://api.spacexdata.com/v5";

interface Launch {
  id: string;
  flight_number: number;
  name: string;
  date_utc: string;
  date_unix: number;
  date_local: string;
  date_precision: "half" | "quarter" | "year" | "month" | "day" | "hour";
  static_fire_date_utc: string | null;
  static_fire_date_unix: number | null;
  tdb: boolean;
  net: boolean;
  window: number | null;
  rocket: string | null;
  success: boolean | null;
  failures: Array<{
    time: number;
    altitude: number | null;
    reason: string;
  }>;
  upcoming: boolean;
  details: string | null;
  fairings: {
    reused: boolean | null;
    recovery_attempt: boolean | null;
    recovered: boolean | null;
    ships: string[];
  } | null;
  crew: Array<{
    crew: string | null;
    role: string | null;
  }>;
  ships: string[];
  capsules: string[];
  payloads: string[];
  launchpad: string | null;
  cores: Array<{
    core: string | null;
    flight: number | null;
    gridfins: boolean | null;
    legs: boolean | null;
    reused: boolean | null;
    landing_attempt: boolean | null;
    landing_success: boolean | null;
    landing_type: string | null;
    landpad: string | null;
  }>;
  links: {
    patch: {
      small: string | null;
      large: string | null;
    };
    reddit: {
      campaign: string | null;
      launch: string | null;
      media: string | null;
      recovery: string | null;
    };
    flickr: {
      small: string[];
      original: string[];
    };
    presskit: string | null;
    webcast: string | null;
    youtube_id: string | null;
    article: string | null;
    wikipedia: string | null;
  };
  auto_update: boolean;
}

// Simplified schema for list responses (reduces payload size)
const launchSummarySchema = z.object({
  id: z.string(),
  flight_number: z.number(),
  name: z.string(),
  date_utc: z.string(),
  date_local: z.string(),
  success: z.boolean().nullable(),
  upcoming: z.boolean(),
  details: z.string().nullable(),
  rocket: z.string().nullable(),
  launchpad: z.string().nullable(),
  crew_count: z.number(),
  payload_count: z.number(),
});

// Full schema for single launch responses
const launchFullSchema = z.object({
  id: z.string(),
  flight_number: z.number(),
  name: z.string(),
  date_utc: z.string(),
  date_unix: z.number(),
  date_local: z.string(),
  date_precision: z.string(),
  static_fire_date_utc: z.string().nullable(),
  static_fire_date_unix: z.number().nullable(),
  tdb: z.boolean(),
  net: z.boolean(),
  window: z.number().nullable(),
  rocket: z.string().nullable(),
  success: z.boolean().nullable(),
  failures: z.array(
    z.object({
      time: z.number(),
      altitude: z.number().nullable(),
      reason: z.string(),
    })
  ),
  upcoming: z.boolean(),
  details: z.string().nullable(),
  fairings: z
    .object({
      reused: z.boolean().nullable(),
      recovery_attempt: z.boolean().nullable(),
      recovered: z.boolean().nullable(),
      ships: z.array(z.string()),
    })
    .nullable(),
  crew: z.array(
    z.object({
      crew: z.string().nullable(),
      role: z.string().nullable(),
    })
  ),
  ships: z.array(z.string()),
  capsules: z.array(z.string()),
  payloads: z.array(z.string()),
  launchpad: z.string().nullable(),
  cores: z.array(
    z.object({
      core: z.string().nullable(),
      flight: z.number().nullable(),
      gridfins: z.boolean().nullable(),
      legs: z.boolean().nullable(),
      reused: z.boolean().nullable(),
      landing_attempt: z.boolean().nullable(),
      landing_success: z.boolean().nullable(),
      landing_type: z.string().nullable(),
      landpad: z.string().nullable(),
    })
  ),
  links: z.object({
    patch: z.object({
      small: z.string().nullable(),
      large: z.string().nullable(),
    }),
    reddit: z.object({
      campaign: z.string().nullable(),
      launch: z.string().nullable(),
      media: z.string().nullable(),
      recovery: z.string().nullable(),
    }),
    flickr: z.object({
      small: z.array(z.string()),
      original: z.array(z.string()),
    }),
    presskit: z.string().nullable(),
    webcast: z.string().nullable(),
    youtube_id: z.string().nullable(),
    article: z.string().nullable(),
    wikipedia: z.string().nullable(),
  }),
  auto_update: z.boolean(),
});

// Helper to convert full launch to summary
function toLaunchSummary(launch: Launch) {
  return {
    id: launch.id,
    flight_number: launch.flight_number,
    name: launch.name,
    date_utc: launch.date_utc,
    date_local: launch.date_local,
    success: launch.success,
    upcoming: launch.upcoming,
    details: launch.details,
    rocket: launch.rocket,
    launchpad: launch.launchpad,
    crew_count: launch.crew.length,
    payload_count: launch.payloads.length,
  };
}

// Helper to filter launches
function filterLaunches(
  launches: Launch[],
  filters: {
    year?: number;
    success?: boolean;
    upcoming?: boolean;
    hasCrewOnly?: boolean;
  }
): Launch[] {
  return launches.filter((launch) => {
    if (filters.year !== undefined) {
      const launchYear = new Date(launch.date_utc).getFullYear();
      if (launchYear !== filters.year) return false;
    }
    if (filters.success !== undefined && launch.success !== filters.success) {
      return false;
    }
    if (filters.upcoming !== undefined && launch.upcoming !== filters.upcoming) {
      return false;
    }
    if (filters.hasCrewOnly && launch.crew.length === 0) {
      return false;
    }
    return true;
  });
}

// Cache for launches to avoid repeated fetches
let launchesCache: { data: Launch[]; timestamp: number } | null = null;
const CACHE_TTL = 60000; // 1 minute cache

async function fetchAllLaunches(): Promise<{ data: Launch[] } | { error: Error }> {
  if (launchesCache && Date.now() - launchesCache.timestamp < CACHE_TTL) {
    return { data: launchesCache.data };
  }

  try {
    const response = await fetch(`${SPACEX_API_BASE}/launches`);
    if (!response.ok) {
      return { error: new Error(`${response.status} ${response.statusText}`) };
    }
    const launches = (await response.json()) as Launch[];
    launchesCache = { data: launches, timestamp: Date.now() };
    return { data: launches };
  } catch (err) {
    return { error: err instanceof Error ? err : new Error(String(err)) };
  }
}

export const getSpacexLaunchesAllTool = createTool({
  id: "spacex-launches-all",
  description: `Get SpaceX launches with optional filtering and pagination.
Use this for questions like "How many launches in 2024?" or "Show me successful launches".
Supports filtering by year, success status, upcoming status, and crew missions.
Returns summarized data by default (use getSpacexLaunchByIdTool for full details on a specific launch).`,
  inputSchema: z.object({
    year: z.number().optional().describe("Filter by launch year (e.g., 2024, 2023)"),
    success: z.boolean().optional().describe("Filter by success status (true = successful, false = failed)"),
    upcoming: z.boolean().optional().describe("Filter by upcoming status (true = future launches, false = past launches)"),
    hasCrewOnly: z.boolean().optional().describe("Only return crewed missions"),
    limit: z.number().min(1).max(200).optional().default(50).describe("Maximum number of launches to return (default 50, max 200)"),
    offset: z.number().min(0).optional().default(0).describe("Number of launches to skip for pagination"),
  }),
  outputSchema: z.discriminatedUnion("success", [
    z.object({
      success: z.literal(true),
      launches: z.array(launchSummarySchema),
      pagination: z.object({
        total: z.number().describe("Total launches matching filters"),
        returned: z.number().describe("Number of launches in this response"),
        offset: z.number(),
        limit: z.number(),
        hasMore: z.boolean(),
      }),
      filters_applied: z.object({
        year: z.number().optional(),
        success: z.boolean().optional(),
        upcoming: z.boolean().optional(),
        hasCrewOnly: z.boolean().optional(),
      }),
    }),
    errorResponseSchema,
  ]),
  execute: async ({ context }) => {
    const result = await fetchAllLaunches();
    if ("error" in result) {
      return createErrorResponse(result.error, "launches");
    }

    // Apply filters
    const filtered = filterLaunches(result.data, {
      year: context.year,
      success: context.success,
      upcoming: context.upcoming,
      hasCrewOnly: context.hasCrewOnly,
    });

    // Apply pagination
    const limit = context.limit ?? 50;
    const offset = context.offset ?? 0;
    const paginated = filtered.slice(offset, offset + limit);

    return {
      success: true as const,
      launches: paginated.map(toLaunchSummary),
      pagination: {
        total: filtered.length,
        returned: paginated.length,
        offset,
        limit,
        hasMore: offset + limit < filtered.length,
      },
      filters_applied: {
        year: context.year,
        success: context.success,
        upcoming: context.upcoming,
        hasCrewOnly: context.hasCrewOnly,
      },
    };
  },
});

export const getSpacexLaunchStatsTool = createTool({
  id: "spacex-launch-stats",
  description: `Get SpaceX launch statistics and counts.
Use this for questions like "How many launches did SpaceX complete in 2024?" or "What's SpaceX's success rate?".
Returns aggregated statistics without listing individual launches.`,
  inputSchema: z.object({
    year: z.number().optional().describe("Get statistics for a specific year"),
  }),
  outputSchema: z.discriminatedUnion("success", [
    z.object({
      success: z.literal(true),
      total_launches: z.number(),
      successful_launches: z.number(),
      failed_launches: z.number(),
      upcoming_launches: z.number(),
      success_rate_percent: z.number(),
      crewed_missions: z.number(),
      year_breakdown: z.array(
        z.object({
          year: z.number(),
          total: z.number(),
          successful: z.number(),
          failed: z.number(),
        })
      ).optional(),
      filtered_year: z.number().optional(),
    }),
    errorResponseSchema,
  ]),
  execute: async ({ context }) => {
    const result = await fetchAllLaunches();
    if ("error" in result) {
      return createErrorResponse(result.error, "launch statistics");
    }
    const allLaunches = result.data;

    // If year filter is provided, calculate stats for that year
    if (context.year) {
      const yearLaunches = allLaunches.filter(
        (l) => new Date(l.date_utc).getFullYear() === context.year && !l.upcoming
      );
      const successful = yearLaunches.filter((l) => l.success === true).length;
      const failed = yearLaunches.filter((l) => l.success === false).length;
      const crewed = yearLaunches.filter((l) => l.crew.length > 0).length;

      return {
        success: true as const,
        total_launches: yearLaunches.length,
        successful_launches: successful,
        failed_launches: failed,
        upcoming_launches: allLaunches.filter(
          (l) => l.upcoming && new Date(l.date_utc).getFullYear() === context.year
        ).length,
        success_rate_percent: yearLaunches.length > 0
          ? Math.round((successful / yearLaunches.length) * 100)
          : 0,
        crewed_missions: crewed,
        filtered_year: context.year,
      };
    }

    // Calculate overall stats with year breakdown
    const pastLaunches = allLaunches.filter((l) => !l.upcoming);
    const successful = pastLaunches.filter((l) => l.success === true).length;
    const failed = pastLaunches.filter((l) => l.success === false).length;
    const crewed = pastLaunches.filter((l) => l.crew.length > 0).length;
    const upcoming = allLaunches.filter((l) => l.upcoming).length;

    // Group by year
    const yearMap = new Map<number, { total: number; successful: number; failed: number }>();
    pastLaunches.forEach((launch) => {
      const year = new Date(launch.date_utc).getFullYear();
      const existing = yearMap.get(year) || { total: 0, successful: 0, failed: 0 };
      existing.total++;
      if (launch.success === true) existing.successful++;
      if (launch.success === false) existing.failed++;
      yearMap.set(year, existing);
    });

    const yearBreakdown = Array.from(yearMap.entries())
      .map(([year, stats]) => ({ year, ...stats }))
      .sort((a, b) => b.year - a.year);

    return {
      success: true as const,
      total_launches: pastLaunches.length,
      successful_launches: successful,
      failed_launches: failed,
      upcoming_launches: upcoming,
      success_rate_percent: pastLaunches.length > 0
        ? Math.round((successful / pastLaunches.length) * 100)
        : 0,
      crewed_missions: crewed,
      year_breakdown: yearBreakdown,
    };
  },
});

export const getSpacexLaunchByIdTool = createTool({
  id: "spacex-launch-by-id",
  description: "Get full details for a specific SpaceX launch by its ID. Use this when you need complete information about a single launch including crew, payloads, cores, and media links.",
  inputSchema: z.object({
    id: z.string().describe("The ID of the launch to retrieve"),
  }),
  outputSchema: z.discriminatedUnion("request_success", [
    launchFullSchema.extend({ request_success: z.literal(true) }),
    errorResponseSchema.extend({ request_success: z.literal(false) }).omit({ success: true }),
  ]),
  execute: async ({ context }) => {
    try {
      const response = await fetch(`${SPACEX_API_BASE}/launches/${context.id}`);
      if (!response.ok) {
        const errResponse = createErrorResponse(new Error(`${response.status} ${response.statusText}`), "launch");
        return { request_success: false as const, error: errResponse.error };
      }
      const launch = (await response.json()) as Launch;
      return { request_success: true as const, ...launch };
    } catch (err) {
      const errResponse = createErrorResponse(err, "launch");
      return { request_success: false as const, error: errResponse.error };
    }
  },
});

export const getSpacexLaunchLatestTool = createTool({
  id: "spacex-launch-latest",
  description: "Get the most recent SpaceX launch with full details",
  inputSchema: z.object({}),
  outputSchema: z.discriminatedUnion("request_success", [
    launchFullSchema.extend({ request_success: z.literal(true) }),
    errorResponseSchema.extend({ request_success: z.literal(false) }).omit({ success: true }),
  ]),
  execute: async () => {
    try {
      const response = await fetch(`${SPACEX_API_BASE}/launches/latest`);
      if (!response.ok) {
        const errResponse = createErrorResponse(new Error(`${response.status} ${response.statusText}`), "latest launch");
        return { request_success: false as const, error: errResponse.error };
      }
      const launch = (await response.json()) as Launch;
      return { request_success: true as const, ...launch };
    } catch (err) {
      const errResponse = createErrorResponse(err, "latest launch");
      return { request_success: false as const, error: errResponse.error };
    }
  },
});

export const getSpacexLaunchNextTool = createTool({
  id: "spacex-launch-next",
  description: "Get the next upcoming SpaceX launch with full details",
  inputSchema: z.object({}),
  outputSchema: z.discriminatedUnion("request_success", [
    launchFullSchema.extend({ request_success: z.literal(true) }),
    errorResponseSchema.extend({ request_success: z.literal(false) }).omit({ success: true }),
  ]),
  execute: async () => {
    try {
      const response = await fetch(`${SPACEX_API_BASE}/launches/next`);
      if (!response.ok) {
        const errResponse = createErrorResponse(new Error(`${response.status} ${response.statusText}`), "next launch");
        return { request_success: false as const, error: errResponse.error };
      }
      const launch = (await response.json()) as Launch;
      return { request_success: true as const, ...launch };
    } catch (err) {
      const errResponse = createErrorResponse(err, "next launch");
      return { request_success: false as const, error: errResponse.error };
    }
  },
});

export const getSpacexLaunchesPastTool = createTool({
  id: "spacex-launches-past",
  description: "Get past SpaceX launches with optional pagination. Returns summarized data.",
  inputSchema: z.object({
    limit: z.number().min(1).max(200).optional().default(25).describe("Maximum number of launches to return"),
    offset: z.number().min(0).optional().default(0).describe("Number of launches to skip"),
  }),
  outputSchema: z.discriminatedUnion("success", [
    z.object({
      success: z.literal(true),
      launches: z.array(launchSummarySchema),
      pagination: z.object({
        total: z.number(),
        returned: z.number(),
        offset: z.number(),
        limit: z.number(),
        hasMore: z.boolean(),
      }),
    }),
    errorResponseSchema,
  ]),
  execute: async ({ context }) => {
    try {
      const response = await fetch(`${SPACEX_API_BASE}/launches/past`);
      if (!response.ok) {
        return createErrorResponse(new Error(`${response.status} ${response.statusText}`), "past launches");
      }
      const launches = (await response.json()) as Launch[];

      const limit = context.limit ?? 25;
      const offset = context.offset ?? 0;
      const paginated = launches.slice(offset, offset + limit);

      return {
        success: true as const,
        launches: paginated.map(toLaunchSummary),
        pagination: {
          total: launches.length,
          returned: paginated.length,
          offset,
          limit,
          hasMore: offset + limit < launches.length,
        },
      };
    } catch (err) {
      return createErrorResponse(err, "past launches");
    }
  },
});

export const getSpacexLaunchesUpcomingTool = createTool({
  id: "spacex-launches-upcoming",
  description: "Get upcoming SpaceX launches with optional pagination. Returns summarized data.",
  inputSchema: z.object({
    limit: z.number().min(1).max(50).optional().default(10).describe("Maximum number of launches to return"),
    offset: z.number().min(0).optional().default(0).describe("Number of launches to skip"),
  }),
  outputSchema: z.discriminatedUnion("success", [
    z.object({
      success: z.literal(true),
      launches: z.array(launchSummarySchema),
      pagination: z.object({
        total: z.number(),
        returned: z.number(),
        offset: z.number(),
        limit: z.number(),
        hasMore: z.boolean(),
      }),
    }),
    errorResponseSchema,
  ]),
  execute: async ({ context }) => {
    try {
      const response = await fetch(`${SPACEX_API_BASE}/launches/upcoming`);
      if (!response.ok) {
        return createErrorResponse(new Error(`${response.status} ${response.statusText}`), "upcoming launches");
      }
      const launches = (await response.json()) as Launch[];

      const limit = context.limit ?? 10;
      const offset = context.offset ?? 0;
      const paginated = launches.slice(offset, offset + limit);

      return {
        success: true as const,
        launches: paginated.map(toLaunchSummary),
        pagination: {
          total: launches.length,
          returned: paginated.length,
          offset,
          limit,
          hasMore: offset + limit < launches.length,
        },
      };
    } catch (err) {
      return createErrorResponse(err, "upcoming launches");
    }
  },
});
