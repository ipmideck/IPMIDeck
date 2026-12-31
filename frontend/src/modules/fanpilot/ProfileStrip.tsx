import { useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";
import { Fan, Plus } from "lucide-react";
import { formatNumber } from "@/lib/number";
import { cn } from "@/lib/utils";
import { speedAt, type CurvePoint } from "@/modules/fanpilot/CurveEditor";
import type { FanGroup } from "@/modules/fanpilot/fanGroups";
import { GroupMark } from "@/modules/fanpilot/GroupMark";
import type { GroupProfile } from "@/modules/fanpilot/GroupSetting";
import { MiniCurve } from "@/modules/fanpilot/MiniCurve";
import { profileDescription, profileName } from "@/modules/fanpilot/profileText";
import { combineTemps } from "@/modules/fanpilot/sourceSensors";
import type { SensorReading } from "@/stores/sensor-store";

export interface CurveProfile extends GroupProfile {
  description: string;
  curve_points: CurvePoint[];
}

/** The temperature a profile follows now, to the tenth. Null when one of its sensors is silent. */
export function followedTemp(
  { source_sensors, sensor_mode }: Pick<GroupProfile, "source_sensors" | "sensor_mode">,
  readings: Record<string, SensorReading>
): number | null {
  const temp = combineTemps(source_sensors.map((name) => readings[name]?.value), sensor_mode);
  return temp === null ? null : Math.round(temp * 10) / 10;
}

interface ProfileStripProps {
  profiles: CurveProfile[];
  selectedId: string | null;
  /** The profile that drives all the fans. */
  runningId: string | null;
  /** The fan groups, when it is them that drive the fans. */
  groups: FanGroup[];
  readings: Record<string, SensorReading>;
  online: boolean;
  onSelect: (id: string) => void;
  onNew: () => void;
}

/** Every profile with the shape of its curve and what it would do at the temperature of now. */
export function ProfileStrip({
  profiles, selectedId, runningId, groups, readings, online, onSelect, onNew,
}: ProfileStripProps) {
  const { t } = useTranslation();
  const chosen = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    chosen.current?.scrollIntoView?.({ block: "nearest", inline: "center" });
  }, [selectedId]);

  return (
    <div className="flex shrink-0 items-stretch border-b border-border bg-card">
      <div
        role="group"
        aria-label={t("fanpilot.profiles")}
        className="flex min-w-0 flex-1 snap-x scroll-px-4 gap-2 overflow-x-auto py-3 pl-4 pr-2 sm:scroll-px-6 sm:pl-6"
      >
        {profiles.map((p) => {
          const temp = online ? followedTemp(p, readings) : null;
          const speed = temp === null ? null : speedAt([...p.curve_points].sort((a, b) => a.temp - b.temp), temp);
          const followers = groups.filter((g) => String(g.profile_id) === p.id);
          const selected = selectedId === p.id;
          return (
            <button
              key={p.id}
              ref={selected ? chosen : undefined}
              type="button"
              aria-pressed={selected}
              title={p.description ? profileDescription(t, p.description) : undefined}
              onClick={() => onSelect(p.id)}
              className={cn(
                "relative flex min-w-52 max-w-72 flex-1 snap-start items-center gap-3 rounded-lg border px-3 py-2 text-left transition-colors",
                selected ? "border-link bg-link/10" : "border-border hover:bg-muted"
              )}
            >
              <MiniCurve points={p.curve_points} temp={temp} className="h-9 w-14 shrink-0" />
              <span className="min-w-0 flex-1">
                <span className="flex items-center gap-1.5">
                  <span className="truncate text-sm font-semibold">{profileName(t, p.name)}</span>
                  {followers.map((g, i) => (
                    <span key={i} title={g.name} className="inline-flex shrink-0">
                      {g.color === undefined ? (
                        <Fan className="h-3.5 w-3.5 text-cyan-ink" aria-hidden="true" />
                      ) : (
                        <GroupMark color={g.color} />
                      )}
                      <span className="sr-only"> {g.name}</span>
                    </span>
                  ))}
                </span>
                <span className="flex items-center gap-1.5 text-xs empty:hidden text-muted-foreground">
                  {runningId === p.id && (
                    <span className="flex shrink-0 items-center gap-1 font-semibold text-cyan-ink">
                      <Fan className="h-3 w-3 animate-fan-spin" aria-hidden="true" />
                      {t("fanpilot.active")}
                    </span>
                  )}
                  {temp !== null && speed !== null && (
                    <span className="truncate font-mono tabular-nums">
                      {formatNumber(temp)} °C → {speed}%
                    </span>
                  )}
                </span>
              </span>
            </button>
          );
        })}
      </div>
      <div className="flex shrink-0 items-stretch py-3 pr-4 sm:pr-6">
        <button
          type="button"
          onClick={onNew}
          disabled={!online}
          aria-label={t("fanpilot.newProfile")}
          title={online ? undefined : t("header.backendDisconnected")}
          className="flex min-w-(--control-min) items-center justify-center gap-2 rounded-lg border border-dashed border-link/60 px-3 text-sm font-medium text-link transition-colors hover:bg-link/10 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span className="max-sm:hidden">{t("fanpilot.newProfile")}</span>
        </button>
      </div>
    </div>
  );
}
