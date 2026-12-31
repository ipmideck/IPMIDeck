import { act, renderHook, waitFor } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import { get } from "@/api/client";
import { useModuleStore } from "@/stores/module-store";
import { useRackModelsStore } from "@/stores/rack-models-store";
import { useIdentities } from "./useIdentities";

vi.mock("@/api/client", () => ({ get: vi.fn(), put: vi.fn() }));

it("does not let servers that are off keep the others, or the rest of the app, waiting", async () => {
  useModuleStore.setState({ isEnabled: () => true });
  useRackModelsStore.setState({ hydrated: true, hydrate: async () => {} });
  const giveUp: (() => void)[] = [];
  const asked: string[] = [];
  vi.mocked(get).mockImplementation((url: string) => {
    const id = url.split("/").pop()!;
    asked.push(id);
    if (id.startsWith("on")) {
      return Promise.resolve({ sections: { Board: [{ field: "Product Name", value: id }] } }) as never;
    }
    return new Promise((_, reject) => giveUp.push(() => reject(new Error("no answer")))) as never;
  });
  const servers = [1, 2, 3, 4, 5].map((n) => ({ id: `off${n}`, is_online: false }));
  const { result } = renderHook(() =>
    useIdentities([...servers, { id: "on1", is_online: true }, { id: "on2", is_online: true }])
  );

  await waitFor(() => expect(result.current.known.on2?.product).toBe("on2"));
  expect(asked.slice(0, 2)).toEqual(["on1", "on2"]);
  await waitFor(() => expect(giveUp).toHaveLength(3));
  await act(async () => giveUp[0]());
  expect(giveUp).toHaveLength(4);
  await act(async () => giveUp.forEach((end) => end()));
  await act(async () => giveUp.forEach((end) => end()));
  expect(Object.keys(result.current.known)).toHaveLength(7);
});
