import { afterEach, describe, expect, it, vi } from "vitest";
import { reportAuthFailure } from "@/lib/authDiagnostics";

vi.mock("@capacitor/core", () => ({ Capacitor: { getPlatform: () => "ios" } }));
afterEach(() => vi.restoreAllMocks());
describe("safe auth diagnostics", () => {
  it("classifies a transport failure without exposing its message or credentials", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    reportAuthFailure("signin", Object.assign(new TypeError("private email and password"), { token: "secret" }));
    expect(warn).toHaveBeenCalledWith("[Evora auth]", {
      operation: "signin", platform: "ios", category: "transport", status: null,
    });
    expect(JSON.stringify(warn.mock.calls)).not.toMatch(/private|password|secret/);
  });
  it("distinguishes a returned authentication rejection from a transport failure", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    reportAuthFailure("signin", { status: 400, message: "invalid credentials" });
    expect(warn).toHaveBeenCalledWith("[Evora auth]", {
      operation: "signin", platform: "ios", category: "server_response", status: 400,
    });
  });
});