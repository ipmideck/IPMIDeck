import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

vi.mock("@/api/client", () => ({ get: vi.fn() }));

import { get } from "@/api/client";
import { VoltagesHeaderActions, VoltagesWidget } from "@/modules/sensors/widgets/VoltagesWidget";
import { useConnectionStore } from "@/stores/connection-store";
import { useRangeStore } from "@/stores/range-store";
import { useSensorStore } from "@/stores/sensor-store";

const reading = (type: string, value: number, status = "ok") => ({ value, unit: "", status, type });

beforeEach(() => {
  vi.clearAllMocks();
  useConnectionStore.setState({ wsStatus: "connected" });
  useSensorStore.setState({
    sparklines: {},
    readings: {
      s1: {
        "Voltage 1": reading("voltage", 230),
        "Current 1": reading("current", 0.4),
        "12V": reading("voltage", 12.1),
        Vcore: reading("voltage", 0.8, "warning"),
      },
    },
  });
});

afterEach(() => {
  cleanup();
  useRangeStore.setState({ range: "live" });
});

describe("Voltages", () => {
  it("lists every voltage, power supplies included and last", () => {
    const { container } = render(<VoltagesWidget serverId="s1" />);
    const rows = [...container.querySelectorAll("li")].map((li) => li.textContent);
    expect(rows).toHaveLength(3);
    expect(rows[0]).toContain("12.10");
    expect(rows[1]).toContain("0.80");
    expect(rows[1]).toMatch(/Warning|statusWarning/);
    expect(rows[2]).toMatch(/Voltage 1 · PSU 1.*230/);
  });

  it("shows the voltages of a server that reports only its power supplies", () => {
    useSensorStore.setState({
      readings: { s1: { "Voltage 1": reading("voltage", 230), "Current 1": reading("current", 0.4) } },
    });
    const { container } = render(<VoltagesWidget serverId="s1" />);
    expect(container.querySelectorAll("li")).toHaveLength(1);
  });

  it("switches from the list to the chart", async () => {
    const onViewChange = vi.fn();
    render(<VoltagesHeaderActions serverId="s1" onViewChange={onViewChange} />);
    await userEvent.setup().click(screen.getByRole("button", { name: /Show chart|showChart/ }));
    expect(onViewChange).toHaveBeenCalledWith("chart");
  });

  it("reads past values with the arrow keys", async () => {
    useRangeStore.setState({ range: "1h" });
    vi.mocked(get).mockImplementation((url: string) =>
      Promise.resolve({
        data: url.includes("=12V&")
          ? [
              { value: 11.5, timestamp: "2026-01-01 10:00:00" },
              { value: 11.9, timestamp: "2026-01-01 10:01:00" },
              { value: 12.0, timestamp: "2026-01-01 10:02:00" },
            ]
          : [],
      }),
    );
    render(<VoltagesWidget serverId="s1" view="chart" hiddenSensors={["Vcore", "Voltage 1"]} />);
    const chart = await screen.findByRole("group");
    // Now, not the last stored point.
    expect(chart.textContent).toContain("12.10 V");

    fireEvent.keyDown(chart, { key: "ArrowLeft" });
    expect(chart.textContent).toContain("11.90 V");
    fireEvent.keyDown(chart, { key: "ArrowLeft" });
    expect(chart.textContent).toContain("11.50 V");
    fireEvent.keyDown(chart, { key: "Escape" });
    expect(chart.textContent).toContain("12.10 V");
  });

  it("does not carry one server's live line over to another", async () => {
    vi.useFakeTimers();
    try {
      useSensorStore.setState((s) => ({
        readings: { ...s.readings, s2: { "12V": reading("voltage", 11.7) } },
      }));
      const { rerender, container } = render(<VoltagesWidget serverId="s1" view="chart" />);
      act(() => vi.advanceTimersByTime(7000));
      expect(container.querySelector("path")).not.toBeNull();
      rerender(<VoltagesWidget serverId="s2" view="chart" />);
      expect(container.querySelector("path")).toBeNull();
    } finally {
      vi.useRealTimers();
    }
    await waitFor(() => undefined);
  });
});
