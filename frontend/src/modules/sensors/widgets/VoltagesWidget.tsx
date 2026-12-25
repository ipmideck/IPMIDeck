import { useCallback, useMemo, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  AlertOctagon,
  AlertTriangle,
  CheckCircle2,
  CircleHelp,
  LineChart as LineChartIcon,
  List,
  SlidersHorizontal,
} from "lucide-react";
import { useSensorStore, type SensorReading } from "@/stores/sensor-store";
import { useBackendOnline } from "@/stores/connection-store";
import { useDateTimeFormat } from "@/stores/display-prefs-store";
import { formatNumber } from "@/lib/number";
import { cn, HEADER_ICON_BUTTON } from "@/lib/utils";
import { sensorNamesForType } from "@/modules/sensors/sensorUtils";
import { SensorFilterMenu } from "@/modules/sensors/SensorFilterMenu";
import { TrendLine } from "@/modules/sensors/TrendLine";
import {
  nearestPoint,
  trendDomain,
  trendPosition,
  type TrendPoint,
} from "@/modules/sensors/trend";
import { useSensorSeries } from "@/modules/sensors/useSensorSeries";

export type VoltagesView = "list" | "chart";

interface VoltagesWidgetProps {
  serverId: string;
  /** Sensor names hidden from this widget (persisted per widget). Defaults to none (show all). */
  hiddenSensors?: string[];
  /** Persist the new hidden-set into the widget config. Wired by WidgetGrid via onConfigChange. */
  onHiddenChange?: (hidden: string[]) => void;
  view?: VoltagesView;
  onViewChange?: (view: VoltagesView) => void;
}

const NO_VALUES: Record<string, number[]> = {};

interface Voltage {
  name: string;
  /** Power supply it belongs to: a voltage whose trailing number matches a current sensor. */
  psu?: string;
}

/** Every voltage of the server: the board's first, then those of the power supplies. */
function useVoltages(serverId: string) {
  const readings = useSensorStore((s) => s.readings[serverId]);
  const voltages = useMemo(() => {
    const trailingNumber = (s: string) => s.match(/(\d+)\s*$/)?.[1];
    const supplies = new Set(sensorNamesForType(readings, "current").map(trailingNumber));
    const all: Voltage[] = sensorNamesForType(readings, "voltage").map((name) => {
      const number = trailingNumber(name);
      return { name, psu: number != null && supplies.has(number) ? number : undefined };
    });
    return [...all.filter((v) => !v.psu), ...all.filter((v) => v.psu)];
  }, [readings]);
  return { readings, voltages };
}

/** 0.82, 12.14, 48.2, 230: as many decimals as mean something at that size. */
function formatVolts(value: number): string {
  const size = Math.abs(value);
  return formatNumber(value, size >= 100 ? 0 : size >= 20 ? 1 : 2);
}

/** Status as a shape and a word, never as a colour alone. */
function statusMeta(status: string | undefined) {
  switch (status) {
    case "ok":
      return { Icon: CheckCircle2, tone: "text-success", labelKey: "widget.statusNormal" };
    case "warning":
      return { Icon: AlertTriangle, tone: "text-warning", labelKey: "widget.statusWarning" };
    case "critical":
      return { Icon: AlertOctagon, tone: "text-danger", labelKey: "widget.statusCritical" };
    default:
      return { Icon: CircleHelp, tone: "text-muted-foreground", labelKey: "widget.statusUnknown" };
  }
}

/** One colour for every voltage: the line only changes it when the BMC reports a problem. */
function lineColor(status: string | undefined): string {
  if (status === "critical") return "var(--color-danger)";
  if (status === "warning") return "var(--color-warning)";
  return "var(--color-chart-1)";
}

/**
 * Long names often differ only at the end ("P1 DIMM Bank Voltage A" and "... B"), so when there is
 * no room the middle is cut and a short last word stays.
 */
function VoltageName({ voltage }: { voltage: Voltage }) {
  const { name, psu } = voltage;
  const cut = name.lastIndexOf(" ");
  const ending = cut > 0 && name.length - cut <= 4 ? name.slice(cut) : "";
  return (
    <span className="flex min-w-0" title={psu ? `${name} · PSU ${psu}` : name}>
      <span className="truncate">{name.slice(0, name.length - ending.length)}</span>
      {ending && <span className="shrink-0 whitespace-pre">{ending}</span>}
      {psu && (
        <span className="hidden shrink-0 whitespace-pre text-muted-foreground @[17rem]:inline"> · PSU {psu}</span>
      )}
    </span>
  );
}

