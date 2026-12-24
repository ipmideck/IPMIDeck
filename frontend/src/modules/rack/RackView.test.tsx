import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import type { StageEvents } from "@/modules/rack/stage";

// jsdom has no WebGL: the scene is only what the page tells it and what it answers.
const scene = vi.hoisted(() => ({
  broken: false,
  events: null as unknown,
  open: vi.fn(async () => {}),
  select: vi.fn(),
  setGroups: vi.fn(),
}));
vi.mock("@/modules/rack/stage", () => ({
  Stage: class {
    constructor(_holder: HTMLElement, events: StageEvents) {
      if (scene.broken) throw new Error("no WebGL");
      scene.events = events;
    }
    setUnits = async () => (scene.events as StageEvents).onReady();
    open = scene.open;
    select = scene.select;
    setGroups = scene.setGroups;
    setFans() {}
    setPadding() {}
    showBezels() {}
    highlightPart() {}
    highlightUnit() {}
    track() { return () => {}; }
    dispose() {}
  },
}));
vi.mock("@/api/client", () => ({ get: vi.fn(), post: vi.fn(), put: vi.fn(), del: vi.fn() }));
vi.mock("sonner", () => ({ toast: { success: vi.fn(), error: vi.fn() } }));

import { del, get, post, put } from "@/api/client";
import { groupColor, type FanLayout } from "@/modules/fanpilot/fanGroups";
import RackView from "@/modules/rack/RackView";
import { useServerSummaries } from "@/modules/sensors/serverSummary";
import { useConnectionStore } from "@/stores/connection-store";
import { usePowerStore } from "@/stores/power-store";
import { useRackModelsStore } from "@/stores/rack-models-store";
import { useSensorStore } from "@/stores/sensor-store";
import { useServerStore, type Server } from "@/stores/server-store";

const reading = (type: string, value: number, unit: string) => ({ value, unit, status: "ok", type });
const servers = [
  { id: "a", name: "Rack A", host: "192.0.2.10", vendor: "dell", is_online: 1 },
  { id: "b", name: "Rack B", host: "192.0.2.11", vendor: "hpe", is_online: 1 },
];
const onOpen = vi.fn();
let layout: FanLayout;
let mode: string;

function Page({ openId }: { openId: string | null }) {
  const { summaries, online } = useServerSummaries();
  return <RackView summaries={summaries} online={online} openId={openId} onOpen={onOpen} />;
}

async function show(openId: string | null = null) {
  const page = (id: string | null) => <MemoryRouter><Page openId={id} /></MemoryRouter>;
  const { rerender } = render(page(openId));
  await act(async () => {});
  return async (id: string | null) => {
    rerender(page(id));
    await act(async () => {});
  };
}

const button = (name: string | RegExp) => screen.getByRole("button", { name }) as HTMLButtonElement;
const sent = () => vi.mocked(post).mock.calls;
const pick = (part: string) => act(async () => (scene.events as StageEvents).onPickPart(part));
const wideScreen = (wide: boolean) =>
  vi.stubGlobal("matchMedia", () => ({ matches: wide, addEventListener() {}, removeEventListener() {} }));

beforeEach(() => {
  scene.broken = false;
  mode = "auto";
  layout = {
    supported: true,
    controls: [0, 1, 2].map((id) => ({ id, fans: [`Fan ${id + 1}`] })),
    groups: [],
    detection: { running: null, error: null },
  };
  wideScreen(true);
  vi.stubGlobal("ResizeObserver", class { observe() {} disconnect() {} });
  vi.mocked(post).mockResolvedValue({ success: true });
  vi.mocked(get).mockImplementation((async (url: string) => {
    if (url.includes("/fru/")) {
      const value = url.endsWith("/a") ? "PowerEdge R720" : "ProLiant DL380";
      return { sections: { product: [{ field: "Product Name", value }] } };
    }
    if (url.endsWith("/profiles")) {
      return {
        profiles: [{
          id: 7, name: "Balanced", source_sensor: "CPU Temp", source_sensors: ["CPU Temp"],
          sensor_mode: "max", hysteresis: 3, safety_threshold: 85,
        }],
      };
    }
    if (url.endsWith("/fans")) return structuredClone(layout);
    return { mode, profile: null, current_speed_pct: null };
  }) as typeof get);
  useConnectionStore.setState({ wsStatus: "connected" });
  useServerStore.setState({ servers: servers as unknown as Server[], contextServerId: "a" });
  usePowerStore.setState({ statusByServer: { a: { status: "on" }, b: { status: "off" } } });
  useSensorStore.setState({
    readings: {
      a: {
        "CPU Temp": reading("temperature", 47, "C"),
        "Fan 1": reading("fan", 3400, "RPM"),
        "Fan 2": reading("fan", 3500, "RPM"),
        "Fan 3": reading("fan", 3600, "RPM"),
        "Voltage 1": reading("voltage", 230, "V"),
        "Current 1": reading("current", 0.4, "A"),
        Power: reading("power", 150, "W"),
      },
      b: {},
    },
  });
});

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
  vi.unstubAllGlobals();
  useServerStore.setState({ servers: [], contextServerId: null });
  useRackModelsStore.setState({ chosen: {}, hydrated: false });
});

