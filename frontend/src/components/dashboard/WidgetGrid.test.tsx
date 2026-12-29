import { Profiler } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, createEvent, fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";

vi.mock("@/api/client", () => ({
  get: vi.fn(() => Promise.resolve({})),
  put: vi.fn(() => Promise.resolve({})),
}));

import { put } from "@/api/client";
import { columnOf, freePlace, GAP, placeAt, resizeAt, ROW, withoutGaps } from "@/components/dashboard/gridPlaces";
import { WidgetGrid, type DraggedWidget } from "@/components/dashboard/WidgetGrid";
import { useEditModeStore } from "@/stores/edit-mode-store";
import { useLayoutStore, type WidgetLayout } from "@/stores/layout-store";
import { useServerStore, type Server } from "@/stores/server-store";

const tile = (i: string, x: number, y: number, w: number, h: number): WidgetLayout => ({
  i, x, y, w, h, widget_id: "power-status", module_id: "power",
});
const places = (layout: WidgetLayout[]) => Object.fromEntries(layout.map(({ i, x, y }) => [i, [x, y]]));

describe("the place of a new widget", () => {
  const two = [tile("a", 0, 0, 3, 2), tile("b", 3, 0, 3, 1)];

  it("is where it was put, and the others make room", () => {
    expect(places(placeAt(two, tile("new", 3, 0, 3, 2)))).toEqual({ a: [0, 0], b: [3, 2], new: [3, 0] });
  });

  it("goes up until it touches something, as every widget does", () => {
    expect(places(placeAt(two, tile("new", 0, 9, 2, 1)))).toEqual({ a: [0, 0], b: [3, 0], new: [0, 2] });
  });

  it("keeps what the others are", () => {
    const [a] = placeAt([{ ...two[0], server_id: "s", config: { view: "chart" } }], tile("new", 0, 0, 1, 1));
    expect(a).toMatchObject({ server_id: "s", config: { view: "chart" }, w: 3, h: 2 });
  });

  it("is the first hole it fits in when it was only clicked, or the end", () => {
    expect(freePlace(two, { w: 3, h: 1 })).toEqual({ x: 3, y: 1 });
    expect(freePlace(two, { w: 4, h: 1 })).toEqual({ x: 0, y: 2 });
    expect(freePlace([], { w: 6, h: 3 })).toEqual({ x: 0, y: 0 });
  });
});

describe("a widget of another size", () => {
  const three = [tile("a", 0, 0, 1, 1), tile("b", 1, 0, 2, 5), tile("c", 2, 5, 4, 2)];

  it("stays where it was, and the others make room", () => {
    expect(places(resizeAt(three, "b", { w: 4, h: 4 }))).toEqual({ a: [0, 0], b: [1, 0], c: [2, 4] });
  });

  it("moves to the left only as much as it needs to fit", () => {
    const next = resizeAt([tile("a", 0, 0, 2, 1), tile("b", 4, 0, 2, 5)], "b", { w: 4, h: 4 });
    expect(places(next)).toEqual({ a: [0, 0], b: [2, 0] });
    expect(next[1]).toMatchObject({ w: 4, h: 4 });
  });

  it("leaves no hole when it is gone", () => {
    expect(places(withoutGaps([three[0], three[2]]))).toEqual({ a: [0, 0], c: [2, 0] });
  });
});