/** View switch and sensor filter for the card's title bar. */
export function VoltagesHeaderActions({
  serverId,
  hiddenSensors,
  onHiddenChange,
  view = "list",
  onViewChange,
}: VoltagesWidgetProps) {
  const { t } = useTranslation();
  const { readings, voltages } = useVoltages(serverId);
  const names = useMemo(() => voltages.map((v) => v.name), [voltages]);
  const [open, setOpen] = useState(false);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const hiddenSet = useMemo(() => new Set(hiddenSensors ?? []), [hiddenSensors]);
  const close = useCallback(() => setOpen(false), []);

  if (names.length === 0) return null;
  const visibleCount = names.filter((n) => !hiddenSet.has(n)).length;
  const switchLabel = view === "list" ? t("widget.showChart") : t("widget.showList");

  return (
    <>
      {onViewChange && (
        <button
          type="button"
          aria-label={switchLabel}
          title={switchLabel}
          onMouseDown={(e) => e.stopPropagation()}
          onClick={() => onViewChange(view === "list" ? "chart" : "list")}
          className={HEADER_ICON_BUTTON}
        >
          {view === "list" ? <LineChartIcon className="h-4 w-4" /> : <List className="h-4 w-4" />}
        </button>
      )}
      {onHiddenChange && (
        <button
          ref={buttonRef}
          type="button"
          aria-label={t("widget.chooseSensors")}
          aria-haspopup="true"
          aria-expanded={open}
          title={t("widget.chooseSensorsTitle")}
          onMouseDown={(e) => e.stopPropagation()}
          onClick={() => setOpen((o) => !o)}
          className={cn(HEADER_ICON_BUTTON, visibleCount < names.length && "text-link")}
        >
          <SlidersHorizontal className="h-4 w-4" />
          {visibleCount < names.length && <span>{visibleCount}/{names.length}</span>}
        </button>
      )}
      {open && onHiddenChange && (
        <SensorFilterMenu
          anchorRef={buttonRef}
          allSensors={names}
          hiddenSet={hiddenSet}
          readings={readings}
          onToggle={(name) =>
            onHiddenChange(
              hiddenSet.has(name) ? [...hiddenSet].filter((n) => n !== name) : [...hiddenSet, name]
            )
          }
          onAll={(show) => onHiddenChange(show ? [] : [...names])}
          onClose={close}
        />
      )}
    </>
  );
}

type Readings = Record<string, SensorReading> | undefined;

/** One row per voltage: name, last few minutes, value, state. */
function VoltageList({
  serverId,
  voltages,
  readings,
}: {
  serverId: string;
  voltages: Voltage[];
  readings: Readings;
}) {
  const { t } = useTranslation();
  const recent = useSensorStore((s) => s.sparklines[serverId]) ?? NO_VALUES;

  return (
    <ul className="flex h-full flex-col divide-y divide-border overflow-y-auto pr-1">
      {voltages.map((voltage) => {
        const reading = readings?.[voltage.name];
        const status = statusMeta(reading?.status);
        const points: TrendPoint[] = (recent[voltage.name] ?? []).map((v, t) => ({ t, v }));
        return (
          // On a one-column card a long name takes the first line and pushes the value below it.
          <li
            key={voltage.name}
            className="flex max-h-16 min-h-9 shrink-0 grow flex-wrap content-center items-center justify-end gap-x-3 py-0.5 @[17rem]:flex-nowrap"
          >
            <div className="min-w-0 max-w-full flex-auto text-sm @[17rem]:flex-1">
              <VoltageName voltage={voltage} />
            </div>
            <div className="relative hidden h-6 w-20 shrink-0 @[17rem]:block @[30rem]:w-40">
              {points.length > 1 && (
                <TrendLine
                  points={points}
                  time={[0, points.length - 1]}
                  domain={trendDomain(points)}
                  color={lineColor(reading?.status)}
                />
              )}
            </div>
            <div className="shrink-0 text-right font-mono text-base font-semibold tabular-nums @[17rem]:w-20">
              {reading?.value != null ? (
                <>
                  {formatVolts(reading.value)}
                  <span className="ml-1 text-xs font-normal text-muted-foreground">V</span>
                </>
              ) : (
                <span className="text-muted-foreground">—</span>
              )}
            </div>
            <div
              className={cn("flex shrink-0 items-center gap-1.5 text-xs font-medium @[30rem]:w-24", status.tone)}
              title={t(status.labelKey)}
            >
              <status.Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span className="sr-only truncate @[30rem]:not-sr-only">{t(status.labelKey)}</span>
            </div>
          </li>
        );
      })}
    </ul>
  );
}

