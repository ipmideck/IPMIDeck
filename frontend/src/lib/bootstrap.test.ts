import { beforeEach, describe, expect, it, vi } from "vitest";

/** What is loaded once the user is in: nothing before, and nothing left over from before. */

vi.mock("@/api/client", () => ({ get: vi.fn(), put: vi.fn(), post: vi.fn() }));

import { get } from "@/api/client";
import { bootstrapAppData } from "@/lib/bootstrap";
import { pathAfterLogin } from "@/lib/returnPath";
import { useCurrencyStore } from "@/stores/currency-store";
import { useServerStore, type Server } from "@/stores/server-store";

const servers = [{ id: "a", name: "Rack 1" }, { id: "b", name: "Rack 2" }] as Server[];

function answer(replies: Record<string, unknown>) {
  vi.mocked(get).mockImplementation(async (url: string) => {
    if (!(url in replies)) throw new Error("401");
    return replies[url] as never;
  });
}

beforeEach(() => {
  vi.resetAllMocks();
  useServerStore.setState({ servers: [], contextServerId: null, loaded: false });
  useCurrencyStore.setState({ currency: "USD", hydrated: false });
});

describe("the data loaded after the login", () => {
  it("asks again for a setting that was refused before the login", async () => {
    answer({});
    await useCurrencyStore.getState().hydrate();
    expect(useCurrencyStore.getState()).toMatchObject({ currency: "USD", hydrated: false });

    answer({
      "/api/servers": { servers },
      "/api/dashboard/context": { server_id: "b" },
      "/api/system/app-config/currency": { success: true, value: "GBP" },
    });
    await bootstrapAppData();
    await vi.waitFor(() => expect(useCurrencyStore.getState().currency).toBe("GBP"));
    expect(useServerStore.getState().contextServerId).toBe("b");
  });

  it("asks again for a list it could not read, instead of finding no servers", async () => {
    vi.useFakeTimers();
    answer({});
    const loading = bootstrapAppData();
    await vi.advanceTimersByTimeAsync(1000);
    expect(useServerStore.getState().loaded).toBe(false);

    answer({ "/api/servers": { servers } });
    await vi.advanceTimersByTimeAsync(3000);
    await loading;
    vi.useRealTimers();
    expect(useServerStore.getState()).toMatchObject({ loaded: true, contextServerId: "a" });
  });

  it("does not stay on a server that was deleted", async () => {
    answer({ "/api/servers": { servers }, "/api/dashboard/context": { server_id: "gone" } });
    await bootstrapAppData();
    expect(useServerStore.getState().contextServerId).toBe("a");

    useServerStore.getState().setServers([servers[1]]);
    expect(useServerStore.getState().contextServerId).toBe("b");
    useServerStore.getState().setServers([]);
    expect(useServerStore.getState().contextServerId).toBeNull();
  });
});

describe("the page opened after the login", () => {
  it("is the one asked for, and never another site", () => {
    expect(pathAfterLogin(null)).toBe("/");
    expect(pathAfterLogin({ from: { pathname: "/sel", search: "?a=1", hash: "#x" } })).toBe("/sel?a=1#x");
    expect(pathAfterLogin({ from: { pathname: "//example.com/x" } })).toBe("/example.com/x");
  });
});
