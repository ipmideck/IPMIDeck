import { useState } from "react";
import { useTranslation } from "react-i18next";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";
import type { FanGroup, FanSetting, ProfileChanges } from "@/modules/fanpilot/fanGroups";
import { NumberField } from "@/modules/fanpilot/NumberField";
import { profileName } from "@/modules/fanpilot/profileText";
import { SourceSensorPicker } from "@/modules/fanpilot/SourceSensorPicker";
import { combineTemps, type SensorMode } from "@/modules/fanpilot/sourceSensors";
import { sensorNamesForType } from "@/modules/sensors/sensorUtils";
import type { SensorReading } from "@/stores/sensor-store";

export const FIELD =
  "min-h-(--control-min) min-w-0 rounded-md border border-input bg-background px-2.5 text-sm md:min-h-9";

export interface GroupProfile {
  id: string;
  name: string;
  source_sensors: string[];
  sensor_mode: SensorMode;
  hysteresis: number;
  safety_threshold: number;
}

const changesOf = ({ source_sensors, sensor_mode, hysteresis, safety_threshold }: ProfileChanges) =>
  Object.fromEntries(
    Object.entries({ source_sensors, sensor_mode, hysteresis, safety_threshold }).filter(([, v]) => v !== undefined)
  ) as ProfileChanges;

/**
 * What a group of fans follows: a fixed speed or a profile. With `online` the profile can be
 * adapted to the group: another sensor, hysteresis or limit, without touching the profile itself.
 */
export function GroupSetting({ group, live, profiles, readings, online, startOpen = false, onChange, className }: {
  group: Omit<FanGroup, "controls">;
  live: number | undefined;
  profiles: GroupProfile[];
  readings: Record<string, SensorReading>;
  online?: boolean;
  /** Show what can be adapted without being asked. */
  startOpen?: boolean;
  onChange: (setting: FanSetting) => void;
  className?: string;
}) {
  const { t } = useTranslation();
  const [open, setOpen] = useState(startOpen);
  const fixed = group.speed !== undefined;
  const changes = changesOf(group);
  const profile = fixed ? undefined : profiles.find((p) => p.id === String(group.profile_id));
  // Without the sensor it follows, a profile would put the whole server in its fail-safe.
  const missing = (p: GroupProfile) =>
    (changes.source_sensors ?? p.source_sensors).find((name) => !readings[name]);

  const now = profile && { ...profile, ...changes };
  const change = (next: ProfileChanges) => onChange({ profile_id: group.profile_id!, ...changes, ...next });
  const temperature = now && combineTemps(now.source_sensors.map((name) => readings[name]?.value), now.sensor_mode);

  return (
    <div className={cn("w-full min-w-0 space-y-2", className)}>
      <div className="flex items-center gap-3">
        <select
          value={fixed ? "fixed" : String(group.profile_id)}
          onChange={(e) =>
            onChange(
              e.target.value === "fixed"
                ? { speed: live ?? 50 }
                : { profile_id: Number(e.target.value), ...changes }
            )
          }
          aria-label={t("fanpilot.groupSetting", { name: group.name })}
          className={cn(FIELD, "flex-1")}
        >
          <option value="fixed">{t("fanpilot.fixedSpeed")}</option>
          <optgroup label={t("fanpilot.profiles")}>
            {profiles.map((p) => {
              const sensor = missing(p);
              return (
                <option key={p.id} value={p.id} disabled={!!sensor}>
                  {profileName(t, p.name)}
                  {sensor && `: ${t("fanpilot.notOnThisServer", { name: sensor })}`}
                </option>
              );
            })}
          </optgroup>
        </select>
        {!fixed && live !== undefined && (
          <span className="shrink-0 font-mono text-sm font-semibold tabular-nums">{live}%</span>
        )}
      </div>
      {fixed && (
        <div className="flex min-h-(--control-min) items-center gap-3 md:min-h-8">
          <input
            type="range"
            min={0}
            max={100}
            value={group.speed}
            onChange={(e) => onChange({ speed: Number(e.target.value) })}
            aria-label={t("fanpilot.groupSpeed", { name: group.name })}
            className="range min-w-0 flex-1 [--range-thumb:var(--color-cyan)]"
          />
          <span className="w-11 shrink-0 text-right font-mono text-sm font-semibold tabular-nums">
            {group.speed}%
          </span>
        </div>
      )}
      {now && online !== undefined && (
        <>
          <button
            type="button"
            aria-expanded={open}
            onClick={() => setOpen(!open)}
            className="flex min-h-(--control-min) w-full items-center gap-2 text-left text-sm text-muted-foreground transition-colors hover:text-foreground md:min-h-8"
          >
            <span className="min-w-0 flex-1">
              {t("fanpilot.follows", {
                names: now.source_sensors.join(", "),
                hysteresis: now.hysteresis,
                limit: now.safety_threshold,
              })}
            </span>
            <ChevronDown
              className={cn("h-4 w-4 shrink-0 transition-transform motion-reduce:transition-none", open && "rotate-180")}
              aria-hidden="true"
            />
          </button>
          {open && (
            <div className="space-y-3">
              <SourceSensorPicker
                available={sensorNamesForType(readings, "temperature")}
                readings={readings}
                online={online}
                selected={now.source_sensors}
                mode={now.sensor_mode}
                combinedTemp={temperature == null ? null : Math.round(temperature * 10) / 10}
                onChange={({ sensors, mode }) => change({ source_sensors: sensors, sensor_mode: mode })}
              />
              <div className="grid grid-cols-2 gap-3">
                <NumberField
                  label={t("fanpilot.hysteresis")}
                  hint={t("fanpilot.hysteresisHint")}
                  value={now.hysteresis}
                  max={20}
                  onChange={(hysteresis) => change({ hysteresis })}
                />
                <NumberField
                  label={t("fanpilot.safetyThreshold")}
                  hint={t("fanpilot.safetyThresholdHint")}
                  value={now.safety_threshold}
                  max={105}
                  onChange={(safety_threshold) => change({ safety_threshold })}
                />
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
