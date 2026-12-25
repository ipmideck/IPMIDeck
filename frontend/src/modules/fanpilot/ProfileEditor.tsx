import { useState } from "react";
import { Trans, useTranslation } from "react-i18next";
import { AlertTriangle, Fan, RotateCcw, Save, Trash2 } from "lucide-react";
import { InfoTip } from "@/components/common/InfoTip";
import { InlineConfirm } from "@/components/common/InlineConfirm";
import { cn } from "@/lib/utils";
import { CurveEditor } from "@/modules/fanpilot/CurveEditor";
import { NumberField } from "@/modules/fanpilot/NumberField";
import { followedTemp, type CurveProfile } from "@/modules/fanpilot/ProfileStrip";
import { profileName } from "@/modules/fanpilot/profileText";
import { SourceSensorPicker } from "@/modules/fanpilot/SourceSensorPicker";
import type { SensorReading } from "@/stores/sensor-store";

const BUTTON =
  "flex min-h-(--control-min) items-center justify-center gap-2 rounded-md px-3 text-sm font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-50 md:min-h-9";

interface ProfileEditorProps {
  profile: CurveProfile & { is_preset: boolean };
  unsaved: boolean;
  /** It drives fans now: saving it reaches them at once. */
  active: boolean;
  activating: boolean;
  online: boolean;
  /** The temperature sensors of this server. */
  sensors: string[];
  readings: Record<string, SensorReading>;
  onChange: (change: Partial<CurveProfile>) => void;
  onSave: () => void;
  onActivate: () => void;
  onReset: () => void;
  onDelete: () => void;
}

/**
 * The curve of a profile and what goes with it, as tall as the page. With room, the settings stand
 * beside the chart; without, under it.
 */
export function ProfileEditor({
  profile, unsaved, active, activating, online, sensors, readings,
  onChange, onSave, onActivate, onReset, onDelete,
}: ProfileEditorProps) {
  const { t } = useTranslation();
  // Second step of "Reset to default" (built-in profiles) and "Delete" (the others).
  const [confirming, setConfirming] = useState(false);
  const temp = followedTemp(profile, readings);
  const offline = !online ? t("header.backendDisconnected") : undefined;

  return (
    <div className="@container lg:h-full">
      <div className="grid gap-4 @xl:grid-cols-[minmax(0,1fr)_auto] @4xl:grid-cols-[minmax(0,1fr)_auto_18rem] lg:min-h-full lg:grid-rows-[auto_minmax(0,1fr)_auto]">
        <h2 className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1 text-lg font-bold leading-tight">
          <span className="truncate">{profileName(t, profile.name)}</span>
          <InfoTip name={profileName(t, profile.name)}>{t("fanpilot.editorHint")}</InfoTip>
          {unsaved && (
            <span className="rounded-full bg-warning/15 px-2 py-0.5 text-2xs font-semibold text-warning">
              {t("fanpilot.unsaved")}
            </span>
          )}
        </h2>

        {confirming ? (
          <InlineConfirm
            confirmLabel={profile.is_preset ? t("fanpilot.reset") : t("fanpilot.delete")}
            disabled={!profile.is_preset && !online}
            onCancel={() => setConfirming(false)}
            onConfirm={() => {
              setConfirming(false);
              (profile.is_preset ? onReset : onDelete)();
            }}
            className="max-w-md @max-xl:order-last @4xl:col-span-2 @4xl:justify-self-end"
          >
            <Trans
              i18nKey={profile.is_preset ? "fanpilot.resetConfirm" : "fanpilot.deleteConfirm"}
              values={{ name: profileName(t, profile.name) }}
              components={[<strong className="font-semibold" />]}
            />
          </InlineConfirm>
        ) : (
          // Under everything on a phone, where the hand is after the last change.
          <div className="flex flex-wrap gap-2 @max-xl:order-last @max-xl:*:flex-1 @4xl:col-span-2 @4xl:justify-self-end">
            {profile.is_preset ? (
              <button
                type="button"
                onClick={() => setConfirming(true)}
                className={cn(BUTTON, "text-muted-foreground hover:bg-muted hover:text-foreground")}
              >
                <RotateCcw className="h-4 w-4 shrink-0" aria-hidden="true" />
                {t("fanpilot.resetToDefault")}
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setConfirming(true)}
                disabled={!online}
                title={offline}
                className={cn(BUTTON, "text-danger hover:bg-danger/10")}
              >
                <Trash2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                {t("fanpilot.delete")}
              </button>
            )}
            {/* Saving the active profile applies it to the fans within a second; saving any other
                one only stores it, unless "Save and activate" is used. */}
            {!active && (
              <button
                type="button"
                onClick={onActivate}
                disabled={activating || !online}
                title={offline}
                className={cn(BUTTON, "border border-link/40 text-link hover:bg-link/10")}
              >
                <Fan className="h-4 w-4 shrink-0" aria-hidden="true" />
                {activating ? t("fanpilot.activating") : t("fanpilot.saveAndActivate")}
              </button>
            )}
            <button
              type="button"
              onClick={onSave}
              disabled={activating || !online || !unsaved}
              title={offline}
              className={cn(BUTTON, "bg-primary px-4 text-primary-foreground hover:bg-primary/90")}
            >
              <Save className="h-4 w-4 shrink-0" aria-hidden="true" />
              {t("fanpilot.save")}
            </button>
          </div>
        )}

        <div className="h-[clamp(320px,52dvh,460px)] min-w-0 @xl:col-span-2 lg:h-auto">
          <CurveEditor
            points={profile.curve_points}
            onChange={(curve_points) => onChange({ curve_points })}
            // No live marker when offline: drawing the last known temperature would pass it off
            // as a fresh reading.
            currentTemp={online ? temp : null}
          />
        </div>

        <div className="grid content-start gap-x-6 gap-y-4 rounded-lg border border-border bg-card p-4 @xl:col-span-2 @xl:grid-cols-[minmax(0,1fr)_12rem] @4xl:col-span-1 @4xl:grid-cols-1 @4xl:self-start">
          <SourceSensorPicker
            available={sensors}
            readings={readings}
            online={online}
            selected={profile.source_sensors}
            mode={profile.sensor_mode}
            combinedTemp={temp}
            onChange={({ sensors: source_sensors, mode }) => onChange({ source_sensors, sensor_mode: mode })}
          />
          <div className="grid grid-cols-2 content-start items-end gap-4 @xl:grid-cols-1">
            <NumberField
              label={t("fanpilot.hysteresis")}
              hint={t("fanpilot.hysteresisHint")}
              value={profile.hysteresis}
              max={20}
              onChange={(hysteresis) => onChange({ hysteresis })}
            />
            <NumberField
              label={t("fanpilot.safetyThreshold")}
              icon={<AlertTriangle className="h-4 w-4 shrink-0 text-warning" aria-hidden="true" />}
              hint={t("fanpilot.safetyThresholdHint")}
              value={profile.safety_threshold}
              max={105}
              onChange={(safety_threshold) => onChange({ safety_threshold })}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
