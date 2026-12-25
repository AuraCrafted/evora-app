import { Capacitor } from "@capacitor/core";

/** Deliberately excludes credentials, tokens, user IDs, URLs and error messages. */
export function reportAuthFailure(operation: "signin" | "signup" | "reset" | "session", error: unknown) {
  const record = error && typeof error === "object" ? error as Record<string, unknown> : {};
  const status = typeof record.status === "number" ? record.status : null;
  const networkFailure = record.name === "TypeError" || record.name === "AuthRetryableFetchError";
  console.warn("[Evora auth]", {
    operation,
    platform: Capacitor.getPlatform(),
    category: networkFailure ? "transport" : status ? "server_response" : "initialization",
    status,
  });
}