import { describe, expect, it } from "vitest";
import { DRAWN, HEIGHTS, frontPicture } from "@/modules/rack/drawn";
import { insidePicture, type InsidePicture } from "@/modules/rack/insidePicture";
import { MODELS } from "@/modules/rack/models";

// After adding or changing a model, open /fronts.html while "npm run dev" runs: it makes both.
describe("The fronts", () => {
  it("are listed as in the drawings", () => {
    expect(DRAWN).toEqual(
      MODELS.map(({ id, name, version, vendor, units, match }) =>
        JSON.parse(JSON.stringify({ id, name, version, vendor, units, match }))
      )
    );
  });

  it("have a picture for every drawn server and for every height", () => {
    for (const { id, units } of DRAWN) expect(frontPicture(id, units), id).toContain(id);
    for (const units of HEIGHTS) expect(frontPicture(null, units), `${units}U`).toContain(`plain-${units}u`);
  });
});

describe("The insides", () => {
  it.each(MODELS.map((spec) => [spec.id, spec] as const))("are ready for %s, with the place of what has a reading", (id, spec) => {
    const { url, ratio, places } = insidePicture(spec) as InsidePicture;
    expect(url).toContain(id);
    expect(ratio).toBeGreaterThan(0.5);
    const read = spec.parts.filter(({ kind }) => kind === "cpu" || kind === "fan" || kind === "psu");
    expect(Object.keys(places)).toEqual(expect.arrayContaining(read.map((part) => part.id)));
    // Where the reading is written.
    for (const [left, top, width, height] of Object.values(places))
      for (const middle of [left + width / 2, top + height / 2]) {
        expect(middle).toBeGreaterThan(0);
        expect(middle).toBeLessThan(100);
      }
  });
});
