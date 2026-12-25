import { act, cleanup, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { AuthProvider, useAuth } from "./useAuth";

const mock = vi.hoisted(() => ({ getSession: vi.fn(), signOut: vi.fn(), unsubscribe: vi.fn(), listener: null as null | ((event: string, session: unknown) => void) }));
vi.mock("@/integrations/supabase/client", () => ({ supabase: { auth: {
  getSession: mock.getSession, signOut: mock.signOut,
  onAuthStateChange: (listener: typeof mock.listener) => { mock.listener = listener; return { data: { subscription: { unsubscribe: mock.unsubscribe } } }; },
} } }));
vi.mock("@/lib/authDiagnostics", () => ({ reportAuthFailure: vi.fn() }));
function Probe() {
  const { user, loading } = useAuth();
  return <div>{loading ? "loading" : user?.id ?? "guest"}</div>;
}
function mount() { return render(<MemoryRouter><AuthProvider><Probe /></AuthProvider></MemoryRouter>); }
beforeEach(() => { vi.clearAllMocks(); mock.listener = null; });
afterEach(cleanup);
describe("session initialization", () => {
  it("leaves loading when restoring the session rejects", async () => {
    mock.getSession.mockRejectedValue(new TypeError("Load failed"));
    mount();
    await waitFor(() => expect(screen.getByText("guest")).toBeVisible());
  });
  it("does not overwrite a newer login with a stale initial session", async () => {
    let resolve!: (value: unknown) => void;
    mock.getSession.mockReturnValue(new Promise(r => { resolve = r; }));
    const view = mount();
    act(() => mock.listener?.("SIGNED_IN", { user: { id: "existing-account" } }));
    await act(async () => resolve({ data: { session: null } }));
    expect(screen.getByText("existing-account")).toBeVisible();
    act(() => mock.listener?.("SIGNED_OUT", null));
    expect(screen.getByText("guest")).toBeVisible();
    act(() => mock.listener?.("SIGNED_IN", { user: { id: "new-account" } }));
    expect(screen.getByText("new-account")).toBeVisible();
    view.unmount();
    expect(mock.unsubscribe).toHaveBeenCalledOnce();
  });
});