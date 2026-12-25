import { afterEach, beforeEach, describe, expect, it, onTestFinished, vi } from "vitest";
import { act, cleanup, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import type { StageEvents, StageUnit } from "@/modules/rack/stage";

// jsdom has no WebGL: the scene is only what the page tells it and what it answers.
const scene = vi.hoisted(() => ({
  events: null as unknown,
  units: [] as unknown[],
  open: vi.fn(async () => {}),
  select: vi.fn(),
  showBezels: vi.fn(),
}));
vi.mock("@/modules/rack/stage", () => ({
  Stage: class {
    constructor(_holder: HTMLElement, events: StageEvents) {
      scene.events = events;
    }
    setUnits = async (units: StageUnit[]) => {
      scene.units = units;
      (scene.events as StageEvents).onReady();
    };
    open = scene.open;
    select = scene.select;
    setFans() {}
    setPadding() {}
    showBezels = scene.showBezels;
    highlightPart() {}
    highlightUnit() {}
    track() { return () => {}; }
    dispose() {}
  },
}));
vi.mock("@/api/client", () => ({ get: vi.fn(), post: vi.fn(), put: vi.fn(), del: vi.fn() }));

import { get } from "@/api/client";
import ModelCatalog from "@/modules/rack/ModelCatalog";
import { MODELS } from "@/modules/rack/models";
import { useBezelStore } from "@/stores/bezel-store";
import { useRackModelsStore } from "@/stores/rack-models-store";
import { useServerStore, type Server } from "@/stores/server-store";

const onOpen = vi.fn();

async function show(openId: string | null = null) {
  render(<MemoryRouter><ModelCatalog openId={openId} onOpen={onOpen} /></MemoryRouter>);
  await act(async () => {});
}

const screenWidth = (width: number) =>
  vi.stubGlobal("matchMedia", (query: string) => ({
    matches: width >= Number(/min-width: (\d+)px/.exec(query)?.[1] ?? Infinity),
    addEventListener() {},
    removeEventListener() {},
  }));

beforeEach(() => {
  screenWidth(1440);
  useServerStore.setState({
    servers: [{ id: "a", name: "Attic", host: "192.0.2.10", vendor: "dell", is_online: 1 }] as unknown as Server[],
  });
  useRackModelsStore.setState({ chosen: {}, hydrated: true });
  useBezelStore.setState(useBezelStore.getInitialState());
  vi.mocked(get).mockImplementation(async (url: string) =>
    url.startsWith("/api/modules/fru/")
      ? { sections: { Product: [{ field: "Product Name", value: "PowerEdge R720" }] } }
      : {}
  );
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  vi.clearAllMocks();
});

describe("3D catalog", () => {
  it("puts every drawn server in the rack and in the list, and opens the one clicked", async () => {
    await show();
    expect(scene.units).toHaveLength(MODELS.length);
    const rows = within(screen.getByRole("list", { name: "3D catalog" })).getAllByRole("button");
    expect(rows).toHaveLength(MODELS.length);
    const hpe = rows.find((row) => row.textContent?.includes("ProLiant DL380 Gen9"))!;
    expect(hpe).toHaveTextContent("8 × 2.5″");
    expect(hpe).toHaveTextContent("2U");
    await userEvent.click(hpe);
    expect(onOpen).toHaveBeenCalledWith("proliant-dl380-gen9");
  });

  it("says what is inside, and which of the user's servers it is", async () => {
    await show("poweredge-r720");
    expect(scene.open).toHaveBeenCalledWith("poweredge-r720", true);
    expect(screen.getByRole("heading", { name: "PowerEdge R720" })).toBeInTheDocument();
    expect(await screen.findByRole("link", { name: "Attic" })).toHaveAttribute("href", "/servers?view=rack&server=a");
    const inside = within(screen.getByRole("list", { name: "What is inside" }));
    const fans = inside.getByText("Fan").closest("li")!;
    expect(fans).toHaveTextContent("Fan × 6");
    await userEvent.hover(fans);
    expect(scene.select).toHaveBeenLastCalledWith(["fan-1", "fan-2", "fan-3", "fan-4", "fan-5", "fan-6"]);
  });

  it("names the part under the pointer", async () => {
    await show("poweredge-r720");
    act(() => (scene.events as StageEvents).onHoverPart("fan-4"));
    expect(screen.getAllByRole("heading", { name: "Fan 4" }).length).toBeGreaterThan(0);
  });

  it("covers the page and gives it back, and only then closes the server", async () => {
    const page = (openId: string | null) => (
      <MemoryRouter>
        <div>
          <nav>Menu</nav>
          <main>
            <h1>Settings</h1>
            <ModelCatalog openId={openId} onOpen={onOpen} />
          </main>
        </div>
      </MemoryRouter>
    );
    render(page("poweredge-r720"));
    await act(async () => {});
    await userEvent.click(screen.getByRole("button", { name: "Full screen" }));
    expect(screen.getByText("Menu")).toHaveAttribute("inert");
    expect(screen.getByText("Settings")).toHaveAttribute("inert");
    expect(screen.getByRole("list", { name: "What is inside" })).toBeInTheDocument();
    await userEvent.keyboard("{Escape}");
    expect(screen.getByRole("button", { name: "Full screen" })).toBeInTheDocument();
    expect(screen.getByText("Menu")).not.toHaveAttribute("inert");
    expect(onOpen).not.toHaveBeenCalled();
    await userEvent.keyboard("{Escape}");
    expect(onOpen).toHaveBeenCalledWith(null);
  });

  it("asks the browser for its full screen, and follows when the user leaves it there", async () => {
    let element: Element | null = null;
    const change = (next: Element | null) => {
      element = next;
      document.dispatchEvent(new Event("fullscreenchange"));
    };
    const root = document.documentElement;
    // jsdom has none of it.
    Object.defineProperty(document, "fullscreenElement", { configurable: true, get: () => element });
    root.requestFullscreen = async () => change(root);
    document.exitFullscreen = async () => change(null);
    onTestFinished(() => {
      for (const [on, name] of [[document, "fullscreenElement"], [root, "requestFullscreen"], [document, "exitFullscreen"]] as const) {
        Reflect.deleteProperty(on, name);
      }
    });
    await show();
    await userEvent.click(screen.getByRole("button", { name: "Full screen" }));
    expect(element).toBe(root);
    act(() => change(null));
    expect(screen.getByRole("button", { name: "Full screen" })).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Full screen" }));
    cleanup();
    expect(element).toBeNull();
  });

  it("leaves only the picture in full screen where nothing fits beside it", async () => {
    screenWidth(820);
    await show();
    expect(screen.getByRole("button", { name: "Dell" })).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Full screen" }));
    expect(screen.queryByRole("list", { name: "3D catalog" })).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Exit full screen" }));
    expect(screen.getByRole("list", { name: "3D catalog" })).toBeInTheDocument();
  });

  it("keeps to one maker, and goes back to the rack to do it", async () => {
    // Under the picture the makers stay with a server open too.
    screenWidth(820);
    await show("proliant-dl380-gen9");
    await userEvent.click(screen.getByRole("button", { name: "Dell" }));
    expect(onOpen).toHaveBeenCalledWith(null);
    cleanup();
    screenWidth(1440);
    await show();
    await userEvent.click(screen.getByRole("button", { name: "HPE" }));
    const theirs = MODELS.filter((m) => m.vendor === "hpe").map((m) => m.id);
    expect((scene.units as StageUnit[]).map((unit) => unit.id)).toEqual(theirs);
    expect(within(screen.getByRole("list", { name: "3D catalog" })).getAllByRole("button")).toHaveLength(theirs.length);
    expect(screen.queryByRole("button", { name: "Lenovo" })).not.toBeInTheDocument();
  });

  it("puts the front bezels on when asked, and remembers it", async () => {
    await show();
    // As they were left, with nothing to watch.
    expect(scene.showBezels).toHaveBeenLastCalledWith(false, true);
    await userEvent.click(screen.getByRole("switch", { name: "Front bezels" }));
    expect(scene.showBezels).toHaveBeenLastCalledWith(true, false);
    cleanup();
    await show();
    expect(screen.getByRole("switch", { name: "Front bezels" })).toBeChecked();
    expect(scene.showBezels).toHaveBeenLastCalledWith(true, true);
  });

  it("shows the rack when the address names a model nobody has drawn", async () => {
    await show("no-such-model");
    expect(scene.open).toHaveBeenCalledWith(null, false);
    expect(screen.getByRole("list", { name: "3D catalog" })).toBeInTheDocument();
  });
});
