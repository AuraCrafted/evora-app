export type AiFeatureName = "Coach" | "Journeys";

/** Reads the safe error code returned by an Evora backend function. */
export async function getAiFunctionErrorCode(error: unknown): Promise<string | null> {
  const context = (error as { context?: Response })?.context;
  if (!context) return null;
  try {
    const body = (await context.clone().json()) as { error?: unknown };
    return typeof body?.error === "string" ? body.error : null;
  } catch {
    return null;
  }
}

export function aiFunctionErrorMessage(
  code: string | null,
  fallback: string,
  feature: AiFeatureName,
): string {
  switch (code) {
    case "ai_consent_required":
      return `Please allow AI features to use ${feature}.`;
    case "forbidden":
      return feature === "Coach"
        ? "Coach needs an active Evolve plan."
        : "Journeys need an active Evolve plan.";
    case "unauthorized":
      return "Please sign in again to use AI features.";
    case "rate_limited":
      return "Too many requests. Wait a moment and try again.";
    case "credits_exhausted":
      return "AI is unavailable right now.";
    case "ai_forbidden":
      return "AI is unavailable for this account right now.";
    case "server_misconfiguration":
    case "internal_error":
    case "ai_gateway_error":
      return "AI is temporarily unavailable. Please try again in a moment.";
    default:
      return fallback;
  }
}

export class AiFunctionError extends Error {
  readonly code: string | null;

  constructor(code: string | null, message: string) {
    super(message);
    this.name = "AiFunctionError";
    this.code = code;
  }
}
