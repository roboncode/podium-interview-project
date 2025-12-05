import { createTool } from "@mastra/core/tools";
import { z } from "zod";

const SPACEX_API_BASE = "https://api.spacexdata.com/v4";

interface CompanyInfo {
  id: string;
  name: string;
  founder: string;
  founded: number;
  employees: number;
  vehicles: number;
  launch_sites: number;
  test_sites: number;
  ceo: string;
  cto: string;
  coo: string;
  cto_propulsion: string;
  valuation: number;
  headquarters: {
    address: string;
    city: string;
    state: string;
  };
  links: {
    website: string;
    flickr: string;
    twitter: string;
    elon_twitter: string;
  };
  summary: string;
}

export const getSpacexCompanyInfoTool = createTool({
  id: "spacex-company-info",
  description: "Get SpaceX company information including founder, employees, valuation, headquarters, and social links",
  inputSchema: z.object({}),
  outputSchema: z.object({
    id: z.string(),
    name: z.string(),
    founder: z.string(),
    founded: z.number(),
    employees: z.number(),
    vehicles: z.number(),
    launch_sites: z.number(),
    test_sites: z.number(),
    ceo: z.string(),
    cto: z.string(),
    coo: z.string(),
    cto_propulsion: z.string(),
    valuation: z.number(),
    headquarters: z.object({
      address: z.string(),
      city: z.string(),
      state: z.string(),
    }),
    links: z.object({
      website: z.string(),
      flickr: z.string(),
      twitter: z.string(),
      elon_twitter: z.string(),
    }),
    summary: z.string(),
  }),
  execute: async () => {
    const response = await fetch(`${SPACEX_API_BASE}/company`);
    if (!response.ok) {
      throw new Error(`Failed to fetch company info: ${response.statusText}`);
    }
    const company = (await response.json()) as CompanyInfo;
    return company;
  },
});
