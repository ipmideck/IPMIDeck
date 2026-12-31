import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes, useLocation } from "react-router-dom";

const servers = [
  { id: "a", name: "Rack A", host: "192.0.2.10", vendor: "dell", is_online: 1, last_seen: "2026-01-10 08:00:00" },
  { id: "b", name: "Rack B", host: "192.0.2.11", vendor: "hpe", is_online: 1, last_seen: "2026-01-10 08:00:00" },
  { id: "c", name: "Rack C", host: "192.0.2.12", vendor: "dell", is_online: 0, last_seen: null },
];

vi.mock("@/api/client", () => ({ get: vi.fn(), post: vi.fn(), put: vi.fn(() => Promise.resolve({})) }));
vi.mock("sonner", () => ({ toast: { success: vi.fn(), error: vi.fn() } }));
vi.mock("@/components/layout/Header", () => ({
  Header: ({ children }: { children: React.ReactNode }) => <header>{children}</header>,
}));

vi.mock("@/modules/rack/RackView", () => ({
  default: ({ openId, onOpen }: { openId: string | null; onOpen: (id: string | null) => void }) => (
    <button onClick={() => onOpen(openId ? null : "a")}>{`rack, open: ${openId}`}</button>
  ),
}));

import { toast } from "sonner";
import { get, post } from "@/api/client";
import ServersPage from "@/pages/ServersPage";
import { useConnectionStore } from "@/stores/connection-store";
import { useFanpilotStore } from "@/stores/fanpilot-store";
import { usePowerStore } from "@/stores/power-store";
import { useSensorStore } from "@/stores/sensor-store";
import { useServerStore, type Server } from "@/stores/server-store";

const reading = (type: string, value: number, unit: string, status = "ok") => ({ value, unit, status, type });
const card = (name: string) => screen.getByRole("heading", { name }).closest("article") as HTMLElement;
/** The value shown next to a label of a card. */
const value = (name: string, label: RegExp) =>
  within(card(name)).getByText(label, { selector: "dt" }).nextElementSibling?.textContent;

function Landing() {
  const { pathname, state } = useLocation();
  return <p>{`at ${pathname} ${JSON.stringify(state)}`}</p>;
}

function show(at = "/servers") {
  render(
    <MemoryRouter initialEntries={[at]}>
      <Routes>
        <Route path="/servers" element={<ServersPage />} />
        <Route path="*" element={<Landing />} />
      </Routes>
    </MemoryRouter>
  );
  return act(async () => {});
}

const profiles = [
  { id: 1, name: "Silent", source_sensors: ["CPU Temp"] },
  { id: 2, name: "Rear", source_sensors: ["CPU Temp", "Exhaust Temp"] },
];
const tick = (name: string) => userEvent.click(within(card(name)).getByRole("checkbox"));
const button = (name: RegExp) => screen.getByRole("button", { name }) as HTMLButtonElement;

beforeEach(() => {
  vi.mocked(post).mockResolvedValue({ success: true });
  vi.mocked(get).mockImplementation((async (url: string) =>
    url === "/api/servers"
      ? { servers }
      : url.includes("/profiles")
        ? { profiles }
      : url.includes("/sel/a")
        ? { counts: { critical: 2, info: 1 }, total: 3, read_at: "2026-01-10T08:00:00Z" }
        : { counts: {}, total: 0, read_at: null }) as typeof get);
  useConnectionStore.setState({ wsStatus: "connected" });
  useServerStore.setState({ servers: servers as unknown as Server[], contextServerId: "a" });
  usePowerStore.setState({ statusByServer: { a: { status: "on" }, b: { status: "off" }, c: { status: "on" } } });
  useFanpilotStore.setState({
    statusByServer: { a: { enabled: false, profile: null, mode: "manual", speedPct: 40 } },
  });
  useSensorStore.setState({
    readings: {
      a: {
        "CPU Temp": reading("temperature", 61.5, "C"),
        "Inlet Temp": reading("temperature", 24, "C"),
        "Fan 1": reading("fan", 0, "RPM"),
        "Fan 4": reading("fan", 4800, "RPM"),
        "12V": reading("voltage", 11, "V", "critical"),
        "Voltage 1": reading("voltage", 230, "V"),
        "Voltage 2": reading("voltage", 231, "V"),
        "Current 1": reading("current", 0.4, "A"),
        "Current 2": reading("current", 0.4, "A"),
        Power: reading("power", 150, "W"),
      },
      b: { Power: reading("power", 50, "W") },
      // Left over from before it stopped answering.
      c: { "CPU Temp": reading("temperature", 99, "C"), Power: reading("power", 900, "W") },
    },
  });
});

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
  useServerStore.setState({ servers: [], contextServerId: null });
});

