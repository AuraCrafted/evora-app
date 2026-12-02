import { act, cleanup, renderHook, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useIAP } from "./useIAP";

const native = vi.hoisted(() => ({ enabled: false }));
const store = vi.hoisted(() => ({
  getProducts: vi.fn(), purchase: vi.fn(), sync: vi.fn(), currentEntitlements: vi.fn(),
}));
vi.mock("@capacitor/core", () => ({ Capacitor: {
  isNativePlatform: () => native.enabled, getPlatform: () => native.enabled ? "ios" : "web",
} }));
vi.mock("evora-storekit", () => ({ EvoraStoreKit: store }));
vi.mock("@/integrations/supabase/client", () => ({ supabase: {
  auth: { getUser: vi.fn(async () => ({ data: { user: { id: "test-account" } } })) },
} }));

beforeEach(() => {
  native.enabled = false;
  vi.clearAllMocks();
  store.getProducts.mockResolvedValue({ products: [{ id: "evora_id_monthly", displayPrice: "$9.99", price: 9.99 }] });
  store.purchase.mockResolvedValue({ status: "cancelled" });
  store.sync.mockResolvedValue(undefined);
  store.currentEntitlements.mockResolvedValue({ transactions: [] });
});
afterEach(cleanup);

describe("IAP hook order across native and purchase states", () => {
  it("preserves hook order when web switches to iOS and products load", async () => {
    const view = renderHook(useIAP);
    expect(view.result.current.enabled).toBe(false);
    native.enabled = true;
    view.rerender();
    await waitFor(() => expect(view.result.current.products).toHaveLength(1));
    expect(view.result.current.enabled).toBe(true);
    native.enabled = false;
    view.rerender();
    expect(view.result.current.enabled).toBe(false);
  });

  it("preserves hooks through cancelled purchase and an empty restore", async () => {
    native.enabled = true;
    const view = renderHook(useIAP);
    await waitFor(() => expect(view.result.current.loading).toBe(false));
    await act(async () => {
      await expect(view.result.current.purchase("evora_id_monthly")).rejects.toMatchObject({ code: "cancelled" });
    });
    expect(view.result.current.busy).toBe(false);
    await act(async () => { expect(await view.result.current.restore()).toBe("none"); });
    expect(view.result.current.busy).toBe(false);
  });
});