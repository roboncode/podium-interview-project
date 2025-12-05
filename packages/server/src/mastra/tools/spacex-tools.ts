// SpaceX API Tools - Barrel export file
// All tools for interacting with the SpaceX public API

// Error handling utilities
export { createErrorResponse, createSuccessResponse, errorResponseSchema, withErrorHandling } from "./spacex-error-utils";

// Test/Debug tools
export { spacexTestErrorTool } from "./spacex-test-error-tool";

// Capsules - Dragon capsule hardware
export { getSpacexCapsulesAllTool, getSpacexCapsuleByIdTool } from "./spacex-capsules-tool";

// Company - SpaceX company information
export { getSpacexCompanyInfoTool } from "./spacex-company-tool";

// Cores - First stage boosters
export { getSpacexCoresAllTool, getSpacexCoreByIdTool } from "./spacex-cores-tool";

// Crew - Dragon crew members
export { getSpacexCrewAllTool, getSpacexCrewByIdTool } from "./spacex-crew-tool";

// Dragons - Dragon capsule versions/types
export { getSpacexDragonsAllTool, getSpacexDragonByIdTool } from "./spacex-dragons-tool";

// History - SpaceX historical events
export { getSpacexHistoryAllTool, getSpacexHistoryByIdTool } from "./spacex-history-tool";

// Landpads - Landing pads and drone ships
export { getSpacexLandpadsAllTool, getSpacexLandpadByIdTool } from "./spacex-landpads-tool";

// Launches - All launch data (with filtering, pagination, and stats)
export {
  getSpacexLaunchesAllTool,
  getSpacexLaunchByIdTool,
  getSpacexLaunchLatestTool,
  getSpacexLaunchNextTool,
  getSpacexLaunchesPastTool,
  getSpacexLaunchesUpcomingTool,
  getSpacexLaunchStatsTool,
} from "./spacex-launches-tool";

// Launchpads - Launch sites
export { getSpacexLaunchpadsAllTool, getSpacexLaunchpadByIdTool } from "./spacex-launchpads-tool";

// Payloads - Launch payloads (with filtering, pagination, and stats)
export {
  getSpacexPayloadsAllTool,
  getSpacexPayloadByIdTool,
  getSpacexPayloadStatsTool,
} from "./spacex-payloads-tool";

// Roadster - Elon's Tesla in space
export { getSpacexRoadsterInfoTool } from "./spacex-roadster-tool";

// Rockets - Rocket versions
export { getSpacexRocketsAllTool, getSpacexRocketByIdTool } from "./spacex-rockets-tool";

// Ships - Fleet ships (drone ships, recovery vessels)
export { getSpacexShipsAllTool, getSpacexShipByIdTool } from "./spacex-ships-tool";

// Starlink - Starlink satellites (with filtering, pagination, and stats)
export {
  getSpacexStarlinkAllTool,
  getSpacexStarlinkByIdTool,
  getSpacexStarlinkStatsTool,
} from "./spacex-starlink-tool";

// Convenience export of all tools as a single array
import { getSpacexCapsulesAllTool, getSpacexCapsuleByIdTool } from "./spacex-capsules-tool";
import { getSpacexCompanyInfoTool } from "./spacex-company-tool";
import { getSpacexCoresAllTool, getSpacexCoreByIdTool } from "./spacex-cores-tool";
import { getSpacexCrewAllTool, getSpacexCrewByIdTool } from "./spacex-crew-tool";
import { getSpacexDragonsAllTool, getSpacexDragonByIdTool } from "./spacex-dragons-tool";
import { getSpacexHistoryAllTool, getSpacexHistoryByIdTool } from "./spacex-history-tool";
import { getSpacexLandpadsAllTool, getSpacexLandpadByIdTool } from "./spacex-landpads-tool";
import {
  getSpacexLaunchesAllTool,
  getSpacexLaunchByIdTool,
  getSpacexLaunchLatestTool,
  getSpacexLaunchNextTool,
  getSpacexLaunchesPastTool,
  getSpacexLaunchesUpcomingTool,
  getSpacexLaunchStatsTool,
} from "./spacex-launches-tool";
import { getSpacexLaunchpadsAllTool, getSpacexLaunchpadByIdTool } from "./spacex-launchpads-tool";
import {
  getSpacexPayloadsAllTool,
  getSpacexPayloadByIdTool,
  getSpacexPayloadStatsTool,
} from "./spacex-payloads-tool";
import { getSpacexRoadsterInfoTool } from "./spacex-roadster-tool";
import { getSpacexRocketsAllTool, getSpacexRocketByIdTool } from "./spacex-rockets-tool";
import { getSpacexShipsAllTool, getSpacexShipByIdTool } from "./spacex-ships-tool";
import {
  getSpacexStarlinkAllTool,
  getSpacexStarlinkByIdTool,
  getSpacexStarlinkStatsTool,
} from "./spacex-starlink-tool";
import { spacexTestErrorTool } from "./spacex-test-error-tool";

export const spacexTools = [
  // Capsules
  getSpacexCapsulesAllTool,
  getSpacexCapsuleByIdTool,
  // Company
  getSpacexCompanyInfoTool,
  // Cores
  getSpacexCoresAllTool,
  getSpacexCoreByIdTool,
  // Crew
  getSpacexCrewAllTool,
  getSpacexCrewByIdTool,
  // Dragons
  getSpacexDragonsAllTool,
  getSpacexDragonByIdTool,
  // History
  getSpacexHistoryAllTool,
  getSpacexHistoryByIdTool,
  // Landpads
  getSpacexLandpadsAllTool,
  getSpacexLandpadByIdTool,
  // Launches
  getSpacexLaunchesAllTool,
  getSpacexLaunchByIdTool,
  getSpacexLaunchLatestTool,
  getSpacexLaunchNextTool,
  getSpacexLaunchesPastTool,
  getSpacexLaunchesUpcomingTool,
  getSpacexLaunchStatsTool,
  // Launchpads
  getSpacexLaunchpadsAllTool,
  getSpacexLaunchpadByIdTool,
  // Payloads
  getSpacexPayloadsAllTool,
  getSpacexPayloadByIdTool,
  getSpacexPayloadStatsTool,
  // Roadster
  getSpacexRoadsterInfoTool,
  // Rockets
  getSpacexRocketsAllTool,
  getSpacexRocketByIdTool,
  // Ships
  getSpacexShipsAllTool,
  getSpacexShipByIdTool,
  // Starlink
  getSpacexStarlinkAllTool,
  getSpacexStarlinkByIdTool,
  getSpacexStarlinkStatsTool,
  // Test/Debug
  spacexTestErrorTool,
];
