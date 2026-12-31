import { useEffect, useMemo, useRef, useState } from "react";
import { get } from "@/api/client";
import { modelName, recognise, type ModelPick } from "@/modules/rack/drawn";
import { useModuleStore } from "@/stores/module-store";
import { useRackModelsStore } from "@/stores/rack-models-store";

interface HardwareInfo {
  sections?: Record<string, { field: string; value: string }[]>;
}

/** What a server calls itself. Some makers leave the product name empty and fill in the numbers. */
export interface Identity {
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

/**
 * A server that is off takes many seconds to say nothing, and a browser opens six connections to
 * one address: a few of those would keep every other page waiting.
 */
const AT_ONCE = 3;
let asking = 0;
const queue: (() => void)[] = [];

async function inTurn<T>(request: () => Promise<T>): Promise<T> {
  if (asking >= AT_ONCE) await new Promise<void>((go) => queue.push(go));
  else asking++;
  try {
    return await request();
  } finally {
    const next = queue.shift();
    if (next) next();
    else asking--;
  }
}

/** Asked once per visit to the app. */
const identities = new Map<string, Promise<Identity>>();

function identityOf(serverId: string): Promise<Identity> {
  let identity = identities.get(serverId);
  if (!identity) {
    identity = inTurn(() => get<HardwareInfo>(`/api/modules/fru/${serverId}`)).then(({ sections }) => {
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

/** How long to wait for the names before showing what there is. */
const PATIENCE_MS = 1500;

type Asked = { id: string; is_online?: boolean };

/** What each server says it is, and what its owner says it is. */
export function useIdentities(servers: Asked[]) {
  const canAsk = useModuleStore((s) => s.isEnabled("fru"));
  const { chosen, hydrated, hydrate } = useRackModelsStore();
  const [known, setKnown] = useState<Record<string, Identity>>({});
  const [waited, setWaited] = useState(false);
  const ids = servers.map((s) => s.id).join();
  // Those that answer come first: they are not kept waiting by the others.
  const inOrder = useRef("");
  inOrder.current = [...servers].sort((a, b) => Number(!!b.is_online) - Number(!!a.is_online)).map((s) => s.id).join();

  useEffect(() => void hydrate(), [hydrate]);
  useEffect(() => {
    let cancelled = false;
    for (const id of canAsk ? inOrder.current.split(",").filter(Boolean) : []) {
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

  const complete = waited || (hydrated && (!canAsk || servers.every(({ id }) => id in known)));
  return { known, chosen: chosen as Record<string, ModelPick | undefined>, complete };
}

export interface Front {
  /** The drawing whose picture to show, or null for a server nobody has drawn. */
  id: string | null;
  units: number;
  /** What the server is: "PowerEdge R720, 8 × 3.5″". */
  model: string | null;
}

/** Which picture stands for each server. A server is missing while it is being asked what it is. */
export function useFronts(servers: Asked[]): Record<string, Front> {
  const { known, chosen, complete } = useIdentities(servers);
  const ids = servers.map((s) => s.id).join();
  return useMemo(() => {
    const fronts: Record<string, Front> = {};
    for (const id of ids.split(",").filter(Boolean)) {
      const pick = chosen[id];
      if (!complete && !known[id]) continue;
      const { product, names } = known[id] ?? NOBODY;
      const drawn = recognise(names, pick);
      const own = typeof pick === "object" ? pick : null;
      fronts[id] = drawn
        ? { id: drawn.id, units: drawn.units, model: modelName(drawn) }
        : { id: null, units: own?.units ?? 2, model: own?.name || product };
    }
    return fronts;
  }, [ids, known, chosen, complete]);
}
