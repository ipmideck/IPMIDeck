import type { ModelSpec } from "@/modules/rack/engine/model.js";
import index from "@/modules/rack/insides/index.json";

/** Where a part is in the picture, in percent of it: left, top, width, height. */
export type Place = [number, number, number, number];

export interface InsidePlaces {
  /** Width over height. */
  ratio: number;
  /** The parts something can be said about, by id. */
  places: Record<string, Place>;
}

export interface InsidePicture extends InsidePlaces {
  url: string;
}

const urls = import.meta.glob<string>("./insides/*.webp", { eager: true, import: "default", query: "?url" });
/** Written by fronts.html together with the pictures. */
const drawn = index as unknown as Record<string, InsidePlaces>;

const made = new Map<string, Promise<InsidePicture>>();
let last: Promise<unknown> = Promise.resolve();

/**
 * A server without its lid, seen from above, as a still picture: what stays on the page all day
 * keeps no 3D scene alive. The drawn servers have theirs ready. That of any other server depends on
 * how many fans and processors it has: it is made here, and fails where there is no 3D.
 */
export function insidePicture(spec: ModelSpec): InsidePicture | Promise<InsidePicture> {
  const url = urls[`./insides/${spec.id}.webp`];
  if (url) return { ...drawn[spec.id], url };
  let picture = made.get(spec.id);
  if (!picture) {
    // One at a time, however many servers the page shows.
    picture = last.catch(() => {}).then(async () => {
      const { drawInside } = await import("@/modules/rack/drawInside");
      const { picture, ...places } = await drawInside(spec);
      return { ...places, url: URL.createObjectURL(picture) };
    });
    last = picture;
    picture.catch(() => made.delete(spec.id));
    made.set(spec.id, picture);
  }
  return picture;
}
