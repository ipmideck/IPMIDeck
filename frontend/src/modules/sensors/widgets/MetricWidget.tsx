import { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { useSensorStore } from "@/stores/sensor-store";
import { useBackendOnline } from "@/stores/connection-store";
import { formatNumber } from "@/lib/number";
import { cn } from "@/lib/utils";
import { AnchoredMenu } from "@/components/common/AnchoredMenu";
import { naturalCompare, unitLabel } from "@/modules/sensors/sensorUtils";
import { ChevronsUpDown, CheckCircle2, AlertTriangle, AlertOctagon, CircleHelp } from "lucide-react";

// Stable empty-array reference for the sparkline selector. Returning a fresh `[]`
// on every render trips Zustand v5's Object.is equality check, triggering an
// infinite re-render loop (React #185). A single module-level constant keeps the
// reference stable across renders.
const EMPTY: number[] = [];

// Preference order for the smart default when the stored sensor doesn't exist on this server.
const TYPE_PRIORITY = ["temperature", "power", "fan", "voltage", "current"];

interface MetricWidgetProps {
  serverId: string;
  /** Stored sensor name from widget config (may not exist on a non-demo BMC). */
  sensorName?: string;
  label?: string;
  /** Persist a new sensor selection into the widget config (wired by WidgetGrid). */
  onSelectSensor?: (name: string) => void;
}

function Sparkline({ data, color }: { data: number[]; color: string }) {
  const gid = useId(); // unique gradient id per tile (avoids cross-widget collisions)
  // Reserve the strip even with too little data so the card layout doesn't jump
  // as readings accumulate.
  if (data.length < 2) return <div className="mt-2 h-9 w-full" aria-hidden="true" />;

  const min = Math.min(...data);
  const max = Math.max(...data);
  const range = max - min || 1;
  const W = 100;
  const H = 32;
  const coords = data.map((v, i) => {
    const x = (i / (data.length - 1)) * W;
    // 2px inner padding top/bottom so peaks/troughs aren't clipped at the edges.
    const y = H - 2 - ((v - min) / range) * (H - 4);
    return `${x},${y}`;
  });
  const line = coords.join(" ");
  const area = `0,${H} ${line} ${W},${H}`;

  // viewBox + preserveAspectRatio="none" makes the line stretch full-width; the
  // non-scaling stroke keeps it crisp regardless of the horizontal scale.
  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      preserveAspectRatio="none"
      className="mt-2 h-9 w-full"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={gid} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity={0.28} />
          <stop offset="100%" stopColor={color} stopOpacity={0} />
        </linearGradient>
      </defs>
      <polygon points={area} fill={`url(#${gid})`} />
      <polyline
        points={line}
        fill="none"
        stroke={color}
        strokeWidth={1.75}
        strokeLinecap="round"
        strokeLinejoin="round"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}

/** Single-choice sensor list for a tile. Arrow keys move the highlight, Enter selects. */
function SensorPickerMenu({
  anchorRef,
  options,
  active,
  readings,
  onSelect,
  onClose,
}: {
  anchorRef: React.RefObject<HTMLButtonElement | null>;
  options: string[];
  active: string | undefined;
  readings: Record<string, { value: number | null; unit: string } | undefined> | undefined;
  onSelect: (name: string) => void;
  onClose: () => void;
}) {
  const [highlight, setHighlight] = useState(() =>
    active ? Math.max(0, options.indexOf(active)) : 0
  );

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "ArrowDown") {
        e.preventDefault();
        setHighlight((h) => Math.min(options.length - 1, h + 1));
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        setHighlight((h) => Math.max(0, h - 1));
      } else if (e.key === "Enter") {
        e.preventDefault();
        const name = options[highlight];
        if (name) onSelect(name);
      }
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [options, highlight, onSelect]);

  return (
    <AnchoredMenu anchorRef={anchorRef} onClose={onClose} minWidth={220} role="listbox">
      <div className="min-h-0 overflow-y-auto py-1">
        {options.map((name, i) => {
          const r = readings?.[name];
          const isActive = name === active;
          const isHi = i === highlight;
          return (
            <button
              key={name}
              type="button"
              role="option"
              aria-selected={isActive}
              onMouseEnter={() => setHighlight(i)}
              onClick={() => onSelect(name)}
              className={cn(
                "flex w-full items-center justify-between gap-3 px-3 py-1.5 text-left text-sm",
                isHi ? "bg-muted" : "hover:bg-muted",
                isActive && "font-medium"
              )}
            >
              <span className="truncate">{name}</span>
              <span className="shrink-0 font-mono text-xs text-muted-foreground">
                {r?.value != null ? `${formatNumber(r.value)} ${unitLabel(r.unit)}` : "—"}
              </span>
            </button>
          );
        })}
      </div>
    </AnchoredMenu>
  );
}

