/**
 * The servers somebody has drawn, without their drawings: those are heavy, and a name and a picture
 * of the front are enough to tell one server from another.
 */
import index from "@/modules/rack/fronts/index.json";

/** What somebody chose for a server: the id of a drawing, or a server nobody has drawn yet. */
export type ModelPick = string | PlainPick;

/** A server that is not in the collection, as its owner describes it. */
export interface PlainPick {
  /** What it is: "PowerEdge T440". Can be empty. */
  name: string;
  /** Height in rack units. A tower lies on its side in a rack, and takes 5. */
  units: number;
}

export interface DrawnServer {
  id: string;
  name: string;
  version?: string;
  vendor: string;
  units: number;
  /** Which product names it stands for. */
  match: string;
}

/** Written by fronts.html together with the pictures. A name comes before its versions. */
export const DRAWN: DrawnServer[] = index;

export const TOWER = 5;
/** The heights a server that nobody has drawn can have. */
export const HEIGHTS = [1, 2, 3, 4, TOWER];

/**
 * The drawing of a server: the one chosen by hand, otherwise the first that stands for one of its
 * names, the most telling name first. No name tells the versions of a server apart, so those can
 * only be chosen.
 */
export function recognise(productNames: string[], chosen?: ModelPick | null): DrawnServer | null {
  if (chosen !== null && typeof chosen === "object") return null;
  const byHand = DRAWN.find((m) => m.id === chosen);
  if (byHand) return byHand;
  for (const name of productNames) {
    const model = DRAWN.find((m) => new RegExp(m.match, "i").test(name));
    if (model) return model;
  }
  return null;
}

export const modelName = ({ name, version }: { name?: string; version?: string }) =>
  [name, version].filter(Boolean).join(", ");

const pictures = import.meta.glob<string>("./fronts/*.webp", { eager: true, import: "default", query: "?url" });

/** The picture of a front, without its bezel. A server nobody has drawn has the one of its height. */
export const frontPicture = (id: string | null | undefined, units = 2): string =>
  pictures[`./fronts/${id}.webp`] ?? pictures[`./fronts/plain-${Math.min(Math.max(units, 1), TOWER)}u.webp`];
