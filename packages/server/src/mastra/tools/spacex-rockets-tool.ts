import { createTool } from "@mastra/core/tools";
import { z } from "zod";

const SPACEX_API_BASE = "https://api.spacexdata.com/v4";

interface Rocket {
  id: string;
  name: string;
  type: string;
  active: boolean;
  stages: number;
  boosters: number;
  cost_per_launch: number;
  success_rate_pct: number;
  first_flight: string;
  country: string;
  company: string;
  height: {
    meters: number;
    feet: number;
  };
  diameter: {
    meters: number;
    feet: number;
  };
  mass: {
    kg: number;
    lb: number;
  };
  payload_weights: Array<{
    id: string;
    name: string;
    kg: number;
    lb: number;
  }>;
  first_stage: {
    reusable: boolean;
    engines: number;
    fuel_amount_tons: number;
    burn_time_sec: number | null;
    thrust_sea_level: {
      kN: number;
      lbf: number;
    };
    thrust_vacuum: {
      kN: number;
      lbf: number;
    };
  };
  second_stage: {
    reusable: boolean;
    engines: number;
    fuel_amount_tons: number;
    burn_time_sec: number | null;
    thrust: {
      kN: number;
      lbf: number;
    };
    payloads: {
      option_1: string;
      composite_fairing: {
        height: {
          meters: number;
          feet: number;
        };
        diameter: {
          meters: number;
          feet: number;
        };
      };
    };
  };
  engines: {
    number: number;
    type: string;
    version: string;
    layout: string | null;
    isp: {
      sea_level: number;
      vacuum: number;
    };
    engine_loss_max: number | null;
    propellant_1: string;
    propellant_2: string;
    thrust_sea_level: {
      kN: number;
      lbf: number;
    };
    thrust_vacuum: {
      kN: number;
      lbf: number;
    };
    thrust_to_weight: number;
  };
  landing_legs: {
    number: number;
    material: string | null;
  };
  flickr_images: string[];
  wikipedia: string;
  description: string;
}

const rocketSchema = z.object({
  id: z.string(),
  name: z.string(),
  type: z.string(),
  active: z.boolean(),
  stages: z.number(),
  boosters: z.number(),
  cost_per_launch: z.number(),
  success_rate_pct: z.number(),
  first_flight: z.string(),
  country: z.string(),
  company: z.string(),
  height: z.object({
    meters: z.number(),
    feet: z.number(),
  }),
  diameter: z.object({
    meters: z.number(),
    feet: z.number(),
  }),
  mass: z.object({
    kg: z.number(),
    lb: z.number(),
  }),
  payload_weights: z.array(
    z.object({
      id: z.string(),
      name: z.string(),
      kg: z.number(),
      lb: z.number(),
    })
  ),
  first_stage: z.object({
    reusable: z.boolean(),
    engines: z.number(),
    fuel_amount_tons: z.number(),
    burn_time_sec: z.number().nullable(),
    thrust_sea_level: z.object({
      kN: z.number(),
      lbf: z.number(),
    }),
    thrust_vacuum: z.object({
      kN: z.number(),
      lbf: z.number(),
    }),
  }),
  second_stage: z.object({
    reusable: z.boolean(),
    engines: z.number(),
    fuel_amount_tons: z.number(),
    burn_time_sec: z.number().nullable(),
    thrust: z.object({
      kN: z.number(),
      lbf: z.number(),
    }),
    payloads: z.object({
      option_1: z.string(),
      composite_fairing: z.object({
        height: z.object({
          meters: z.number(),
          feet: z.number(),
        }),
        diameter: z.object({
          meters: z.number(),
          feet: z.number(),
        }),
      }),
    }),
  }),
  engines: z.object({
    number: z.number(),
    type: z.string(),
    version: z.string(),
    layout: z.string().nullable(),
    isp: z.object({
      sea_level: z.number(),
      vacuum: z.number(),
    }),
    engine_loss_max: z.number().nullable(),
    propellant_1: z.string(),
    propellant_2: z.string(),
    thrust_sea_level: z.object({
      kN: z.number(),
      lbf: z.number(),
    }),
    thrust_vacuum: z.object({
      kN: z.number(),
      lbf: z.number(),
    }),
    thrust_to_weight: z.number(),
  }),
  landing_legs: z.object({
    number: z.number(),
    material: z.string().nullable(),
  }),
  flickr_images: z.array(z.string()),
  wikipedia: z.string(),
  description: z.string(),
});

export const getSpacexRocketsAllTool = createTool({
  id: "spacex-rockets-all",
  description: "Get all SpaceX rocket versions (Falcon 1, Falcon 9, Falcon Heavy, Starship) with detailed specifications including dimensions, mass, engine details, and payload capacity",
  inputSchema: z.object({}),
  outputSchema: z.object({
    rockets: z.array(rocketSchema),
  }),
  execute: async () => {
    const response = await fetch(`${SPACEX_API_BASE}/rockets`);
    if (!response.ok) {
      throw new Error(`Failed to fetch rockets: ${response.statusText}`);
    }
    const rockets = (await response.json()) as Rocket[];
    return { rockets };
  },
});

export const getSpacexRocketByIdTool = createTool({
  id: "spacex-rocket-by-id",
  description: "Get a specific SpaceX rocket by its ID",
  inputSchema: z.object({
    id: z.string().describe("The ID of the rocket to retrieve"),
  }),
  outputSchema: rocketSchema,
  execute: async ({ context }) => {
    const response = await fetch(`${SPACEX_API_BASE}/rockets/${context.id}`);
    if (!response.ok) {
      throw new Error(`Failed to fetch rocket: ${response.statusText}`);
    }
    const rocket = (await response.json()) as Rocket;
    return rocket;
  },
});
