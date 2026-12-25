/**
 * Shared building blocks for the Power widgets (PowerControls + PowerStats):
 *   - usePowerStats: live value + session min/max/totalWh, with a stable kWh integrator
 *   - PowerSparkline: full-width SVG live trace, color-aware (violet by default)
 *   - pickPowerSensorName: vendor-agnostic "the power sensor we care about"
 *
 * Energy integration uses a fixed 3s frontend sample tick + trapezoidal rule, so kWh
 * stays accurate even when the backend repeats the same wattage across polls (idle
 * load). Counters reset on reset() or when the widget remounts.
 */

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  LineChart,
  Line,
  Area,
  AreaChart,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { useSensorStore, type SensorReading } from "@/stores/sensor-store";
import { sensorNamesForType } from "@/modules/sensors/sensorUtils";
import { useRangeStore } from "@/stores/range-store";
import { useEnergyResetStore } from "@/stores/energy-reset-store";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import { get } from "@/api/client";
import { formatNumber } from "@/lib/number";
import { useDateTimeFormat } from "@/stores/display-prefs-store";

const SAMPLE_INTERVAL_MS = 3000;

/** Vendor-agnostic pick of "the" power sensor: prefer total/consumption, else first. */
export function pickPowerSensorName(
  readings: Record<string, SensorReading> | undefined
): string | null {
  if (!readings) return null;
  const names = sensorNamesForType(readings, "power");
  if (names.length === 0) return null;
  return names.find((n) => /consum|total|input/i.test(n)) ?? names[0];
}

export interface PowerStats {
  /** Latest sampled wattage (or null if unavailable). */
  live: number | null;
  /** Display unit — usually "W". */
  unit: string;
  /** Minimum value seen this session. */
  min: number | null;
  /** Maximum value seen this session. */
  max: number | null;
  /** Energy accumulated since session start, in watt-hours (divide by 1000 for kWh). */
  totalWh: number;
  /** Name of the power sensor this hook is tracking, or null if none. */
  sensorName: string | null;
  /** Reset min/max/totalWh to a clean session. */
  reset: () => void;
}

/**
 * Tracks the most-relevant power sensor for a server and accumulates session stats.
 * Safe to call from multiple widgets — each instance keeps its own session counters.
 */
export function usePowerStats(serverId: string): PowerStats {
  const readings = useSensorStore((s) => s.readings[serverId]);

  // Pick the power sensor whose name looks like "total/consumption/input" (R720
  // reports "Pwr Consumption"); else first by natural sort. Re-evaluated only when
  // the readings map for this server changes.
  const sensorName = useMemo(() => pickPowerSensorName(readings), [readings]);

  // Live value derived from the readings map — refreshes on every WS update.
  const live = useMemo<number | null>(() => {
    if (!sensorName || !readings) return null;
    const r = readings[sensorName];
    return typeof r?.value === "number" ? r.value : null;
  }, [readings, sensorName]);

  const [stats, setStats] = useState<{ min: number | null; max: number | null; totalWh: number }>({
    min: null,
    max: null,
    totalWh: 0,
  });

  // The fixed-tick integrator stores the LAST sampled value + timestamp so it can
  // trapezoid-integrate between samples even when the wattage plateaus (which it does
  // most of the time on an idle server).
  const lastRef = useRef<{ value: number; ts: number } | null>(null);

  // 04-W2-07: observe the per-server reset timestamp from the energy-reset store
  // (set when the user resets via Settings → Energy Counters). When it changes,
  // zero the integrator so the session counters start fresh immediately.
  const resetTs = useEnergyResetStore((s) => s.resets[serverId] ?? null);
  useEffect(() => {
    lastRef.current = null;
    setStats({ min: null, max: null, totalWh: 0 });
  }, [resetTs]);

  useEffect(() => {
    // Restart the integrator any time the tracked sensor changes (e.g. server switch).
    lastRef.current = null;

    function tick() {
      // Read the FRESH store, not the closure's `readings` — the closure would be
      // stale relative to WS messages between re-renders.
      const r = useSensorStore.getState().readings[serverId];
      const name = pickPowerSensorName(r);
      if (!name || !r) return;
      const v = r[name]?.value;
      if (typeof v !== "number") return;

      const now = Date.now();
      const prev = lastRef.current;
      if (prev != null) {
        const dt = (now - prev.ts) / 1000; // seconds
        // Trapezoidal rule: average of two samples × dt (accurate even on plateaus).
        const avgW = (prev.value + v) / 2;
        const dWh = (avgW * dt) / 3600;
        setStats((s) => ({
          min: s.min === null ? v : Math.min(s.min, v),
          max: s.max === null ? v : Math.max(s.max, v),
          totalWh: s.totalWh + dWh,
        }));
      } else {
        // First sample of the session: seed min/max with it and reset totalWh.
        setStats({ min: v, max: v, totalWh: 0 });
      }
      lastRef.current = { value: v, ts: now };
    }

    tick(); // sample immediately so the first stats appear without a 3s wait
    const id = setInterval(tick, SAMPLE_INTERVAL_MS);
    return () => clearInterval(id);
  }, [serverId, sensorName]);

  const reset = useCallback(() => {
    lastRef.current = null;
    setStats({ min: null, max: null, totalWh: 0 });
  }, []);

  return {
    live,
    unit: "W",
    min: stats.min,
    max: stats.max,
    totalWh: stats.totalWh,
    sensorName,
    reset,
  };
}

