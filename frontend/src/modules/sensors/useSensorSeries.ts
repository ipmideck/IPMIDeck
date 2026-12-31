import { useEffect, useRef, useState } from "react";
import { get } from "@/api/client";
import { useRangeStore, type ChartRange } from "@/stores/range-store";
import { useSensorStore } from "@/stores/sensor-store";

export interface DataPoint {
  /** Live: epoch ms, formatted at render. History: the UTC ISO timestamp from the server. */
  time: string | number;
  [key: string]: string | number | null;
}

const toIso = (t: string) => (/[zZ]|[+-]\d\d:?\d\d$/.test(t) ? t : t.replace(" ", "T") + "Z");

/**
 * Values over time of the given sensors, for the range chosen in the dashboard header: a buffer
 * of the last three minutes in Live, otherwise the stored history, refreshed every 15 seconds.
 */
export function useSensorSeries(
  serverId: string,
  names: string[],
): { points: DataPoint[]; loading: boolean; range: ChartRange } {
  const range = useRangeStore((s) => s.range);
  // SEPARATE state: live (WebSocket buffer) and historical (fetched) data never mix
  const [liveData, setLiveData] = useState<DataPoint[]>([]);
  const [historyData, setHistoryData] = useState<DataPoint[]>([]);
  const [loading, setLoading] = useState(false);
  const lastUpdateRef = useRef(0);
  // Stable string dep for effects (avoids array identity churn). JSON, not a joined string:
  // sensor names contain spaces ("CPU Temp"), so splitting on one would request "CPU" and "Temp".
  const namesKey = JSON.stringify(names);

  // Another server's sensors often have the same names: its points must not start this line.
  useEffect(() => {
    lastUpdateRef.current = 0;
    setLiveData([]);
  }, [serverId]);

  useEffect(() => {
    if (range !== "live" || !serverId) return;
    const wanted: string[] = JSON.parse(namesKey);
    if (wanted.length === 0) return;
    const sample = () => {
      const r = useSensorStore.getState().readings[serverId];
      if (!r) return;

      const now = Date.now();
      if (now - lastUpdateRef.current < 2000) return;
      lastUpdateRef.current = now;

      // Keep the instant, not a formatted string: the axis formats it at render time, so a
      // language or date/time preference change re-labels points already in the buffer.
      const point: DataPoint = { time: now };
      for (const name of wanted) point[name] = r[name]?.value ?? null;

      setLiveData((prev) => [...prev, point].slice(-60));
    };
    sample(); // first point right away, so the line starts one tick sooner
    const interval = setInterval(sample, 3000);

    return () => clearInterval(interval);
  }, [serverId, namesKey, range]);

  // History fetch with stale-request guard + rolling refresh.
  useEffect(() => {
    if (range === "live") {
      setHistoryData([]);
      return;
    }
    if (!serverId) return;

    const wanted: string[] = JSON.parse(namesKey);
    if (wanted.length === 0) {
      setHistoryData([]);
      setLoading(false);
      return;
    }

    let cancelled = false;
    setHistoryData([]);
    setLoading(true);

    async function loadHistory() {
      const results = await Promise.all(
        wanted.map((name) =>
          get<{ data: { value: number; timestamp: string }[] }>(
            `/api/modules/sensors/${serverId}/history?sensor_name=${encodeURIComponent(name)}&range=${range}`,
          )
            .then((r) => ({ name, data: r.data }))
            .catch(() => ({ name, data: [] as { value: number; timestamp: string }[] })),
        ),
      );
      if (cancelled) return;
      const byTs = new Map<string, DataPoint>();
      for (const { name, data } of results) {
        for (const pt of data) {
          const iso = toIso(pt.timestamp);
          const row = byTs.get(iso) ?? { time: iso };
          row[name] = pt.value;
          byTs.set(iso, row);
        }
      }
      setHistoryData(
        [...byTs.values()].sort((a, b) => String(a.time).localeCompare(String(b.time))),
      );
      setLoading(false);
    }

    void loadHistory();
    const id = setInterval(loadHistory, 15000);
    return () => {
      cancelled = true;
      clearInterval(id);
    };
  }, [serverId, range, namesKey]);

  return { points: range === "live" ? liveData : historyData, loading, range };
}
