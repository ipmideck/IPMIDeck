import { useSensorStore } from "@/stores/sensor-store";
import { useBackendOnline } from "@/stores/connection-store";
import { WifiOff } from "lucide-react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import type { TFunction } from "i18next";
import { SlidersHorizontal, Fan, LayoutGrid, LineChart as LineChartIcon } from "lucide-react";
import { CHART_TYPE_LABEL, CHART_TYPE_META, sensorNamesForChart, type ChartType } from "@/modules/sensors/sensorUtils";
import { SensorFilterMenu } from "@/modules/sensors/SensorFilterMenu";
import { useSensorSeries } from "@/modules/sensors/useSensorSeries";
import { formatNumber } from "@/lib/number";
import { cn, HEADER_ICON_BUTTON } from "@/lib/utils";
import { useDateTimeFormat } from "@/stores/display-prefs-store";

export type SensorChartView = "chart" | "cards";

interface SensorChartProps {
  serverId: string;
  chartType: ChartType;
  /** Sensor names hidden from this chart (persisted per widget). Defaults to none (show all). */
  hiddenSensors?: string[];
  /** Persist the new hidden-set into the widget config. Wired by WidgetGrid via onConfigChange. */
  onHiddenChange?: (hidden: string[]) => void;
  /** View mode (chart line graph vs animated fan cards). Only the "fan" chartType actually
   *  honours "cards" — other chart types always render the chart. */
  view?: SensorChartView;
  /** Persist a view change. Wired by WidgetGrid via onConfigChange. */
  onViewChange?: (view: SensorChartView) => void;
}

/* ------------------------------------------------------------------ */
/*  Fan visual mapping (cards view)                                    */
/* ------------------------------------------------------------------ */

// Inverse-to-speed thermal scale, routed through the semantic token system (D-01/D-04)
// instead of a raw red/orange/yellow/lime/emerald palette. Intent preserved:
//   stopped  -> danger  (alarm; pairs with the blink shape + "Fan Stopped" text)
//   slow     -> warning (running but barely moving air)
//   moderate -> warning, lighter tint (the mid step)
//   fast     -> success (healthy airflow)
//   max      -> cyan    (the project's cooling/fan motif — coldest/most air)
// `stroke` is a CSS var() reference (not a hardcoded hex) so the spinning <Fan> icon's
// inline style stays theme-correct in both light and dark.
function fanBand(rpm: number) {
  if (rpm <= 0) return { stroke: "var(--color-danger)", chip: "border-danger/40 bg-danger/10", label: "alarm" };
  if (rpm < 1500) return { stroke: "var(--color-warning)", chip: "border-warning/40 bg-warning/10", label: "low" };
  if (rpm < 3000) return { stroke: "var(--color-warning)", chip: "border-warning/25 bg-warning/5", label: "mid" };
  if (rpm < 6000) return { stroke: "var(--color-success)", chip: "border-success/30 bg-success/5", label: "high" };
  return { stroke: "var(--color-cyan)", chip: "border-cyan/30 bg-cyan/5", label: "max" };
}

// Calming spin: at 0 RPM no rotation; at high RPM still no faster than ~0.8s/rev.
// Even at 100% load the visual stays "alive but not frantic".
function fanSpinSeconds(rpm: number): number {
  const normalized = Math.max(0, Math.min(1, rpm / 10000));
  return Math.max(0.8, 5 - 4 * normalized);
}

// Best-fit {cols, rows} so all N cards fill the container with no scroll.
// Aspect target ~1.15 (slightly wider than tall -> readable RPM); penalize empty trailing cells.
function bestFanGrid(n: number, w: number, h: number, gap = 8): { cols: number; rows: number } {
  if (n <= 0) return { cols: 1, rows: 1 };
  if (w <= 0 || h <= 0) {
    // pre-measure fallback: count-only near-square
    const cols = Math.min(n, Math.ceil(Math.sqrt(n)));
    return { cols, rows: Math.ceil(n / cols) };
  }
  let best = { cols: 1, rows: n };
  let bestScore = Infinity;
  for (let cols = 1; cols <= n; cols++) {
    const rows = Math.ceil(n / cols);
    const cellW = (w - gap * (cols - 1)) / cols;
    const cellH = (h - gap * (rows - 1)) / rows;
    if (cellW <= 0 || cellH <= 0) continue;
    const aspect = cellW / cellH;
    const score = Math.abs(Math.log(aspect / 1.15)) + (cols * rows - n) * 0.5;
    if (score < bestScore) {
      bestScore = score;
      best = { cols, rows };
    }
  }
  return best;
}

