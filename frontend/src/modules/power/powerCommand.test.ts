import { beforeEach, expect, it, vi } from "vitest";

vi.mock("@/api/client", () => ({ post: vi.fn(async () => ({ success: true })) }));

import { requestPower } from "@/modules/power/powerCommand";
import { usePowerStore } from "@/stores/power-store";

const status = () => usePowerStore.getState().statusByServer.a?.status;

beforeEach(() => usePowerStore.getState().setStatus("a", { status: "on" }));

it("shows a server as off at once only when its power is cut", async () => {
  await requestPower("a", "soft");
  expect(status()).toBe("on"); // it is still closing its programs
  await requestPower("a", "off");
  expect(status()).toBe("off");
});
