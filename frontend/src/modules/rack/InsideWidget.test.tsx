import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, useLocation } from "react-router-dom";

vi.mock("@/api/client", () => ({ get: vi.fn(), put: vi.fn(() => Promise.resolve({})) }));
// No 3D here, as in a browser with it turned off.
vi.mock("@/modules/rack/drawInside", () => ({ drawInside: vi.fn(() => Promise.reject(new Error("no 3D"))) }));

import { get } from "@/api/client";
import { airColor, airSpeed } from "@/modules/rack/InsideAir";
import { freeAtTheBack, placesIn, staggered, type InsideView } from "@/modules/rack/insidePlaces";
import index from "@/modules/rack/insides/index.json";
import { InsideHeaderActions } from "@/modules/rack/InsideHeaderActions";
import type { InsidePlaces, Place } from "@/modules/rack/insidePicture";
import InsideWidget from "@/modules/rack/InsideWidget";
import { useConnectionStore } from "@/stores/connection-store";
import { usePowerStore } from "@/stores/power-store";
import { useRackModelsStore } from "@/stores/rack-models-store";
import { useSensorStore } from "@/stores/sensor-store";
import { useServerStore, type Server } from "@/stores/server-store";

const reading = (type: string, value: number, status = "ok", unit = "C") => ({ value, unit, status, type });
const product: Record<string, string> = { a: "PowerEdge R720", b: "Some Server 9000" };

function Address() {
  const { pathname, search } = useLocation();
  return <code>{pathname + search}</code>;
}

async function show(serverId: string, readings: Record<string, unknown>, power = "on", view?: InsideView) {
  useSensorStore.setState({ readings: { [serverId]: readings } } as never);
  usePowerStore.setState({ statusByServer: { [serverId]: { status: power } } } as never);
  const page = render(
    <MemoryRouter>
      <InsideWidget serverId={serverId} view={view} />
      <Address />
    </MemoryRouter>
  );
  await act(async () => {});
  return page;
}
const part = (name: string) => screen.getByTitle(name);

beforeEach(() => {
  useConnectionStore.setState({ wsStatus: "connected" });
  useRackModelsStore.setState({ chosen: {}, hydrated: true });
  useServerStore.setState({
    servers: [
      { id: "a", name: "Attic", host: "192.0.2.10", vendor: "dell", is_online: true },
      { id: "b", name: "Cellar", host: "192.0.2.11", vendor: "generic", is_online: true },
    ] as unknown as Server[],
    contextServerId: "a",
  });
  vi.mocked(get).mockImplementation(async (url: string) => {
    const id = /fru\/([^/?]+)/.exec(url)?.[1];
    return id ? { sections: { Product: [{ field: "Product Name", value: product[id] }] } } : {};
  });
});
afterEach(() => {
  cleanup();
  useServerStore.setState({ servers: [], contextServerId: null });
});

describe("Inside the server", () => {
  it("puts every reading on its part, in the colour of its state, and nothing else when all is well", async () => {
    const { container } = await show("a", {
      "CPU1 Temp": reading("temperature", 41),
      "CPU2 Temp": reading("temperature", 44),
      "Inlet Temp": reading("temperature", 22),
      "Exhaust Temp": reading("temperature", 33),
      "Fan1 RPM": reading("fan", 3480, "ok", "RPM"),
    });
    expect(part("CPU 1")).toHaveTextContent("41 °C");
    expect(part("CPU 1")).toHaveAttribute("data-state", "ok");
    expect(part("CPU 2")).toHaveTextContent("44 °C");
    expect(part("Fan 1")).toHaveTextContent("3480");
    expect(screen.queryByTitle("Fan 2")).toBeNull();
    expect(part("Intake air")).toHaveTextContent("22 °C");
    expect(part("Exhaust air")).toHaveTextContent("33 °C");
    expect(container.querySelectorAll("[data-air]")).toHaveLength(2);
    // The state is only for screen readers: the picture says it already.
    expect(screen.getAllByText("Online")).toEqual([screen.getByRole("status")]);
    expect(document.querySelector(".animate-alert")).toBeNull();
  });

  it("blinks on the part out of range, with no line above to say it twice", async () => {
    await show("a", {
      "CPU1 Temp": reading("temperature", 41),
      "CPU2 Temp": reading("temperature", 97, "critical"),
    });
    expect(part("CPU 2").querySelector(".animate-alert")).not.toBeNull();
    expect(part("CPU 2")).toHaveTextContent("97 °C");
    expect(part("CPU 1").querySelector(".animate-alert")).toBeNull();
    // Without the value: it would be read out again at every reading.
    expect(screen.getByRole("status")).toHaveTextContent(/^Online\. Critical: CPU2 Temp$/);
    expect(screen.queryByText(/CPU2 Temp 97/)).toBeNull();
  });

  it("names above what has no place on the picture", async () => {
    await show("a", { "CPU1 Temp": reading("temperature", 41), "12V": reading("voltage", 9, "critical", "V") });
    expect(screen.getByText(/12V 9 V/)).toBeInTheDocument();
  });

  it("shows the rotor of a fan that is not well, not the other one", async () => {
    await show("a", { "Fan1A RPM": reading("fan", 3480, "ok", "RPM"), "Fan1B RPM": reading("fan", 0, "critical", "RPM") });
    expect(part("Fan 1")).toHaveAttribute("data-state", "critical");
    expect(part("Fan 1")).not.toHaveTextContent("3480");
  });

  it("puts the reading of the second power supply on the second one when the first is dead", async () => {
    await show("a", { "Voltage 2": reading("voltage", 230, "ok", "V"), "Current 2": reading("current", 1, "ok", "A") });
    expect(part("Power supply 2")).toHaveTextContent("230 V");
    expect(screen.queryByTitle("Power supply 1")).toBeNull();
  });

  it("goes grey and still with the server off, and says so even with something out of range", async () => {
    const { container } = await show(
      "a", { "Inlet Temp": reading("temperature", 21), "12V": reading("voltage", 9, "critical", "V") }, "off"
    );
    expect(container.querySelector("img")).toHaveClass("grayscale");
    expect(container.querySelector("[data-air]")).toBeNull();
    expect(screen.getByText("Offline")).toBeInTheDocument();
    expect(screen.getByText(/12V 9 V/)).toBeInTheDocument();
  });

  it("stands up, and its button lays it down again", async () => {
    const { container } = await show("a", { "CPU1 Temp": reading("temperature", 41) }, "on", "vertical");
    expect(container.querySelector("[data-view=vertical] img")!.parentElement).toHaveClass("-rotate-90");
    cleanup();
    const onViewChange = vi.fn();
    render(<MemoryRouter><InsideHeaderActions serverId="a" view="vertical" onViewChange={onViewChange} /></MemoryRouter>);
    await userEvent.click(screen.getByRole("button", { name: "Show lying flat" }));
    expect(onViewChange).toHaveBeenCalledWith("horizontal");
  });

  it("opens that server in the rack", async () => {
    const { container } = await show("a", { "CPU1 Temp": reading("temperature", 41) });
    await userEvent.click(container.querySelector("img")!);
    expect(screen.getByText("/servers?view=rack&server=a")).toBeInTheDocument();
  });

  it("still shows the state of a server that cannot be drawn", async () => {
    const { container } = await show("b", { "CPU Temp": reading("temperature", 88, "warning") });
    expect(container.querySelector("img")).toBeNull();
    expect(await screen.findByText(/3D/)).toBeInTheDocument();
    expect(screen.getByText(/CPU Temp 88 °C/)).toBeInTheDocument();
  });
});