describe("Servers page", () => {
  it("shows what each server reports", async () => {
    await show();
    expect(value("Rack A", /Highest temp|serversHottest/)).toContain("61.5 °C");
    expect(value("Rack A", /Intake|intake/)).toContain("24.0 °C");
    // The average of the fans that turn, not halved by the stopped one.
    expect(value("Rack A", /Fans|titleFans/)).toContain("4800 RPM");
    expect(value("Rack A", /FanPilot|nav.fanpilot/)).toContain("40%");
    expect(value("Rack A", /Sensors|servers.sensors/)).toContain("12V");
    expect(value("Rack A", /Event Log|nav.sel/)).toContain("2");
    expect(value("Rack A", /BMC address|servers.address/)).toBe("192.0.2.10");
    expect(within(card("Rack B")).getByText(/^(Offline|power.offline)$/)).toBeTruthy();
  });

  it("says the BMC drives the fans of a server nothing is announced about, unless FanPilot is on", async () => {
    // Every other mode is announced as soon as it is applied: one with FanPilot on is about to be.
    const all = servers.map((s) => ({ ...s, fanpilot_enabled: s.id === "c" })) as unknown as Server[];
    vi.mocked(get).mockImplementation((async (url: string) =>
      url === "/api/servers" ? { servers: all } : { counts: {}, total: 0 }) as typeof get);
    useServerStore.setState({ servers: all });
    await show();
    expect(value("Rack B", /FanPilot|nav.fanpilot/)).toMatch(/BMC Auto|widget.bmcAuto/i);
    expect(value("Rack C", /FanPilot|nav.fanpilot/)).toBe("—");
  });

  it("does not take a board voltage out of range for a broken power supply", async () => {
    await show();
    const supplies = value("Rack A", /Power supplies|servers.powerSupplies/);
    expect(supplies).toMatch(/2 of 2|servers.okOf/);
    expect(within(card("Rack A")).getByText(/2 of 2|servers.okOf/).className).not.toContain("danger");
  });

  it("has no power supply row when none of the servers reports them", async () => {
    useSensorStore.setState({ readings: { b: { Power: reading("power", 50, "W") } } });
    await show();
    expect(screen.queryByText(/Power supplies|servers.powerSupplies/)).toBeNull();
  });

  it("shows no old reading for a server that does not answer, and leaves it out of the total", async () => {
    await show();
    expect(card("Rack C").textContent).not.toContain("99");
    expect(card("Rack C").textContent).not.toContain("900");
    expect(within(card("Rack C")).getByText(/Not answering|serverNotAnswering/)).toBeTruthy();
    expect(value("Rack C", /Last contact|servers.lastContact/)).toMatch(/Never|servers.never/);
    expect(screen.getByText("200 W")).toBeTruthy();
    expect(get).toHaveBeenCalledWith("/api/servers");
  });

  it("opens the dashboard of the chosen server", async () => {
    await show();
    await userEvent.click(screen.getByRole("button", { name: "Rack B" }));
    expect(useServerStore.getState().contextServerId).toBe("b");
    expect(screen.getByText(/^at \/ /)).toBeTruthy();
  });

  it("sends Add server to the settings, with the form asked for", async () => {
    await show();
    await userEvent.click(screen.getByRole("button", { name: /Add Server|settings.addServer/ }));
    expect(screen.getByText('at /settings/servers {"addServer":true}')).toBeTruthy();
  });
});

