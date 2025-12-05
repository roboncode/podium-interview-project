import { z } from "zod";

/**
 * Standard error response schema for SpaceX tools.
 * When a tool encounters an error, it returns this structure instead of throwing.
 * This allows the agent to gracefully communicate issues to the user.
 */
export const errorResponseSchema = z.object({
  success: z.literal(false),
  error: z.object({
    type: z.enum([
      "api_unavailable",
      "not_found",
      "invalid_request",
      "rate_limited",
      "timeout",
      "unknown",
    ]),
    userMessage: z.string().describe("A friendly, non-technical message for the user"),
    retryable: z.boolean().describe("Whether the user should try again"),
  }),
});

export type ErrorResponse = z.infer<typeof errorResponseSchema>;

/**
 * Maps error conditions to user-friendly messages.
 */
export function createErrorResponse(
  error: unknown,
  context?: string
): ErrorResponse {
  // Network or fetch errors
  if (error instanceof TypeError && String(error).includes("fetch")) {
    return {
      success: false,
      error: {
        type: "api_unavailable",
        userMessage: "I'm having trouble connecting to the SpaceX data service right now. Please try again in a moment.",
        retryable: true,
      },
    };
  }

  // HTTP errors from fetch responses
  if (error instanceof Error) {
    const message = error.message.toLowerCase();

    if (message.includes("404") || message.includes("not found")) {
      return {
        success: false,
        error: {
          type: "not_found",
          userMessage: context
            ? `I couldn't find the ${context} you're looking for. Could you double-check the details or try a different query?`
            : "I couldn't find what you're looking for. Could you rephrase your question or provide more details?",
          retryable: false,
        },
      };
    }

    if (message.includes("429") || message.includes("rate limit")) {
      return {
        success: false,
        error: {
          type: "rate_limited",
          userMessage: "I've made too many requests in a short time. Please wait a moment and try again.",
          retryable: true,
        },
      };
    }

    if (message.includes("timeout") || message.includes("timed out")) {
      return {
        success: false,
        error: {
          type: "timeout",
          userMessage: "The request took too long to complete. Please try again.",
          retryable: true,
        },
      };
    }

    if (message.includes("500") || message.includes("502") || message.includes("503")) {
      return {
        success: false,
        error: {
          type: "api_unavailable",
          userMessage: "The SpaceX data service is temporarily unavailable. Please try again in a few moments.",
          retryable: true,
        },
      };
    }
  }

  // Unknown/unexpected errors
  return {
    success: false,
    error: {
      type: "unknown",
      userMessage: "Something unexpected happened while fetching SpaceX data. Please try rephrasing your question or try again.",
      retryable: true,
    },
  };
}

/**
 * Wraps a successful tool response with success flag.
 */
export function createSuccessResponse<T>(data: T): { success: true } & T {
  return { success: true, ...data };
}

/**
 * Helper to create the combined schema for tools that can return either success or error.
 */
export function withErrorHandling<T extends z.ZodRawShape>(successSchema: z.ZodObject<T>) {
  return z.discriminatedUnion("success", [
    successSchema.extend({ success: z.literal(true) }),
    errorResponseSchema,
  ]);
}