/**
 * One strip per voltage, each on its own scale: on a shared one 12 V and 0.8 V would both be flat
 * lines. Pointing at a moment, or moving with the arrow keys, reads every strip at that moment.
 */
function VoltageChart({
  serverId,
  voltages,
  readings,
}: {
  serverId: string;
  voltages: Voltage[];
  readings: Readings;
}) {
  const { t } = useTranslation();
  const { formatTime, formatDateTime } = useDateTimeFormat();
  const names = useMemo(() => voltages.map((v) => v.name), [voltages]);
  const { points, loading, range } = useSensorSeries(serverId, names);
  const [reading, setReading] = useState<number | null>(null);

  const series = useMemo(() => {
    const byName: Record<string, TrendPoint[]> = {};
    for (const name of names) {
      byName[name] = [];
      for (const p of points) {
        const v = p[name];
        if (typeof v === "number") byName[name].push({ t: new Date(p.time).getTime(), v });
      }
    }
    return byName;
  }, [names, points]);
  const times = useMemo(() => points.map((p) => new Date(p.time).getTime()), [points]);

  if (range !== "live" && loading && points.length === 0) {
    return (
      <div className="flex h-full items-center justify-center">
        <div className="h-5 w-5 animate-spin rounded-full border-2 border-muted-foreground border-t-transparent" />
      </div>
    );
  }
  if (points.length < 2) {
    return (
      <div className="flex h-full flex-col items-center justify-center text-center text-sm text-muted-foreground">
        <p>{range === "live" ? t("widget.waitingForData") : t("widget.noDataForRange")}</p>
        {range !== "live" && <p className="mt-1 text-xs">{t("widget.noDataForRangeHint")}</p>}
      </div>
    );
  }

  const time: [number, number] = [times[0], times[times.length - 1]];
  const clock = (at: number) =>
    range === "live" || range === "1h"
      ? formatTime(at, { seconds: range === "live", clock24: true })
      : formatDateTime(at, { seconds: false, clock24: true });

  function readAt(e: React.PointerEvent<HTMLElement>) {
    const box = e.currentTarget.getBoundingClientRect();
    if (box.width <= 0) return;
    const share = Math.min(1, Math.max(0, (e.clientX - box.left) / box.width));
    setReading(time[0] + share * (time[1] - time[0]));
  }

  function moveReading(e: React.KeyboardEvent) {
    if (e.key === "Escape" && reading !== null) {
      e.stopPropagation();
      setReading(null);
      return;
    }
    if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
    e.preventDefault();
    const now = reading ?? time[1];
    const at = times.reduce((b, v, i) => (Math.abs(v - now) < Math.abs(times[b] - now) ? i : b), 0);
    const step = e.key === "ArrowLeft" ? -1 : reading === null ? 0 : 1;
    setReading(times[Math.min(times.length - 1, Math.max(0, at + step))]);
  }

  // Start and end of the period, or the moment being read.
  const timeAxis = (extra?: string) => (
    <div className={cn("flex pl-20 text-2xs tabular-nums text-muted-foreground @[22rem]:pr-20 @[34rem]:pl-32 @[40rem]:pl-24", extra)}>
      <div className="flex flex-1 justify-between gap-2 whitespace-nowrap">
        {reading === null ? (
          <>
            <span className="hidden @[14rem]:inline">{clock(time[0])}</span>
            <span className="ml-auto">{clock(time[1])}</span>
          </>
        ) : (
          <span className="flex-1 text-center font-medium text-foreground">{clock(reading)}</span>
        )}
      </div>
    </div>
  );

  return (
    <div
      role="group"
      aria-label={t("widget.voltageChartLabel")}
      tabIndex={0}
      onKeyDown={moveReading}
      onBlur={() => setReading(null)}
      onPointerLeave={() => setReading(null)}
      className="flex h-full flex-col gap-1 rounded-sm"
    >
      {/* Strips and axis both keep room for a scrollbar, so the times stay under the lines. */}
      <div className="grid min-h-0 flex-1 auto-rows-[minmax(2.25rem,1fr)] gap-x-6 gap-y-1.5 overflow-y-auto pr-1 [scrollbar-gutter:stable] @[40rem]:grid-cols-2">
        {voltages.map((voltage) => {
          const line = series[voltage.name];
          const status = readings?.[voltage.name]?.status;
          const { Icon, tone, labelKey } = statusMeta(status);
          const domain = trendDomain(line);
          const read = reading !== null ? nearestPoint(line, reading) : null;
          const latest = readings?.[voltage.name]?.value;
          const shown = read?.v ?? latest;
          const mark = read && trendPosition(read, time, domain);
          // The latest reading reaches the line a moment later, but already counts as highest or lowest.
          const values = line.map((p) => p.v);
          if (latest != null && values.length > 0) values.push(latest);
          return (
            <div key={voltage.name} className="flex min-w-0 items-center">
              <div className="w-20 shrink-0 pr-2 text-xs leading-tight @[34rem]:w-32 @[40rem]:w-24">
                <VoltageName voltage={voltage} />
                <span className="flex items-center gap-1 font-mono text-sm font-semibold tabular-nums">
                  {shown != null ? `${formatVolts(shown)} V` : "—"}
                  {status !== "ok" && (
                    <Icon className={cn("h-3.5 w-3.5 shrink-0", tone)} role="img" aria-label={t(labelKey)} />
                  )}
                </span>
              </div>
              <div
                className="relative h-full min-w-0 flex-1 cursor-crosshair touch-pan-y border-b border-border"
                onPointerMove={readAt}
                onPointerDown={readAt}
              >
                {line.length > 0 && (
                  <TrendLine points={line} time={time} domain={domain} color={lineColor(status)} />
                )}
                {mark && (
                  <>
                    <span
                      aria-hidden="true"
                      className="absolute inset-y-0 w-px bg-muted-foreground/60"
                      style={{ left: `${mark.x}%` }}
                    />
                    <span
                      aria-hidden="true"
                      className="absolute h-2 w-2 -translate-x-1/2 -translate-y-1/2 rounded-full ring-2 ring-card"
                      style={{ left: `${mark.x}%`, top: `${mark.y}%`, background: lineColor(status) }}
                    />
                  </>
                )}
              </div>
              {/* Highest and lowest of the period, where the line reaches them. */}
              <dl className="hidden w-20 shrink-0 flex-col gap-0.5 pl-2 text-2xs text-muted-foreground @[22rem]:flex">
                {values.length > 0 &&
                  ([["power.max", Math.max(...values)], ["power.min", Math.min(...values)]] as const).map(
                    ([key, value]) => (
                      <div key={key} className="flex justify-between gap-1 leading-tight">
                        <dt className="truncate">{t(key)}</dt>
                        <dd className="font-mono tabular-nums text-foreground">{formatVolts(value)}</dd>
                      </div>
                    )
                  )}
              </dl>
            </div>
          );
        })}
      </div>
      <div className="grid shrink-0 gap-x-6 overflow-hidden pr-1 [scrollbar-gutter:stable] @[40rem]:grid-cols-2">
        {timeAxis()}
        {/* Two columns of strips on a wide card, so a second axis. */}
        {voltages.length > 1 && timeAxis("hidden @[40rem]:flex")}
      </div>
    </div>
  );
}

