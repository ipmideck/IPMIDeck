import { useId } from "react";
import { cn } from "@/lib/utils";
import {
  CurveGradient,
  TEMP_MAX,
  TEMP_MIN,
  speedAt,
  tempBand,
  type CurvePoint,
} from "@/modules/fanpilot/CurveEditor";

const SPAN = TEMP_MAX - TEMP_MIN;
/** Room above and below, so a line at 0 or 100% is not cut. */
const EDGE = 8;

/** The shape of a fan curve, at the size of its box, with a dot where the server is now. */
export function MiniCurve({ points, temp, className }: {
  points: CurvePoint[];
  temp?: number | null;
  className?: string;
}) {
  const id = `mini-${useId()}`;
  const sorted = [...points].sort((a, b) => a.temp - b.temp);
  if (sorted.length === 0) return null;
  // Flat before the first point and after the last, as the fans do.
  const line = [{ ...sorted[0], temp: TEMP_MIN }, ...sorted, { ...sorted[sorted.length - 1], temp: TEMP_MAX }]
    .map((p) => `${p.temp - TEMP_MIN},${100 - p.speed}`)
    .join(" L ");
  const at = temp == null ? null : Math.max(TEMP_MIN, Math.min(TEMP_MAX, temp));
  const speed = at === null ? null : speedAt(sorted, at);

  return (
    <span aria-hidden="true" className={cn("relative block", className)}>
      <svg
        viewBox={`0 ${-EDGE} ${SPAN} ${100 + EDGE * 2}`}
        preserveAspectRatio="none"
        className="absolute inset-0 h-full w-full"
      >
        <defs>
          <CurveGradient id={id} from={0} to={SPAN} />
        </defs>
        <path d={`M 0,100 L ${line} L ${SPAN},100 Z`} fill={`url(#${id})`} opacity={0.16} />
        <path
          d={`M ${line}`}
          fill="none"
          stroke={`url(#${id})`}
          strokeWidth={2}
          strokeLinejoin="round"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
      {at !== null && speed !== null && (
        <span
          className="absolute h-2 w-2 -translate-x-1/2 -translate-y-1/2 rounded-full ring-2 ring-card"
          style={{
            left: `${((at - TEMP_MIN) / SPAN) * 100}%`,
            top: `${((100 - speed + EDGE) / (100 + EDGE * 2)) * 100}%`,
            background: tempBand(at).base,
          }}
        />
      )}
    </span>
  );
}
