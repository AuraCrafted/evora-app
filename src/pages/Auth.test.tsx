import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import Auth from "./Auth";

const mock = vi.hoisted(() => ({ signin: vi.fn(), signup: vi.fn(), reset: vi.fn(), error: vi.fn(), success: vi.fn() }));
vi.mock("@/integrations/supabase/client", () => ({ supabase: { auth: {
  signInWithPassword: mock.signin, signUp: mock.signup, resetPasswordForEmail: mock.reset,
} } }));
vi.mock("@/hooks/useAuth", () => ({ useAuth: () => ({ user: null }) }));
vi.mock("@/lib/authDiagnostics", () => ({ reportAuthFailure: vi.fn() }));
vi.mock("sonner", () => ({ toast: { error: mock.error, success: mock.success } }));
beforeEach(() => vi.resetAllMocks());
afterEach(cleanup);

function mount(path = "/auth") {
  render(<MemoryRouter initialEntries={[path]}><Routes>
    <Route path="/auth" element={<Auth />} />
    <Route path="/plans" element={<h1>Plans destination</h1>} />
  </Routes></MemoryRouter>);
  fireEvent.change(screen.getByLabelText("Email"), { target: { value: "retry@example.test" } });
}

describe("authentication request retries", () => {
  it.each(["rejected transport", "returned network error"])("allows sign-in retry after a %s", async (failure) => {
    const error = new TypeError("Load failed");
    if (failure === "rejected transport") mock.signin.mockRejectedValueOnce(error);
    else mock.signin.mockResolvedValueOnce({ error });
    mock.signin.mockResolvedValueOnce({ error: null });
    mount();
    fireEvent.change(screen.getByLabelText("Password"), { target: { value: "test-password-only" } });
    fireEvent.click(screen.getByRole("button", { name: "Sign in" }));
    await waitFor(() => expect(mock.error).toHaveBeenCalledWith("Load failed"));
    expect(screen.getByRole("button", { name: "Sign in" })).toBeEnabled();
    expect(screen.getByLabelText("Email")).toHaveValue("retry@example.test");
    expect(screen.getByLabelText("Password")).toHaveValue("test-password-only");
    expect(mock.signin).toHaveBeenCalledTimes(1);
    fireEvent.click(screen.getByRole("button", { name: "Sign in" }));
    await waitFor(() => expect(screen.getByRole("heading", { name: "Plans destination" })).toBeVisible());
    expect(mock.signin).toHaveBeenCalledTimes(2);
  });

  it("allows signup retry after a failed request without automatic resubmission", async () => {
    mock.signup.mockRejectedValueOnce(new TypeError("Load failed")).mockResolvedValueOnce({ error: null });
    mount("/auth?mode=signup");
    fireEvent.change(screen.getByLabelText("Password"), { target: { value: "test-password-only" } });
    fireEvent.click(screen.getByRole("button", { name: "Create account" }));
    await waitFor(() => expect(mock.error).toHaveBeenCalledOnce());
    expect(screen.getByRole("button", { name: "Create account" })).toBeEnabled();
    expect(mock.signup).toHaveBeenCalledTimes(1);
    fireEvent.click(screen.getByRole("button", { name: "Create account" }));
    await waitFor(() => expect(screen.getByRole("heading", { name: "Plans destination" })).toBeVisible());
    expect(mock.signup).toHaveBeenCalledTimes(2);
  });

  it("allows password reset retry after a failed request", async () => {
    mock.reset.mockRejectedValueOnce(new TypeError("Load failed")).mockResolvedValueOnce({ error: null });
    mount();
    fireEvent.click(screen.getByRole("button", { name: "Forgot my password" }));
    fireEvent.click(screen.getByRole("button", { name: "Send reset link" }));
    await waitFor(() => expect(mock.error).toHaveBeenCalledOnce());
    expect(screen.getByRole("button", { name: "Send reset link" })).toBeEnabled();
    expect(mock.reset).toHaveBeenCalledTimes(1);
    fireEvent.click(screen.getByRole("button", { name: "Send reset link" }));
    await waitFor(() => expect(mock.success).toHaveBeenCalledWith("Reset link sent. Check your email."));
    expect(mock.reset).toHaveBeenCalledTimes(2);
  });
});