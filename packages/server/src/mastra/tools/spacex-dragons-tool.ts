import { createTool } from "@mastra/core/tools";
import { z } from "zod";

const SPACEX_API_BASE = "https://api.spacexdata.com/v4";

interface Dragon {
  id: string;
  name: string;
  type: string;
  active: boolean;
  crew_capacity: number;
  sidewall_angle_deg: number;
  orbit_duration_yr: number;
  dry_mass_kg: number;
  dry_mass_lb: number;
  first_flight: string | null;
  heat_shield: {
    material: string;
    size_meters: number;
    temp_degrees: number | null;
    dev_partner: string | null;
  };
  thrusters: Array<{
    type: string;
    amount: number;
    pods: number;
    fuel_1: string;
    fuel_2: string;
    isp: number;
    thrust: {
      kN: number;
      lbf: number;
    };
  }>;
  launch_payload_mass: {
    kg: number;
    lb: number;
  };
  launch_payload_vol: {
    cubic_meters: number;
    cubic_feet: number;
  };
  return_payload_mass: {
    kg: number;
    lb: number;
  };
  return_payload_vol: {
    cubic_meters: number;
    cubic_feet: number;
  };
  pressurized_capsule: {
    payload_volume: {
      cubic_meters: number;
      cubic_feet: number;
    };
  };
  trunk: {
    trunk_volume: {
      cubic_meters: number;
      cubic_feet: number;
    };
    cargo: {
      solar_array: number;
      unpressurized_cargo: boolean;
    };
  };
  height_w_trunk: {
    meters: number;
    feet: number;
  };
  diameter: {
    meters: number;
    feet: number;
  };
  flickr_images: string[];
  wikipedia: string;
  description: string;
}

const dragonSchema = z.object({
  id: z.string(),
  name: z.string(),
  type: z.string(),
  active: z.boolean(),
  crew_capacity: z.number(),
  sidewall_angle_deg: z.number(),
  orbit_duration_yr: z.number(),
  dry_mass_kg: z.number(),
  dry_mass_lb: z.number(),
  first_flight: z.string().nullable(),
  heat_shield: z.object({
    material: z.string(),
    size_meters: z.number(),
    temp_degrees: z.number().nullable(),
    dev_partner: z.string().nullable(),
  }),
  thrusters: z.array(
    z.object({
      type: z.string(),
      amount: z.number(),
      pods: z.number(),
      fuel_1: z.string(),
      fuel_2: z.string(),
      isp: z.number(),
      thrust: z.object({
        kN: z.number(),
        lbf: z.number(),
      }),
    })
  ),
  launch_payload_mass: z.object({
    kg: z.number(),
    lb: z.number(),
  }),
  launch_payload_vol: z.object({
    cubic_meters: z.number(),
    cubic_feet: z.number(),
  }),
  return_payload_mass: z.object({
    kg: z.number(),
    lb: z.number(),
  }),
  return_payload_vol: z.object({
    cubic_meters: z.number(),
    cubic_feet: z.number(),
  }),
  pressurized_capsule: z.object({
    payload_volume: z.object({
      cubic_meters: z.number(),
      cubic_feet: z.number(),
    }),
  }),
  trunk: z.object({
    trunk_volume: z.object({
      cubic_meters: z.number(),
      cubic_feet: z.number(),
    }),
    cargo: z.object({
      solar_array: z.number(),
      unpressurized_cargo: z.boolean(),
    }),
  }),
  height_w_trunk: z.object({
    meters: z.number(),
    feet: z.number(),
  }),
  diameter: z.object({
    meters: z.number(),
    feet: z.number(),
  }),
  flickr_images: z.array(z.string()),
  wikipedia: z.string(),
  description: z.string(),
});

export const getSpacexDragonsAllTool = createTool({
  id: "spacex-dragons-all",
  description: "Get all SpaceX Dragon capsule versions with detailed specifications including crew capacity, payload mass, dimensions, and heat shield info",
  inputSchema: z.object({}),
  outputSchema: z.object({
    dragons: z.array(dragonSchema),
  }),
  execute: async () => {
    const response = await fetch(`${SPACEX_API_BASE}/dragons`);
    if (!response.ok) {
      throw new Error(`Failed to fetch dragons: ${response.statusText}`);
    }
    const dragons = (await response.json()) as Dragon[];
    return { dragons };
  },
});

export const getSpacexDragonByIdTool = createTool({
  id: "spacex-dragon-by-id",
  description: "Get a specific SpaceX Dragon capsule version by its ID",
  inputSchema: z.object({
    id: z.string().describe("The ID of the Dragon to retrieve"),
  }),
  outputSchema: dragonSchema,
  execute: async ({ context }) => {
    const response = await fetch(`${SPACEX_API_BASE}/dragons/${context.id}`);
    if (!response.ok) {
      throw new Error(`Failed to fetch dragon: ${response.statusText}`);
    }
    const dragon = (await response.json()) as Dragon;
    return dragon;
  },
});
