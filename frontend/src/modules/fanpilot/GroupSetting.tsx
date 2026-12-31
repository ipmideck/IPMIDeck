import { useId, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { ChevronDown, Spline } from "lucide-react";
import { Segmented } from "@/components/common/Segmented";
import { formatNumber } from "@/lib/number";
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

interface SettingProps {
  group: Omit<FanGroup, "controls">;
  profiles: GroupProfile[];
  readings: Record<string, SensorReading>;
  onChange: (setting: FanSetting) => void;
}

const changesOf = ({ source_sensors, sensor_mode, hysteresis, safety_threshold }: ProfileChanges) =>
  Object.fromEntries(
    Object.entries({ source_sensors, sensor_mode, hysteresis, safety_threshold }).filter(([, v]) => v !== undefined)
  ) as ProfileChanges;

/** The profile a group follows, as adapted to it, and how to adapt it further. */
function followed({ group, profiles, onChange }: SettingProps) {
  const changes = changesOf(group);
  const profile = group.speed === undefined ? profiles.find((p) => p.id === String(group.profile_id)) : undefined;
  return {
    now: profile && { ...profile, ...changes },
    change: (next: ProfileChanges) => onChange({ profile_id: group.profile_id!, ...changes, ...next }),
  };
}

function SpeedSlider({ group, onChange }: Pick<SettingProps, "group" | "onChange">) {
  const { t } = useTranslation();
  return (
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
      <span className="w-11 shrink-0 text-right font-mono text-sm font-semibold tabular-nums">{group.speed}%</span>
    </div>
  );
}

function ProfileOptions({ group, profiles, readings }: SettingProps) {
  const { t } = useTranslation();
  return profiles.map((p) => {
    // Without the sensor it follows, a profile would put the whole server in its fail-safe.
    const missing = (group.source_sensors ?? p.source_sensors).find((name) => !readings[name]);
    return (
      <option key={p.id} value={p.id} disabled={!!missing}>
        {profileName(t, p.name)}
        {missing && `: ${t("fanpilot.notOnThisServer", { name: missing })}`}
      </option>
    );
  });
}

function Sensors({ online, ...props }: SettingProps & { online: boolean }) {
  const { readings } = props;
  const { now, change } = followed(props);
  if (!now) return null;
  const temperature = combineTemps(now.source_sensors.map((name) => readings[name]?.value), now.sensor_mode);
  return (
    <SourceSensorPicker
      available={sensorNamesForType(readings, "temperature")}
      readings={readings}
      online={online}
      selected={now.source_sensors}
      mode={now.sensor_mode}
      combinedTemp={temperature == null ? null : Math.round(temperature * 10) / 10}
      onChange={({ sensors, mode }) => change({ source_sensors: sensors, sensor_mode: mode })}
    />
  );
}

function Limits(props: SettingProps) {
  const { t } = useTranslation();
  const { now, change } = followed(props);
  if (!now) return null;
  return (
    <div className="grid grid-cols-2 items-end gap-3">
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
  );
}

/** What is changed rarely: a line with the values, which opens on the fields. */
function Fold({ label, children }: { label: string; children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
        className="flex min-h-(--control-min) w-full items-center gap-2 text-left text-sm text-muted-foreground transition-colors hover:text-foreground md:min-h-8"
      >
        <span className="min-w-0 flex-1">{label}</span>
        <ChevronDown
          className={cn("h-4 w-4 shrink-0 transition-transform motion-reduce:transition-none", open && "rotate-180")}
          aria-hidden="true"
        />
      </button>
      {open && <div className="space-y-3">{children}</div>}
    </>
  );
}

/**
 * What a group of fans follows, in little room: a fixed speed or a profile. With `online` the
 * profile can be adapted to the group: another sensor, hysteresis or limit, without touching the
 * profile itself.
 */
export function GroupSetting({ live, online, noAuto, onEditCurve, className, ...props }: SettingProps & {
  live: number | undefined;
  online?: boolean;
  /** Says in the menu why the server's own control is not a choice. */
  noAuto?: boolean;
  /** Opens the curve of the profile followed. */
  onEditCurve?: (profileId: string) => void;
  className?: string;
}) {
  const { t } = useTranslation();
  const { group, onChange } = props;
  const fixed = group.speed !== undefined;
  const { now } = followed(props);
  return (
    <div className={cn("w-full min-w-0 space-y-2", className)}>
      <div className="flex items-center gap-2">
        <select
          value={fixed ? "fixed" : String(group.profile_id)}
          onChange={(e) =>
            onChange(
              e.target.value === "fixed"
                ? { speed: live ?? 50 }
                : { profile_id: Number(e.target.value), ...changesOf(group) }
            )
          }
          aria-label={t("fanpilot.groupSetting", { name: group.name })}
          className={cn(FIELD, "flex-1")}
        >
          <option value="fixed">{t("fanpilot.fixedSpeed")}</option>
          {noAuto && <option disabled>{t("rack.autoOnlyAll")}</option>}
          <optgroup label={t("fanpilot.profiles")}>
            <ProfileOptions {...props} />
          </optgroup>
        </select>
        {!fixed && live !== undefined && (
          <span className="shrink-0 font-mono text-sm font-semibold tabular-nums">{live}%</span>
        )}
        {now && onEditCurve && (
          <button
            type="button"
            onClick={() => onEditCurve(now.id)}
            aria-label={t("fanpilot.editCurve", { name: profileName(t, now.name) })}
            title={t("fanpilot.editCurve", { name: profileName(t, now.name) })}
            className="flex min-h-(--control-min) min-w-(--control-min) shrink-0 items-center justify-center rounded-md border border-border text-muted-foreground transition-colors hover:bg-muted hover:text-foreground md:min-h-9 md:min-w-9"
          >
            <Spline className="h-4 w-4" aria-hidden="true" />
          </button>
        )}
      </div>
      {fixed && <SpeedSlider {...props} />}
      {now && online !== undefined && (
        <Fold
          label={t("fanpilot.follows", {
            names: now.source_sensors.join(", "),
            hysteresis: formatNumber(now.hysteresis),
            limit: now.safety_threshold,
          })}
        >
          <Sensors {...props} online={online} />
          <Limits {...props} />
        </Fold>
      )}
    </div>
  );
}

/** The same with room for it: first what the fans follow, then how, then what rarely changes. */
export function GroupForm({ live, online, usual, ...props }: SettingProps & {
  live: number | undefined;
  online: boolean;
  /** What to follow when the fans were at a fixed speed: a speed when nothing can be followed. */
  usual: FanSetting;
}) {
  const { t } = useTranslation();
  const id = useId();
  const { group, onChange } = props;
  const fixed = group.speed !== undefined;
  const { now } = followed(props);
  // Going from one to the other and back finds what was there.
  const left = useRef<{ fixed?: FanSetting; followed?: FanSetting }>({});
  const { name: _name, color: _color, ...setting } = group;
  left.current[fixed ? "fixed" : "followed"] = setting as FanSetting;
  const follow = left.current.followed ?? usual;

  return (
    <div className="space-y-4">
      <fieldset aria-label={t("fanpilot.groupSetting", { name: group.name })}>
        <Segmented
          options={[
            { value: "fixed", label: t("fanpilot.fixedSpeed") },
            { value: "followed", label: t("rack.followTemperature"), disabled: "speed" in follow },
          ]}
          value={fixed ? "fixed" : "followed"}
          onChange={(next) => onChange(next === "fixed" ? left.current.fixed ?? { speed: live ?? 50 } : follow)}
        />
      </fieldset>
      {fixed && <SpeedSlider {...props} />}
      {!fixed && (
        <>
          <Sensors {...props} online={online} />
          <div>
            <label htmlFor={id} className="mb-1 block text-sm font-medium">{t("rack.profile")}</label>
            <select
              id={id}
              value={String(group.profile_id)}
              onChange={(e) => onChange({ profile_id: Number(e.target.value), ...changesOf(group) })}
              className={cn(FIELD, "w-full")}
            >
              <ProfileOptions {...props} />
            </select>
          </div>
        </>
      )}
      {now && (
        <Fold label={t("rack.limits", { hysteresis: formatNumber(now.hysteresis), limit: now.safety_threshold })}>
          <Limits {...props} />
        </Fold>
      )}
    </div>
  );
}
