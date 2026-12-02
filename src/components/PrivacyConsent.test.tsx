import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { PrivacyConsent } from "./PrivacyConsent";

const auth = vi.hoisted(() => ({ user: null as { id: string } | null, loading: true }));
vi.mock("@/hooks/useAuth", () => ({ useAuth: () => auth }));
vi.mock("@/lib/feedback", () => ({ sfx: { tap: vi.fn() } }));

function mount() {
  return render(<MemoryRouter><PrivacyConsent /></MemoryRouter>);
}
function redraw(view: ReturnType<typeof mount>) {
  view.rerender(<MemoryRouter><PrivacyConsent /></MemoryRouter>);
}

beforeEach(() => { localStorage.clear(); auth.user = null; auth.loading = true; });
afterEach(cleanup);

describe("privacy consent auth transitions", () => {
  it("keeps hook order through loading, login, logout, and another account login", () => {
    const view = mount();
    auth.loading = false;
    redraw(view);
    auth.user = { id: "new-account" };
    redraw(view);
    expect(screen.getByRole("button", { name: "Read and Accept" })).toBeEnabled();
    auth.user = null;
    redraw(view);
    auth.user = { id: "existing-account" };
    redraw(view);
    fireEvent.click(screen.getByRole("button", { name: "Read and Accept" }));
    expect(localStorage.getItem("nudge:privacy-accepted-v1")).toBe("1");
    redraw(view);
    auth.user = null;
    redraw(view);
    auth.user = { id: "existing-account" };
    redraw(view);
  });

  it("can decline without recording acceptance and survive logout and login", () => {
    const view = mount();
    auth.loading = false;
    auth.user = { id: "new-account" };
    redraw(view);
    fireEvent.click(screen.getByRole("button", { name: "Not now" }));
    expect(localStorage.getItem("nudge:privacy-accepted-v1")).toBeNull();
    auth.user = null;
    redraw(view);
    auth.user = { id: "existing-account" };
    redraw(view);
  });

  it("survives acceptance changing through a storage event", () => {
    localStorage.setItem("nudge:privacy-accepted-v1", "1");
    auth.loading = false;
    auth.user = { id: "existing-account" };
    const view = mount();
    localStorage.removeItem("nudge:privacy-accepted-v1");
    fireEvent(window, new Event("storage"));
    expect(screen.getByRole("button", { name: "Read and Accept" })).toBeEnabled();
    fireEvent.click(screen.getByRole("button", { name: "Read and Accept" }));
    redraw(view);
  });
});
