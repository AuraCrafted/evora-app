import { act, cleanup, renderHook, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { AI_CONSENT_VERSION } from "@/lib/aiConsent";
import { useAiConsent } from "./useAiConsent";

const mock = vi.hoisted(() => ({
  user: { id: "consent-test-user" } as { id: string } | null,
  maybeSingle: vi.fn(),
  upsert: vi.fn(),
}));

vi.mock("@/hooks/useAuth", () => ({
  useAuth: () => ({ user: mock.user, loading: false }),
}));

vi.mock("@/integrations/supabase/client", () => {
  const query = {
    select: () => query,
    eq: () => query,
    maybeSingle: mock.maybeSingle,
    upsert: mock.upsert,
  };
  return { supabase: { from: () => query } };
});

beforeEach(() => {
  localStorage.clear();
  mock.user = { id: "consent-test-user" };
  mock.maybeSingle.mockReset().mockResolvedValue({ data: null });
  mock.upsert.mockReset().mockResolvedValue({ error: null });
});

afterEach(cleanup);

describe("useAiConsent", () => {
  it("does not reuse a device-local grant when the account has no server consent", async () => {
    localStorage.setItem(
      "evora.aiConsent.v1",
      JSON.stringify({ granted: true, version: AI_CONSENT_VERSION, at: 1 }),
    );
    const { result } = renderHook(() => useAiConsent());
    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.status).toBe("unknown");
    expect(localStorage.getItem("evora.aiConsent.v1")).toBeNull();
    expect(mock.upsert).not.toHaveBeenCalled();
  });

  it("keeps AI disabled when the server consent save fails", async () => {
    const failure = new Error("offline");
    mock.upsert.mockResolvedValue({ error: failure });
    const { result } = renderHook(() => useAiConsent());
    await waitFor(() => expect(result.current.loading).toBe(false));
    await expect(result.current.grant()).rejects.toBe(failure);
    expect(result.current.status).toBe("unknown");
    expect(localStorage.getItem("evora.aiConsent.v1")).toBeNull();
  });

  it("enables AI only after the server consent save succeeds", async () => {
    const { result } = renderHook(() => useAiConsent());
    await waitFor(() => expect(result.current.loading).toBe(false));
    await act(async () => {
      await result.current.grant();
    });
    expect(result.current.status).toBe("granted");
    expect(mock.upsert).toHaveBeenCalledWith(
      {
        user_id: "consent-test-user",
        key: "ai_consent",
        value: expect.objectContaining({ granted: true, version: AI_CONSENT_VERSION }),
      },
      { onConflict: "user_id,key" },
    );
    expect(JSON.parse(localStorage.getItem("evora.aiConsent.v1")!).granted).toBe(true);
  });

  it("mirrors a valid server consent record onto the device", async () => {
    mock.maybeSingle.mockResolvedValue({
      data: { value: { granted: true, version: AI_CONSENT_VERSION, at: 42 } },
    });
    const { result } = renderHook(() => useAiConsent());
    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.status).toBe("granted");
    expect(JSON.parse(localStorage.getItem("evora.aiConsent.v1")!).at).toBe(42);
  });
});
