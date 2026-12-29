import type { ModelSpec } from "@/modules/rack/engine/model.js";
import type { Counts } from "@/modules/rack/models";
import { detectPSUs } from "@/modules/power/widgets/PsuRedundancyWidget";
import { naturalCompare, sensorNamesForType } from "@/modules/sensors/sensorUtils";
import type { SensorReading } from "@/stores/sensor-store";

export type Readings = Record<string, SensorReading>;

export interface Supply {
  number: number;
  voltage: number | null;
  current: number | null;
  /** As the server judges it; null when it gives no state. */
  status: "ok" | "warning" | "critical" | null;
  sensors: string[];
}

/** Which sensors belong to which part of a model, by part id. */
export interface PartSensors {
  parts: Record<string, string[]>;
  intake: string | null;
  exhaust: string | null;
  supplies: Supply[];
}

/** "Fan1A" and "Fan1B" are the two rotors of fan 1. */
const fanKey = (name: string) =>
  name.toLowerCase().replace(/[\s_-]|tach|speed|rpm/g, "").replace(/(\d)[ab]$/, "$1");

/** The sensors of each fan, in natural order. */
export function fanSensors(readings: Readings): string[][] {
  const fans = new Map<string, string[]>();
  for (const name of sensorNamesForType(readings, "fan")) {
    const key = fanKey(name);
    fans.set(key, [...(fans.get(key) ?? []), name]);
  }
  return [...fans.values()];
}

const numberIn = (name: string) => Number(name.match(/\d+/)?.[0] ?? 0);

/** The temperature of each processor, by its number. Memory and regulators next to it are not it. */
export function processorSensors(readings: Readings): Map<number, string> {
  const found = new Map<number, string>();
  for (const name of sensorNamesForType(readings, "temperature")) {
    const match = /(?:cpu|proc(?:essor)?)[\s_#-]*(\d*)/i.exec(name);
    if (!match || /dimm|mem|vrm|\bvr\b|pch|vcc|max/i.test(name)) continue;
    const number = Number(match[1] || 1);
    if (!found.has(number)) found.set(number, name);
  }
  // Some servers count from 0.
  return found.has(0) ? new Map([...found].map(([number, name]) => [number + 1, name])) : found;
}

const WORST = ["critical", "warning", "ok"] as const;

/** The power supplies: from their voltage and current, or from the state alone. */
export function supplies(readings: Readings): Supply[] {
  const measured = detectPSUs(readings);
  if (measured.length > 0) {
    return measured.map(({ index, voltage, current, status, sensors }) => ({
      number: index,
      voltage,
      current,
      sensors,
      status: status === "ok" ? "ok" : status === "predictive" ? "warning" : status === "failed" ? "critical" : null,
    }));
  }
  const states = new Map<number, string[]>();
  for (const name of Object.keys(readings).sort(naturalCompare)) {
    const match = /^(?:psu?|power supply)[\s_#-]*(\d)/i.exec(name);
    if (match) states.set(Number(match[1]), [...(states.get(Number(match[1])) ?? []), name]);
  }
  return [...states].map(([number, sensors]) => ({
    number,
    voltage: null,
    current: null,
    status: WORST.find((s) => sensors.some((name) => readings[name].status === s)) ?? null,
    sensors,
  }));
}

export function countParts(readings: Readings): Counts {
  return {
    fans: fanSensors(readings).length,
    cpus: Math.max(0, ...processorSensors(readings).keys()),
    psus: Math.max(0, ...supplies(readings).map((s) => s.number)),
  };
}

export function matchSensors(spec: ModelSpec, readings: Readings): PartSensors {
  const parts: Record<string, string[]> = {};
  const has = new Set(spec.parts.map((p) => p.id));
  const slots = spec.parts.filter((p) => p.kind === "fan").length;
  const fans = fanSensors(readings);
  const named = fans.map(([name]) => numberIn(name));
  // "FANA" comes after "FAN4", also when one of those before it gives no reading.
  let last = Math.max(0, ...named);
  const numbers = named.map((n) => n || ++last);
  // By the number in the name when that tells them apart, otherwise one after the other.
  const numbered = new Set(numbers).size === fans.length && numbers.every((n) => n >= 1 && n <= slots);
  fans.forEach((names, i) => {
    const id = `fan-${numbered ? numbers[i] : i + 1}`;
    if (has.has(id)) parts[id] = names;
  });
  for (const [number, name] of processorSensors(readings)) {
    if (has.has(`cpu-${number}`)) parts[`cpu-${number}`] = [name];
  }
  const temperatures = sensorNamesForType(readings, "temperature");
  return {
    parts,
    intake: temperatures.find((n) => /inlet|intake|ambient/i.test(n)) ?? null,
    exhaust: temperatures.find((n) => /exhaust|outlet/i.test(n)) ?? null,
    supplies: supplies(readings),
  };
}
