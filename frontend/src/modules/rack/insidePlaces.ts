import type { Place } from "@/modules/rack/insidePicture";

/** The server lying with its front on the left, or standing with its front at the bottom. */
export type InsideView = "horizontal" | "vertical";

/** From one ear to the other, in millimetres: the short side of every picture. */
export const ACROSS = 484;
/** How far the air is shown out of the picture, at each end. */
export const OUTSIDE = 40;
/** Two readings closer than this, side by side, would cover each other. */
const READING = 62;

type Places = Record<string, Place>;
const kindOf = (id: string) => id.split("-")[0];

/** How much of the smaller of two spans the other one covers, from 0 to 1. */
const shared = (a: number, long: number, b: number, other: number) =>
  (Math.min(a + long, b + other) - Math.max(a, b)) / Math.min(long, other);

/** Seen from above, two power supplies one on top of the other are in the same place: they split it. */
function split(places: Places): Places {
  const out: Places = {};
  for (const [id, [left, top, width, height]] of Object.entries(places)) {
    const pile = Object.keys(places)
      .filter((other) => {
        const [l, t, w, h] = places[other];
        return kindOf(other) === kindOf(id) && shared(left, width, l, w) > 0.5 && shared(top, height, t, h) > 0.5;
      })
      .sort();
    const [l, t, w, h] = places[pile[0]];
    out[id] = [l + (w / pile.length) * pile.indexOf(id), t, w / pile.length, h];
  }
  return out;
}

/** The places of the picture, in percent of the picture and the air around it, for one of the views. */
export function placesIn(places: Places, ratio: number, view: InsideView): Places {
  const long = ratio * ACROSS;
  const whole = long + 2 * OUTSIDE;
  return Object.fromEntries(
    Object.entries(split(places)).map(([id, [l, top, w, height]]): [string, Place] => {
      const left = ((OUTSIDE + (l / 100) * long) / whole) * 100;
      const width = (w * long) / whole;
      return [id, view === "vertical" ? [top, 100 - left - width, height, width] : [left, top, width, height]];
    })
  );
}

/** Standing up, the fans of a thin server are too close for their readings: one goes up, the next down. */
export function staggered(places: Places, view: InsideView): Record<string, -1 | 1> {
  const sides: Record<string, -1 | 1> = {};
  if (view === "horizontal") return sides;
  const all = Object.entries(places).sort(([, a], [, b]) => a[0] - b[0]);
  let side: -1 | 1 = 1;
  for (const [id, [left, top, width, height]] of all) {
    const close = all.some(
      ([other, [l, t, w, h]]) =>
        other !== id &&
        kindOf(other) === kindOf(id) &&
        shared(top, height, t, h) > 0.5 &&
        Math.abs(l + w / 2 - left - width / 2) < (READING / ACROSS) * 100
    );
    if (close) sides[id] = side = side === 1 ? -1 : 1;
  }
  return sides;
}

/** The middle of the widest stretch of the back without parts, in percent. */
export function freeAtTheBack(places: Places, view: InsideView): number {
  const taken = Object.values(places)
    .map(([left, top, width, height]) =>
      view === "vertical" ? [left, left + width, 100 - top] : [top, top + height, left + width]
    )
    .filter(([, , end]) => end > 85)
    .sort((a, b) => a[0] - b[0]);
  let best = { room: 0, middle: 50 };
  let from = 0;
  for (const [start, end] of [...taken, [100, 100]]) {
    if (start - from > best.room) best = { room: start - from, middle: (start + from) / 2 };
    from = Math.max(from, end);
  }
  return best.middle;
}
