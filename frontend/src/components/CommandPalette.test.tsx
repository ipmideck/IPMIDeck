import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";

vi.mock("@/api/client", () => ({
  get: vi.fn(() =>
    Promise.resolve({
      profiles: [
        { id: 40, name: "Silent", is_preset: false },
        { id: 1, name: "Silent", is_preset: true },
      ],
    }),
  ),
  post: vi.fn(() => Promise.resolve({ success: true })),
  put: vi.fn(() => Promise.resolve({ success: true })),
  del: vi.fn(() => Promise.resolve({ success: true })),
  setUnauthorizedHandler: vi.fn(),
  api: vi.fn(() => Promise.resolve({})),
}));

vi.mock("sonner", () => ({ toast: { error: vi.fn(), success: vi.fn() } }));

import { post } from "@/api/client";
import { toast } from "sonner";
import { CommandPalette } from "@/components/CommandPalette";
import { useConnectionStore } from "@/stores/connection-store";
import { usePowerStore } from "@/stores/power-store";
import { useServerStore, type Server } from "@/stores/server-store";

function serverOf(vendor: string) {
  useServerStore.setState({
    servers: [
      { id: "a", name: "Rack A", host: "192.0.2.10", vendor, is_online: true } as unknown as Server,
    ],
    contextServerId: "a",
  });
}

async function openPalette() {
  const user = userEvent.setup();
  render(
    <MemoryRouter>
      <CommandPalette />
    </MemoryRouter>,
  );
  await user.keyboard("{Control>}k{/Control}");
  await screen.findByRole("combobox");
  return user;
}

const item = (name: RegExp) => screen.getByRole("option", { name });

beforeEach(() => {
  vi.clearAllMocks();
  vi.stubGlobal(
    "ResizeObserver",
    class {
      observe() {}
      unobserve() {}
      disconnect() {}
    },
  );
  Element.prototype.scrollIntoView = vi.fn();
  useConnectionStore.setState({ wsStatus: "connected" });
  usePowerStore.setState({ statusByServer: { a: { status: "on" } } } as never);
  serverOf("dell");
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe("the command palette's actions", () => {
  it("asks before shutting a server down, then sends the clean shutdown", async () => {
    const user = await openPalette();
    await user.click(item(/palette\.powerOff|power off|shut/i));
    expect(post).not.toHaveBeenCalled();
    expect(screen.getByRole("alert").textContent).toContain("Rack A");

    await user.click(screen.getByRole("button", { name: /palette\.powerOff|power off|shut/i }));
    expect(post).toHaveBeenCalledWith("/api/modules/power/a/command", { action: "soft" });
  });

  // Enter opens the question with the focus on Cancel: a second Enter must not confirm.
  it("cancels on a second Enter", async () => {
    const user = await openPalette();
    await user.keyboard("cycle{Enter}");
    expect(screen.getByRole("alert")).toBeTruthy();
    await user.keyboard("{Enter}");
    expect(post).not.toHaveBeenCalled();
    expect(screen.queryByRole("alert")).toBeNull();
  });

  it("activates the built-in fan profile, not one of the user's with the same name", async () => {
    const user = await openPalette();
    await user.click(item(/silent/i));
    await waitFor(() => expect(toast.success).toHaveBeenCalled());
    expect(post).toHaveBeenCalledWith("/api/modules/fanpilot/a/mode", {
      mode: "fanpilot",
      profile_id: 1,
    });
  });

  it("says why when the server refuses", async () => {
    vi.mocked(post).mockResolvedValueOnce({ success: false, error: "The BMC refused the command" });
    const user = await openPalette();
    await user.click(item(/silent/i));
    await waitFor(() => expect(toast.error).toHaveBeenCalledWith("The BMC refused the command"));
    expect(toast.success).not.toHaveBeenCalled();
  });

  it("offers only what the server can do right now", async () => {
    serverOf("generic");
    await openPalette();
    expect(screen.queryByRole("option", { name: /silent/i })).toBeNull();
    expect(screen.queryByRole("option", { name: /palette\.powerOn$|power on/i })).toBeNull();
    expect(item(/palette\.powerCycle|cycle/i)).toBeTruthy();
  });
});
