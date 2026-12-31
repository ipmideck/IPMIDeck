import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, waitFor } from "@testing-library/react";

/**
 * What the 1h/24h/7d charts ask the server for.
 *
 * Sensor names contain spaces ("CPU Temp"). They used to be joined and split on a space, so the
 * chart asked for "CPU" and "Temp" and stayed empty for every such sensor.
 */

vi.mock("@/api/client", () => ({
  get: vi.fn(() => Promise.resolve({ data: [] })),
}));

import { get } from "@/api/client";
import { SensorChart } from "@/modules/sensors/widgets/SensorChart";
import { useRangeStore } from "@/stores/range-store";
import { useSensorStore } from "@/stores/sensor-store";

const reading = (type: string, value: number) => ({ value, unit: "", status: "ok", type });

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
  useSensorStore.setState({
    readings: {
      s1: {
        "CPU1 Temp": reading("temperature", 41),
        "Inlet Temp": reading("temperature", 24),
        "Fan1A RPM": reading("fan", 4200),
      },
    },
  });
  useRangeStore.setState({ range: "1h" });
});

afterEach(() => {
  cleanup();
  useRangeStore.setState({ range: "live" });
  vi.unstubAllGlobals();
});

describe("SensorChart history", () => {
  it("asks for each sensor by its whole name, spaces included", async () => {
    render(<SensorChart serverId="s1" chartType="temperature" />);
    await waitFor(() => expect(get).toHaveBeenCalledTimes(2));
    const asked = vi
      .mocked(get)
      .mock.calls.map(([url]) => new URL(url, "http://localhost").searchParams.get("sensor_name"));
    expect(asked).toEqual(["CPU1 Temp", "Inlet Temp"]);
  });
});
