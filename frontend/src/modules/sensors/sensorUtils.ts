import type { SensorReading } from "@/stores/sensor-store";
import i18n from "@/i18n";
import { intlLocale } from "@/i18n/languages";

/** Map a chart's high-level category to the backend sensor `type` it should render. */
export type ChartType = "temperature" | "fan" | "power";

export const CHART_TYPE_META: Record<ChartType, { unit: string; basePalette: string[] }> = {
  // Cool blues / teals for temperature
  temperature: { unit: "°C", basePalette: ["#2563eb", "#10b981", "#8b5cf6", "#06b6d4", "#0ea5e9", "#14b8a6", "#6366f1", "#f43f5e"] },
  // Amber family for fans (RPM)
  fan: { unit: "RPM", basePalette: ["#f59e0b", "#f97316", "#eab308", "#fb923c", "#d97706", "#facc15", "#ea580c", "#ca8a04"] },
  // Violet family for power (W)
  power: { unit: "W", basePalette: ["#8b5cf6", "#a855f7", "#7c3aed", "#c084fc", "#9333ea"] },
};

/**
 * Return the sensor NAMES (real, vendor-specific) whose backend `type` matches the chart type,
 * sorted by natural name order so e.g. Fan1..Fan6 line up predictably and colors are stable.
 *
 * Driven by `type`, never by hardcoded demo names — handles N fans / N temps on any BMC.
 */
export function sensorNamesForChart(
  readings: Record<string, SensorReading> | undefined,
  chartType: ChartType
): string[] {
  if (!readings) return [];
  return Object.entries(readings)
    .filter(([, r]) => r?.type === chartType)
    .map(([name]) => name)
    .sort(naturalCompare);
}

/** Names for a given backend type (used by VoltagesWidget for voltage/current). */
export function sensorNamesForType(
  readings: Record<string, SensorReading> | undefined,
  type: string
): string[] {
  if (!readings) return [];
  return Object.entries(readings)
    .filter(([, r]) => r?.type === type)
    .map(([name]) => name)
    .sort(naturalCompare);
}

/** The temperature of each processor, by its number. Memory and regulators next to it are not it. */
export function processorSensors(readings: Record<string, SensorReading> | undefined): Map<number, string> {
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

/** The unit as people write it: the backend stores degrees as a bare "C". */
export function unitLabel(unit: string | undefined): string {
  return unit === "C" ? "°C" : (unit ?? "");
}

/** i18n key naming what a chart shows. */
export const CHART_TYPE_LABEL: Record<ChartType, string> = {
  temperature: "widget.viewTemperature",
  fan: "widget.titleFans",
  power: "power.powerDraw",
};

/** Natural sort so "Fan2" < "Fan10" and "Temp" < "Temp (2)". */
export function naturalCompare(a: string, b: string): number {
  // Singleton import (not a locale parameter) is intentional: naturalCompare is used as a
  // bare `.sort()` comparator and flows through pure helpers (pickPowerSensorName) and
  // interval tick closures that have no i18n.resolvedLanguage to hand — a broad, partly
  // non-component call graph. Reading the active locale here keeps collation locale-correct
  // (D-16) without threading a locale through every caller's signature.
  return a.localeCompare(b, intlLocale(i18n.resolvedLanguage), { numeric: true, sensitivity: "base" });
}