describe("Rack", () => {
  it("lists every server with its place, and asks to open the one clicked", async () => {
    await show();
    const row = button(/U11.*Rack A/);
    expect(row.textContent).toMatch(/47 °C.*150 W/);
    expect(button(/U9.*Rack B/)).toBeTruthy();
    await userEvent.click(row);
    expect(onOpen).toHaveBeenCalledWith("a");
  });

  it("slides a server out when it opens, but not when the page starts on it", async () => {
    const go = await show();
    await go("a");
    expect(scene.open).toHaveBeenLastCalledWith("a", false);
    expect(document.activeElement).toBe(screen.getByRole("heading", { name: "Rack A" }));
    await go(null);
    expect(document.activeElement).toBe(button(/U11.*Rack A/));
    cleanup();
    await show("a");
    expect(scene.open).toHaveBeenLastCalledWith("a", true);
  });

  it("goes back to the rack with Escape", async () => {
    await show("a");
    await userEvent.keyboard("{Escape}");
    expect(onOpen).toHaveBeenCalledWith(null);
  });

  it("says so when a server has no drawing of its own", async () => {
    const note = /not available in 3D yet/;
    const go = await show("a");
    expect(screen.queryByText(note)).toBeNull();
    await go("b");
    expect(screen.getByText(note)).toBeTruthy();
  });

  it("keeps readings and commands where the browser has no 3D", async () => {
    scene.broken = true;
    await show("a");
    expect(screen.getByRole("status").textContent).toMatch(/3D/);
    await userEvent.click(button(/Fan 2/));
    expect(button("Apply")).toBeTruthy();
  });
});

