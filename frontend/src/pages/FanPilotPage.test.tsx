import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

vi.mock("@/api/client", () => ({ get: vi.fn(), post: vi.fn(), put: vi.fn(), del: vi.fn() }));
vi.mock("sonner", () => ({ toast: { success: vi.fn(), error: vi.fn() } }));
vi.mock("@/components/layout/Header", () => ({ Header: () => <header /> }));
vi.mock("@/modules/fanpilot/CurveEditor", async (original) => ({
  ...(await original<object>()),
  CurveEditor: () => <div />,
}));

import { del, get, post } from "@/api/client";
import type { FanGroup, FanLayout } from "@/modules/fanpilot/fanGroups";
import FanPilotPage from "@/pages/FanPilotPage";
import { useConnectionStore } from "@/stores/connection-store";
import { useSensorStore, type SensorReading } from "@/stores/sensor-store";
import { useServerStore, type Server } from "@/stores/server-store";

const silent = {
  id: 1,
  name: "Silent",
  description: "",
  curve_points: [{ temp: 30, speed: 20 }, { temp: 85, speed: 100 }],
  hysteresis: 3,
  safety_threshold: 85,
  source_sensor: "CPU Temp",
  source_sensors: ["CPU Temp"],
  sensor_mode: "max",
  is_preset: true,
};

/** What the server says about each machine's fans; a sent mode changes it, as the backend does. */
let fans: Record<
  string,
  { mode: string; current_speed_pct: number | null; groups?: { name: string; speed_pct: number }[]; hot?: boolean }
>;
/** Which fans can be told apart, and their groups: the same for both servers. */
let layout: FanLayout;

const button = (name: string) => screen.getByRole("button", { name }) as HTMLButtonElement;
/** The mode shown as chosen. */
const chosen = () =>
  within(screen.getByRole("group", { name: "Fan Mode" })).getByRole("button", { pressed: true });
const slider = () => screen.queryByRole("slider", { name: "Set speed" }) as HTMLInputElement | null;

async function show() {
  render(<FanPilotPage />);
  await act(async () => {});
}

beforeEach(() => {
  fans = { a: { mode: "auto", current_speed_pct: null }, b: { mode: "auto", current_speed_pct: null } };
  vi.stubGlobal("ResizeObserver", class { observe() {} disconnect() {} });
  vi.mocked(get).mockImplementation((async (url: string) => {
    if (url.endsWith("/profiles")) return { profiles: [silent] };
    if (url.endsWith("/fans")) return structuredClone(layout);
    const id = url.split("/")[4];
    return { enabled: false, profile: { id: 1, name: "Silent" }, ...fans[id] };
  }) as typeof get);
  layout = { supported: true, controls: [], groups: [], detection: { running: null, error: null } };
  vi.mocked(post).mockImplementation((async (
    url: string,
    body: { mode: string; speed?: number; groups?: FanGroup[] }
  ) => {
    if (url.endsWith("/detect")) {
      layout.detection = {
        running: { phase: "start", command: null, total: 0, fans: [], step_seconds: 15 },
        error: null,
      };
      return { success: true };
    }
    if (body.groups) layout.groups = body.groups;
    fans[url.split("/")[4]] = {
      mode: body.mode,
      current_speed_pct: body.speed ?? null,
      groups: body.groups?.map((g) => ({ name: g.name, speed_pct: g.speed ?? 44 })),
    };
    return { success: true };
  }) as typeof post);
  vi.mocked(del).mockResolvedValue({ success: true });
  useSensorStore.setState({
    readings: {
      a: {
        "CPU Temp": { value: 50, unit: "degrees C", status: "ok", type: "temperature" },
        ...Object.fromEntries(
          [1, 2, 3, 4].map((n) => [`Fan ${n}`, { value: 3000 + n, unit: "RPM", status: "ok", type: "fan" }])
        ),
      } as Record<string, SensorReading>,
    },
  });
  useConnectionStore.setState({ wsStatus: "connected" });
  useServerStore.setState({
    servers: [
      { id: "a", name: "Rack A", host: "192.0.2.10", vendor: "dell" },
      { id: "b", name: "Rack B", host: "192.0.2.11", vendor: "dell" },
    ] as unknown as Server[],
    contextServerId: "a",
  });
});

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.clearAllMocks();
  vi.unstubAllGlobals();
});