interface ChartPoint {
  /** Live: epoch ms, formatted at render. History: the UTC ISO timestamp from the server. */
  time: string | number;
  value: number | null;
}

/**
 * Full recharts chart for the picked power sensor. Same look-and-feel and range
 * behavior as SensorChart — subscribes to the global useRangeStore so toggling
 * Live / 1H / 24H / 7D in the dashboard header updates the power chart too.
 *
 * - range === "live": maintains a small in-memory buffer (60 points, ~3s tick)
 *   sourced from the sensor store, identical to the previous behavior.
 * - range !== "live": fetches /api/modules/sensors/{serverId}/history once on
 *   range/sensor change, then refreshes every 15s (same cadence as SensorChart).
 */
export function PowerLiveChart({
  serverId,
  sensorName,
  color = "#a78bfa",
}: {
  serverId: string;
  sensorName: string | null;
  color?: string;
}) {
  const { t } = useTranslation();
  const range = useRangeStore((s) => s.range);
  const { formatTime, formatDateTime } = useDateTimeFormat();
  // Below md: tooltips are tap-triggered (no hover on touch); hover above md (Wave 7).
  const isMobile = useMediaQuery("(max-width: 767px)");
  const [liveData, setLiveData] = useState<ChartPoint[]>([]);
  const [historyData, setHistoryData] = useState<ChartPoint[]>([]);
  const [historyLoading, setHistoryLoading] = useState(false);
  const lastUpdateRef = useRef(0);

  // ---- Live buffer (60-point rolling, 3s tick) — only when range is "live" ----
  useEffect(() => {
    if (range !== "live") {
      // Reset the live buffer when we leave live mode so toggling back to live
      // starts fresh instead of showing stale points from a past session.
      setLiveData([]);
      return;
    }
    if (!serverId || !sensorName) return;
    setLiveData([]);

    const tick = () => {
      const r = useSensorStore.getState().readings[serverId];
      if (!r) return;
      const now = Date.now();
      // Soft debounce so spurious re-renders don't append duplicate points.
      if (now - lastUpdateRef.current < 2000) return;
      lastUpdateRef.current = now;

      const v = r[sensorName]?.value;
      // Keep the instant; the axis formats it at render, so a language or date/time
      // preference change re-labels points already in the buffer.
      setLiveData((prev) => [
        ...prev,
        { time: now, value: typeof v === "number" ? v : null },
      ].slice(-60));
    };

    tick(); // seed the first point right away
    const id = setInterval(tick, 3000);
    return () => clearInterval(id);
  }, [serverId, sensorName, range]);

  // ---- History fetch — only when range is NOT "live" ----
  useEffect(() => {
    if (range === "live") {
      setHistoryData([]);
      setHistoryLoading(false);
      return;
    }
    if (!serverId || !sensorName) return;

    let cancelled = false;
    setHistoryData([]);
    setHistoryLoading(true);

    const toIso = (t: string) =>
      /[zZ]|[+-]\d\d:?\d\d$/.test(t) ? t : t.replace(" ", "T") + "Z";

    async function loadHistory() {
      try {
        const r = await get<{ data: { value: number; timestamp: string }[] }>(
          `/api/modules/sensors/${serverId}/history?sensor_name=${encodeURIComponent(sensorName as string)}&range=${range}`
        );
        if (cancelled) return;
        const points: ChartPoint[] = (r.data || []).map((pt) => ({
          time: toIso(pt.timestamp),
          value: pt.value,
        }));
        setHistoryData(points);
      } catch {
        if (!cancelled) setHistoryData([]);
      } finally {
        if (!cancelled) setHistoryLoading(false);
      }
    }

    loadHistory();
    const id = setInterval(loadHistory, 15000);
    return () => {
      cancelled = true;
      clearInterval(id);
    };
  }, [serverId, sensorName, range]);

  if (!sensorName) {
    return (
      <div className="flex h-full items-center justify-center text-sm text-muted-foreground">
        {t("widget.energyNoSensor")}
      </div>
    );
  }

  const chartData = range === "live" ? liveData : historyData;

  if (range !== "live" && historyLoading && historyData.length === 0) {
    return (
      <div className="flex h-full items-center justify-center text-sm text-muted-foreground">
        {t("common.loading")}
      </div>
    );
  }
  if (range !== "live" && !historyLoading && historyData.length === 0) {
    return (
      <div className="flex h-full items-center justify-center text-sm text-muted-foreground">
        {t("widget.noDataForRange")}
      </div>
    );
  }
  if (range === "live" && liveData.length < 2) {
    return (
      <div className="flex h-full items-center justify-center text-sm text-muted-foreground">
        {t("widget.waitingForData")}
      </div>
    );
  }

  return (
    <ResponsiveContainer width="100%" height="100%" initialDimension={{ width: 1, height: 1 }}>
      <LineChart data={chartData} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
        <CartesianGrid stroke="var(--color-border)" strokeDasharray="3 3" vertical={false} />
        <XAxis
          dataKey="time"
          tick={{ fontSize: 12, fill: "var(--color-muted-foreground)" }}
          tickLine={false}
          axisLine={false}
          interval="preserveStartEnd"
          minTickGap={24}
          tickFormatter={(t: string | number) =>
            range === "live"
              ? formatTime(t, { seconds: true, clock24: true })
              : formatTime(t, { seconds: false, clock24: true })
          }
        />
        <YAxis
          tick={{ fontSize: 12, fill: "var(--color-muted-foreground)" }}
          tickLine={false}
          axisLine={false}
          width={48}
          // The chart is short: few ticks and all of them labelled, or some gridlines have no value.
          tickCount={3}
          interval={0}
        />
        <Tooltip
          trigger={isMobile ? "click" : "hover"}
          contentStyle={{
            background: "var(--color-card)",
            border: "1px solid var(--color-border)",
            borderRadius: "6px",
            fontSize: "12px",
          }}
          labelStyle={{ color: "var(--color-muted-foreground)" }}
          labelFormatter={(t) =>
            range === "live"
              ? formatTime(t as string | number, { seconds: true, clock24: true })
              : formatDateTime(t as string | number, { seconds: false, clock24: true })
          }
          formatter={(value) =>
            typeof value === "number" ? [`${Math.round(value)} W`, sensorName] : [String(value ?? "—"), sensorName]
          }
        />
        <Line
          type="monotone"
          dataKey="value"
          name={sensorName}
          stroke={color}
          strokeWidth={2}
          dot={false}
          activeDot={{ r: 3 }}
          connectNulls
        />
      </LineChart>
    </ResponsiveContainer>
  );
}

