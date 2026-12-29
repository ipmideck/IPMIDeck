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
  localStorage.clear();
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
        "CPU1 Temp": reading("temperature", 62),
        "CPU2 Temp": reading("temperature", 51),
        "Exhaust Temp": reading("temperature", 70),
        "Fan 3": reading("fan", 0, "critical", "RPM"),
        Power: reading("power", 171.4, "ok", "W"),
      },
      b: { "Inlet Temp": reading("temperature", 21), "CPU1 Temp": reading("temperature", 40) },
    },
  });
});

afterEach(() => {
  cleanup();
  useServerStore.setState({ servers: [], contextServerId: null });
});

describe("All servers", () => {
  const cells = (r: HTMLTableRowElement) => [...r.cells].slice(-3).map((c) => c.textContent);
  const total = () => document.querySelector("tfoot tr") as HTMLTableRowElement;
  const names = () => [...document.querySelectorAll("tbody tr")].map((r) => r.querySelector("button")!.textContent);
  const heading = (name: RegExp) => screen.getByRole("button", { name });

  it("shows how hot the processors are, the draw and any sensor out of range", () => {
    render(<ServersWidget />);
    expect(cells(row("Rack A"))).toEqual(["62 °C", "57 °C", "171 W"]);
    expect(cells(row("Rack B"))).toEqual(["40 °C", "40 °C", "—"]);
    expect(screen.getByRole("img", { name: /Fan 3/ })).toBeTruthy();
  });

  it("puts the hottest, the average of every processor and the total draw in the last row", () => {
    render(<ServersWidget />);
    expect(cells(total())).toEqual(["62 °C", "51 °C", "171 W"]);
    act(() => useServerStore.setState((s) => ({ servers: s.servers.slice(0, 1) })));
    expect(total()).toBeNull(); // with one server it would only repeat its row
  });

  it("sorts by a column one way, the other way and then not at all, and remembers it", async () => {
    const user = userEvent.setup();
    const { unmount } = render(<ServersWidget />);
    await user.click(heading(/^CPU max/));
    expect(names()).toEqual(["Rack A", "Rack B"]);
    await user.click(heading(/^CPU max/));
    expect(names()).toEqual(["Rack B", "Rack A"]);
    expect(heading(/^CPU max/).closest("th")).toHaveAttribute("aria-sort", "ascending");
    unmount();
    render(<ServersWidget />);
    expect(names()).toEqual(["Rack B", "Rack A"]);
    await user.click(heading(/^CPU max/));
    expect(names()).toEqual(["Rack A", "Rack B"]);
    expect(document.querySelector("[aria-sort]")).toBeNull();
    // A server that does not measure it stays last either way.
    await user.click(heading(/^Power/));
    expect(names()).toEqual(["Rack A", "Rack B"]);
    await user.click(heading(/^Power/));
    expect(names()).toEqual(["Rack A", "Rack B"]);
    await user.click(heading(/^Server/));
    await user.click(heading(/^Server/));
    expect(names()).toEqual(["Rack B", "Rack A"]);
  });

  it("drops the old readings of a server that stops answering", () => {
    render(<ServersWidget />);
    act(() => useServerStore.getState().updateServerStatus("a", false));
    expect(row("Rack A").textContent).not.toContain("62 °C");
    expect(row("Rack A").textContent).toMatch(/Not answering|serverNotAnswering/);
  });

  it("adds up the draw of the servers that report it, and says how many they are", () => {
    render(<ServersWidget />);
    expect(cells(total())[2]).toBe("171 W");
    expect(total().textContent).toMatch(/1 of 2|servers\.someOf/);
    act(() =>
      useSensorStore.setState((s) => ({
        readings: { ...s.readings, b: { Power: reading("power", 100, "ok", "W") } },
      }))
    );
    expect(cells(total())[2]).toBe("271 W");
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
