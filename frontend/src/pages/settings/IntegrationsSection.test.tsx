import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";

/** The keys for other systems: what is asked of the server, and the secret shown once. */

vi.mock("@/api/client", () => ({ get: vi.fn(), post: vi.fn(), put: vi.fn(), del: vi.fn() }));
vi.mock("sonner", () => ({ toast: { error: vi.fn(), success: vi.fn() } }));

import { del, get, post, put } from "@/api/client";
import { toast } from "sonner";
import { useAuthStore } from "@/stores/auth-store";
import { useServerStore, type Server } from "@/stores/server-store";
import { SettingsContext, type SettingsCtx } from "@/pages/settings/SettingsContext";
import { IntegrationsSection } from "@/pages/settings/IntegrationsSection";

const URL = "/api/integrations";
const KEY = { id: "k1", name: "Home", allow: ["power_on"], servers: ["b"], last_used_at: null };
const STATE = {
  enabled: true,
  keys: [] as object[],
  log: [] as object[],
  addresses: { port: 8080, https: false, lan: "192.0.2.10", tailscale: "100.101.102.103" },
};

async function show(state: object = STATE) {
  vi.mocked(get).mockResolvedValue(state);
  render(
    <SettingsContext.Provider value={{ online: true, offlineTip: undefined } as SettingsCtx}>
      <MemoryRouter>
        <IntegrationsSection headingRef={null} />
      </MemoryRouter>
    </SettingsContext.Provider>,
  );
  await waitFor(() => expect(screen.getByRole("switch")).toBeEnabled());
  return userEvent.setup();
}
const lines = () => [...document.querySelectorAll("code")].map((c) => c.textContent).join("\n");

beforeEach(() => {
  vi.resetAllMocks();
  useAuthStore.setState({ authEnabled: true });
  useServerStore.setState({
    servers: [{ id: "a", name: "Rack 1" }, { id: "b", name: "Rack 2" }] as Server[],
  });
});
afterEach(cleanup);

describe("Integrations settings", () => {
  it("shows only the switch until it is turned on", async () => {
    const user = await show({ ...STATE, enabled: false });
    expect(screen.queryByText("New key")).toBeNull();
    vi.mocked(put).mockResolvedValue(STATE);
    await user.click(screen.getByRole("switch"));
    expect(put).toHaveBeenCalledWith(URL, { enabled: true });
    expect(await screen.findByText("New key")).toBeInTheDocument();
  });

  it("makes a key that only reads unless told otherwise, and shows its secret", async () => {
    const user = await show();
    await user.click(screen.getByText("New key"));
    await user.type(screen.getByLabelText("Name"), "Home");
    vi.mocked(post).mockResolvedValue({ ...STATE, keys: [{ ...KEY, allow: [], servers: null }], secret: "ipmideck_x" });
    await user.click(screen.getByText("Save"));
    expect(post).toHaveBeenCalledWith(`${URL}/keys`, { name: "Home", allow: [], servers: null });
    expect(await screen.findByText("ipmideck_x")).toBeInTheDocument();
    // The lines to paste are ready, with the address other devices can reach.
    expect(lines()).toContain('http://192.0.2.10:8080/mcp --header "Authorization: Bearer ipmideck_x"');
    await user.click(screen.getByLabelText("Tailscale"));
    expect(lines()).toContain("http://100.101.102.103:8080/mcp");
  });

  it("sends to the login page instead of making a key while the login is off", async () => {
    useAuthStore.setState({ authEnabled: false });
    const user = await show({ ...STATE, keys: [KEY] });
    expect(screen.queryByText("New key")).toBeNull();
    expect(screen.getByRole("link")).toHaveAttribute("href", "/settings/security");
    // A key made before still can be edited, but not given more to do.
    vi.mocked(put).mockRejectedValue(new Error("API error: 409 Conflict"));
    await user.click(screen.getByText("Edit"));
    await user.click(screen.getByText("Save"));
    await waitFor(() => expect(toast.error).toHaveBeenCalledWith("Turn on authentication before making keys."));
  });

  it("sends the chosen servers and permissions", async () => {
    const user = await show();
    await user.click(screen.getByText("New key"));
    await user.type(screen.getByLabelText("Name"), "Home");
    await user.click(screen.getByRole("switch", { name: "Turn servers on" }));
    await user.click(screen.getByRole("switch", { name: "All servers" }));
    await user.click(screen.getByRole("switch", { name: "Rack 1" }));
    vi.mocked(post).mockResolvedValue({ ...STATE, keys: [KEY], secret: "ipmideck_x" });
    await user.click(screen.getByText("Save"));
    expect(post).toHaveBeenCalledWith(`${URL}/keys`, { name: "Home", allow: ["power_on"], servers: ["b"] });
  });

  it("writes Home Assistant's configuration for a server the key reaches", async () => {
    const user = await show({ ...STATE, keys: [{ ...KEY, allow: ["fans"], servers: null }] });
    await user.click(screen.getByLabelText("Home Assistant"));
    expect(lines()).toContain("/api/v1/servers/a");
    expect(lines()).toContain("Bearer YOUR_KEY");
    expect(lines()).not.toContain("switch:"); // no key may turn anything on or off
  });

  it("changes a key and deletes it only after a second click", async () => {
    const user = await show({ ...STATE, keys: [KEY] });
    expect(screen.getByText("reads, turns on · Rack 2")).toBeInTheDocument();
    await user.click(screen.getByText("Edit"));
    await user.click(screen.getByRole("switch", { name: "Turn servers on" }));
    vi.mocked(put).mockResolvedValue({ ...STATE, keys: [{ ...KEY, allow: [] }] });
    await user.click(screen.getByText("Save"));
    expect(put).toHaveBeenCalledWith(`${URL}/keys/k1`, { name: "Home", allow: [], servers: ["b"] });
    await user.click(await screen.findByText("Delete"));
    expect(del).not.toHaveBeenCalled();
    vi.mocked(del).mockResolvedValue(STATE);
    await user.click(screen.getByText("Delete"));
    expect(del).toHaveBeenCalledWith(`${URL}/keys/k1`);
    await waitFor(() => expect(screen.queryByText("Home")).toBeNull());
  });

  it("says what was done, and keeps the form when saving fails", async () => {
    const line = { key_name: "Home", server_name: "Rack 1", timestamp: "2026-01-01 10:00:00" };
    const user = await show({
      ...STATE,
      log: [
        { id: 3, ...line, action: "fans Automatic", outcome: "done" },
        { id: 2, ...line, action: "fans Very Quiet", outcome: "done" },
        { id: 1, ...line, action: "shutdown", outcome: "denied" },
      ],
    });
    expect(screen.getByText(/fans back to automatic/)).toBeInTheDocument();
    expect(screen.getByText(/fans to Very Quiet/)).toBeInTheDocument();
    expect(screen.getByText(/not allowed/)).toBeInTheDocument();
    await user.click(screen.getByText("New key"));
    await user.type(screen.getByLabelText("Name"), "Home");
    vi.mocked(post).mockRejectedValue(new Error("500"));
    await user.click(screen.getByText("Save"));
    await waitFor(() => expect(toast.error).toHaveBeenCalled());
    expect(screen.getByLabelText("Name")).toHaveValue("Home");
  });
});