// Cap each fan card so a few fans don't balloon to fill the whole widget. minmax(0, MAX)
// still lets cells SHRINK when many fans must fit (no scroll); the cap only bites when
// there's excess space (few fans / large widget). place-content-center then centres the
// capped grid instead of stretching it.
const MAX_FAN_CARD_W = 190;
const MAX_FAN_CARD_H = 160;

function FanCard({ name, rpm, online, t }: { name: string; rpm: number | null; online: boolean; t: TFunction }) {
  const stopped = rpm == null || rpm <= 0;
  const band = fanBand(rpm ?? 0);

  // Offline the real speed is unknown: a still-spinning fan and a red "stopped" alarm would both
  // be wrong, so the card goes neutral with a dash. The chart wrapper already dims it.
  return (
    <div
      className={cn(
        "flex min-h-0 min-w-0 flex-col items-center justify-center overflow-hidden rounded-lg border",
        online ? band.chip : "border-border bg-muted/20"
      )}
      style={{ containerType: "size", padding: "clamp(3px, 6cqmin, 10px)", gap: "clamp(2px, 4cqmin, 6px)" }}
    >
      <Fan
        aria-hidden="true"
        className={cn(
          "shrink-0 [@container_(max-height:58px)]:hidden",
          !online ? "text-muted-foreground" : stopped ? "animate-fan-alarm" : "animate-fan-spin"
        )}
        style={{
          width: "clamp(16px, 38cqmin, 44px)",
          height: "clamp(16px, 38cqmin, 44px)",
          ...(online && { color: band.stroke }),
          ...(online && !stopped && { animationDuration: `${fanSpinSeconds(rpm)}s` }),
        }}
      />
      <div
        className="max-w-full truncate text-muted-foreground"
        style={{ fontSize: "clamp(12px, 12cqmin, 14px)", lineHeight: 1.2 }}
        title={name}
      >
        {name}
      </div>
      <div
        className={cn(
          "max-w-full truncate font-mono font-semibold tabular-nums",
          !online ? "text-muted-foreground" : stopped && "text-danger"
        )}
        style={{ fontSize: "clamp(12px, 15cqmin, 18px)", lineHeight: 1.2 }}
      >
        {!online ? "—" : stopped ? t("widget.fanStopped") : `${rpm} RPM`}
      </div>
    </div>
  );
}

