import { createTool } from "@mastra/core/tools";
import { z } from "zod";

const SPACEX_API_BASE = "https://api.spacexdata.com/v4";

interface StarlinkSatellite {
  id: string;
  version: string | null;
  launch: string | null;
  longitude: number | null;
  latitude: number | null;
  height_km: number | null;
  velocity_kms: number | null;
  spaceTrack: {
    CCSDS_OMM_VERS: string | null;
    COMMENT: string | null;
    CREATION_DATE: string | null;
    ORIGINATOR: string | null;
    OBJECT_NAME: string | null;
    OBJECT_ID: string | null;
    CENTER_NAME: string | null;
    REF_FRAME: string | null;
    TIME_SYSTEM: string | null;
    MEAN_ELEMENT_THEORY: string | null;
    EPOCH: string | null;
    MEAN_MOTION: number | null;
    ECCENTRICITY: number | null;
    INCLINATION: number | null;
    RA_OF_ASC_NODE: number | null;
    ARG_OF_PERICENTER: number | null;
    MEAN_ANOMALY: number | null;
    EPHEMERIS_TYPE: number | null;
    CLASSIFICATION_TYPE: string | null;
    NORAD_CAT_ID: number | null;
    ELEMENT_SET_NO: number | null;
    REV_AT_EPOCH: number | null;
    BSTAR: number | null;
    MEAN_MOTION_DOT: number | null;
    MEAN_MOTION_DDOT: number | null;
    SEMIMAJOR_AXIS: number | null;
    PERIOD: number | null;
    APOAPSIS: number | null;
    PERIAPSIS: number | null;
    OBJECT_TYPE: string | null;
    RCS_SIZE: string | null;
    COUNTRY_CODE: string | null;
    LAUNCH_DATE: string | null;
    SITE: string | null;
    DECAY_DATE: string | null;
    DECAYED: number | null;
    FILE: number | null;
    GP_ID: number | null;
    TLE_LINE0: string | null;
    TLE_LINE1: string | null;
    TLE_LINE2: string | null;
  } | null;
}

// Simplified schema for list responses (excludes heavy spaceTrack data)
const starlinkSummarySchema = z.object({
  id: z.string(),
  version: z.string().nullable(),
  launch: z.string().nullable(),
  longitude: z.number().nullable(),
  latitude: z.number().nullable(),
  height_km: z.number().nullable(),
  velocity_kms: z.number().nullable(),
  object_name: z.string().nullable(),
  norad_cat_id: z.number().nullable(),
  decayed: z.boolean(),
});

// Full schema with spaceTrack data
const spaceTrackSchema = z.object({
  CCSDS_OMM_VERS: z.string().nullable(),
  COMMENT: z.string().nullable(),
  CREATION_DATE: z.string().nullable(),
  ORIGINATOR: z.string().nullable(),
  OBJECT_NAME: z.string().nullable(),
  OBJECT_ID: z.string().nullable(),
  CENTER_NAME: z.string().nullable(),
  REF_FRAME: z.string().nullable(),
  TIME_SYSTEM: z.string().nullable(),
  MEAN_ELEMENT_THEORY: z.string().nullable(),
  EPOCH: z.string().nullable(),
  MEAN_MOTION: z.number().nullable(),
  ECCENTRICITY: z.number().nullable(),
  INCLINATION: z.number().nullable(),
  RA_OF_ASC_NODE: z.number().nullable(),
  ARG_OF_PERICENTER: z.number().nullable(),
  MEAN_ANOMALY: z.number().nullable(),
  EPHEMERIS_TYPE: z.number().nullable(),
  CLASSIFICATION_TYPE: z.string().nullable(),
  NORAD_CAT_ID: z.number().nullable(),
  ELEMENT_SET_NO: z.number().nullable(),
  REV_AT_EPOCH: z.number().nullable(),
  BSTAR: z.number().nullable(),
  MEAN_MOTION_DOT: z.number().nullable(),
  MEAN_MOTION_DDOT: z.number().nullable(),
  SEMIMAJOR_AXIS: z.number().nullable(),
  PERIOD: z.number().nullable(),
  APOAPSIS: z.number().nullable(),
  PERIAPSIS: z.number().nullable(),
  OBJECT_TYPE: z.string().nullable(),
  RCS_SIZE: z.string().nullable(),
  COUNTRY_CODE: z.string().nullable(),
  LAUNCH_DATE: z.string().nullable(),
  SITE: z.string().nullable(),
  DECAY_DATE: z.string().nullable(),
  DECAYED: z.number().nullable(),
  FILE: z.number().nullable(),
  GP_ID: z.number().nullable(),
  TLE_LINE0: z.string().nullable(),
  TLE_LINE1: z.string().nullable(),
  TLE_LINE2: z.string().nullable(),
});

