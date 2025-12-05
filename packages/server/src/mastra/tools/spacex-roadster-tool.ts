import { createTool } from "@mastra/core/tools";
import { z } from "zod";

const SPACEX_API_BASE = "https://api.spacexdata.com/v4";

interface Roadster {
  id: string;
  name: string;
  launch_date_utc: string;
  launch_date_unix: number;
  launch_mass_kg: number;
  launch_mass_lbs: number;
  norad_id: number;
  epoch_jd: number;
  orbit_type: string;
  apoapsis_au: number;
  periapsis_au: number;
  semi_major_axis_au: number;
  eccentricity: number;
  inclination: number;
  longitude: number;
  periapsis_arg: number;
  period_days: number;
  speed_kph: number;
  speed_mph: number;
  earth_distance_km: number;
  earth_distance_mi: number;
  mars_distance_km: number;
  mars_distance_mi: number;
  flickr_images: string[];
  wikipedia: string;
  video: string;
  details: string;
}

export const getSpacexRoadsterInfoTool = createTool({
  id: "spacex-roadster-info",
  description: "Get current information about Elon Musk's Tesla Roadster in space, including orbital parameters, current distances from Earth and Mars, and speed",
  inputSchema: z.object({}),
  outputSchema: z.object({
    id: z.string(),
    name: z.string(),
    launch_date_utc: z.string(),
    launch_date_unix: z.number(),
    launch_mass_kg: z.number(),
    launch_mass_lbs: z.number(),
    norad_id: z.number(),
    epoch_jd: z.number(),
    orbit_type: z.string(),
    apoapsis_au: z.number(),
    periapsis_au: z.number(),
    semi_major_axis_au: z.number(),
    eccentricity: z.number(),
    inclination: z.number(),
    longitude: z.number(),
    periapsis_arg: z.number(),
    period_days: z.number(),
    speed_kph: z.number(),
    speed_mph: z.number(),
    earth_distance_km: z.number(),
    earth_distance_mi: z.number(),
    mars_distance_km: z.number(),
    mars_distance_mi: z.number(),
    flickr_images: z.array(z.string()),
    wikipedia: z.string(),
    video: z.string(),
    details: z.string(),
  }),
  execute: async () => {
    const response = await fetch(`${SPACEX_API_BASE}/roadster`);
    if (!response.ok) {
      throw new Error(`Failed to fetch roadster info: ${response.statusText}`);
    }
    const roadster = (await response.json()) as Roadster;
    return roadster;
  },
});