export function SensorChart({
  serverId,
  chartType,
  hiddenSensors,
  onHiddenChange,
  view = "chart",
  onViewChange,
}: SensorChartProps) {
  const { t } = useTranslation();
  // Re-renders on a language or date/time preference change, so ticks and tooltips re-format.
  const { formatTime, formatDateTime } = useDateTimeFormat();
  const meta = CHART_TYPE_META[chartType];

  // Cards-view container measurement — drives a fit-to-widget {cols,rows} grid so all
  // fan cards are always visible with no vertical scroll. Deps keyed off view/chartType
  // so re-entering cards view re-observes the freshly mounted grid node.
  const cardsRef = useRef<HTMLDivElement | null>(null);
  const [cardsSize, setCardsSize] = useState({ w: 0, h: 0 });
  useEffect(() => {
    const el = cardsRef.current;
    if (!el) return;
    const ro = new ResizeObserver((entries) => {
      const cr = entries[0]?.contentRect;
      if (cr) setCardsSize({ w: cr.width, h: cr.height });
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, [view, chartType]);

  // Subscribe to the readings MAP for this server (stable ref per server — Zustand v5
  // returns the same object reference unless it changes, so this won't trip React #185).
  const readings = useSensorStore((s) => s.readings[serverId]);
  // Backend connectivity — drives stop-on-offline for fan animations and the chart overlay.
  const online = useBackendOnline();

  // ALL sensors whose backend `type` matches (the full set this chart could draw). The DATA
  // layer (live buffer + history fetch) always collects these so toggling visibility never
  // loses buffered/historical data — the hidden filter only affects which LINES are drawn.
  const allSensors = useMemo(
    () => sensorNamesForChart(readings, chartType),
    [readings, chartType]
  );
  const { points: chartData, loading, range } = useSensorSeries(serverId, allSensors);

  const hiddenSet = useMemo(() => new Set(hiddenSensors ?? []), [hiddenSensors]);
  // Visible = matching sensors minus the user-hidden ones. Colors are keyed off allSensors
  // index so hiding one series never recolors the others.
  const visibleSensors = allSensors.filter((s) => !hiddenSet.has(s));
  const colorFor = (name: string) => {
    const i = allSensors.indexOf(name);
    return meta.basePalette[(i < 0 ? 0 : i) % meta.basePalette.length];
  };

  // Header chrome (view toggle + sensor filter) now lives in the widget card
  // HEADER via SensorChartHeaderActions (see registry) — no longer rendered
  // over the body as a floating top-right cluster.

  // --- Body: one of several states; the disconnected overlay still renders below ---
  let body: React.ReactNode;

  if (!serverId) {
    body = <div className="flex h-full items-center justify-center text-muted-foreground">—</div>;
  } else if (!meta) {
    body = <div className="flex h-full items-center justify-center text-sm text-muted-foreground">{t("widget.unknownChartType")}</div>;
  } else if (allSensors.length === 0) {
    body = (
      <div className="flex h-full flex-col items-center justify-center text-center text-sm text-muted-foreground">
        <p>{t("widget.chartNoSensors", { type: t(CHART_TYPE_LABEL[chartType]) })}</p>
        <p className="mt-1 text-xs">{t("widget.chartWaitingReadings")}</p>
      </div>
    );
  } else if (visibleSensors.length === 0) {
    body = (
      <div className="flex h-full flex-col items-center justify-center text-center text-sm text-muted-foreground">
        <p>{t("widget.voltagesNoneSelectedTitle")}</p>
        <p className="mt-1 text-xs">{t("widget.chartNoneSelectedHint")}</p>
      </div>
    );
  } else if (chartType === "fan" && view === "cards") {
    // Animated cards view — one spinning fan per visible sensor. No history needed.
    // Fit-to-widget: compute {cols,rows} from the measured container so every card is
    // visible with NO scroll; each card scales to its cell via CSS container queries.
    const { cols, rows } = bestFanGrid(visibleSensors.length, cardsSize.w, cardsSize.h);
    body = (
      <div
        ref={cardsRef}
        className="grid h-full min-h-0 place-content-center gap-2 pr-1 pt-1"
        style={{
          gridTemplateColumns: `repeat(${cols},minmax(0,${MAX_FAN_CARD_W}px))`,
          gridTemplateRows: `repeat(${rows},minmax(0,${MAX_FAN_CARD_H}px))`,
        }}
      >
        {visibleSensors.map((name) => {
          const r = readings?.[name];
          const v = r?.value;
          return (
            <FanCard
              key={name}
              name={name}
              rpm={typeof v === "number" ? v : null}
              online={online}
              t={t}
            />
          );
        })}
      </div>
    );
  } else if (range !== "live" && loading && chartData.length === 0) {
    body = (
      <div className="flex h-full items-center justify-center">
        <div className="h-5 w-5 animate-spin rounded-full border-2 border-muted-foreground border-t-transparent" />
      </div>
    );
  } else if (range !== "live" && chartData.length === 0) {
    body = (
      <div className="flex h-full flex-col items-center justify-center text-center text-sm text-muted-foreground">
        <p>{t("widget.noDataForRange")}</p>
        <p className="mt-1 text-xs">{t("widget.noDataForRangeHint")}</p>
      </div>
    );
  } else if (range === "live" && chartData.length < 2) {
    body = (
      <div className="flex h-full items-center justify-center text-sm text-muted-foreground">
        {t("widget.waitingForData")}
      </div>
    );
  } else {
    body = (
      <div className="flex h-full flex-col">
        <div className="min-h-0 flex-1">
          <ResponsiveContainer width="100%" height="100%" initialDimension={{ width: 1, height: 1 }}>
            <LineChart data={chartData} margin={{ top: 4, right: 8, left: 0, bottom: 0 }}>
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
              />
              <Tooltip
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
                formatter={(value) => (typeof value === "number" ? formatNumber(value) : String(value ?? "—"))}
              />
              {visibleSensors.map((sensor) => (
                <Line
                  key={sensor}
                  type="monotone"
                  dataKey={sensor}
                  stroke={colorFor(sensor)}
                  strokeWidth={2}
                  dot={false}
                  activeDot={{ r: 3 }}
                  connectNulls
                  opacity={allSensors.indexOf(sensor) === 0 ? 1 : 0.7}
                />
              ))}
            </LineChart>
          </ResponsiveContainer>
        </div>
        {/* Our own list instead of the library's legend: that one is measured only once, so after
            a resize the lines stayed squeezed into the space left by the old legend. */}
        <ul className="flex max-h-10 shrink-0 flex-wrap justify-center gap-x-3 overflow-y-auto pt-1 text-2xs">
          {visibleSensors.map((sensor) => (
            <li key={sensor} className="flex items-center gap-1.5">
              <span
                aria-hidden="true"
                className="h-2.5 w-2.5 shrink-0"
                style={{ background: colorFor(sensor) }}
              />
              {sensor}
            </li>
          ))}
        </ul>
      </div>
    );
  }

  // Disconnected marker — anchored to the BOTTOM-LEFT corner so it doesn't fight
  // with centered empty-state text ("No X sensors / Waiting for readings…") or with
  // the top-right control icons. Small, unobtrusive, always reachable.
  const disconnectedOverlay = !online ? (
    <div className="pointer-events-none absolute bottom-2 left-2 z-10">
      <div className="flex items-center gap-1.5 rounded-md border border-danger/30 bg-card/95 px-2 py-0.5 text-2xs font-medium text-danger shadow">
        <WifiOff className="h-3 w-3" />
        {t("power.disconnected")}
      </div>
    </div>
  ) : null;

  return (
    <div className="relative h-full">
      <div className={cn("h-full", !online && "opacity-50 grayscale transition-[filter,opacity]")}>
        {body}
      </div>
      {disconnectedOverlay}
    </div>
  );
}

/**
 * Header-action chrome for the SensorChart widget — rendered by WidgetGrid in
 * the widget card title bar (not inside the body). Owns the filter-menu open
 * state and re-implements the toggleSensor/setAll callbacks on top of the same
 * onHiddenChange / hiddenSensors / view props that drive the body, so the two
 * stay in sync without internal state sharing.
 *
 * All buttons stopPropagation on mousedown so dragging the card header isn't
 * hijacked by header-action clicks.
 */
export function SensorChartHeaderActions({
  serverId,
  chartType,
  hiddenSensors,
  onHiddenChange,
  view = "chart",
  onViewChange,
}: SensorChartProps) {
  const { t } = useTranslation();
  const readings = useSensorStore((s) => s.readings[serverId]);
  const allSensors = useMemo(
    () => sensorNamesForChart(readings, chartType),
    [readings, chartType]
  );
  const hiddenSet = useMemo(() => new Set(hiddenSensors ?? []), [hiddenSensors]);
  const visibleSensors = allSensors.filter((s) => !hiddenSet.has(s));
  const [filterOpen, setFilterOpen] = useState(false);
  const filterRef = useRef<HTMLButtonElement>(null);

  const toggleSensor = useCallback(
    (name: string) => {
      if (!onHiddenChange) return;
      const next = new Set(hiddenSensors ?? []);
      if (next.has(name)) next.delete(name);
      else next.add(name);
      onHiddenChange([...next]);
    },
    [hiddenSensors, onHiddenChange]
  );

  const setAll = useCallback(
    (show: boolean) => {
      if (!onHiddenChange) return;
      onHiddenChange(show ? [] : [...allSensors]);
    },
    [allSensors, onHiddenChange]
  );

  const viewToggle =
    chartType === "fan" && onViewChange ? (
      <button
        type="button"
        aria-label={view === "chart" ? t("widget.switchToFanCards") : t("widget.switchToChartView")}
        title={view === "chart" ? t("widget.showFansAsCards") : t("widget.showChart")}
        onMouseDown={(e) => e.stopPropagation()}
        onClick={() => onViewChange(view === "chart" ? "cards" : "chart")}
        className={HEADER_ICON_BUTTON}
      >
        {view === "chart" ? <LayoutGrid className="h-4 w-4" /> : <LineChartIcon className="h-4 w-4" />}
      </button>
    ) : null;

  const filterButton =
    onHiddenChange && allSensors.length > 0 ? (
      <button
        ref={filterRef}
        type="button"
        aria-label={t("widget.chooseSensors")}
        aria-haspopup="true"
        aria-expanded={filterOpen}
        onMouseDown={(e) => e.stopPropagation()}
        onClick={() => setFilterOpen((o) => !o)}
        className={cn(HEADER_ICON_BUTTON, hiddenSet.size > 0 && "text-link")}
        title={t("widget.chooseSensorsTitle")}
      >
        <SlidersHorizontal className="h-4 w-4" />
        {hiddenSet.size > 0 && <span>{visibleSensors.length}/{allSensors.length}</span>}
      </button>
    ) : null;

  if (!viewToggle && !filterButton) return null;

  return (
    <>
      {viewToggle}
      {filterButton}
      {filterOpen && (
        <SensorFilterMenu
          anchorRef={filterRef}
          allSensors={allSensors}
          hiddenSet={hiddenSet}
          readings={readings}
          onToggle={toggleSensor}
          onAll={setAll}
          onClose={() => setFilterOpen(false)}
        />
      )}
    </>
  );
}
