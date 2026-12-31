import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, render, screen, waitFor, within } from "@testing-library/react";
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
  setAir: vi.fn(),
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
    setAir = scene.setAir;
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

import { toast } from "sonner";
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
const twoGroups = () => [
  { name: "Other fans", controls: [1, 2], profile_id: 7 },
  { name: "Group 1", color: 0, controls: [0], speed: 40 },
];
let layout: FanLayout;
let mode: string;

function Page({ openId }: { openId: string | null }) {
  return <RackView all={useServerSummaries()} openId={openId} onOpen={onOpen} />;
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
/** Says which server it is, in the window with the fronts. */
async function pickModel(name: RegExp) {
  await userEvent.click(button(/Choose the model|Change/));
  await userEvent.click(within(screen.getByRole("dialog")).getByRole("button", { name }));
}
const editor = (name: string) => screen.queryByRole("heading", { name });
const groupName = () => screen.getByLabelText("Group name") as HTMLInputElement;
const othersSetting = () => screen.getByLabelText("What Other fans follows") as HTMLSelectElement;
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
    const row = button(/Rack A.*U11/);
    expect(row.textContent).toMatch(/CPU max: 47 °C.*CPU avg: 47 °C.*150 W/);
    const total = screen.getByText("All servers").closest("div")!;
    expect(total.textContent).toMatch(/CPU max: \d+ °C.*CPU avg: \d+ °C.*\d+ W/);
    expect(button(/Rack B.*U9/)).toBeTruthy();
    await userEvent.click(row);
    expect(onOpen).toHaveBeenCalledWith("a");
  });

  it("slides a server out when it opens, but not when the page starts on it", async () => {
    const go = await show();
    await go("a");
    expect(scene.open).toHaveBeenLastCalledWith("a", false);
    expect(document.activeElement).toBe(screen.getByRole("heading", { name: "Rack A" }));
    await go(null);
    expect(document.activeElement).toBe(button(/Rack A.*U11/));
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
    expect(button("Create group")).toBeTruthy();
  });
});

