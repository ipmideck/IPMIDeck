import { renderHook } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { toast } from "sonner";
import i18n from "@/i18n";
import { useServerStore, type Server } from "@/stores/server-store";
import { useWebSocket } from "./useWebSocket";

vi.mock("sonner", () => ({ toast: { error: vi.fn(), warning: vi.fn() } }));

let socket: { onmessage?: (event: { data: string }) => void };
const say = (message: object) => socket.onmessage?.({ data: JSON.stringify(message) });

beforeEach(() => {
  vi.stubGlobal("WebSocket", class {
    constructor() { socket = this as typeof socket; }
    send() {}
    close() {}
  });
  useServerStore.setState({ servers: [{ id: "a", name: "Rack top" } as Server] });
  renderHook(() => useWebSocket());
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.clearAllMocks();
});

const hot = (value: number) => ({
  type: "alert", server_id: "a", severity: "critical", sensor: "CPU 2 Temp",
  message: `CPU 2 Temp at ${value}C (>= 80)`, value,
});

it("names the server, and says the sensor once", () => {
  say(hot(83));
  expect(toast.error).toHaveBeenCalledWith("Rack top", expect.objectContaining({
    description: "CPU 2 Temp at 83C (>= 80)",
  }));
});

it("says a known alert in the language of the page, with its decimals", async () => {
  await i18n.changeLanguage("it");
  say({ ...hot(83.5), code: "too_hot", words: { limit: 80 } });
  expect(vi.mocked(toast.error).mock.calls[0][1]?.description)
    .toBe("CPU 2 Temp: 83,5 °C, il limite è 80 °C");
  // One of a newer server than the page.
  say({ ...hot(84), code: "not_known_yet" });
  expect(vi.mocked(toast.error).mock.calls[1][1]?.description).toBe("CPU 2 Temp at 84C (>= 80)");
  await i18n.changeLanguage("en");
});

it("updates the same toast while a reading stays too high", () => {
  say(hot(83));
  say(hot(85));
  const ids = vi.mocked(toast.error).mock.calls.map(([, options]) => options?.id);
  expect(ids[0]).toBeTruthy();
  expect(ids[1]).toBe(ids[0]);
});

it("gives every event of the log its own toast", () => {
  const event = { type: "alert", server_id: "a", severity: "warning", sensor: "PS", value: 0 };
  say({ ...event, message: "Failure detected" });
  say({ ...event, message: "Redundancy lost" });
  const calls = vi.mocked(toast.warning).mock.calls;
  expect(calls.map(([, options]) => options?.id)).toEqual([undefined, undefined]);
  expect(calls[0][1]?.description).toBe("PS: Failure detected");
});