describe("the dashboard as the page changes width", () => {
  let resize: (width: number) => void;
  let draws = 0;
  const three = [tile("a", 0, 0, 2, 1), { ...tile("in", 0, 1, 4, 4), widget_id: "sensors-inside" }, tile("b", 4, 0, 2, 2)];

  beforeEach(() => {
    vi.clearAllMocks();
    vi.stubGlobal("matchMedia", () => ({ matches: false, addEventListener() {}, removeEventListener() {} }));
    vi.stubGlobal("ResizeObserver", class {
      constructor(report: (entries: object[]) => void) {
        resize = (width) => report([{ contentRect: { width } }]);
      }
      observe() {}
      disconnect() {}
    });
    useServerStore.setState({ servers: [{ id: "s", name: "Attic" }] as unknown as Server[], contextServerId: "s" });
    useEditModeStore.setState({ editMode: true });
    useLayoutStore.setState({ layout: three });
    draws = 0;
  });
  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
    useEditModeStore.setState({ editMode: false });
    useServerStore.setState({ servers: [], contextServerId: null });
  });

  const show = () =>
    render(
      <MemoryRouter>
        <Profiler id="grid" onRender={() => void draws++}>
          <WidgetGrid />
        </Profiler>
      </MemoryRouter>
    ).container;
  const wait = (ms: number) => act(() => new Promise((done) => setTimeout(done, ms)));
  const widths = (container: HTMLElement) =>
    [...container.querySelectorAll<HTMLElement>(".react-grid-item")].map((e) => Math.round(parseFloat(e.style.width)));
  /** Takes the first widget by its title bar and moves it to the right. */
  async function drag(container: HTMLElement) {
    const item = container.querySelector<HTMLElement>(".react-grid-item")!;
    Object.defineProperty(item, "offsetParent", { value: item.parentElement, configurable: true });
    const mouse = (target: EventTarget, type: string, clientX: number) =>
      act(() => void target.dispatchEvent(new MouseEvent(type, { bubbles: true, cancelable: true, clientX, clientY: 10 })));
    mouse(item.querySelector(".widget-drag-handle")!, "mousedown", 10);
    mouse(document, "mousemove", 30);
    mouse(document, "mousemove", 400);
    await wait(10);
    mouse(document, "mouseup", 400);
    await wait(10);
  }

  it.each([[548, 908], [340, 800], [600, 1100]])("settles when it goes from %i to %i at once", async (from, to) => {
    const container = show();
    act(() => resize(from));
    await wait(30);
    expect(widths(container)).toEqual([from, from, from]);
    draws = 0;
    act(() => resize(to));
    await wait(100);
    expect(draws).toBeLessThan(10);
    const column = columnOf(to);
    expect(widths(container)).toEqual([2, 4, 2].map((w) => Math.round(w * column + (w - 1) * GAP)));
    expect(put).not.toHaveBeenCalled();
  });

  it("moves a widget by hand where there are columns, also at the very first width that has them", async () => {
    const container = show();
    act(() => resize(768));
    await wait(30);
    await drag(container);
    expect(put).toHaveBeenCalledTimes(1);
    expect(useLayoutStore.getState().layout.map(({ i, w, h }) => [i, w, h])).toEqual([["a", 2, 1], ["in", 4, 4], ["b", 2, 2]]);
    expect(useLayoutStore.getState().layout[0].x).toBeGreaterThan(0);
  });

  it("moves nothing where they are one under the other", async () => {
    const container = show();
    act(() => resize(700));
    await wait(30);
    await drag(container);
    expect(put).not.toHaveBeenCalled();
    expect(useLayoutStore.getState().layout).toEqual(three);
  });

  it("leaves the buttons of the title bar to the finger", () => {
    const container = show();
    const touch = (target: Element) => {
      const event = createEvent.touchStart(target, { touches: [{ clientX: 5, clientY: 5 }], targetTouches: [{ clientX: 5, clientY: 5 }] });
      fireEvent(target, event);
      return event.defaultPrevented;
    };
    expect(touch(container.querySelector(".widget-drag-handle")!)).toBe(true);
    expect(touch(screen.getAllByRole("button", { name: /^Remove/ })[0])).toBe(false);
  });
});