describe("Fans of the open server", () => {
  it("sets the fan clicked in the picture, and gives the others a setting of their own", async () => {
    await show("a");
    await pick("fan-2");
    expect(scene.select).toHaveBeenLastCalledWith(["fan-2"]);
    expect(sent()).toEqual([]);
    expect(editor("New group")).toBeTruthy();
    expect(groupName().value).toBe("Group 1");
    expect(button(/^Fan 2/).getAttribute("aria-pressed")).toBe("true");
    await userEvent.click(button("Create group"));
    expect(sent()).toEqual([["/api/modules/fanpilot/a/mode", {
      mode: "groups",
      groups: [
        { name: "Other fans", controls: [0, 2], profile_id: 7 },
        { name: "Group 1", color: 0, controls: [1], speed: 50 },
      ],
    }]]);
  });

  it("says in the menu of the other fans why automatic is not a choice", async () => {
    await show("a");
    await pick("fan-2");
    const auto = within(othersSetting()).getByRole("option", { name: "Automatic: only for all fans together" });
    expect((auto as HTMLOptionElement).disabled).toBe(true);
  });

  it("leaves the server's own control only to all fans together", async () => {
    await show("a");
    await userEvent.click(button("Select all"));
    expect(screen.queryByRole("heading", { name: "Other fans" })).toBeNull();
    await userEvent.click(button("Apply"));
    expect(sent()).toEqual([["/api/modules/fanpilot/a/mode", { mode: "manual", speed: 50 }]]);
  });

  it("goes back to automatic only when confirmed, and says what happens to the groups", async () => {
    mode = "groups";
    layout.groups = twoGroups();
    await show("a");
    await userEvent.click(button("Back to automatic"));
    expect(screen.getByRole("alert").textContent).toMatch(/turned off.*until you make a new one/);
    await userEvent.click(button("Cancel"));
    expect(sent()).toEqual([]);
    await userEvent.click(button("Back to automatic"));
    await userEvent.click(button("Back to automatic"));
    expect(sent()).toEqual([["/api/modules/fanpilot/a/mode", { mode: "auto" }]]);
  });

  it.each(["auto", "manual"])("a new group starts from nothing, not from the saved ones: %s", async (now) => {
    mode = now;
    layout.groups = [
      { name: "Group 1", color: 0, controls: [0], speed: 40 },
      { name: "Group 2", color: 1, controls: [1], speed: 100 },
      { name: "Group 3", color: 2, controls: [2], speed: 30 },
    ];
    await show("a");
    await pick("fan-3");
    expect(groupName().value).toBe("Group 1");
    expect(screen.getByText("Replaces the saved groups: Group 1, Group 2, Group 3")).toBeTruthy();
    expect(screen.queryByText(/without fans/)).toBeNull();
    await userEvent.selectOptions(othersSetting(), "7");
    await userEvent.click(button("Create group"));
    expect(sent()[0][1]).toEqual({ mode: "groups", groups: [
      { name: "Other fans", controls: [0, 1], profile_id: 7 },
      { name: "Group 1", color: 0, controls: [2], speed: 50 },
    ] });
  });

  it("brings the saved groups back only when asked", async () => {
    layout.groups = twoGroups();
    await show("a");
    await userEvent.click(button("Turn on again"));
    expect(sent().map(([, body]) => body)).toEqual([{ mode: "groups", groups: twoGroups() }]);
  });

  it("does not call all the fans a group that has lost some", async () => {
    mode = "groups";
    layout.groups = [{ name: "All fans", color: 0, controls: [], speed: 27 }];
    await show("a");
    await userEvent.click(button(/All fans.*Fan 1, Fan 2, Fan 3/));
    await pick("fan-3");
    expect(groupName().value).toBe("Group 1");
  });

  it("does not bring back in silence a speed that was for all the fans", async () => {
    layout.groups = [{ name: "All fans", color: 0, controls: [], speed: 27 }];
    await show("a");
    await pick("fan-2");
    expect(othersSetting().value).toBe("7");
    await userEvent.click(button("Create group"));
    expect(sent()[0][1]).toEqual({
      mode: "groups",
      groups: [
        { name: "Other fans", controls: [0, 2], profile_id: 7 },
        { name: "Group 1", color: 0, controls: [1], speed: 50 },
      ],
    });
  });

  it.each([
    ["the speed set by hand", "manual", []],
    ["the only setting of the server", "groups", [{ name: "All fans", color: 0, controls: [], speed: 50 }]],
    ["their own setting", "groups", [{ name: "Other fans", controls: [0, 1, 2], speed: 50 }]],
  ])("shows what the other fans will do before anything is saved: %s", async (_what, now, groups) => {
    mode = now;
    layout.groups = groups;
    await show("a");
    await pick("fan-2");
    expect(othersSetting().value).toBe("fixed");
    await userEvent.selectOptions(othersSetting(), "7");
    await userEvent.click(button("Create group"));
    expect(sent()[0][1]).toEqual({
      mode: "groups",
      groups: [
        { name: "Other fans", controls: [0, 2], profile_id: 7 },
        { name: "Group 1", color: 0, controls: [1], speed: 50 },
      ],
    });
  });

  it("chooses only the fan clicked before the fans are recognised, and keeps it while they are", async () => {
    const { controls } = layout;
    layout.controls = [];
    vi.useFakeTimers({ toFake: ["setInterval", "clearInterval"] });
    try {
      await show("a");
      await pick("cpu-1");
      expect(scene.select).toHaveBeenLastCalledWith(["cpu-1"]);
      await pick("fan-2");
      expect(scene.select).toHaveBeenLastCalledWith(["fan-2", "cpu-1"]);
      // Nothing to set until the server's commands are known.
      expect(screen.queryByRole("button", { name: "Create group" })).toBeNull();
      layout.detection.running = { phase: "start", command: null, total: 3, fans: [], step_seconds: 15 };
      await act(async () => button("Detect fans").click());
      expect(sent()[0][0]).toBe("/api/modules/fanpilot/a/fans/detect");
      expect(screen.getAllByRole("progressbar")).toHaveLength(1);
      layout.detection.running = null;
      layout.controls = controls;
      await act(async () => { await vi.advanceTimersByTimeAsync(1100); });
      expect(scene.select).toHaveBeenLastCalledWith(["fan-2", "cpu-1"]);
      await act(async () => button("Create group").click());
      expect(sent()[1][1]).toMatchObject({
        groups: [{ controls: [0, 2] }, { name: "Group 1", controls: [1], source_sensors: ["CPU Temp"] }],
      });
    } finally {
      vi.useRealTimers();
    }
  });

  it.each(["auto", "manual", "fanpilot", "groups"])("chooses only what is clicked, in %s mode", async (now) => {
    mode = now;
    layout.groups = twoGroups();
    await show("a");
    for (const part of ["fan-1", "fan-2", "fan-3", "cpu-1"]) {
      await pick(part);
      expect(scene.select).toHaveBeenLastCalledWith([part]);
      await userEvent.click(button("Cancel"));
      expect(scene.select).toHaveBeenLastCalledWith([]);
    }
  });

  it("chooses only what is clicked before the server has said how its fans are commanded", async () => {
    const answers = vi.mocked(get).getMockImplementation()!;
    let answer = () => {};
    const late = new Promise<void>((resolve) => (answer = resolve));
    vi.mocked(get).mockImplementation((async (url: string) => {
      if (url.endsWith("/fans")) await late;
      return answers(url);
    }) as typeof get);
    await show("a");
    await pick("cpu-1");
    expect(scene.select).toHaveBeenLastCalledWith(["cpu-1"]);
    await pick("fan-2");
    expect(scene.select).toHaveBeenLastCalledWith(["fan-2", "cpu-1"]);
    // Which command moves that fan is not known yet.
    expect(screen.queryByRole("button", { name: /Create group|Apply|Detect fans/ })).toBeNull();
    await act(async () => answer());
    expect(scene.select).toHaveBeenLastCalledWith(["fan-2", "cpu-1"]);
    await userEvent.click(button("Create group"));
    expect(sent()[0][1]).toMatchObject({ groups: [{ controls: [0, 2] }, { controls: [1] }] });
  });

  it("says why one click chooses every fan of a server that moves them all together", async () => {
    layout = { ...layout, supported: false, controls: [] };
    await show("a");
    await pick("fan-2");
    expect(scene.select).toHaveBeenLastCalledWith(["fan-1", "fan-2", "fan-3"]);
    expect(screen.getByText("This server gives every fan the same speed.")).toBeTruthy();
  });

  it("sets all the fans together without recognising them", async () => {
    layout.controls = [];
    await show("a");
    await pick("fan-2");
    await userEvent.click(button("Set all together"));
    expect(scene.select).toHaveBeenLastCalledWith(["fan-1", "fan-2", "fan-3"]);
    await userEvent.click(button("Apply"));
    expect(sent()).toEqual([["/api/modules/fanpilot/a/mode", { mode: "manual", speed: 50 }]]);
  });

  it("shows the air whose temperature the fans will follow", async () => {
    const { a } = useSensorStore.getState().readings;
    const degrees = (value: number) => ({ ...a["CPU Temp"], value });
    useSensorStore.setState({
      readings: { a: { ...a, "Inlet Temp": degrees(22), "Exhaust Temp": degrees(34) }, b: {} },
    });
    await show("a");
    await pick("fan-1");
    const intake = button(/Intake air.*22/);
    await userEvent.click(intake);
    expect(intake.getAttribute("aria-pressed")).toBe("true");
    expect(scene.setAir).toHaveBeenLastCalledWith(["intake"]);
    await userEvent.click(screen.getByRole("checkbox", { name: /Exhaust Temp/ }));
    expect(scene.setAir).toHaveBeenLastCalledWith(["intake", "exhaust"]);
    await userEvent.click(intake);
    expect(scene.setAir).toHaveBeenLastCalledWith(["exhaust"]);
  });

  it("makes the chosen fans follow the processor clicked, with their own hysteresis", async () => {
    await show("a");
    for (const part of ["fan-1", "fan-2", "cpu-1"]) await pick(part);
    expect(scene.select).toHaveBeenLastCalledWith(["fan-1", "fan-2", "cpu-1"]);
    await userEvent.click(button("Hysteresis 3 °C · limit 85 °C"));
    const hysteresis = screen.getByLabelText("Hysteresis (°C)");
    await userEvent.clear(hysteresis);
    await userEvent.type(hysteresis, "6");
    await userEvent.click(button("Create group"));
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
    await waitFor(() => expect(scene.select).toHaveBeenLastCalledWith([]));
  });

  it("shows each group in its colour and gives the next one another", async () => {
    mode = "groups";
    layout.groups = twoGroups();
    await show("a");
    expect(scene.setGroups).toHaveBeenLastCalledWith([{ color: groupColor(0), parts: ["fan-1"] }]);
    await pick("fan-3");
    await userEvent.click(button("Create group"));
    expect(sent()[0][1]).toEqual({
      mode: "groups",
      groups: [
        { name: "Other fans", controls: [1], profile_id: 7 },
        { name: "Group 1", color: 0, controls: [0], speed: 40 },
        { name: "Group 2", color: 1, controls: [2], profile_id: 7 },
      ],
    });
  });

  it("changes a group: its name and its fans, without making another", async () => {
    mode = "groups";
    layout.groups = [{ name: "Group 1", color: 0, controls: [0, 1], speed: 40 }, { name: "Group 2", color: 1, controls: [2], speed: 30 }];
    await show("a");
    await userEvent.click(button(/Group 1.*Fan 1, Fan 2/));
    expect(editor("Edit Group 1")).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Make a new group" })).toBeNull();
    expect(editor("Other fans")).toBeNull();
    await pick("fan-2");
    expect(othersSetting().value).toBe("7");
    expect(editor("Edit Group 1")).toBeTruthy();
    // The name of another group is refused.
    await userEvent.clear(groupName());
    await userEvent.type(groupName(), "Group 2");
    expect(button("Save changes").disabled).toBe(true);
    await userEvent.clear(groupName());
    await userEvent.type(groupName(), " Processors ");
    await userEvent.click(button("Save changes"));
    expect(sent()[0][1]).toEqual({
      mode: "groups",
      groups: [
        { name: "Processors", color: 0, controls: [0], speed: 40 },
        { name: "Group 2", color: 1, controls: [2], speed: 30 },
        { name: "Other fans", controls: [1], profile_id: 7 },
      ],
    });
  });

  it("makes another group from some fans of one, or goes back to changing it", async () => {
    mode = "groups";
    layout.groups = [{ name: "Group 1", color: 0, controls: [0, 1, 2], speed: 40 }];
    await show("a");
    await userEvent.click(button(/Group 1.*Fan 1, Fan 2, Fan 3/));
    await pick("fan-3");
    await userEvent.click(button("Make a new group"));
    expect(editor("New group")).toBeTruthy();
    await userEvent.click(button("Edit Group 1"));
    expect(scene.select).toHaveBeenLastCalledWith(["fan-1", "fan-2", "fan-3"]);
    await pick("fan-3");
    await userEvent.click(button("Make a new group"));
    await userEvent.click(button("Create group"));
    expect(sent()[0][1]).toEqual({
      mode: "groups",
      groups: [
        { name: "Group 1", color: 0, controls: [2], speed: 40 },
        { name: "Group 2", color: 1, controls: [0, 1], speed: 40 },
      ],
    });
  });

  it("deletes a group when confirmed, and leaves its fans to the others", async () => {
    mode = "groups";
    layout.groups = [...twoGroups().map((g) => (g.color === 0 ? g : { ...g, controls: [1] })), { name: "Group 2", color: 1, controls: [2], speed: 30 }];
    await show("a");
    const remove = async (name: RegExp) => {
      await userEvent.click(button(name));
      await userEvent.click(button("Delete group"));
      await userEvent.click(button("Delete group"));
    };
    await remove(/Group 1.*Fan 1/);
    expect(sent()[0][1]).toEqual({
      mode: "groups",
      groups: [{ name: "Other fans", controls: [0, 1], profile_id: 7 }, { name: "Group 2", color: 1, controls: [2], speed: 30 }],
    });
    // With no fans outside the groups, they follow a profile and not the speed of the deleted one.
    cleanup();
    layout.groups = [{ name: "Group 1", color: 0, controls: [0, 1], speed: 40 }, { name: "Group 2", color: 1, controls: [2], speed: 30 }];
    await show("a");
    await userEvent.click(button(/Group 1.*Fan 1/));
    await userEvent.click(button("Delete group"));
    expect(screen.getByRole("alert").textContent).toMatch(/Its fans go to Other fans \(Balanced\)/);
    let answer = (_: unknown) => {};
    vi.mocked(post).mockReturnValueOnce(new Promise((resolve) => { answer = resolve; }));
    await userEvent.click(button("Delete group"));
    expect(button("Applying…").disabled).toBe(true);
    await act(async () => answer({ success: true }));
    expect(sent().pop()![1]).toEqual({
      mode: "groups",
      groups: [{ name: "Group 2", color: 1, controls: [2], speed: 30 }, { name: "Other fans", controls: [0, 1], profile_id: 7 }],
    });
    // Without other groups, all the fans are together.
    cleanup();
    layout.groups = twoGroups();
    await show("a");
    await remove(/Group 1.*Fan 1/);
    expect(sent().pop()![1]).toEqual({
      mode: "groups", groups: [{ name: "All fans", color: 0, controls: [], profile_id: 7 }],
    });
  });

  it("saves a group whose deletion was only asked about, and says so on the button pressed", async () => {
    mode = "groups";
    layout.groups = [{ name: "Group 1", color: 0, controls: [0, 1], speed: 40 }, { name: "Group 2", color: 1, controls: [2], speed: 30 }];
    await show("a");
    await userEvent.click(button(/Group 1.*Fan 1/));
    await userEvent.click(button("Delete group"));
    vi.mocked(post).mockReturnValueOnce(new Promise(() => {}));
    await userEvent.click(button("Save changes"));
    expect(button("Applying…").disabled).toBe(true);
    expect(screen.queryByRole("button", { name: "Save changes" })).toBeNull();
    expect(screen.queryByRole("alert")).toBeNull();
  });

  it("starts a group from its button, and Escape closes it before the server", async () => {
    await show("a");
    await userEvent.click(button("New group"));
    expect(button("Create group").disabled).toBe(true);
    await userEvent.click(button(/^Fan 1/));
    expect(button("Create group").disabled).toBe(false);
    await userEvent.keyboard("{Escape}");
    expect(editor("New group")).toBeNull();
    expect(onOpen).not.toHaveBeenCalled();
    await userEvent.keyboard("{Escape}");
    expect(onOpen).toHaveBeenCalledWith(null);
  });

  it("does not offer to tell a single fan apart, but lets it follow a processor", async () => {
    layout.controls = [];
    const { "Fan 1": fan, "CPU Temp": cpu } = useSensorStore.getState().readings.a;
    useSensorStore.setState({ readings: { a: { "Fan 4": fan, "CPU 1": cpu, "CPU 2": cpu }, b: {} } });
    await show("a");
    expect(screen.queryByRole("button", { name: "Detect fans" })).toBeNull();
    await userEvent.click(button("About Fans"));
    expect(screen.getByRole("tooltip").textContent).toMatch(/only one fan/);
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
    await pickModel(/^PowerEdge R720 ?8 × 3.5″/);
    expect(put).toHaveBeenCalledWith("/api/system/app-config/rack.models", {
      value: JSON.stringify({ b: "poweredge-r720" }),
    });
    expect(screen.queryByText(/not available in 3D yet/)).toBeNull();
  });

  it("takes the type and name of a server that has no drawing", async () => {
    vi.mocked(put).mockResolvedValue({ success: true });
    await show("a");
    await pickModel(/^Tower$/);
    await userEvent.type(screen.getByLabelText("Model name"), "My tower ");
    expect(put).toHaveBeenCalledTimes(1);
    await userEvent.tab();
    expect(put).toHaveBeenCalledTimes(2);
    expect(put).toHaveBeenLastCalledWith("/api/system/app-config/rack.models", {
      value: JSON.stringify({ a: { name: "My tower", units: 5 } }),
    });
    expect(screen.getAllByText("My tower")).not.toHaveLength(0);
    expect(screen.getByText(/not available in 3D yet/)).toBeInTheDocument();
  });

  it("keeps the answer of one server off the page of another", async () => {
    const answers = vi.mocked(get).getMockImplementation()!;
    vi.mocked(get).mockImplementation((async (url: string) => {
      const [, id, what] = url.match(/fanpilot\/([ab])\/(status|fans)$/) ?? [];
      if (!id) return answers(url);
      const groups = [{ name: `Of ${id}`, color: 0, controls: [0, 1], speed: id === "a" ? 20 : 90 }];
      if (what === "fans") return { ...structuredClone(layout), groups };
      return { mode: "groups", profile: null, current_speed_pct: null,
        groups: groups.map((g) => ({ name: g.name, speed_pct: g.speed })) };
    }) as typeof get);
    useServerStore.setState({ servers: servers.map((s) => ({ ...s, vendor: "dell" })) as unknown as Server[] });
    useSensorStore.setState((s) => ({ readings: { ...s.readings, b: s.readings.a } }));
    let answer = () => {};
    vi.mocked(post).mockImplementationOnce(
      () => new Promise((ok) => { answer = () => ok({ success: true }); }) as never
    );
    const go = await show("a");
    await userEvent.click(button(/Of a.*Fan 1, Fan 2/));
    await userEvent.click(button("Save changes"));
    await go(null);
    await go("b");
    await userEvent.click(button(/Of b.*Fan 1, Fan 2/));
    await act(async () => answer());
    expect(screen.queryByRole("button", { name: /Of a/ })).toBeNull();
    expect(editor("Edit Of b")).not.toBeNull();
    expect((screen.getByRole("slider") as HTMLInputElement).value).toBe("90");
    expect(toast.success).toHaveBeenCalledWith(expect.stringMatching(/^Rack A: /));
  });

  it("shows no group until it knows the profiles they follow", async () => {
    mode = "groups";
    layout.groups = [{ name: "CPU fans", color: 0, controls: [0, 1], profile_id: 7 }];
    const answers = vi.mocked(get).getMockImplementation()!;
    let broken = true;
    vi.mocked(get).mockImplementation((async (url: string) => {
      if (broken && url.endsWith("/profiles")) throw new Error("API error: 500");
      return answers(url);
    }) as typeof get);
    vi.useFakeTimers({ toFake: ["setInterval", "clearInterval"] });
    await show("a");
    expect(screen.queryByRole("button", { name: /CPU fans/ })).toBeNull();
    broken = false;
    await act(async () => { await vi.advanceTimersByTimeAsync(5_000); });
    vi.useRealTimers();
    expect(button(/CPU fans.*Fan 1, Fan 2/)).toHaveTextContent("Balanced");
  });

  it("keeps the second of two choices when the first is refused", async () => {
    await show("b");
    useRackModelsStore.setState({ chosen: {}, hydrated: true });
    vi.mocked(put).mockRejectedValueOnce(new Error("refused")).mockResolvedValue({ success: true });
    const { choose } = useRackModelsStore.getState();
    const [first] = await Promise.allSettled([choose("a", "poweredge-r720"), choose("b", "poweredge-r710")]);
    expect(first.status).toBe("rejected");
    expect(useRackModelsStore.getState().chosen).toEqual({ b: "poweredge-r710" });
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
    expect(screen.queryByRole("button", { name: "Create group" })).toBeNull();
    await userEvent.click(button("Continue"));
    await userEvent.click(button("Create group"));
    expect(within(document.body).queryByRole("button", { name: "Create group" })).toBeNull();
    expect(sent()).toHaveLength(1);
  });
});