export function VoltagesWidget({ serverId, hiddenSensors, view = "list" }: VoltagesWidgetProps) {
  const { t } = useTranslation();
  const { readings, voltages } = useVoltages(serverId);
  const online = useBackendOnline();
  const visible = useMemo(
    () => voltages.filter((v) => !hiddenSensors?.includes(v.name)),
    [voltages, hiddenSensors]
  );

  if (!serverId) {
    return <div className="flex h-full items-center justify-center text-muted-foreground">—</div>;
  }

  if (visible.length === 0) {
    const none = voltages.length === 0;
    return (
      <div className="flex h-full flex-col items-center justify-center text-center text-sm text-muted-foreground">
        <p>
          {none
            ? t("widget.chartNoSensors", { type: t("widget.titleVoltages") })
            : t("widget.voltagesNoneSelectedTitle")}
        </p>
        <p className="mt-1 text-xs">
          {none ? t("widget.chartWaitingReadings") : t("widget.voltagesNoneSelectedHint")}
        </p>
      </div>
    );
  }

  const View = view === "chart" ? VoltageChart : VoltageList;
  return (
    <div className={cn("h-full", !online && "opacity-50 grayscale transition-[filter,opacity]")}>
      <View serverId={serverId} voltages={visible} readings={readings} />
    </div>
  );
}
