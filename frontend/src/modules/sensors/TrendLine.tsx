import { trendPath, type TrendPoint } from "@/modules/sensors/trend";

/** The line only; whoever uses it decides the size, the colour and what sits on top. */
export function TrendLine({
  points,
  time,
  domain,
  color,
}: {
  points: TrendPoint[];
  time: [number, number];
  domain: [number, number];
  color: string;
}) {
  return (
    <svg
      viewBox="0 0 100 100"
      preserveAspectRatio="none"
      className="absolute inset-0 h-full w-full overflow-visible"
      aria-hidden="true"
    >
      <path
        d={trendPath(points, time, domain)}
        fill="none"
        stroke={color}
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}
