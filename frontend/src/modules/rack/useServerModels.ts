import { useMemo, useRef } from "react";
import type { ModelSpec } from "@/modules/rack/engine/model.js";
import { drawnModel, plainModel, type Counts } from "@/modules/rack/models";
import { countParts } from "@/modules/rack/partReadings";
import { useIdentities } from "@/modules/rack/useIdentities";
import { useSensorStore } from "@/stores/sensor-store";
import type { Server } from "@/stores/server-store";

const UNKNOWN: Counts = { fans: 4, cpus: 2, psus: 2 };

export interface ServerModel {
  product: string | null;
  spec: ModelSpec;
  /** False for the neutral shape of a server nobody has drawn. */
  drawn: boolean;
}

/** The 3D model of each server, or null while their names are being asked for. */
export function useServerModels(servers: Server[]): Record<string, ServerModel> | null {
  const readings = useSensorStore((s) => s.readings);
  const { known, chosen, complete } = useIdentities(servers);
  const specs = useRef(new Map<string, ModelSpec>());
  const ids = servers.map((s) => s.id).join();

  // Readings change every few seconds, the number of parts does not.
  const counts = JSON.stringify(
    servers.map(({ id }) => (readings[id] && Object.keys(readings[id]).length > 0 ? countParts(readings[id]) : UNKNOWN))
  );
  return useMemo(() => {
    if (!complete) return null;
    const list = ids.split(",").filter(Boolean);
    const parts = JSON.parse(counts) as Counts[];
    return Object.fromEntries(
      list.map((id, i) => {
        const { product, names } = known[id] ?? { product: null, names: [] };
        const pick = chosen[id];
        const own = typeof pick === "object" ? pick : null;
        const drawn = drawnModel(names, pick);
        const plain = drawn ? null : plainModel(parts[i], own?.units);
        if (plain && !specs.current.has(plain.id)) specs.current.set(plain.id, plain);
        return [
          id,
          { product: own?.name || product, spec: drawn ?? specs.current.get(plain!.id)!, drawn: !!drawn },
        ];
      })
    );
  }, [ids, counts, known, chosen, complete]);
}
