import { createTool } from "@mastra/core/tools";
import { z } from "zod";
import { createErrorResponse, errorResponseSchema } from "./spacex-error-utils";

/**
 * Test tool for simulating various error conditions.
 * Use this to verify error handling works correctly.
 */
export const spacexTestErrorTool = createTool({
  id: "spacex-test-error",
  description: `Test tool for simulating errors. Use this when asked to test error handling or simulate an error.
Available error types:
- "api_unavailable": Simulates the SpaceX API being down
- "not_found": Simulates a resource not being found
- "rate_limited": Simulates hitting rate limits
- "timeout": Simulates a request timeout
- "unknown": Simulates an unexpected error

Examples:
- "Simulate a not found error for a rocket" → errorType: "not_found", context: "rocket"
- "Test API unavailable error" → errorType: "api_unavailable", context: undefined
- "Simulate timeout for launch data" → errorType: "timeout", context: "launch data"`,
  inputSchema: z.object({
    errorType: z
      .enum(["api_unavailable", "not_found", "rate_limited", "timeout", "unknown"])
      .describe("The type of error to simulate"),
    context: z
      .string()
      .optional()
      .describe("The resource type that wasn't found (e.g., 'rocket', 'launch', 'satellite'). Should be a short noun, NOT the full user request."),
  }),
  outputSchema: errorResponseSchema,
  execute: async ({ context }) => {
    const errorMessages: Record<string, Error> = {
      api_unavailable: new Error("503 Service Unavailable"),
      not_found: new Error("404 Not Found"),
      rate_limited: new Error("429 Rate Limit Exceeded"),
      timeout: new Error("Request timed out"),
      unknown: new Error("Unexpected error occurred"),
    };

    const simulatedError = errorMessages[context.errorType];
    return createErrorResponse(simulatedError, context.context);
  },
});