describe("Actions on several servers", () => {
  it("offers nothing to choose with a single server", async () => {
    useServerStore.setState({ servers: [servers[0]] as unknown as Server[] });
    await show();
    expect(screen.queryByRole("checkbox")).toBeNull();
  });

  it("selects one by one or all together", async () => {
    await show();
    const all = screen.getByRole("checkbox", { name: /Select all|servers.selectAll/ }) as HTMLInputElement;
    await tick("Rack A");
    expect(all.indeterminate).toBe(true);
    await userEvent.click(all);
    expect(screen.getAllByRole("checkbox", { checked: true })).toHaveLength(4);
    await userEvent.click(all);
    expect(screen.queryAllByRole("checkbox", { checked: true })).toHaveLength(0);
    expect(screen.queryByRole("button", { name: /Shut down|servers.shutDown/ })).toBeNull();
  });

  it("turns on only the servers that are off", async () => {
    await show();
    await userEvent.click(screen.getByRole("checkbox", { name: /Select all|servers.selectAll/ }));
    await userEvent.click(button(/^(Power On|power.on)/i));
    expect(vi.mocked(post).mock.calls).toEqual([["/api/modules/power/b/command", { action: "on" }]]);
    expect(usePowerStore.getState().statusByServer.b?.status).toBe("on");
  });

  it("shuts down only after a confirmation that names the servers", async () => {
    usePowerStore.setState({ statusByServer: { a: { status: "on" }, b: { status: "on" }, c: { status: "on" } } });
    await show();
    await userEvent.click(screen.getByRole("checkbox", { name: /Select all|servers.selectAll/ }));
    await userEvent.click(button(/^(Shut down|servers.shutDown)/));
    expect(post).not.toHaveBeenCalled();
    const question = screen.getByRole("alert");
    // Rack C does not answer: nobody knows whether it is on, so it gets no command.
    expect(question.textContent).toMatch(/Rack A, Rack B|servers.shutDownConfirm/);
    expect(question.textContent).not.toContain("Rack C");
    await userEvent.click(within(question).getByRole("button", { name: /^(Shut down|servers.shutDown)$/ }));
    expect(vi.mocked(post).mock.calls).toEqual([
      ["/api/modules/power/a/command", { action: "soft" }],
      ["/api/modules/power/b/command", { action: "soft" }],
    ]);
  });

  it("cuts the power only when that is chosen", async () => {
    usePowerStore.setState({ statusByServer: { a: { status: "on" } } });
    await show();
    await tick("Rack A");
    await userEvent.click(button(/^(Shut down|servers.shutDown)/));
    const question = screen.getByRole("alert");
    expect((within(question).getByRole("radio", { name: /Soft Off|power.softOff/ }) as HTMLInputElement).checked).toBe(true);
    await userEvent.click(within(question).getByRole("radio", { name: /Hard Off|power.hardOff/ }));
    await userEvent.click(within(question).getByRole("button", { name: /^(Shut down|servers.shutDown)$/ }));
    expect(vi.mocked(post).mock.calls).toEqual([["/api/modules/power/a/command", { action: "off" }]]);
  });

  it("says which servers refused, and does not count them as done", async () => {
    usePowerStore.setState({ statusByServer: { a: { status: "off" }, b: { status: "off" } } });
    vi.mocked(post).mockImplementation((async (url: string) =>
      url.includes("/b/") ? { success: false, error: "The BMC refused it." } : { success: true }) as typeof post);
    await show();
    await userEvent.click(screen.getByRole("checkbox", { name: /Select all|servers.selectAll/ }));
    await userEvent.click(button(/^(Power On|power.on)/i));
    expect(vi.mocked(toast.success).mock.calls[0][1]).toEqual({ description: "Rack A" });
    const failure = vi.mocked(toast.error).mock.calls[0][1]?.description as React.ReactElement<{ children: string }>;
    expect(failure.props.children).toBe("Rack B: The BMC refused it.");
    expect(usePowerStore.getState().statusByServer.b?.status).toBe("off");
  });

  it("sets the fans only where they can be controlled", async () => {
    await show();
    await userEvent.click(screen.getByRole("checkbox", { name: /Select all|servers.selectAll/ }));
    await userEvent.click(button(/^(Fans|widget.titleFans)/));
    await userEvent.click(button(/^(Manual|fanpilot.modeManual)$/));
    expect(post).not.toHaveBeenCalled();
    await userEvent.click(button(/^(Apply|fanpilot.apply)$/));
    expect(vi.mocked(post).mock.calls).toEqual([
      ["/api/modules/fanpilot/a/mode", { mode: "manual", speed: 50 }],
    ]);
  });

  it("does not give a profile to a server that lacks one of its sensors", async () => {
    await show();
    await tick("Rack A");
    await userEvent.click(button(/^(Fans|widget.titleFans)/));
    await userEvent.click(button(/^FanPilot$|^fanpilot.modeFanpilot$/));
    const apply = button(/^(Apply|fanpilot.apply)$/);
    await userEvent.selectOptions(screen.getByRole("combobox"), "2");
    expect(apply.disabled).toBe(true);
    await userEvent.selectOptions(screen.getByRole("combobox"), "1");
    await userEvent.click(apply);
    expect(vi.mocked(post).mock.calls).toEqual([
      ["/api/modules/fanpilot/a/mode", { mode: "fanpilot", profile_id: 1 }],
    ]);
  });
});

describe("Rack view", () => {
  afterEach(() => localStorage.clear());
  const rack = (open: string | null) => screen.findByRole("button", { name: `rack, open: ${open}` });

  it("takes the place of the cards, and is remembered", async () => {
    await show();
    await userEvent.click(button(/^(Rack|servers.viewRack)$/));
    expect(await rack(null)).toBeTruthy();
    expect(screen.queryByRole("heading", { name: "Rack A" })).toBeNull();
    cleanup();
    await show();
    expect(await rack(null)).toBeTruthy();
  });

  it("opens and closes a server, and a link can point straight at it", async () => {
    await show("/servers?view=rack&server=a");
    await userEvent.click(await rack("a"));
    await userEvent.click(await rack(null));
    expect(await rack("a")).toBeTruthy();
  });
});