describe("the air", () => {
  const at = (value: number, status = "ok") => airColor({ value, unit: "C", status, type: "temperature" });

  it("goes from blue to red, and is never cooler to the eye than the server says", () => {
    expect(at(10)).toBe("rgb(74, 158, 255)");
    expect(at(90)).toBe("rgb(239, 68, 68)");
    expect(at(30, "critical")).toBe(at(90));
    expect(airColor(undefined)).toBe(at(10));
    // The warning is for the cold.
    expect(at(5, "warning")).toBe(at(5));
  });

  it("moves as fast as the fans turn, and not at all with them", () => {
    expect(airSpeed([{ value: 3000 }, { value: 4000 }])).toBe(1);
    expect(airSpeed([{ value: 7000 }])).toBe(2);
    expect(airSpeed([{ value: 0 }, { value: 0 }])).toBe(0);
    expect(airSpeed([])).toBe(1);
  });
});

describe("the places on the picture", () => {
  const drawn = index as unknown as Record<string, InsidePlaces>;
  const all = Object.entries(drawn);
  const right = ([left, , width]: Place) => left + width;

  it("turn with the server: the front goes from the left to the bottom", () => {
    const { places, ratio } = drawn["poweredge-r720"];
    const lying = placesIn(places, ratio, "horizontal");
    const standing = placesIn(places, ratio, "vertical");
    expect(lying["fan-1"][0]).toBeLessThan(lying["psu-1"][0]);
    expect(standing["fan-1"][1]).toBeGreaterThan(standing["psu-1"][1]);
    expect(standing["fan-1"][0]).toBeCloseTo(lying["fan-1"][1]);
  });

  it.each(all)("give each power supply of %s its own", (_, { places, ratio }) => {
    const { "psu-1": a, "psu-2": b } = placesIn(places, ratio, "horizontal");
    if (!b) return;
    const apart = right(a) <= b[0] + 0.01 || right(b) <= a[0] + 0.01 || a[1] + a[3] <= b[1] + 0.5 || b[1] + b[3] <= a[1] + 0.5;
    expect(apart).toBe(true);
  });

  it("put the readings of fans too close to each other one up and one down, only standing", () => {
    const { places, ratio } = drawn["poweredge-r630"];
    const sides = staggered(placesIn(places, ratio, "vertical"), "vertical");
    expect(Object.values(sides)).toHaveLength(7);
    expect(Math.abs(Object.values(sides).reduce<number>((sum, side) => sum + side, 0))).toBe(1);
    expect(staggered(placesIn(places, ratio, "horizontal"), "horizontal")).toEqual({});
  });

  it("leave the exhaust reading where the back has no parts", () => {
    const free = (id: string) => freeAtTheBack(placesIn(drawn[id].places, drawn[id].ratio, "horizontal"), "horizontal");
    expect(free("poweredge-r720")).toBeGreaterThan(42);
    expect(free("poweredge-r770")).toBeGreaterThan(20);
    expect(free("poweredge-r770")).toBeLessThan(78);
  });
});
