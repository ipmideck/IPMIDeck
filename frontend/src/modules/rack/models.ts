import type { ModelPart, ModelSpec } from "@/modules/rack/engine/model.js";

/** The models somebody has drawn: every file in models/. The plain name of a server comes first. */
export const MODELS = Object.values(
  import.meta.glob<ModelSpec>("./models/*.json", { eager: true, import: "default" })
).sort((a, b) => a.id.localeCompare(b.id));

/**
 * The model of a server: the one chosen by hand, otherwise the first that stands for one of its
 * names, the most telling name first. No name tells the versions of a server apart, so those can
 * only be chosen.
 */
export function drawnModel(names: string[], chosen?: ModelPick): ModelSpec | null {
  if (typeof chosen === "object") return null;
  const byHand = MODELS.find((m) => m.id === chosen);
  if (byHand) return byHand;
  for (const name of names) {
    const model = MODELS.find((m) => new RegExp(m.match!, "i").test(name));
    if (model) return model;
  }
  return null;
}

/** What somebody chose for a server: the id of a drawing, or a server nobody has drawn yet. */
export type ModelPick = string | PlainPick;

/** A server that is not in the collection, as its owner describes it. */
export interface PlainPick {
  /** What it is: "PowerEdge T440". Can be empty. */
  name: string;
  /** Height in rack units. A tower lies on its side in a rack, and takes 5. */
  units: number;
}

/** What a server is made of, as far as its sensors tell. */
export interface Counts {
  fans: number;
  cpus: number;
  psus: number;
}

const WIDTH = 444;
const FAN_WIDTH = 64.6;
const FAN_HEIGHT = 68;

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

/** A server that looks like no maker's, with as many fans, processors and supplies as given. */
export function plainModel(counts: Counts, units = 2): ModelSpec {
  const height = units * 44 - 1.2;
  const flat = units === 1;
  const fans = clamp(counts.fans, 0, 16);
  const cpus = clamp(counts.cpus, 1, 4);
  const psus = clamp(counts.psus, 1, flat ? 2 : 4);
  // Whatever stands on the board has to stay under the lid.
  const board = flat ? 2.6 : 8;
  const top = board + 1.6;
  const cage = flat ? 38.4 : height - 29.3;
  const stacked = psus > 2;
  const parts: ModelPart[] = [
    { id: "ear-left", type: "plainear", pos: [-19.2, 0, -18], size: [25, height, 42], opt: { side: -1 } },
    { id: "ear-right", type: "plainear", pos: [438.2, 0, -18], size: [25, height, 42], opt: { side: 1 } },
    { id: "front", type: "plainfront", pos: [0, 0.4, -5], size: [WIDTH, height - 0.8, 22] },
    { id: "chassis", type: "plaincase", pos: [0, 0, 0], size: [WIDTH, height, 684] },
    {
      // Drawn at the height of a 2U.
      id: "cover", type: "cover", pos: [0, height - 86.8, 0], size: [WIDTH, 88, 684],
      opt: { z: [17, 684.4], hooks: [], latch: [205, 540, 33, 58] },
    },
    {
      id: "drive-cage", type: "drivecage", pos: [2, cage, 2], size: [440, 1.2, 183], opt: { drop: cage - 2.5 },
    },
    { id: "fan-rail", type: "bulkhead", pos: [2, 1.2, 192], size: [440, flat ? 6 : 12, 72] },
    { id: "board", type: "plainboard", pos: [16, board, 270], size: [412, 2, 188] },
    { id: "board-rear", type: "plainboard", pos: [196, board, 458], size: [232, 2, 222] },
    { id: "chipset", type: "coveredsink", pos: [240, top, 470], size: [71, 36, 68] },
    {
      id: "rear", type: "plainrear", pos: [0, 0, 683], size: [WIDTH, height, 1.2],
      opt: { bays: [[4, flat ? 1 : 2, 184, stacked ? 84 : flat ? 41 : 42]], vent: stacked ? [196, 236] : [12, 420] },
    },
  ];

  // Side by side, smaller when there are many or the case is low.
  const scale = Math.min(1, fans ? 436 / (fans * FAN_WIDTH) : 1, (height - 2) / FAN_HEIGHT);
  const pitch = FAN_WIDTH * scale;
  for (let i = 0; i < fans; i++) {
    parts.push({
      id: `fan-${i + 1}`, type: "fan", kind: "fan", tag: String(i + 1),
      pos: [WIDTH / 2 + (i - fans / 2) * pitch, flat ? 1.4 : 8, 228 - 27 * scale],
      size: [64.2 * scale, FAN_HEIGHT * scale, 54 * scale],
      opt: { scale },
    });
  }

  const cpuAt = cpus === 1 ? [184.5] : cpus === 2 ? [87, 287.5] : [24, 131, 238, 345].slice(0, cpus);
  cpuAt.forEach((x, i) => {
    parts.push({
      id: `cpu-${i + 1}`, type: "heatsink", kind: "cpu", tag: String(i + 1), pos: [x, top, 302],
      size: [75, flat ? 34 : 63, 124],
    });
    if (cpus > 2) return;
    for (const [side, from] of [["l", x - 46], ["r", x + 82]] as const) {
      for (let slot = 0; slot < 4; slot++) {
        parts.push({
          id: `dimm-${i + 1}${side}${slot + 1}`, type: "dimm", pos: [from + slot * 9.8, top, 293], size: [7, 35, 142],
          opt: { lever: "blackSoft", filled: slot % 2 === 0 },
        });
      }
    }
  });

  for (let i = 0; i < psus; i++) {
    parts.push({
      id: `psu-${i + 1}`, type: "psu", kind: "psu", tag: String(i + 1),
      pos: [i % 2 ? 6.4 : 98.2, (flat ? 1.4 : 2.2) + Math.floor(i / 2) * 42, 468], size: [86, 40, 216],
      opt: { plain: true },
    });
  }
  return { id: `plain-${units}-${fans}-${cpus}-${psus}`, units, size: [WIDTH, height, 684], parts };
}