/** Format kWh with sensible precision: 0.001 (Wh) → 9999.9 kWh range. */
export function formatKwh(totalWh: number): string {
  const kwh = totalWh / 1000;
  if (kwh < 0.001) return `${formatNumber(totalWh, 1)} Wh`;
  if (kwh < 1) return `${formatNumber(kwh, 3)} kWh`;
  if (kwh < 10) return `${formatNumber(kwh, 2)} kWh`;
  if (kwh < 100) return `${formatNumber(kwh, 1)} kWh`;
  return `${Math.round(kwh)} kWh`;
}

/** A watts sample on the time axis — `time` is epoch ms (for trapezoidal dt). */
interface WattsPoint {
  time: number;
  value: number | null;
}

/**
 * Watts-history fetch hook (factored out of PowerLiveChart's inline logic so the
 * cumulative-kWh chart can reuse the SAME source — executor-discretion naming per
 * 04-04 plan). Returns watts samples with EPOCH-MS timestamps so EnergyKwhChart can
 * integrate by elapsed time.
 *
 * - range === "live": rolling 60-point buffer from the sensor store (3s tick).
 * - range !== "live": fetches /api/modules/sensors/{serverId}/history once on
 *   range/sensor change, then refreshes every 15s (same cadence as PowerLiveChart).
 */
