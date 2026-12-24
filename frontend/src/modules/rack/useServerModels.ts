import { useEffect, useMemo, useRef, useState } from "react";
import { get } from "@/api/client";
import type { ModelSpec } from "@/modules/rack/engine/model.js";
import { drawnModel, plainModel, type Counts } from "@/modules/rack/models";
import { countParts } from "@/modules/rack/partReadings";
import { useModuleStore } from "@/stores/module-store";
import { useRackModelsStore } from "@/stores/rack-models-store";
import { useSensorStore } from "@/stores/sensor-store";
import type { Server } from "@/stores/server-store";

interface HardwareInfo {
  sections?: Record<string, { field: string; value: string }[]>;
}

/** What a server calls itself. Some makers leave the product name empty and fill in the numbers. */
interface Identity {
  product: string | null;
  /** Every name that can tell which server it is: the whole machine first, then its board. */
  names: string[];
}

const NOBODY: Identity = { product: null, names: [] };
const NAME_FIELDS = [
  "Product Name",
  "Product Part Number",
  "Chassis Part Number",
  "Board Product",
  "Board Part Number",
];

/** Asked once per visit to the app. */
const identities = new Map<string, Promise<Identity>>();

function identityOf(serverId: string): Promise<Identity> {
  let identity = identities.get(serverId);
  if (!identity) {
    identity = get<HardwareInfo>(`/api/modules/fru/${serverId}`).then(({ sections }) => {
      const fields = Object.values(sections ?? {}).flat();
      const value = (field: string) => fields.find((f) => f.field === field && f.value)?.value ?? "";
      const names = NAME_FIELDS.map(value).filter(Boolean);
      // A server that did not answer is asked again at the next visit.
      if (!sections) identities.delete(serverId);
      return { product: value("Product Name") || value("Board Product") || names[0] || null, names };
    });
    identity.catch(() => identities.delete(serverId));
    identities.set(serverId, identity);
  }
  return identity;
}

/** How long the rack waits for the names before showing what it has. */
const PATIENCE_MS = 1500;
const UNKNOWN: Counts = { fans: 4, cpus: 2, psus: 2 };

export interface ServerModel {
  product: string | null;
  spec: ModelSpec;
  /** False for the neutral shape of a server nobody has drawn. */
  drawn: boolean;
}

/** The 3D model of each server, or null while their names are being asked for. */
export function useServerModels(servers: Server[]): Record<string, ServerModel> | null {
  const canAsk = useModuleStore((s) => s.isEnabled("fru"));
  const readings = useSensorStore((s) => s.readings);
  const { chosen, hydrated, hydrate } = useRackModelsStore();
  const [known, setKnown] = useState<Record<string, Identity>>({});
  const [waited, setWaited] = useState(false);
  const specs = useRef(new Map<string, ModelSpec>());
  const ids = servers.map((s) => s.id).join();

  useEffect(() => void hydrate(), [hydrate]);
  useEffect(() => {
    let cancelled = false;
    for (const id of canAsk ? ids.split(",").filter(Boolean) : []) {
      identityOf(id)
        .catch(() => NOBODY)
        .then((identity) => {
          if (!cancelled) setKnown((others) => ({ ...others, [id]: identity }));
        });
    }
    const timer = setTimeout(() => setWaited(true), PATIENCE_MS);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [ids, canAsk]);

  // Readings change every few seconds, the number of parts does not.
  const counts = JSON.stringify(
    servers.map(({ id }) => (readings[id] && Object.keys(readings[id]).length > 0 ? countParts(readings[id]) : UNKNOWN))
  );
  return useMemo(() => {
    const list = ids.split(",").filter(Boolean);
    if (!waited && (!hydrated || (canAsk && list.some((id) => !(id in known))))) return null;
    const parts = JSON.parse(counts) as Counts[];
    return Object.fromEntries(
      list.map((id, i) => {
        const { product, names } = known[id] ?? NOBODY;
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
  }, [ids, counts, known, chosen, hydrated, canAsk, waited]);
}
