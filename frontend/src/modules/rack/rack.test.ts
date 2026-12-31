import { describe, expect, it } from "vitest";
import { BUILD } from "@/modules/rack/engine/builders.js";
import { familyOf } from "@/modules/rack/engine/families.js";
import type { ModelSpec } from "@/modules/rack/engine/model.js";
import { layoutRack } from "@/modules/rack/layout";
import { VENDOR_VALUES } from "@/lib/vendors";
import { drawnModel, MODELS, plainModel } from "@/modules/rack/models";
import { countParts, matchSensors, type Readings } from "@/modules/rack/partReadings";

const r = (type: string, value: number, status = "ok") =>
  ({ type, value, status, unit: "" }) as unknown as Readings[string];
const fans = (...names: string[]): Readings => Object.fromEntries(names.map((n) => [n, r("fan", 3000)]));

describe("layoutRack", () => {
  it("fills a small cabinet from the top down", () => {
    const { units, racks, places, empty } = layoutRack([2, 1]);
    expect([units, racks]).toEqual([12, 1]);
    expect(places).toEqual([{ rack: 0, unit: 10 }, { rack: 0, unit: 9 }]);
    expect(empty[0]).toEqual([0, 1, 2, 3, 4, 5, 6, 7, 8]);
  });

  it("starts another cabinet when a server does not fit, never cutting it in two", () => {
    const { units, racks, places } = layoutRack([...Array(20).fill(2), 4]);
    expect(racks).toBe(2);
    expect(places.every((p, i) => p.unit >= 0 && p.unit + (i < 20 ? 2 : 4) <= units)).toBe(true);
    expect(layoutRack(Array(21).fill(2))).toMatchObject({ units: 42, racks: 1 });
  });

  it("shares the servers out between low cabinets rather than leave one almost empty", () => {
    const { units, places } = layoutRack([...Array(20).fill(2), 1, 2]);
    expect(units).toBe(22);
    expect(places.filter((p) => p.rack === 0)).toHaveLength(11);
    expect(places[11]).toEqual({ rack: 1, unit: 20 });
  });
});

describe("models", () => {
  it("takes the drawn model only for that very server", () => {
    expect(drawnModel(["PowerEdge R720"])?.id).toBe("poweredge-r720");
    expect(drawnModel(["PowerEdge R7200"])).toBeNull();
    expect(drawnModel([])).toBeNull();
  });

  it("knows a server by its case, not by a board that other cases hold too", () => {
    expect(drawnModel(["CSE-846BE1C-R1K23B", "X10DRi-T4+"])?.id).toBe("supermicro-846");
    expect(drawnModel(["X10DRi-T4+"])).toBeNull();
    expect(drawnModel(["SYS-5018D-FN4T", "X10SDV-TP8F"])?.id).toBe("superserver-5018d-fn4t");
  });

  it("tells every drawn server from the others, except the versions of the same one", () => {
    for (const model of MODELS) {
      const found = drawnModel([model.name!.replace("SuperChassis ", "CSE-")]);
      expect(found?.name, model.id).toBe(model.name);
    }
  });

  const plain = [
    { fans: 0, cpus: 0, psus: 0 },
    { fans: 4, cpus: 1, psus: 2 },
    { fans: 6, cpus: 2, psus: 3 },
    { fans: 40, cpus: 9, psus: 9 },
  ];
  it.each<[string, ModelSpec]>([
    ...MODELS.map((m) => [m.id, m] as [string, ModelSpec]),
    ...[1, 2, 3, 4, 5].flatMap((units) =>
      plain.map((c) => [`plain ${units}U ${JSON.stringify(c)}`, plainModel(c, units)] as [string, ModelSpec])),
  ])("can draw every part of %s, inside its own case", async (_, spec) => {
    const drawn = { ...BUILD, ...(await familyOf(spec.family))?.parts };
    const ids = spec.parts.map((p) => p.id);
    expect(new Set(ids).size).toBe(ids.length);
    if (spec.match) {
      expect([typeof spec.name, typeof spec.version]).toEqual(["string", "string"]);
      expect(VENDOR_VALUES).toContain(spec.vendor);
    }
    for (const part of spec.parts) {
      expect(drawn, part.id).toHaveProperty(part.type);
      // These reach the posts of the rack.
      if (/ear$/.test(part.type) || part.id === "bezel") continue;
      expect(part.pos[0], part.id).toBeGreaterThanOrEqual(-1);
      expect(part.pos[0] + part.size[0], part.id).toBeLessThanOrEqual(spec.size[0] + 1);
      if (!spec.match) expect(part.pos[1] + part.size[1], part.id).toBeLessThanOrEqual(spec.size[1] + 1.3);
    }
  });

  it("leaves a server described by hand without a drawing, whatever its name says", () => {
    expect(drawnModel(["PowerEdge R720"], { name: "PowerEdge R720", units: 1 })).toBeNull();
    expect(plainModel({ fans: 4, cpus: 2, psus: 2 }, 1).units).toBe(1);
  });

  it("gives a server nobody has drawn as many fans, processors and supplies as it reports", () => {
    const kinds = plainModel({ fans: 6, cpus: 2, psus: 2 }).parts.map((p) => p.kind);
    const count = (kind: string) => kinds.filter((k) => k === kind).length;
    expect([count("fan"), count("cpu"), count("psu")]).toEqual([6, 2, 2]);
  });
});

