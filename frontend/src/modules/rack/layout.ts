/** Where a server sits: which cabinet, and the unit of its lowest edge, counted from 0. */
export interface Place {
  rack: number;
  unit: number;
}

export interface RackLayout {
  /** Height of every cabinet, in units. */
  units: number;
  racks: number;
  places: Place[];
  /** Units without a server, cabinet by cabinet. */
  empty: number[][];
}

const SMALLEST = 12;
const TALLEST = 42;

/** Where each server goes in cabinets of this height. */
function fill(heights: number[], units: number): Place[] {
  let rack = 0;
  let top = units;
  return heights.map((height) => {
    if (height > top) {
      rack++;
      top = units;
    }
    top -= height;
    return { rack, unit: top };
  });
}

const cabinets = (places: Place[]) => (places[places.length - 1]?.rack ?? 0) + 1;

/**
 * Fills cabinets from the top down, in the order given. As few as possible, and then as low as
 * possible, so that the last one is not left almost empty.
 */
export function layoutRack(heights: number[]): RackLayout {
  const total = heights.reduce((sum, h) => sum + h, 0);
  const racks = cabinets(fill(heights, TALLEST));
  let units = Math.max(SMALLEST, Math.ceil(total / racks));
  while (cabinets(fill(heights, units)) > racks) units++;
  const places = fill(heights, units);
  const empty = Array.from({ length: racks }, (_, r) => {
    const taken = new Set(
      places.flatMap((p, i) => (p.rack === r ? Array.from({ length: heights[i] }, (_, n) => p.unit + n) : []))
    );
    return Array.from({ length: units }, (_, unit) => unit).filter((unit) => !taken.has(unit));
  });
  return { units, racks, places, empty };
}
