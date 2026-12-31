import { useId, useLayoutEffect, useMemo, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { X } from "lucide-react";
import { toast } from "sonner";
import { formatNumber } from "@/lib/number";
import { cn } from "@/lib/utils";

export interface CurvePoint {
  temp: number;
  speed: number;
}

export const TEMP_MIN = 20;
export const TEMP_MAX = 100;
const PAD = { left: 56, right: 20, top: 34, bottom: 46 };
const FONT = 12;

/**
 * Thermal bands shared by the curve, its points and the temperature chips. `pill` is the darker
 * shade that carries white text.
 */
const TEMP_BANDS = [
  { upTo: 50, base: "#22c55e", pill: "#15803d" },
  { upTo: 65, base: "#eab308", pill: "#a16207" },
  { upTo: 80, base: "#f97316", pill: "#c2410c" },
  { upTo: Infinity, base: "#ef4444", pill: "#b91c1c" },
];

export function tempBand(temp: number) {
  return TEMP_BANDS.find((b) => temp < b.upTo) ?? TEMP_BANDS[TEMP_BANDS.length - 1];
}

const clamp = (n: number, min: number, max: number) => Math.max(min, Math.min(max, n));

/** Fan speed the curve gives at a temperature: straight lines between points, flat outside. */
export function speedAt(points: CurvePoint[], temp: number): number | null {
  if (points.length < 2) return null;
  if (temp <= points[0].temp) return points[0].speed;
  for (let i = 1; i < points.length; i++) {
    const a = points[i - 1];
    const b = points[i];
    if (temp <= b.temp) {
      return Math.round(a.speed + ((temp - a.temp) / (b.temp - a.temp || 1)) * (b.speed - a.speed));
    }
  }
  return points[points.length - 1].speed;
}

function range(from: number, to: number, step: number): number[] {
  return Array.from({ length: Math.floor((to - from) / step) + 1 }, (_, i) => from + i * step);
}

/** The thermal bands along the temperature axis: stops at 50, 65 and 80 °C. */
export function CurveGradient({ id, from, to }: { id: string; from: number; to: number }) {
  return (
    <linearGradient id={id} x1={from} x2={to} y1="0" y2="0" gradientUnits="userSpaceOnUse">
      <stop offset="37.5%" stopColor="#22c55e" />
      <stop offset="56.25%" stopColor="#eab308" />
      <stop offset="75%" stopColor="#f97316" />
      <stop offset="100%" stopColor="#ef4444" />
    </linearGradient>
  );
}

interface CurveEditorProps {
  points: CurvePoint[];
  onChange: (points: CurvePoint[]) => void;
  currentTemp: number | null;
}

/**
 * Fan curve editor. Drawn at the size of its container, so text and points keep their size on
 * every screen. A point moves with the mouse, a finger or the arrow keys, always between its two
 * neighbours; a click on an empty spot adds one; the list below removes one.
 */
export function CurveEditor({ points, onChange, currentTemp }: CurveEditorProps) {
  const { t } = useTranslation();
  const gradientId = `curve-${useId()}`;
  const boxRef = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ w: 640, h: 360 });
  const [dragging, setDragging] = useState<number | null>(null);

  useLayoutEffect(() => {
    const box = boxRef.current;
    if (!box) return;
    const measure = () => {
      if (box.clientWidth && box.clientHeight) setSize({ w: box.clientWidth, h: box.clientHeight });
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(box);
    return () => observer.disconnect();
  }, []);

  const sorted = useMemo(() => [...points].sort((a, b) => a.temp - b.temp), [points]);

  const plotW = Math.max(1, size.w - PAD.left - PAD.right);
  const plotH = Math.max(1, size.h - PAD.top - PAD.bottom);
  const right = PAD.left + plotW;
  const bottom = PAD.top + plotH;
  const x = (temp: number) => PAD.left + ((temp - TEMP_MIN) / (TEMP_MAX - TEMP_MIN)) * plotW;
  const y = (speed: number) => PAD.top + (1 - speed / 100) * plotH;

  const fromEvent = (e: { clientX: number; clientY: number }) => {
    const rect = boxRef.current!.getBoundingClientRect();
    const px = e.clientX - rect.left;
    const py = e.clientY - rect.top;
    return {
      inside: px >= PAD.left && px <= right && py >= PAD.top && py <= bottom,
      temp: Math.round(clamp(TEMP_MIN + ((px - PAD.left) / plotW) * (TEMP_MAX - TEMP_MIN), TEMP_MIN, TEMP_MAX)),
      speed: Math.round(clamp(100 - ((py - PAD.top) / plotH) * 100, 0, 100)),
    };
  };

  const movePoint = (index: number, temp: number, speed: number) => {
    const low = index > 0 ? sorted[index - 1].temp + 1 : TEMP_MIN;
    const high = index < sorted.length - 1 ? sorted[index + 1].temp - 1 : TEMP_MAX;
    const next = {
      temp: low > high ? sorted[index].temp : clamp(temp, low, high),
      speed: clamp(speed, 0, 100),
    };
    onChange(sorted.map((p, i) => (i === index ? next : p)));
  };

  const removePoint = (index: number) => {
    if (sorted.length <= 2) {
      toast.error(t("fanpilot.curveMin2Points"));
      return;
    }
    onChange(sorted.filter((_, i) => i !== index));
  };

  const addPoint = (e: React.MouseEvent) => {
    const { inside, temp, speed } = fromEvent(e);
    if (!inside || sorted.some((p) => Math.abs(p.temp - temp) < 2)) return;
    onChange([...sorted, { temp, speed }].sort((a, b) => a.temp - b.temp));
  };

  const onPointKeyDown = (e: React.KeyboardEvent, index: number) => {
    const { temp, speed } = sorted[index];
    const step = e.shiftKey ? 5 : 1;
    if (e.key === "ArrowLeft") movePoint(index, temp - step, speed);
    else if (e.key === "ArrowRight") movePoint(index, temp + step, speed);
    else if (e.key === "ArrowUp") movePoint(index, temp, speed + step);
    else if (e.key === "ArrowDown") movePoint(index, temp, speed - step);
    else if (e.key === "Delete" || e.key === "Backspace") removePoint(index);
    else return;
    e.preventDefault();
  };

  const line = sorted.map((p) => `${x(p.temp)},${y(p.speed)}`).join(" L ");
  const tempTicks = range(TEMP_MIN, TEMP_MAX, 10);
  const speedTicks = range(0, 100, 10);
  const pointLabel = (p: CurvePoint) => `${p.temp}°C / ${p.speed}%`;

  /** White-on-colour label centred on `cx`, kept inside the drawing. */
  const pill = (cx: number, top: number, text: string, fill: string) => {
    const w = text.length * 7.2 + 16;
    const left = clamp(cx - w / 2, 2, size.w - w - 2);
    return (
      <g pointerEvents="none">
        <rect x={left} y={top} width={w} height={22} rx={5} fill={fill} />
        <text x={left + w / 2} y={top + 15.5} textAnchor="middle" fill="#fff" fontSize={FONT} fontWeight={700}>
          {text}
        </text>
      </g>
    );
  };

  const showTemp = currentTemp !== null && currentTemp >= TEMP_MIN && currentTemp <= TEMP_MAX;
  const currentSpeed = showTemp ? speedAt(sorted, currentTemp) : null;

  return (
    <div className="flex h-full min-h-0 flex-col gap-3">
      <div ref={boxRef} className="relative min-h-[260px] flex-1 rounded-lg border border-border bg-card shadow-md">
        <svg
          width={size.w}
          height={size.h}
          className="absolute inset-0 select-none"
          role="group"
          aria-label={t("fanpilot.axisFanSpeed")}
          onClick={addPoint}
        >
          <defs>
            <CurveGradient id={gradientId} from={PAD.left} to={right} />
          </defs>

          <rect x={PAD.left} y={PAD.top} width={plotW} height={plotH} rx={4} className="cursor-crosshair fill-muted/40" />

          <g className="stroke-border" pointerEvents="none">
            {tempTicks.map((v) => (
              <line key={v} x1={x(v)} x2={x(v)} y1={PAD.top} y2={bottom} strokeDasharray="2 4" />
            ))}
            {speedTicks.map((v) => (
              <line key={v} x1={PAD.left} x2={right} y1={y(v)} y2={y(v)} strokeDasharray="2 4" />
            ))}
          </g>

          <g className="fill-muted-foreground" fontSize={FONT} pointerEvents="none">
            {tempTicks
              .filter((v) => plotW > 520 || v % 20 === 0)
              .map((v) => (
                <text key={v} x={x(v)} y={bottom + 18} textAnchor="middle">{v}°C</text>
              ))}
            {speedTicks
              .filter((v) => v % 20 === 0)
              .map((v) => (
                <text key={v} x={PAD.left - 8} y={y(v) + 4} textAnchor="end">{v}%</text>
              ))}
            <text x={PAD.left + plotW / 2} y={size.h - 8} textAnchor="middle" fontWeight={500}>
              {t("fanpilot.axisTemperature")}
            </text>
            <text
              x={14}
              y={PAD.top + plotH / 2}
              textAnchor="middle"
              fontWeight={500}
              transform={`rotate(-90, 14, ${PAD.top + plotH / 2})`}
            >
              {t("fanpilot.axisFanSpeed")}
            </text>
          </g>

          {sorted.length > 0 && (
            <g pointerEvents="none">
              <path
                d={`M ${x(sorted[0].temp)},${bottom} L ${line} L ${x(sorted[sorted.length - 1].temp)},${bottom} Z`}
                fill={`url(#${gradientId})`}
                opacity={0.18}
              />
              <path
                d={`M ${line}`}
                fill="none"
                stroke={`url(#${gradientId})`}
                strokeWidth={3}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </g>
          )}

          {/* Where the server is right now: a line at the live temperature, a dot on the curve. */}
          {showTemp && (
            <g pointerEvents="none">
              <line
                x1={x(currentTemp)}
                x2={x(currentTemp)}
                y1={PAD.top}
                y2={bottom}
                stroke={tempBand(currentTemp).base}
                strokeWidth={1.5}
                strokeDasharray="4 3"
              />
              {pill(x(currentTemp), PAD.top - 27, `${formatNumber(currentTemp)}°C`, tempBand(currentTemp).pill)}
              {currentSpeed !== null && (
                <>
                  <circle cx={x(currentTemp)} cy={y(currentSpeed)} r={11} fill={tempBand(currentTemp).base} opacity={0.25} />
                  <circle cx={x(currentTemp)} cy={y(currentSpeed)} r={5} fill={tempBand(currentTemp).base} />
                </>
              )}
            </g>
          )}

          {sorted.map((p, i) => (
            <g
              key={i}
              role="slider"
              tabIndex={0}
              aria-label={t("fanpilot.pointAria", { number: i + 1 })}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={p.speed}
              aria-valuetext={pointLabel(p)}
              className={cn("touch-none rounded-full", dragging === i ? "cursor-grabbing" : "cursor-grab")}
              onKeyDown={(e) => onPointKeyDown(e, i)}
              onClick={(e) => e.stopPropagation()}
              onContextMenu={(e) => {
                e.preventDefault();
                removePoint(i);
              }}
              onPointerDown={(e) => {
                if (e.button !== 0) return;
                e.currentTarget.setPointerCapture(e.pointerId);
                setDragging(i);
              }}
              onPointerMove={(e) => {
                if (dragging !== i) return;
                const at = fromEvent(e);
                movePoint(i, at.temp, at.speed);
              }}
              onPointerUp={() => setDragging(null)}
              onPointerCancel={() => setDragging(null)}
            >
              {/* The hit area is wider than the dot, for fingers. */}
              <circle cx={x(p.temp)} cy={y(p.speed)} r={18} fill="transparent" />
              <circle
                cx={x(p.temp)}
                cy={y(p.speed)}
                r={dragging === i ? 8 : 6.5}
                fill={tempBand(p.temp).base}
                className="stroke-card"
                strokeWidth={2}
              />
            </g>
          ))}

          {dragging !== null && sorted[dragging] && (
            pill(
              x(sorted[dragging].temp),
              Math.max(2, y(sorted[dragging].speed) - 40),
              pointLabel(sorted[dragging]),
              "#18181b"
            )
          )}
        </svg>
      </div>

      <ul className="flex shrink-0 flex-wrap gap-1.5">
        {sorted.map((p, i) => (
          <li
            key={i}
            className="inline-flex items-center rounded-md border border-border bg-card pl-2.5 font-mono text-xs"
          >
            {pointLabel(p)}
            <button
              type="button"
              onClick={() => removePoint(i)}
              aria-label={t("fanpilot.removePoint", { point: pointLabel(p) })}
              title={t("fanpilot.removePoint", { point: pointLabel(p) })}
              className="ml-1 inline-flex min-h-(--control-min) min-w-9 items-center justify-center rounded-r-md text-muted-foreground hover:bg-muted hover:text-danger md:min-h-7 md:min-w-7"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