const starlinkFullSchema = z.object({
  id: z.string(),
  version: z.string().nullable(),
  launch: z.string().nullable(),
  longitude: z.number().nullable(),
  latitude: z.number().nullable(),
  height_km: z.number().nullable(),
  velocity_kms: z.number().nullable(),
  spaceTrack: spaceTrackSchema.nullable(),
});

// Helper to convert full satellite to summary
function toSatelliteSummary(satellite: StarlinkSatellite) {
  return {
    id: satellite.id,
    version: satellite.version,
    launch: satellite.launch,
    longitude: satellite.longitude,
    latitude: satellite.latitude,
    height_km: satellite.height_km,
    velocity_kms: satellite.velocity_kms,
    object_name: satellite.spaceTrack?.OBJECT_NAME ?? null,
    norad_cat_id: satellite.spaceTrack?.NORAD_CAT_ID ?? null,
    decayed: satellite.spaceTrack?.DECAYED === 1,
  };
}

// Cache for satellites to avoid repeated fetches of 4.6MB
let satellitesCache: { data: StarlinkSatellite[]; timestamp: number } | null = null;
const CACHE_TTL = 300000; // 5 minute cache (data doesn't change that often)

async function fetchAllSatellites(): Promise<StarlinkSatellite[]> {
  if (satellitesCache && Date.now() - satellitesCache.timestamp < CACHE_TTL) {
    return satellitesCache.data;
  }

  const response = await fetch(`${SPACEX_API_BASE}/starlink`);
  if (!response.ok) {
    throw new Error(`Failed to fetch starlink satellites: ${response.statusText}`);
  }
  const satellites = (await response.json()) as StarlinkSatellite[];
  satellitesCache = { data: satellites, timestamp: Date.now() };
  return satellites;
}

export const getSpacexStarlinkStatsTool = createTool({
  id: "spacex-starlink-stats",
  description: `Get Starlink constellation statistics and summary.
Use this for questions like "How many Starlink satellites are there?" or "What's the status of the Starlink constellation?".
Returns aggregated statistics without listing individual satellites.`,
  inputSchema: z.object({}),
  outputSchema: z.object({
    total_satellites: z.number(),
    active_satellites: z.number(),
    decayed_satellites: z.number(),
    avg_height_km: z.number(),
    avg_velocity_kms: z.number(),
    versions: z.array(
      z.object({
        version: z.string(),
        count: z.number(),
      })
    ),
    orbital_stats: z.object({
      min_height_km: z.number(),
      max_height_km: z.number(),
      min_velocity_kms: z.number(),
      max_velocity_kms: z.number(),
    }),
  }),
  execute: async () => {
    const satellites = await fetchAllSatellites();

    const active = satellites.filter((s) => s.spaceTrack?.DECAYED !== 1);
    const decayed = satellites.filter((s) => s.spaceTrack?.DECAYED === 1);

    // Calculate height stats (only for satellites with valid data)
    const withHeight = satellites.filter((s) => s.height_km !== null);
    const heights = withHeight.map((s) => s.height_km!);
    const avgHeight = heights.length > 0
      ? Math.round(heights.reduce((a, b) => a + b, 0) / heights.length)
      : 0;

    // Calculate velocity stats
    const withVelocity = satellites.filter((s) => s.velocity_kms !== null);
    const velocities = withVelocity.map((s) => s.velocity_kms!);
    const avgVelocity = velocities.length > 0
      ? Math.round((velocities.reduce((a, b) => a + b, 0) / velocities.length) * 100) / 100
      : 0;

    // Group by version
    const versionMap = new Map<string, number>();
    satellites.forEach((s) => {
      const version = s.version || "unknown";
      versionMap.set(version, (versionMap.get(version) || 0) + 1);
    });
    const versions = Array.from(versionMap.entries())
      .map(([version, count]) => ({ version, count }))
      .sort((a, b) => b.count - a.count);

    return {
      total_satellites: satellites.length,
      active_satellites: active.length,
      decayed_satellites: decayed.length,
      avg_height_km: avgHeight,
      avg_velocity_kms: avgVelocity,
      versions,
      orbital_stats: {
        min_height_km: heights.length > 0 ? Math.round(Math.min(...heights)) : 0,
        max_height_km: heights.length > 0 ? Math.round(Math.max(...heights)) : 0,
        min_velocity_kms: velocities.length > 0 ? Math.round(Math.min(...velocities) * 100) / 100 : 0,
        max_velocity_kms: velocities.length > 0 ? Math.round(Math.max(...velocities) * 100) / 100 : 0,
      },
    };
  },
});

