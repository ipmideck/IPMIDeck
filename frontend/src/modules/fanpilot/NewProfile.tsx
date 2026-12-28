import { useId, useState } from "react";
import { useTranslation } from "react-i18next";
import { Modal } from "@/components/common/Modal";
import { formatNumber } from "@/lib/number";
import { cn } from "@/lib/utils";
import { speedAt } from "@/modules/fanpilot/CurveEditor";
import { FIELD } from "@/modules/fanpilot/GroupSetting";
import { MiniCurve } from "@/modules/fanpilot/MiniCurve";
import { followedTemp, type CurveProfile } from "@/modules/fanpilot/ProfileStrip";
import { profileName } from "@/modules/fanpilot/profileText";
import { SourceSensorPicker } from "@/modules/fanpilot/SourceSensorPicker";
import type { SensorMode } from "@/modules/fanpilot/sourceSensors";
import { sensorNamesForType } from "@/modules/sensors/sensorUtils";
import type { SensorReading } from "@/stores/sensor-store";

const BUTTON =
  "min-h-(--control-min) rounded-md px-4 text-sm font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-50 md:min-h-9";

/** What the backend stores of a new profile. */
export type NewProfileBody = Omit<CurveProfile, "id">;

interface NewProfileProps {
  profiles: CurveProfile[];
  /** The profile open in the editor: the most likely one to start from. */
  from: string | null;
  readings: Record<string, SensorReading>;
  online: boolean;
  onCreate: (profile: NewProfileBody) => Promise<void>;
  onClose: () => void;
}

/** A new profile in one step: a name, the curve to start from and the temperature to follow. */
export function NewProfile({ profiles, from, readings, online, onCreate, onClose }: NewProfileProps) {
  const { t } = useTranslation();
  const id = useId();
  const [name, setName] = useState("");
  const [startId, setStartId] = useState(from ?? profiles[0]?.id);
  // Until chosen here, the sensors come from the profile it starts from.
  const [chosen, setChosen] = useState<{ sensors: string[]; mode: SensorMode } | null>(null);
  const [saving, setSaving] = useState(false);

  const start = profiles.find((p) => p.id === startId);
  const available = sensorNamesForType(readings, "temperature");
  const inherited = (start?.source_sensors ?? []).filter((n) => available.includes(n));
  const { sensors, mode } = chosen ?? {
    sensors: inherited.length > 0 ? inherited : [available[0] ?? "CPU Temp"],
    mode: start?.sensor_mode ?? "max",
  };
  const points = [...(start?.curve_points ?? [{ temp: 30, speed: 30 }, { temp: 80, speed: 100 }])].sort(
    (a, b) => a.temp - b.temp
  );
  const temp = online ? followedTemp({ source_sensors: sensors, sensor_mode: mode }, readings) : null;
  const speed = temp === null ? null : speedAt(points, temp);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || saving) return;
    setSaving(true);
    await onCreate({
      name: name.trim(),
      description: "Custom profile",
      curve_points: points,
      hysteresis: start?.hysteresis ?? 3,
      safety_threshold: start?.safety_threshold ?? 85,
      source_sensors: sensors,
      sensor_mode: mode,
    });
    setSaving(false);
  };

  return (
    <Modal
      open
      onClose={onClose}
      title={t("fanpilot.newProfile")}
      className="sm:w-[min(46rem,calc(100vw-2rem))]"
      footer={
        <>
          <button type="button" onClick={onClose} className={cn(BUTTON, "border border-border hover:bg-muted")}>
            {t("common.cancel")}
          </button>
          <button
            type="submit"
            form={`${id}-form`}
            disabled={!online || saving}
            title={!online ? t("header.backendDisconnected") : undefined}
            className={cn(BUTTON, "bg-primary text-primary-foreground hover:bg-primary/90")}
          >
            {t("fanpilot.createProfile")}
          </button>
        </>
      }
    >
      <form id={`${id}-form`} onSubmit={submit} className="min-h-0 flex-1 space-y-5 overflow-y-auto px-5 pb-5">
        <div>
          <label htmlFor={`${id}-name`} className="mb-1 block text-sm font-medium">
            {t("fanpilot.profileName")}
          </label>
          <input
            id={`${id}-name`}
            required
            autoFocus
            autoComplete="off"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className={cn(FIELD, "w-full sm:max-w-sm")}
          />
        </div>

        {profiles.length > 0 && (
          <fieldset>
            <legend className="mb-1.5 text-sm font-medium">{t("fanpilot.startFrom")}</legend>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {profiles.map((p) => (
                <label
                  key={p.id}
                  className={cn(
                    "relative min-w-0 cursor-pointer rounded-lg border p-2.5 transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring",
                    p.id === startId ? "border-link bg-link/10" : "border-border hover:bg-muted"
                  )}
                >
                  <input
                    type="radio"
                    name={`${id}-start`}
                    checked={p.id === startId}
                    onChange={() => setStartId(p.id)}
                    className="sr-only"
                  />
                  <MiniCurve points={p.curve_points} className="h-12 w-full" />
                  <span className="mt-1.5 block truncate text-sm font-medium">{profileName(t, p.name)}</span>
                </label>
              ))}
            </div>
          </fieldset>
        )}

        <div className="grid items-start gap-5 sm:grid-cols-2">
          <SourceSensorPicker
            available={available}
            readings={readings}
            online={online}
            selected={sensors}
            mode={mode}
            combinedTemp={temp}
            onChange={setChosen}
          />
          <div>
            <MiniCurve points={points} temp={temp} className="h-36 w-full overflow-hidden rounded-md bg-muted/40" />
            {temp !== null && speed !== null && (
              <p className="mt-2 text-sm text-muted-foreground">{t("fanpilot.nowGives", { temp: formatNumber(temp), speed })}</p>
            )}
          </div>
        </div>
      </form>
    </Modal>
  );
}