describe("Fans of the open server", () => {
  it("sets the fan clicked in the picture, and gives the others a setting of their own", async () => {
    await show("a");
    await pick("fan-2");
    expect(scene.select).toHaveBeenLastCalledWith(["fan-2"]);
    expect(sent()).toEqual([]);
    await userEvent.click(button("Apply"));
    expect(sent()).toEqual([["/api/modules/fanpilot/a/mode", {
      mode: "groups",
      groups: [
        { name: "Other fans", controls: [0, 2], profile_id: 7 },
        { name: "Group 1", color: 0, controls: [1], speed: 50 },
      ],
    }]]);
  });

  it("leaves the server's own control only to all fans together", async () => {
    await show("a");
    await userEvent.click(button("Select all"));
    expect(screen.queryByRole("heading", { name: "Other fans" })).toBeNull();
    await userEvent.click(button("Apply"));
    expect(sent()).toEqual([["/api/modules/fanpilot/a/mode", { mode: "manual", speed: 50 }]]);
  });

  it("goes back to automatic", async () => {
    mode = "manual";
    await show("a");
    await userEvent.click(button("Back to automatic"));
    expect(sent()).toEqual([["/api/modules/fanpilot/a/mode", { mode: "auto" }]]);
  });

  it("offers to recognise the fans before they can be chosen one by one", async () => {
    layout.controls = [];
    await show("a");
    await userEvent.click(button("Detect fans"));
    expect(sent()[0][0]).toBe("/api/modules/fanpilot/a/fans/detect");
  });

  it("makes the chosen fans follow the processor clicked, with their own hysteresis", async () => {
    await show("a");
    for (const part of ["fan-1", "fan-2", "cpu-1"]) await pick(part);
    expect(scene.select).toHaveBeenLastCalledWith(["fan-1", "fan-2", "cpu-1"]);
    const hysteresis = screen.getAllByLabelText("Hysteresis (°C)")[0];
    await userEvent.clear(hysteresis);
    await userEvent.type(hysteresis, "6");
    await userEvent.click(button("Apply"));
    expect(sent()[0][1]).toEqual({
      mode: "groups",
      groups: [
        { name: "Other fans", controls: [2], profile_id: 7 },
        {
          name: "Group 1", color: 0, controls: [0, 1],
          profile_id: 7, hysteresis: 6, source_sensors: ["CPU Temp"],
        },
      ],
    });
    // Ready for the next group.
    expect(scene.select).toHaveBeenLastCalledWith([]);
  });

  it("shows each group in its colour and gives the next one another", async () => {
    mode = "groups";
    layout.groups = [
      { name: "Other fans", controls: [1, 2], profile_id: 7 },
      { name: "Group 1", color: 0, controls: [0], speed: 40 },
    ];
    await show("a");
    expect(scene.setGroups).toHaveBeenLastCalledWith([{ color: groupColor(0), parts: ["fan-1"] }]);
    await pick("fan-3");
    await userEvent.click(button("Apply"));
    expect(sent()[0][1]).toEqual({
      mode: "groups",
      groups: [
        { name: "Other fans", controls: [1], profile_id: 7 },
        { name: "Group 1", color: 0, controls: [0], speed: 40 },
        { name: "Group 2", color: 1, controls: [2], profile_id: 7 },
      ],
    });
  });

  it("does not offer to tell a single fan apart, but lets it follow a processor", async () => {
    layout.controls = [];
    const { "Fan 1": fan, "CPU Temp": cpu } = useSensorStore.getState().readings.a;
    useSensorStore.setState({ readings: { a: { "Fan 4": fan, "CPU 1": cpu, "CPU 2": cpu }, b: {} } });
    await show("a");
    expect(screen.queryByRole("button", { name: "Detect fans" })).toBeNull();
    expect(screen.getByText(/only one fan/)).toBeTruthy();
    await pick("cpu-2");
    await userEvent.click(button("Apply"));
    expect(sent()[0][1]).toEqual({
      mode: "groups",
      groups: [{ name: "All fans", color: 0, controls: [], profile_id: 7, source_sensors: ["CPU 2"] }],
    });
  });

  it("says what the recognition is doing and what it has found", async () => {
    vi.mocked(del).mockResolvedValue({ success: true });
    layout.controls = [];
    layout.detection.running = { phase: "test", command: 2, total: 3, fans: ["Fan 1"], step_seconds: 10 };
    await show("a");
    expect(screen.getByText(/Trying command 2/)).toBeTruthy();
    expect(screen.getByRole("progressbar").getAttribute("aria-valuenow")).toBe("56");
    expect(within(screen.getByRole("progressbar").parentElement!).getByText("Fan 1")).toBeTruthy();
    await userEvent.click(button("Stop"));
    expect(del).toHaveBeenCalledWith("/api/modules/fanpilot/a/fans/detect");
  });

  it("keeps the drawing chosen for a server whose name does not tell its version", async () => {
    vi.mocked(put).mockResolvedValue({ success: true });
    await show("b");
    await screen.findByRole("option", { name: "PowerEdge R720, 8 × 3.5″" });
    await userEvent.selectOptions(screen.getByLabelText("Server model"), "poweredge-r720");
    expect(put).toHaveBeenCalledWith("/api/system/app-config/rack.models", {
      value: JSON.stringify({ b: "poweredge-r720" }),
    });
    expect(screen.queryByText(/not available in 3D yet/)).toBeNull();
  });

  it("takes the type and name of a server that has no drawing", async () => {
    vi.mocked(put).mockResolvedValue({ success: true });
    await show("a");
    await userEvent.selectOptions(screen.getByLabelText("Server model"), "Another server, not in this list");
    await userEvent.selectOptions(screen.getByLabelText("Type"), "Tower");
    await userEvent.type(screen.getByLabelText("Model name"), "My tower ");
    expect(put).toHaveBeenCalledTimes(2);
    await userEvent.tab();
    expect(put).toHaveBeenCalledTimes(3);
    expect(put).toHaveBeenLastCalledWith("/api/system/app-config/rack.models", {
      value: JSON.stringify({ a: { name: "My tower", units: 5 } }),
    });
    expect(screen.getByText("My tower")).toBeInTheDocument();
    expect(screen.getByText(/not available in 3D yet/)).toBeInTheDocument();
  });

  it("does not write the list of drawings when it could not be read", async () => {
    await show("b");
    useRackModelsStore.setState({ chosen: {}, hydrated: false });
    vi.mocked(get).mockRejectedValueOnce(new Error("offline"));
    await expect(useRackModelsStore.getState().choose("b", "poweredge-r720")).rejects.toThrow();
    expect(put).not.toHaveBeenCalled();
  });

  it("does not cover the picture on a phone until asked", async () => {
    wideScreen(false);
    await show("a");
    await userEvent.click(button(/Fan 1/));
    expect(screen.queryByRole("button", { name: "Apply" })).toBeNull();
    await userEvent.click(button("Set speed"));
    await userEvent.click(button("Apply"));
    expect(within(document.body).queryByRole("button", { name: "Apply" })).toBeNull();
    expect(sent()).toHaveLength(1);
  });
});