describe("a widget dragged over the dashboard", () => {
  const dragged: DraggedWidget = { widget: tile("new", 0, 0, 3, 2), held: { x: 0, y: 0 } };
  const onDropped = vi.fn();
  const saved = [tile("a", 0, 0, 3, 2), tile("b", 3, 0, 3, 2)];

  function show(widget: DraggedWidget | null) {
    const page = (
      <MemoryRouter>
        <WidgetGrid adding dragged={widget} onDropped={onDropped} />
      </MemoryRouter>
    );
    const { container } = render(page);
    return container.firstElementChild as HTMLElement;
  }
  /** jsdom drag events have no pointer position of their own. */
  function over(grid: HTMLElement, clientX: number, clientY: number, type: "dragEnter" | "dragOver" = "dragOver") {
    const event = createEvent[type](grid, { dataTransfer: {} });
    Object.defineProperties(event, { clientX: { value: clientX }, clientY: { value: clientY } });
    fireEvent(grid, event);
    return event;
  }

  beforeEach(() => {
    vi.clearAllMocks();
    vi.stubGlobal("matchMedia", () => ({ matches: false, addEventListener() {}, removeEventListener() {} }));
    vi.stubGlobal("ResizeObserver", class { observe() {} disconnect() {} });
    useServerStore.setState({ servers: [{ id: "s", name: "Attic" }] as unknown as Server[], contextServerId: "s" });
    useLayoutStore.setState({ layout: saved });
  });
  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
    useServerStore.setState({ servers: [], contextServerId: null });
  });

  // The grid is 1000 wide until it is measured.
  const thirdColumn = 3 * (columnOf(1000) + GAP);

  it("lands in the cell under the pointer and is saved once", () => {
    const grid = show(dragged);
    expect(over(grid, thirdColumn + 20, 10, "dragEnter").defaultPrevented).toBe(true);
    expect(useLayoutStore.getState().layout).toEqual(saved);
    fireEvent.drop(grid);
    const { layout } = useLayoutStore.getState();
    expect(places(layout)).toEqual({ a: [0, 0], new: [3, 0], b: [3, 2] });
    expect(put).toHaveBeenCalledTimes(1);
    expect(put).toHaveBeenCalledWith("/api/dashboard/layout", { layout });
    expect(onDropped).toHaveBeenCalled();
  });

  it("stays inside the columns however far to the right it is held", () => {
    const grid = show(dragged);
    over(grid, 5000, ROW * 9);
    fireEvent.drop(grid);
    expect(places(useLayoutStore.getState().layout).new).toEqual([3, 2]);
  });

  it("leaves nothing behind when it goes away again", () => {
    const grid = show(dragged);
    over(grid, 0, 0);
    fireEvent.dragLeave(grid);
    expect(useLayoutStore.getState().layout).toEqual(saved);
    expect(put).not.toHaveBeenCalled();
  });

  it("takes nothing that is not a widget", () => {
    const grid = show(null);
    expect(over(grid, 0, 0).defaultPrevented).toBe(false);
    fireEvent.drop(grid);
    expect(useLayoutStore.getState().layout).toEqual(saved);
    expect(put).not.toHaveBeenCalled();
  });

  it("stays while the pointer goes from one widget to the next, also where the browser does not say to which", () => {
    const grid = show(dragged);
    grid.getBoundingClientRect = () => ({ left: 0, top: 0, right: 1000, bottom: 800 }) as DOMRect;
    const leave = (x: number) => {
      const event = createEvent.dragLeave(grid, { dataTransfer: {} });
      Object.defineProperties(event, { clientX: { value: x }, clientY: { value: 100 }, relatedTarget: { value: null } });
      fireEvent(grid, event);
      return grid.querySelectorAll(".border-dashed.border-primary").length;
    };
    over(grid, thirdColumn + 20, 10);
    expect(leave(400)).toBe(1);
    expect(leave(1200)).toBe(0);
  });

  it("is not saved with the others when one of them changes on the way", () => {
    const grid = show(dragged);
    over(grid, thirdColumn + 20, 10);
    act(() => useEditModeStore.setState({ editMode: true }));
    fireEvent.click(screen.getAllByRole("button", { name: /^Remove/ })[0]);
    expect(vi.mocked(put).mock.lastCall![1]).toEqual({ layout: [saved[1]] });
    useEditModeStore.setState({ editMode: false });
  });
});
