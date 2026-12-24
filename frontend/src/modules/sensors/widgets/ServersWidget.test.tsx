import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

vi.mock("@/api/client", () => ({ get: vi.fn(), put: vi.fn(() => Promise.resolve({})) }));

import { put } from "@/api/client";
import { ServersWidget } from "@/modules/sensors/widgets/ServersWidget";
import { useConnectionStore } from "@/stores/connection-store";
import { usePowerStore } from "@/stores/power-store";
import { useSensorStore } from "@/stores/sensor-store";
import { useServerStore, type Server } from "@/stores/server-store";

const reading = (type: string, value: number, status = "ok", unit = "C") => ({ value, unit, status, type });
const server = (id: string, name: string) => ({ id, name, is_online: true }) as unknown as Server;
const row = (name: string) => screen.getByText(name).closest("tr") as HTMLTableRowElement;

beforeEach(() => {
  vi.clearAllMocks();
  useConnectionStore.setState({ wsStatus: "connected" });
  useServerStore.setState({
    servers: [server("a", "Rack A"), server("b", "Rack B")],
    contextServerId: "a",
  });
  usePowerStore.setState({ statusByServer: { a: { status: "on" }, b: { status: "off" } } });
  useSensorStore.setState({
    readings: {
      a: {
        "Inlet Temp": reading("temperature", 24),
        "CPU Temp": reading("temperature", 61.5),
        "Fan 3": reading("fan", 0, "critical", "RPM"),
        Power: reading("power", 171.4, "ok", "W"),
      },
      b: { "Inlet Temp": reading("temperature", 21) },
    },
  });
});

afterEach(() => {
  cleanup();
  useServerStore.setState({ servers: [], contextServerId: null });
});

describe("All servers", () => {
  it("shows the highest temperature, the draw and any sensor out of range", () => {
    render(<ServersWidget />);
    expect(row("Rack A").textContent).toContain("61.5 °C");
    expect(row("Rack A").textContent).toContain("171 W");
    expect(screen.getByRole("img", { name: /Fan 3/ })).toBeTruthy();
    expect(row("Rack B").textContent).toContain("21.0 °C");
  });

  it("drops the old readings of a server that stops answering", () => {
    render(<ServersWidget />);
    act(() => useServerStore.getState().updateServerStatus("a", false));
    expect(row("Rack A").textContent).not.toContain("61.5");
    expect(row("Rack A").textContent).toMatch(/Not answering|serverNotAnswering/);
  });

  it("adds up the draw of the servers that report it, and says how many they are", () => {
    render(<ServersWidget />);
    const total = () => screen.getByText(/^(Total power|servers\.totalPower)/, { selector: "dt" });
    expect(total().nextElementSibling?.textContent).toBe("171 W");
    expect(total().textContent).toMatch(/1 of 2|servers\.someOf/);
    act(() =>
      useSensorStore.setState((s) => ({
        readings: { ...s.readings, b: { Power: reading("power", 100, "ok", "W") } },
      }))
    );
    expect(total().nextElementSibling?.textContent).toBe("271 W");
    expect(total().textContent).not.toMatch(/of 2|servers\.someOf/);
  });

  it("makes the chosen server the current one, asking the server once", async () => {
    render(<ServersWidget />);
    await userEvent.setup().click(screen.getByRole("button", { name: /Rack B/ }));
    expect(useServerStore.getState().contextServerId).toBe("b");
    expect(put).toHaveBeenCalledTimes(1);
  });
});

it("keeps the same list when a server's state has not changed", () => {
  const before = useServerStore.getState().servers;
  useServerStore.getState().updateServerStatus("a", true);
  expect(useServerStore.getState().servers).toBe(before);
});
