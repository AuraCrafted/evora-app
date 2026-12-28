import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { AiConsentDialog } from "./AiConsentDialog";
vi.mock("@/lib/feedback", () => ({ sfx: { tap: vi.fn() } }));
afterEach(cleanup);
it("keeps a failed consent save visible and permits a manual retry", async () => {
  const save = vi.fn().mockRejectedValueOnce(new Error("offline")).mockResolvedValue(undefined);
  render(<AiConsentDialog onAgree={save} onNotNow={() => {}} />);
  fireEvent.click(screen.getByRole("button", { name: "Agree & Continue" }));
  await waitFor(() => expect(screen.getByRole("alert")).toHaveTextContent("Could not save your AI choice"));
  expect(save).toHaveBeenCalledTimes(1);
  expect(screen.getByRole("button", { name: "Agree & Continue" })).toBeEnabled();
  fireEvent.click(screen.getByRole("button", { name: "Agree & Continue" }));
  await waitFor(() => expect(save).toHaveBeenCalledTimes(2));
});
