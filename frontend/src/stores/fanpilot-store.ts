import { create } from "zustand";
import type { GroupSpeed } from "@/modules/fanpilot/fanGroups";

/**
 * Live FanPilot status per server, fed by the backend `fanpilot_status`
 * WebSocket broadcast (and its snapshot replay on connect) instead of
 * per-widget REST polling (04-W4-01).
 *
 * The backend sends it when FanPilot sets a speed and whenever a server leaves
 * FanPilot (switch to manual or auto, fail-safe). useWebSocket.ts normalizes the
 * raw wire payload into this widget-facing shape, which mirrors the REST status.
 */
export interface FanpilotStatus {
  enabled: boolean;
  profile: { name: string } | null;
  mode: string; // "auto" | "manual" | "fanpilot" | "groups"
  /** Null when there is no single speed: the BMC sets it, or each group has its own. */
  speedPct: number | null;
  /** What each fan group is doing; empty outside the groups mode. */
  groups: GroupSpeed[];
}

interface FanpilotStore {
  // Decision C — server IDs are strings (TEXT primary key); keys typed as string.
  statusByServer: Record<string, FanpilotStatus | null>;
  setStatus: (serverId: string, status: FanpilotStatus) => void;
  clearServer: (serverId: string) => void;
}

export const useFanpilotStore = create<FanpilotStore>((set) => ({
  statusByServer: {},
  setStatus: (serverId, status) =>
    set((s) => ({
      statusByServer: { ...s.statusByServer, [serverId]: status },
    })),
  clearServer: (serverId) =>
    set((s) => {
      const next = { ...s.statusByServer };
      delete next[serverId];
      return { statusByServer: next };
    }),
}));