describe("choosing Manual", () => {
  it("opens the slider and sends nothing until Apply", async () => {
    await show();
    await userEvent.click(button("Manual"));

    expect(post).not.toHaveBeenCalled();
    expect(slider()?.value).toBe("50");
    expect(screen.getByText(/Not applied yet/)).toBeTruthy();
    expect(screen.getByText("BMC is controlling the fans")).toBeTruthy();

    fireEvent.change(slider()!, { target: { value: "35" } });
    expect(post).not.toHaveBeenCalled();
    await userEvent.click(button("Apply"));

    expect(vi.mocked(post).mock.calls).toEqual([
      ["/api/modules/fanpilot/a/mode", { mode: "manual", speed: 35 }],
    ]);
    expect(slider()?.value).toBe("35");
    expect(screen.queryByText(/Not applied yet/)).toBeNull();
    expect(screen.queryByRole("button", { name: "Cancel" })).toBeNull();
    expect(screen.queryByText("BMC is controlling the fans")).toBeNull();
  });

  it("starts from the speed the fans have now", async () => {
    fans.a = { mode: "fanpilot", current_speed_pct: 28 };
    await show();
    await userEvent.click(button("Manual"));
    expect(slider()?.value).toBe("28");
    expect(post).not.toHaveBeenCalled();
  });

  it("goes back without a command, from Cancel or from the mode in use", async () => {
    fans.a = { mode: "fanpilot", current_speed_pct: 28 };
    await show();
    await userEvent.click(button("Manual"));
    expect(chosen()).toBe(button("Manual"));
    await userEvent.click(button("Cancel"));
    expect(slider()).toBeNull();
    expect(chosen()).toBe(button("FanPilot"));
    expect(document.activeElement).toBe(button("Manual"));

    await userEvent.click(button("Manual"));
    await userEvent.click(button("FanPilot"));
    expect(slider()).toBeNull();
    expect(post).not.toHaveBeenCalled();
  });

  it("stays open when the server refuses the speed", async () => {
    await show();
    vi.mocked(post).mockResolvedValue({ success: false, error: "refused" });
    await userEvent.click(button("Manual"));
    await userEvent.click(button("Apply"));
    expect(slider()).toBeTruthy();
    expect(screen.getByText(/Not applied yet/)).toBeTruthy();
  });

  it("is forgotten when another server is chosen", async () => {
    await show();
    await userEvent.click(button("Manual"));
    await act(async () => useServerStore.setState({ contextServerId: "b" }));
    expect(slider()).toBeNull();
    expect(post).not.toHaveBeenCalled();
  });

  it("still applies the other modes at once", async () => {
    fans.a = { mode: "manual", current_speed_pct: 40 };
    await show();
    expect(slider()?.value).toBe("40");
    await userEvent.click(button("BMC Auto"));
    expect(vi.mocked(post).mock.calls).toEqual([["/api/modules/fanpilot/a/mode", { mode: "auto" }]]);
  });
});