export const getSpacexStarlinkAllTool = createTool({
  id: "spacex-starlink-all",
  description: `Get Starlink satellites with pagination.
WARNING: There are thousands of Starlink satellites. Use getSpacexStarlinkStatsTool for counts and statistics.
This tool returns summarized data without the heavy spaceTrack orbital data.
Use getSpacexStarlinkByIdTool for full details on a specific satellite.`,
  inputSchema: z.object({
    limit: z.number().min(1).max(100).optional().default(50).describe("Maximum satellites to return (default 50, max 100)"),
    offset: z.number().min(0).optional().default(0).describe("Number of satellites to skip for pagination"),
    activeOnly: z.boolean().optional().default(false).describe("Only return active (non-decayed) satellites"),
    version: z.string().optional().describe("Filter by satellite version (e.g., 'v1.0', 'v1.5')"),
  }),
  outputSchema: z.object({
    satellites: z.array(starlinkSummarySchema),
    pagination: z.object({
      total: z.number(),
      returned: z.number(),
      offset: z.number(),
      limit: z.number(),
      hasMore: z.boolean(),
    }),
    filters_applied: z.object({
      activeOnly: z.boolean(),
      version: z.string().optional(),
    }),
  }),
  execute: async ({ context }) => {
    const allSatellites = await fetchAllSatellites();

    // Apply filters
    let filtered = allSatellites;
    if (context.activeOnly) {
      filtered = filtered.filter((s) => s.spaceTrack?.DECAYED !== 1);
    }
    if (context.version) {
      filtered = filtered.filter((s) => s.version === context.version);
    }

    // Apply pagination
    const limit = context.limit ?? 50;
    const offset = context.offset ?? 0;
    const paginated = filtered.slice(offset, offset + limit);

    return {
      satellites: paginated.map(toSatelliteSummary),
      pagination: {
        total: filtered.length,
        returned: paginated.length,
        offset,
        limit,
        hasMore: offset + limit < filtered.length,
      },
      filters_applied: {
        activeOnly: context.activeOnly ?? false,
        version: context.version,
      },
    };
  },
});

export const getSpacexStarlinkByIdTool = createTool({
  id: "spacex-starlink-by-id",
  description: "Get full details for a specific Starlink satellite by its ID, including complete spaceTrack orbital data.",
  inputSchema: z.object({
    id: z.string().describe("The ID of the Starlink satellite to retrieve"),
  }),
  outputSchema: starlinkFullSchema,
  execute: async ({ context }) => {
    const response = await fetch(`${SPACEX_API_BASE}/starlink/${context.id}`);
    if (!response.ok) {
      throw new Error(`Failed to fetch starlink satellite: ${response.statusText}`);
    }
    const satellite = (await response.json()) as StarlinkSatellite;
    return satellite;
  },
});
