import { create } from "zustand";

export interface Server {
  id: string;
  name: string;
  description: string;
  host: string;
  port: number;
  vendor: string;
  color: string;
  poll_interval: number;
  fanpilot_enabled: boolean;
  is_online: boolean;
  last_seen: string | null;
  cost_per_kwh: number | null;
}

interface ServerState {
  servers: Server[];
  contextServerId: string | null;
  loaded: boolean;
  setServers: (servers: Server[]) => void;
  setContextServer: (id: string) => void;
  updateServerStatus: (id: string, isOnline: boolean) => void;
}

export const useServerStore = create<ServerState>((set) => ({
  servers: [],
  contextServerId: null,
  loaded: false,

  setServers: (servers) =>
    set((state) => ({
      servers,
      loaded: true,
      // The current server may be the one just deleted.
      contextServerId: servers.some((s) => s.id === state.contextServerId)
        ? state.contextServerId
        : (servers[0]?.id ?? null),
    })),

  setContextServer: (id) => set({ contextServerId: id }),

  updateServerStatus: (id, isOnline) =>
    // Sent at every poll: only a real change may replace the list everything else reads.
    set((state) =>
      state.servers.some((s) => s.id === id && !!s.is_online !== isOnline)
        ? { servers: state.servers.map((s) => (s.id === id ? { ...s, is_online: isOnline } : s)) }
        : state
    ),
}));
