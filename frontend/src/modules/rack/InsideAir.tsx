import { useEffect, useId, useRef } from "react";
import { ACROSS } from "@/modules/rack/insidePlaces";
import type { SensorReading } from "@/stores/sensor-store";

/** How long the air is at each end, part of it out of the server, and how wide, in millimetres. */
export const AIR_LONG = 230;
const WIDE = 430;
/** From one arrow to the next in a lane. The movement is this long and then starts again. */
const STEP = 150;
const LANE = 43;
/** Where the first arrow of each lane is, so that they do not march in line. */
const STARTS = [12, 95, 48, 131, 70, 5, 110, 33, 86, 60];
const LONG = AIR_LONG + STEP;

/** From cool to hot, in degrees Celsius. Never green: that says that a part is well. */
const WARMTH: [number, [number, number, number]][] = [
  [18, [74, 158, 255]],
  [26, [56, 196, 230]],
  [28, [240, 205, 90]],
  [35, [245, 160, 60]],
  [43, [245, 115, 55]],
  [55, [239, 68, 68]],
];

/** The server has its own limits: warm air past them is at least this hot to the eye. A warning can
 *  also be for air that is too cold. */
const PAST_LIMIT: Record<string, number> = { warning: 43, critical: 55 };

/** The colour of air at that temperature; without one, that of cool air. */
export function airColor(reading: SensorReading | undefined): string {
  const degrees = reading?.value ?? 0;
  const celsius = degrees < 26 ? degrees : Math.max(degrees, PAST_LIMIT[reading?.status ?? ""] ?? 0);
  const after = WARMTH.findIndex(([from]) => celsius < from);
  const [from, a] = WARMTH[after === -1 ? WARMTH.length - 1 : Math.max(0, after - 1)];
  const [to, b] = WARMTH[after === -1 ? WARMTH.length - 1 : after];
  const part = to === from ? 0 : (celsius - from) / (to - from);
  return `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * part)).join(", ")})`;
}

/** How fast the air moves for the speed of the fans: 1 at 3500 turns a minute, still with the fans. */
export function airSpeed(fans: { value: number }[]): number {
  if (fans.length === 0) return 1;
  const mean = fans.reduce((sum, { value }) => sum + value, 0) / fans.length;
  return mean <= 0 ? 0 : Math.min(3, Math.max(0.35, mean / 3500));
}

/** Every other lane: the two halves go at slightly different speeds. */
function Lanes({ odd, arrow, seconds }: { odd: 0 | 1; arrow: string; seconds: number }) {
  return (
    <svg
      viewBox={`0 0 ${LONG} ${WIDE}`}
      className="animate-air absolute left-0 top-0 h-full max-w-none"
      style={
        {
          width: `${(100 * LONG) / AIR_LONG}%`,
          "--air-step": `${(-100 * STEP) / LONG}%`,
          animationDuration: `${seconds}s`,
        } as React.CSSProperties
      }
    >
      {STARTS.map(
        (start, lane) =>
          lane % 2 === odd &&
          [-1, 0, 1, 2].map((n) => (
            <use key={`${lane} ${n}`} href={`#${arrow}`} x={start + n * STEP} y={(lane + 0.5) * LANE} />
          ))
      )}
    </svg>
  );
}

/**
 * The air at one end of the server, going from left to right, in millimetres of the picture. Only
 * the browser's compositor moves it, so it costs next to nothing while the page stays open.
 */
export function Air({ color, speed, start }: {
  color: string;
  speed: number;
  /** How far from the left it begins. */
  start: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const id = useId().replace(/:/g, "");
  useEffect(() => {
    // Changed on the way: a new duration would make the arrows jump.
    for (const animation of ref.current?.getAnimations?.({ subtree: true }) ?? []) animation.updatePlaybackRate(speed);
  }, [speed]);
  const mm = (n: number) => `calc(var(--mm) * ${n})`;

  return (
    <div
      ref={ref}
      data-air
      aria-hidden="true"
      className="pointer-events-none absolute overflow-hidden transition-colors duration-1000 [mask-image:linear-gradient(to_right,transparent,#000_22%,#000_62%,transparent)]"
      style={{ color, left: mm(start), top: mm((ACROSS - WIDE) / 2), width: mm(AIR_LONG), height: mm(WIDE) }}
    >
      <div className="absolute inset-0 bg-current opacity-20" />
      <svg width="0" height="0" className="absolute">
        <defs>
          <linearGradient id={`${id}t`}>
            <stop offset="0" stopColor="currentColor" stopOpacity="0" />
            <stop offset="1" stopColor="currentColor" />
          </linearGradient>
          <g id={`${id}a`}>
            <polygon points="0,0 108,-2.4 108,2.4" fill={`url(#${id}t)`} />
            <path d="M99 -9 L110 0 L99 9" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
          </g>
        </defs>
      </svg>
      <Lanes odd={0} arrow={`${id}a`} seconds={1.55} />
      <Lanes odd={1} arrow={`${id}a`} seconds={1.25} />
    </div>
  );
}
