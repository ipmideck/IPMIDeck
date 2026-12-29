import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";

vi.mock("@/api/client", () => ({ get: vi.fn(), put: vi.fn(() => Promise.resolve({})) }));
vi.mock("@/components/layout/Header", () => ({ Header: ({ children }: { children: React.ReactNode }) => <div>{children}</div> }));
vi.mock("@/components/dashboard/WidgetGrid", () => ({ WidgetGrid: () => <div data-testid="grid" /> }));
vi.mock("@/components/dashboard/WidgetCatalog", () => ({ WidgetCatalog: () => null }));

import "@/i18n";
import { get } from "@/api/client";
import Dashboard from "@/pages/Dashboard";
import { useConnectionStore } from "@/stores/connection-store";
import { useLayoutStore, type WidgetLayout } from "@/stores/layout-store";
import { useServerStore, type Server } from "@/stores/server-store";

const widget = (i: string): WidgetLayout => ({ i, x: 0, y: 0, w: 1, h: 1, widget_id: "power-status", module_id: "power" });
const show = () => act(async () => void render(<MemoryRouter><Dashboard /></MemoryRouter>));
const add = () => screen.getByRole("button", { name: "Add Widget" }) as HTMLButtonElement;

beforeEach(() => {
  vi.stubGlobal("matchMedia", () => ({ matches: false, addEventListener() {}, removeEventListener() {} }));
  useServerStore.setState({ servers: [{ id: "s", name: "Attic" }] as unknown as Server[], contextServerId: "s" });
  useConnectionStore.setState({ wsStatus: "disconnected" });
  useLayoutStore.setState({ layout: [], loaded: false });
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  useServerStore.setState({ servers: [], contextServerId: null });
});

it("lets nobody add to a dashboard that did not arrive, as that would replace the saved one", async () => {
  vi.mocked(get).mockRejectedValueOnce(new Error("no answer"));
  await show();
  expect(add().disabled).toBe(true);
  expect(screen.queryByText("Your dashboard is empty")).toBeNull();

  vi.mocked(get).mockResolvedValueOnce({ layout: [widget("a")] });
  await act(async () => void fireEvent.click(screen.getByRole("button", { name: "Retry" })));
  expect(add().disabled).toBe(false);
  expect(screen.getByTestId("grid")).toBeTruthy();
});

it("asks again by itself when the connection is back", async () => {
  vi.mocked(get).mockRejectedValueOnce(new Error("no answer"));
  await show();
  vi.mocked(get).mockResolvedValueOnce({ layout: [widget("a")] });
  await act(async () => useConnectionStore.setState({ wsStatus: "connected" }));
  expect(screen.getByTestId("grid")).toBeTruthy();
});

it("says that it is empty only when it is", async () => {
  vi.mocked(get).mockResolvedValueOnce({ layout: [] });
  await show();
  expect(screen.getByText("Your dashboard is empty")).toBeTruthy();
  expect(add().disabled).toBe(false);
});

it("keeps a change made while the saved one was on its way", async () => {
  useLayoutStore.setState({ layout: [widget("a")], loaded: true });
  let answer: (data: unknown) => void = () => {};
  vi.mocked(get).mockReturnValueOnce(new Promise((done) => (answer = done)));
  await show();
  act(() => useLayoutStore.getState().addWidget(widget("b")));
  await act(async () => answer({ layout: [widget("a")] }));
  expect(useLayoutStore.getState().layout.map(({ i }) => i)).toEqual(["a", "b"]);
});