export function usePowerWattsHistory(
  serverId: string,
  sensorName: string | null
): WattsPoint[] {
  const range = useRangeStore((s) => s.range);
  const [liveData, setLiveData] = useState<WattsPoint[]>([]);
  const [historyData, setHistoryData] = useState<WattsPoint[]>([]);
  const lastUpdateRef = useRef(0);

  // ---- Live buffer (60-point rolling, 3s tick) — only when range is "live" ----
  useEffect(() => {
    if (range !== "live") {
      setLiveData([]);
      return;
    }
    if (!serverId || !sensorName) return;
    setLiveData([]);

    const tick = () => {
      const r = useSensorStore.getState().readings[serverId];
      if (!r) return;
      const now = Date.now();
      if (now - lastUpdateRef.current < 2000) return;
      lastUpdateRef.current = now;
      const v = r[sensorName]?.value;
      setLiveData((prev) =>
        [...prev, { time: now, value: typeof v === "number" ? v : null }].slice(-60)
      );
    };

    tick(); // seed the first point right away
    const id = setInterval(tick, 3000);
    return () => clearInterval(id);
  }, [serverId, sensorName, range]);

  // ---- History fetch — only when range is NOT "live" ----
  useEffect(() => {
    if (range === "live") {
      setHistoryData([]);
      return;
    }
    if (!serverId || !sensorName) return;

    let cancelled = false;
    setHistoryData([]);

    const toMs = (t: string) => {
      const iso = /[zZ]|[+-]\d\d:?\d\d$/.test(t) ? t : t.replace(" ", "T") + "Z";
      return new Date(iso).getTime();
    };

    async function loadHistory() {
      try {
        const r = await get<{ data: { value: number; timestamp: string }[] }>(
          `/api/modules/sensors/${serverId}/history?sensor_name=${encodeURIComponent(sensorName as string)}&range=${range}`
        );
        if (cancelled) return;
        const points: WattsPoint[] = (r.data || []).map((pt) => ({
          time: toMs(pt.timestamp),
          value: pt.value,
        }));
        setHistoryData(points);
      } catch {
        if (!cancelled) setHistoryData([]);
      }
    }

    loadHistory();
    const id = setInterval(loadHistory, 15000);
    return () => {
      cancelled = true;
      clearInterval(id);
    };
  }, [serverId, sensorName, range]);

  return range === "live" ? liveData : historyData;
}

/**
 * Running kWh total over the selected range, by trapezoidal integration of the watts samples:
 *   kwh[i] = kwh[i-1] + ((w[i] + w[i-1]) / 2) * dtHours / 1000
 */
export function useKwhSeries(serverId: string) {
  const readings = useSensorStore((s) => s.readings[serverId]);
  const sensorName = useMemo(() => pickPowerSensorName(readings), [readings]);
  const watts = usePowerWattsHistory(serverId, sensorName);

  const series = useMemo(() => {
    let acc = 0;
    return watts.map((p, i) => {
      if (i === 0 || p.value == null || watts[i - 1].value == null) {
        return { time: p.time, kwh: acc };
      }
      const prev = watts[i - 1];
      const dtHours = (p.time - prev.time) / 3_600_000;
      acc += (((p.value + (prev.value as number)) / 2) * dtHours) / 1000;
      return { time: p.time, kwh: acc };
    });
  }, [watts]);

  return { sensorName, series };
}

/** Cumulative kWh chart: the line only ever rises, because it accumulates energy. */
export function EnergyKwhChart({ sensorName, series: kwhSeries }: ReturnType<typeof useKwhSeries>) {
  const { t } = useTranslation();
  const { formatTime } = useDateTimeFormat();
  // Tap-triggered tooltip on touch; hover on desktop.
  const isMobile = useMediaQuery("(max-width: 767px)");

  if (!sensorName) {
    return (
      <div className="flex h-full items-center justify-center text-sm text-muted-foreground">
        {t("widget.energyNoSensor")}
      </div>
    );
  }
  if (kwhSeries.length < 2) {
    return (
      <div className="flex h-full items-center justify-center text-sm text-muted-foreground">
        {t("widget.waitingForData")}
      </div>
    );
  }

  return (
    <ResponsiveContainer width="100%" height="100%" initialDimension={{ width: 1, height: 1 }}>
      <AreaChart data={kwhSeries} margin={{ top: 4, right: 4, left: 4, bottom: 0 }}>
        <XAxis dataKey="time" hide />
        <YAxis hide domain={["auto", "auto"]} />
        <Tooltip
          trigger={isMobile ? "click" : "hover"}
          contentStyle={{
            background: "var(--color-card)",
            border: "1px solid var(--color-border)",
            borderRadius: "6px",
            fontSize: "12px",
          }}
          labelStyle={{ color: "var(--color-muted-foreground)" }}
          labelFormatter={(t) => formatTime(Number(t), { seconds: false, clock24: true })}
          formatter={(value) =>
            typeof value === "number" ? [formatKwh(value * 1000), "kWh"] : [String(value ?? "—"), "kWh"]
          }
        />
        <Area
          type="monotone"
          dataKey="kwh"
          stroke="#a78bfa"
          fill="#a78bfa"
          fillOpacity={0.2}
          strokeWidth={2}
          dot={false}
          activeDot={{ r: 3 }}
        />
      </AreaChart>
    </ResponsiveContainer>
  );
}