export function MetricWidget({ serverId, sensorName, label, onSelectSensor }: MetricWidgetProps) {
  const { t } = useTranslation();
  // Subscribe to the readings map for this server (stable ref per server — no React #185).
  const readings = useSensorStore((s) => s.readings[serverId]);
  const online = useBackendOnline();
  const [pickerOpen, setPickerOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);

  // All numeric sensors available on this server, sorted by (type, natural name).
  const available = useMemo(() => {
    if (!readings) return [] as string[];
    return Object.entries(readings)
      .filter(([, r]) => r?.value != null) // numeric sensors only
      .sort(([an, a], [bn, b]) => {
        const ta = TYPE_PRIORITY.indexOf(a?.type ?? "");
        const tb = TYPE_PRIORITY.indexOf(b?.type ?? "");
        const ra = ta === -1 ? TYPE_PRIORITY.length : ta;
        const rb = tb === -1 ? TYPE_PRIORITY.length : tb;
        if (ra !== rb) return ra - rb;
        return naturalCompare(an, bn);
      })
      .map(([name]) => name);
  }, [readings]);

  // Smart default: keep the stored sensor if it still resolves to a reading; otherwise
  // auto-pick the highest-priority available sensor so a fresh dashboard on real hardware
  // shows a real value instead of "unknown".
  const storedExists = sensorName != null && readings?.[sensorName] != null;
  const effectiveName = storedExists ? (sensorName as string) : available[0];

  // Persist the auto-picked default ONCE, so the choice survives reloads and the config
  // stops referencing a non-existent demo name. Guarded so we never loop or re-persist.
  const persistedRef = useRef(false);
  useEffect(() => {
    if (!onSelectSensor) return;
    if (storedExists) {
      persistedRef.current = false; // stored name is valid again; allow future auto-fix
      return;
    }
    if (persistedRef.current) return;
    if (effectiveName) {
      persistedRef.current = true;
      onSelectSensor(effectiveName);
    }
  }, [storedExists, effectiveName, onSelectSensor]);

  const handleSelect = useCallback(
    (name: string) => {
      onSelectSensor?.(name);
      setPickerOpen(false);
    },
    [onSelectSensor]
  );

  const reading = effectiveName ? readings?.[effectiveName] : undefined;
  const sparkline = useSensorStore((s) =>
    effectiveName ? (s.sparklines[serverId]?.[effectiveName] ?? EMPTY) : EMPTY
  );

  if (!serverId) {
    return <div className="flex h-full items-center justify-center text-muted-foreground">—</div>;
  }

  try {
    const value = reading?.value;
    const unit = reading?.unit || "";
    const status = reading?.status || "unknown";
    // The sensor name is already shown by the card header and the picker, so only
    // render an inner label when the user set a CUSTOM one that differs from it.
    const customLabel = label && label !== effectiveName ? label : null;

    // D-04: status pairs the semantic color with a distinct icon shape AND a
    // translated label — never color alone. Uses the foundation --color-success/
    // warning/danger tokens (text-success / text-warning / text-danger) instead of
    // the old hardcoded emerald/yellow/red-500 (Consistency P2).
    const badgeBg =
      status === "ok" ? "bg-success/10 text-success" :
      status === "warning" ? "bg-warning/10 text-warning" :
      status === "critical" ? "bg-danger/10 text-danger" : "bg-muted text-muted-foreground";
    const StatusIcon =
      status === "ok" ? CheckCircle2 :
      status === "warning" ? AlertTriangle :
      status === "critical" ? AlertOctagon : CircleHelp;
    // Translated label for EVERY status — no raw untranslated string leaks to the UI.
    const statusLabel =
      status === "ok" ? t("widget.statusNormal") :
      status === "warning" ? t("widget.statusWarning") :
      status === "critical" ? t("widget.statusCritical") : t("widget.statusUnknown");

    const chartColor =
      unit === "C" ? "#2563eb" :
      unit === "RPM" ? "#f59e0b" :
      unit === "W" ? "#8b5cf6" :
      unit === "V" ? "#10b981" :
      unit === "A" ? "#06b6d4" : "#a1a1aa";

    return (
      <div className={cn("relative flex h-full flex-col", !online && "opacity-50 grayscale transition-[filter,opacity]")}>
        {/* Sensor picker. The card header already names the sensor, so this is an icon button
            instead of a second copy of the name. */}
        {onSelectSensor && available.length > 0 && (
          <div className="absolute -right-1 -top-1 z-20">
            <button
              ref={triggerRef}
              type="button"
              aria-label={t("widget.selectSensor")}
              aria-haspopup="listbox"
              aria-expanded={pickerOpen}
              onMouseDown={(e) => e.stopPropagation()}
              onClick={() => setPickerOpen((p) => !p)}
              title={t("widget.selectSensor")}
              className="flex h-7 w-7 items-center justify-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground"
            >
              <ChevronsUpDown className="h-4 w-4" aria-hidden="true" />
            </button>
            {pickerOpen && (
              <SensorPickerMenu
                anchorRef={triggerRef}
                options={available}
                active={effectiveName}
                readings={readings}
                onSelect={handleSelect}
                onClose={() => setPickerOpen(false)}
              />
            )}
          </div>
        )}

        <div className="flex flex-1 flex-col justify-center">
          {/* Hierarchy (D-06): the metric value is the lead element on each tile —
              larger + tighter so it reads from across the room (wall-display scan). */}
          <div className="font-mono text-3xl font-bold leading-none tracking-tight text-foreground">
            {value !== null && value !== undefined ? (
              <>
                {formatNumber(value, Number.isInteger(value) ? 0 : 1)}
                <span className="ml-0.5 text-base font-normal text-muted-foreground">{unitLabel(unit)}</span>
              </>
            ) : (
              <span className="text-muted-foreground">—</span>
            )}
          </div>
          <div className="mt-2 flex items-center gap-2">
            <span className={cn("inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-2xs font-semibold", badgeBg)}>
              <StatusIcon className="h-3 w-3 shrink-0" aria-hidden="true" />
              {statusLabel}
            </span>
            {customLabel && (
              <span className="truncate text-xs text-muted-foreground">{customLabel}</span>
            )}
          </div>
        </div>
        <Sparkline data={Array.isArray(sparkline) ? sparkline : []} color={chartColor} />
      </div>
    );
  } catch {
    return <div className="flex h-full items-center justify-center text-muted-foreground">—</div>;
  }
}
