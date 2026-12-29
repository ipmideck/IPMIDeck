import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";

vi.mock("@/api/client", () => ({
  get: vi.fn(),
  put: vi.fn(() => Promise.resolve({})),
  post: vi.fn(() => Promise.resolve({})),
  del: vi.fn(() => Promise.resolve({ layout: [] })),
}));

import { del, get, post, put } from "@/api/client";
import { WidgetCatalog } from "@/components/dashboard/WidgetCatalog";
import { WIDGET_GROUPS, WIDGET_MAP } from "@/modules/registry";
import { useConnectionStore } from "@/stores/connection-store";
import { useLayoutStore } from "@/stores/layout-store";
import { usePowerStore } from "@/stores/power-store";
import { useSensorStore } from "@/stores/sensor-store";
import { useServerStore, type Server } from "@/stores/server-store";

const reading = (value: number) => ({ value, unit: "C", status: "ok", type: "temperature" });
const widget = (widget_id: string, module_id: string, default_w = 2, default_h = 2) => ({
  widget_id, module_id, default_w, default_h,
});
const onClose = vi.fn();
const onDrag = vi.fn();

async function show() {
  render(
    <MemoryRouter>
      <WidgetCatalog onClose={onClose} onDrag={onDrag} />
    </MemoryRouter>
  );
  await screen.findAllByRole("list");
}
const offers = () => screen.getAllByRole("button", { name: /^Add: / });
const group = (name: string) => userEvent.click(screen.getByRole("button", { name }));
const onScreen = (phone: boolean) =>
  vi.stubGlobal("matchMedia", (query: string) => ({
    matches: phone && query.includes("max-width"), addEventListener() {}, removeEventListener() {},
  }));

beforeEach(() => {
  vi.clearAllMocks();
  onScreen(false);
  vi.mocked(get).mockImplementation(async (url: string) =>
    url === "/api/dashboard/widgets"
      ? {
          widgets: [
            widget("sensors-metric", "sensors", 1, 1),
            widget("power-controls", "power"),
            widget("power-status", "power", 1, 1),
            widget("not-made-yet", "sensors"),
          ],
        }
      : {}
  );
  useConnectionStore.setState({ wsStatus: "connected" });
  useServerStore.setState({
    servers: [{ id: "a", name: "Attic", is_online: true }, { id: "b", name: "Cellar", is_online: true }] as unknown as Server[],
    contextServerId: "a",
  });
  usePowerStore.setState({ statusByServer: { a: { status: "on" }, b: { status: "on" } } } as never);
  useSensorStore.setState({ readings: { a: { "CPU Temp": reading(41) }, b: { "CPU Temp": reading(63) } } } as never);
  useLayoutStore.setState({
    layout: [{ i: "old", widget_id: "power-status", module_id: "power", x: 0, y: 3, w: 1, h: 2 }],
  });
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  useServerStore.setState({ servers: [], contextServerId: null });
});

describe("Add widget", () => {
  it("has a place for every widget there is", () => {
    const offered = WIDGET_GROUPS.flatMap((g) => g.offers.map(({ id }) => id));
    expect(new Set(offered)).toEqual(new Set(Object.keys(WIDGET_MAP)));
  });

  it("shows one group at a time, with the data of the server, and only the groups with something in", async () => {
    await show();
    expect(screen.getAllByRole("button", { pressed: false }).map((b) => b.textContent)).toEqual(["Power"]);
    expect(offers()).toHaveLength(1);
    expect(screen.getByText("41", { exact: false })).toBeInTheDocument();
    await group("Power");
    // Two views of the power controls and the power state; what this page cannot draw stays out.
    expect(offers()).toHaveLength(3);
  });

  it("puts the one clicked in the first free place, with its view, and stays open", async () => {
    await show();
    await group("Power");
    await userEvent.click(offers().find((b) => /rolling/.test(b.getAttribute("aria-label")!))!);
    const { layout } = useLayoutStore.getState();
    expect(layout).toHaveLength(2);
    expect(layout[1]).toMatchObject({
      widget_id: "power-controls", module_id: "power", server_id: "a", x: 0, y: 0, w: 2, h: 2, config: { view: "chart" },
    });
    expect(put).toHaveBeenCalledWith("/api/dashboard/layout", { layout });
    expect(screen.getByRole("status")).toHaveTextContent("Widget added: Power Control");
    expect(onClose).not.toHaveBeenCalled();
  });

  it("hands a dragged one to the dashboard and says when the drag is over", async () => {
    await show();
    const card = offers()[0].closest("li")!;
    fireEvent.dragStart(card, { dataTransfer: { setData() {} } });
    expect(onDrag).toHaveBeenLastCalledWith(
      expect.objectContaining({ widget: expect.objectContaining({ widget_id: "sensors-metric", server_id: "a", w: 1, h: 1 }) })
    );
    fireEvent.dragEnd(card);
    expect(onDrag).toHaveBeenLastCalledWith(null);
    expect(useLayoutStore.getState().layout).toHaveLength(1);
  });

  it("previews and adds for the server chosen above", async () => {
    await show();
    await userEvent.selectOptions(screen.getByLabelText("Server"), "Cellar");
    expect(screen.getByText("63", { exact: false })).toBeInTheDocument();
    await userEvent.click(offers()[0]);
    expect(useLayoutStore.getState().layout[1].server_id).toBe("b");
  });

  it("never lets a preview turn a server off", async () => {
    await show();
    await group("Power");
    const buttons = within(screen.getByRole("list")).getAllByRole("button", { hidden: true });
    const inside = buttons.filter((button) => !offers().includes(button));
    expect(inside.length).toBeGreaterThan(0);
    for (const button of inside) expect(button.closest("[inert]")).toHaveClass("pointer-events-none");
    expect(post).not.toHaveBeenCalled();
  });

  it("adds nothing while IPMIDeck does not answer", async () => {
    useConnectionStore.setState({ wsStatus: "disconnected" });
    await show();
    for (const button of offers()) {
      expect(button).toBeDisabled();
      const card = button.closest("li")!;
      expect(card).toHaveAttribute("draggable", "false");
      fireEvent.click(card);
    }
    expect(useLayoutStore.getState().layout).toHaveLength(1);
  });

  it("asks before it puts the first layout back", async () => {
    await show();
    await userEvent.click(screen.getByRole("button", { name: "Reset layout" }));
    expect(del).not.toHaveBeenCalled();
    await userEvent.click(within(screen.getByRole("alert")).getByRole("button", { name: "Reset" }));
    expect(del).toHaveBeenCalledWith("/api/dashboard/layout");
    expect(onClose).toHaveBeenCalled();
  });

  it("closes with Escape", async () => {
    await show();
    await userEvent.keyboard("{Escape}");
    expect(onClose).toHaveBeenCalled();
  });

  it("is a window with every group on a phone, and closes after a tap", async () => {
    onScreen(true);
    await show();
    expect(screen.getByRole("dialog")).toBeInTheDocument();
    expect(screen.getAllByRole("heading", { level: 3 }).map((h) => h.textContent)).toEqual(["Temperature", "Power"]);
    expect(offers()).toHaveLength(4);
    expect(offers()[0].closest("li")).toHaveAttribute("draggable", "false");
    await userEvent.click(offers()[0]);
    expect(useLayoutStore.getState().layout).toHaveLength(2);
    expect(onClose).toHaveBeenCalled();
  });
});
