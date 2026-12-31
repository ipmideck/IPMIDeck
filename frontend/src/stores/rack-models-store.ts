// The 3D drawing chosen by hand for a server, mirroring the app_config row "rack.models" (a JSON
// string, by server id). A server that is not in it gets the drawing its name suggests.
import { create } from "zustand";
import { get, put } from "@/api/client";
import type { ModelPick } from "@/modules/rack/drawn";

const KEY_URL = "/api/system/app-config/rack.models";

interface RackModelsStore {
  chosen: Record<string, ModelPick>;
  hydrated: boolean;
  hydrate: () => Promise<void>;
  /** Applies at once; goes back and rejects when the server refuses it. Null: by its name. */
  choose: (serverId: string, pick: ModelPick | null) => Promise<void>;
}

// Each write sends the whole list, so it starts from how the one before it ended.
let lastWrite: Promise<unknown> = Promise.resolve();

export const useRackModelsStore = create<RackModelsStore>((set, getState) => ({
  chosen: {},
  hydrated: false,
  hydrate: async () => {
    if (getState().hydrated) return;
    try {
      const { value } = await get<{ value: unknown }>(KEY_URL);
      // A choice made while the answer was on its way is newer than the answer.
      if (getState().hydrated) return;
      set({ chosen: typeof value === "string" && value ? JSON.parse(value) : {}, hydrated: true });
    } catch {
      // Asked again at the next visit.
    }
  },
  choose: (serverId, pick) => {
    const write = lastWrite.then(async () => {
      // The choices of the other servers have to be known.
      await getState().hydrate();
      if (!getState().hydrated) throw new Error("rack.models not loaded");
      const previous = getState().chosen;
      const { [serverId]: _before, ...rest } = previous;
      const chosen = pick === null ? rest : { ...rest, [serverId]: pick };
      set({ chosen });
      try {
        const answer = await put<{ success: boolean }>(KEY_URL, { value: JSON.stringify(chosen) });
        if (!answer?.success) throw new Error("rack.models not saved");
      } catch (error) {
        set({ chosen: previous });
        throw error;
      }
    });
    lastWrite = write.catch(() => {});
    return write;
  },
}));