describe("matchSensors", () => {
  const spec = drawnModel(["PowerEdge R720"])!;

  it("puts each reading on its own part", () => {
    const { parts, intake, exhaust, supplies } = matchSensors(spec, {
      ...fans("Fan1", "Fan2", "Fan4"),
      "Inlet Temp": r("temperature", 22),
      "Exhaust Temp": r("temperature", 34),
      "CPU2 Temp": r("temperature", 51),
      "Voltage 1": r("voltage", 230),
      "Current 1": r("current", 0.4),
    });
    expect(parts).toEqual({ "fan-1": ["Fan1"], "fan-2": ["Fan2"], "fan-4": ["Fan4"], "cpu-2": ["CPU2 Temp"] });
    expect([intake, exhaust]).toEqual(["Inlet Temp", "Exhaust Temp"]);
    expect(supplies.map((s) => [s.number, s.voltage, s.current])).toEqual([[1, 230, 0.4]]);
  });

  it("counts two rotors as one fan, and takes fans in order when their numbers say nothing", () => {
    expect(matchSensors(spec, fans("Fan1A", "Fan1B", "Fan2A", "Fan2B")).parts).toEqual({
      "fan-1": ["Fan1A", "Fan1B"],
      "fan-2": ["Fan2A", "Fan2B"],
    });
    expect(matchSensors(spec, fans("FANA", "FANB")).parts).toEqual({ "fan-1": ["FANA"], "fan-2": ["FANB"] });
    // FAN3 gives no reading: the others do not take its place.
    expect(matchSensors(spec, fans("FAN1", "FAN2", "FAN4", "FANA")).parts).toEqual({
      "fan-1": ["FAN1"],
      "fan-2": ["FAN2"],
      "fan-4": ["FAN4"],
      "fan-5": ["FANA"],
    });
  });

  it("does not take memory or regulators for a processor", () => {
    const readings = {
      "P1-DIMMA1 Temp": r("temperature", 30),
      "CPU1 VRM Temp": r("temperature", 60),
      "CPU1 Temp": r("temperature", 45),
    };
    expect(matchSensors(spec, readings).parts).toEqual({ "cpu-1": ["CPU1 Temp"] });
    expect(countParts(readings)).toEqual({ fans: 0, cpus: 1, psus: 0 });
  });

  it("follows the servers that count their processors from 0", () => {
    const readings = { "CPU0 Temp": r("temperature", 40), "CPU1 Temp": r("temperature", 45) };
    expect(matchSensors(spec, readings).parts).toEqual({ "cpu-1": ["CPU0 Temp"], "cpu-2": ["CPU1 Temp"] });
    expect(countParts(readings).cpus).toBe(2);
  });

  it("keeps the number of a power supply when another one is dead", () => {
    const { supplies } = matchSensors(spec, {
      "12V": r("voltage", 12),
      "Voltage 2": r("voltage", 229),
      "Current 2": r("current", 0.6),
    });
    expect(supplies.map((s) => [s.number, s.voltage, s.sensors])).toEqual([[2, 229, ["Voltage 2", "Current 2"]]]);
  });

  it("knows a power supply by its state alone", () => {
    const { supplies } = matchSensors(spec, { "PS1 Status": r("discrete", 1), "PS2 Status": r("discrete", 1, "critical") });
    expect(supplies.map((s) => [s.number, s.status])).toEqual([[1, "ok"], [2, "critical"]]);
  });
});