describe("fan groups", () => {
  const controls = [1, 2, 3].map((n) => ({ id: n - 1, fans: [`Fan ${n}`] }));
  const group = (name: string) => within(screen.getByRole("listitem", { name }));
  const fan = (n: number) => button(`Fan ${n}300${n} RPM`);
  const sent = () => vi.mocked(post).mock.calls;

  it("are not offered when the server only has one speed for every fan", async () => {
    layout.supported = false;
    await show();
    expect(screen.queryByRole("button", { name: "Groups" })).toBeNull();
    expect(button("Manual")).toBeTruthy();
  });

  it("need the fans to be detected, and show the progress", async () => {
    vi.useFakeTimers();
    await show();
    fireEvent.click(button("Groups"));
    expect(post).not.toHaveBeenCalled();
    expect(screen.queryByRole("button", { name: "Apply" })).toBeNull();

    await act(async () => fireEvent.click(button("Detect fans")));
    expect(sent()).toEqual([["/api/modules/fanpilot/a/fans/detect"]]);
    expect(button("BMC Auto").disabled).toBe(true);

    layout.detection.running = { phase: "test", command: 3, total: 3, fans: ["Fan 1", "Fan 2"], step_seconds: 10 };
    await act(async () => vi.advanceTimersByTimeAsync(1000));
    expect(screen.getByText(/Fans found: 2 of 3/)).toBeTruthy();
    expect(screen.getByText(/Trying command 3/)).toBeTruthy();
    expect(screen.getByRole("progressbar").getAttribute("aria-valuenow")).toBe("78");
    await act(async () => fireEvent.click(button("Stop")));
    expect(del).toHaveBeenCalledWith("/api/modules/fanpilot/a/fans/detect");

    layout = { ...layout, detection: { running: null, error: "stopped" } };
    await act(async () => vi.advanceTimersByTimeAsync(1000));
    expect(screen.getByRole("alert").textContent).toBe("Detection stopped.");
    expect(button("BMC Auto").disabled).toBe(false);
  });

  it("show a detection that was already running", async () => {
    layout.detection.running = { phase: "test", command: 2, total: 3, fans: ["Fan 1"], step_seconds: 10 };
    await show();
    expect(screen.getByText(/Fans found: 1 of 3/)).toBeTruthy();
    expect(chosen()).toBe(button("Groups"));
  });

  it("start as one group, are divided by selecting fans, and are sent by Apply", async () => {
    layout.controls = controls;
    await show();
    await userEvent.click(button("Groups"));
    expect(screen.getByText(/These fans follow the fastest group: Fan 4/)).toBeTruthy();
    expect(button("New group").disabled).toBe(true);

    await userEvent.click(fan(3));
    await userEvent.click(button("New group"));
    expect(group("Group 1").queryByText("Fan 3")).toBeNull();
    expect(group("Group 2").getByText("Fan 3")).toBeTruthy();
    expect(document.activeElement).toBe(screen.getByRole("listitem", { name: "Group 2" }));

    fireEvent.change(group("Group 1").getByRole("slider"), { target: { value: "30" } });
    await userEvent.selectOptions(group("Group 2").getByRole("combobox"), "Silent");
    fireEvent.change(group("Group 2").getByRole("textbox"), { target: { value: "Disks" } });
    fireEvent.change(group("Group 1").getByRole("textbox"), { target: { value: " " } });
    expect(post).not.toHaveBeenCalled();

    await userEvent.click(button("Apply"));
    expect(sent()).toEqual([
      ["/api/modules/fanpilot/a/mode", {
        mode: "groups",
        groups: [
          { name: "Group 1", controls: [0, 1], speed: 30, color: 0 },
          { name: "Disks", controls: [2], profile_id: 1, color: 1 },
        ],
      }],
    ]);
    expect(screen.queryByText("Changes not applied yet")).toBeNull();
    expect(screen.getByText("Group 1 30% · Disks 44%")).toBeTruthy();
    expect(group("Disks").getByText("44%")).toBeTruthy();
  });

  it("move fans between groups; an emptied group goes away, and Cancel undoes it all", async () => {
    layout.controls = controls;
    layout.groups = [
      { name: "CPU", controls: [0, 1], speed: 60 },
      { name: "Disks", controls: [2], speed: 25 },
    ];
    fans.a = {
      mode: "groups",
      current_speed_pct: 60,
      groups: [{ name: "CPU", speed_pct: 60 }, { name: "Disks", speed_pct: 25 }],
    };
    await show();
    expect(screen.queryByRole("button", { name: "Apply" })).toBeNull();
    await userEvent.click(fan(3));
    await userEvent.click(group("CPU").getByRole("button", { name: "Move here" }));
    expect(group("CPU").getByText("Fan 3")).toBeTruthy();
    expect(screen.queryByRole("listitem", { name: "Disks" })).toBeNull();
    await userEvent.click(button("Cancel"));
    expect(group("Disks").getByText("Fan 3")).toBeTruthy();
    expect(chosen()).toBe(button("Groups"));
    expect(post).not.toHaveBeenCalled();
  });

  it("offer only the profiles this server has the sensors for", async () => {
    layout.controls = controls;
    useSensorStore.setState({ readings: {} });
    await show();
    await userEvent.click(button("Groups"));
    const option = screen.getByRole("option", { name: /Silent/ }) as HTMLOptionElement;
    expect(option.disabled).toBe(true);
    expect(option.textContent).toContain("CPU Temp (not on this server)");
  });

  it("say when heat holds every fan at full speed", async () => {
    layout.controls = controls;
    layout.groups = [{ name: "All", controls: [0, 1, 2], speed: 20 }];
    fans.a = { mode: "groups", current_speed_pct: 100, groups: [{ name: "All", speed_pct: 100 }], hot: true };
    await show();
    expect(screen.getByText(/all fans are at 100%/)).toBeTruthy();
  });
});
