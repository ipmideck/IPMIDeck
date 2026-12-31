/** Geometry of the small trend lines, in a 0-100 box stretched to the space available. */

export interface TrendPoint {
  /** Epoch ms, or a plain index when the points are evenly spaced. */
  t: number;
  v: number;
}

/**
 * Vertical window for a line that has its own scale. Never narrower than 4% of the value, so the
 * normal jitter of a healthy voltage looks flat instead of filling the whole strip.
 */
export function trendDomain(points: TrendPoint[]): [number, number] {
  let lo = Infinity;
  let hi = -Infinity;
  for (const { v } of points) {
    if (v < lo) lo = v;
    if (v > hi) hi = v;
  }
  const middle = (lo + hi) / 2;
  const half = (Math.max(hi - lo, Math.abs(middle) * 0.04) || 1) * 0.6;
  return [middle - half, middle + half];
}

/** Position of a point in the box; the vertical axis grows downwards, as in SVG. */
export function trendPosition(
  { t, v }: TrendPoint,
  [from, to]: [number, number],
  [lo, hi]: [number, number],
): { x: number; y: number } {
  return {
    x: to > from ? ((t - from) / (to - from)) * 100 : 100,
    y: 100 - ((v - lo) / (hi - lo)) * 100,
  };
}

/** SVG path of the line. Broken where readings are missing, never drawn across the hole. */
export function trendPath(
  points: TrendPoint[],
  time: [number, number],
  domain: [number, number],
): string {
  const steps = points.slice(1).map((p, i) => p.t - points[i].t);
  const typical = [...steps].sort((a, b) => a - b)[Math.floor(steps.length / 2)] ?? 0;
  return points
    .map((p, i) => {
      const { x, y } = trendPosition(p, time, domain);
      const at = `${x.toFixed(2)} ${y.toFixed(2)}`;
      const hole = i > 0 && steps[i - 1] > typical * 3.5;
      // "h0" gives a lone point a dot: the line ends are round.
      return i === 0 || hole ? `M${at}h0` : `L${at}`;
    })
    .join("");
}

/** The point closest in time to `t`, or null when there is none. */
export function nearestPoint(points: TrendPoint[], t: number): TrendPoint | null {
  let best: TrendPoint | null = null;
  for (const p of points) {
    if (!best || Math.abs(p.t - t) < Math.abs(best.t - t)) best = p;
  }
  return best;
}
