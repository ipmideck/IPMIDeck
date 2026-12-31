import { describe, expect, it } from "vitest";
import { nearestPoint, trendDomain, trendPath, type TrendPoint } from "@/modules/sensors/trend";

const at = (...values: [number, number][]): TrendPoint[] => values.map(([t, v]) => ({ t, v }));

describe("trend geometry", () => {
  it("keeps normal jitter small instead of stretching it to the whole strip", () => {
    const [lo, hi] = trendDomain(at([0, 12.05], [1, 12.15]));
    expect((12.15 - 12.05) / (hi - lo)).toBeLessThan(0.25);
  });

  it("still fits a real drop inside the strip", () => {
    const [lo, hi] = trendDomain(at([0, 12.1], [1, 10.4]));
    expect(lo).toBeLessThan(10.4);
    expect(hi).toBeGreaterThan(12.1);
  });

  it("has a usable window when every reading is zero", () => {
    const [lo, hi] = trendDomain(at([0, 0], [1, 0]));
    expect(hi).toBeGreaterThan(lo);
  });

  it("does not draw a line across missing readings", () => {
    const points = at([0, 1], [10, 1], [20, 1], [200, 1], [210, 1]);
    const path = trendPath(points, [0, 210], trendDomain(points));
    expect(path.match(/M/g)).toHaveLength(2);
  });

  it("reads the closest moment", () => {
    expect(nearestPoint(at([0, 1], [10, 2]), 7)?.v).toBe(2);
    expect(nearestPoint([], 7)).toBeNull();
  });
});
