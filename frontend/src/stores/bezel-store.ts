import { create } from "zustand";
import { persist } from "zustand/middleware";

/** Whether the servers in the 3D racks wear their front bezel: not until asked. Remembered by this browser. */
interface BezelState {
  shown: boolean;
  toggle: () => void;
}

export const useBezelStore = create<BezelState>()(
  persist(
    (set) => ({
      shown: false,
      toggle: () => set((s) => ({ shown: !s.shown })),
    }),
    { name: "ipmideck-front-bezels" }
  )
);
