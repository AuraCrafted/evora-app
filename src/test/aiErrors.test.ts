import { describe, expect, it } from "vitest";
import { aiFunctionErrorMessage, getAiFunctionErrorCode } from "@/lib/aiErrors";

describe("AI function error recovery", () => {
  it("reads consent rejection without consuming the original response", async () => {
    const context = new Response(JSON.stringify({ error: "ai_consent_required" }));
    expect(await getAiFunctionErrorCode({ context })).toBe("ai_consent_required");
    expect(context.bodyUsed).toBe(false);
  });
  it("distinguishes access, consent, and credit failures", () => {
    expect(aiFunctionErrorMessage("forbidden", "fallback", "Journeys")).toBe("Journeys need an active Evolve plan.");
    expect(aiFunctionErrorMessage("ai_consent_required", "fallback", "Coach")).toBe("Please allow AI features to use Coach.");
    expect(aiFunctionErrorMessage("credits_exhausted", "fallback", "Coach")).toBe("AI is unavailable right now.");
  });
});
