import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { AlertTriangle, Check, Fan, Plus, ScanSearch } from "lucide-react";
import { cn } from "@/lib/utils";
import { DetectionProgress } from "@/modules/fanpilot/DetectionProgress";
import {
  isWholeGroup,
  moveFans,
  newGroup,
  type FanControl,
  type FanGroup,
  type FanLayout,
  type GroupSpeed,
} from "@/modules/fanpilot/fanGroups";
import { GroupMark } from "@/modules/fanpilot/GroupMark";
import { FIELD, GroupSetting, type GroupProfile } from "@/modules/fanpilot/GroupSetting";
import { fanSensors } from "@/modules/rack/partReadings";
import type { SensorReading } from "@/stores/sensor-store";

const BUTTON =
  "inline-flex min-h-(--control-min) items-center justify-center gap-1.5 rounded-md px-3 text-sm font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-50 md:min-h-9";

interface FanGroupsPanelProps {
  layout: FanLayout;
  groups: FanGroup[];
  /** What each group is doing now, in the same order. Null while the groups are being edited. */
  live: GroupSpeed[] | null;
  /** A temperature is over its limit and every fan is held at 100%. */
  hot: boolean;
  profiles: GroupProfile[];
  readings: Record<string, SensorReading>;
  online: boolean;
  onChange: (groups: FanGroup[]) => void;
  onDetect: () => void;
  onStop: () => void;
}

/** Fans that can be set apart from each other, divided into groups that each follow something. */
export function FanGroupsPanel({
  layout, groups, live, hot, profiles, readings, online, onChange, onDetect, onStop,
}: FanGroupsPanelProps) {
  const { t } = useTranslation();
  const [selected, setSelected] = useState<number[]>([]);
  // The group that just received fans: the button that moved them is gone, the focus goes there.
  const [arrived, setArrived] = useState<string | null>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const { controls, detection } = layout;

  useEffect(() => {
    if (arrived === null) return;
    const rows = Array.from(listRef.current?.children ?? []) as HTMLElement[];
    rows.find((row) => row.dataset.group === arrived)?.focus();
    setArrived(null);
  }, [arrived]);

  const move = (to: number | null) => {
    const fresh = newGroup(groups, (number) => t("fanpilot.groupNumber", { number }));
    onChange(moveFans(groups, selected, to, fresh));
    setArrived(to === null ? fresh.name : groups[to].name);
    setSelected([]);
  };
  const edit = (index: number, change: (group: FanGroup) => FanGroup) =>
    onChange(groups.map((g, i) => (i === index ? change(g) : g)));

  const error = detection.error && (
    <p role="alert" className="flex items-start gap-1.5 text-sm text-danger">
      <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
      {t(`fanpilot.detectError.${detection.error}`)}
    </p>
  );
  const known = new Set(controls.flatMap((c) => c.fans));
  const others = Object.entries(readings)
    .filter(([name, r]) => r.type === "fan" && r.value && !known.has(name))
    .map(([name]) => name);
  // A group of all the fans, made without telling them apart.
  const together = controls.length === 0 && groups.length > 0;
  const oneFan = fanSensors(readings).length === 1;

  return (
    <section aria-labelledby="fan-groups-title" className="rounded-lg border border-border bg-card">
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 px-4 pt-3">
        <h2 id="fan-groups-title" className="text-lg font-bold leading-tight">
          {t("fanpilot.groupsTitle")}
        </h2>
        {(controls.length > 0 || (together && !oneFan)) && !detection.running && (
          <button
            type="button"
            onClick={onDetect}
            disabled={!online}
            className={cn(BUTTON, "-mr-3 text-muted-foreground hover:text-foreground")}
          >
            <ScanSearch className="h-4 w-4" aria-hidden="true" />
            {t(together ? "fanpilot.detectFans" : "fanpilot.detectAgain")}
          </button>
        )}
      </div>

      {detection.running ? (
        <div className="max-w-xl px-4 pb-4 pt-2">
          <DetectionProgress detection={detection.running} onStop={onStop} autoFocus />
        </div>
      ) : controls.length === 0 && !together ? (
        <div className="space-y-3 px-4 pb-4 pt-1">
          <p className="max-w-prose text-sm text-muted-foreground">
            {t(oneFan ? "fanpilot.oneFan" : "fanpilot.groupsIntro")}
          </p>
          {error}
          {!oneFan && (
            <button
              type="button"
              onClick={onDetect}
              disabled={!online}
              title={!online ? t("header.backendDisconnected") : undefined}
              className={cn(BUTTON, "bg-primary px-4 text-primary-foreground hover:bg-primary/90")}
            >
              <ScanSearch className="h-4 w-4" aria-hidden="true" />
              {t("fanpilot.detectFans")}
            </button>
          )}
        </div>
      ) : (
        <>
          <div className="space-y-2 px-4 pb-3">
            {!together && <p className="max-w-prose text-sm text-muted-foreground">{t("fanpilot.groupsHint")}</p>}
            {error}
            {hot && (
              <p role="status" className="flex items-center gap-1.5 text-sm font-medium text-danger">
                <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
                {t("fanpilot.groupsHot")}
              </p>
            )}
          </div>
          <ul ref={listRef}>
            {groups.map((group, index) => (
              <li
                // The place is the identity: the name is being typed, the fans come and go.
                key={index}
                tabIndex={-1}
                data-group={group.name}
                aria-label={group.name}
                className="grid gap-x-6 gap-y-3 border-t border-border px-4 py-3 md:grid-cols-2"
              >
                <div className="min-w-0 space-y-2">
                  <div className="flex items-center gap-2">
                    <GroupMark color={group.color} />
                    <input
                      value={group.name}
                      maxLength={40}
                      onChange={(e) => edit(index, (g) => ({ ...g, name: e.target.value }))}
                      aria-label={t("fanpilot.groupName")}
                      className={cn(FIELD, "w-full max-w-56 font-semibold")}
                    />
                  </div>
                  {together && <p className="text-sm text-muted-foreground">{t("rack.allFans")}</p>}
                  <div className="flex flex-wrap gap-2">
                    {group.controls.map((id) => {
                      const control = controls.find((c) => c.id === id);
                      return control && (
                        <FanTile
                          key={id}
                          control={control}
                          readings={online ? readings : {}}
                          selected={selected.includes(id)}
                          onToggle={() =>
                            setSelected((s) => (s.includes(id) ? s.filter((c) => c !== id) : [...s, id]))
                          }
                        />
                      );
                    })}
                    {selected.some((id) => !group.controls.includes(id)) && (
                      <button
                        type="button"
                        onClick={() => move(index)}
                        className={cn(BUTTON, "border border-dashed border-link/60 text-link hover:bg-link/10")}
                      >
                        {t("fanpilot.moveHere")}
                      </button>
                    )}
                  </div>
                </div>
                <GroupSetting
                  group={group}
                  live={live?.[index]?.speed_pct}
                  profiles={profiles}
                  readings={readings}
                  online={online}
                  onChange={(change) =>
                    edit(index, ({ name, controls: c, color }) => ({ name, controls: c, color, ...change }))
                  }
                  className="md:max-w-80 md:justify-self-end"
                />
              </li>
            ))}
          </ul>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-border px-4 py-3">
            {!together && (
              <button
                type="button"
                onClick={() => move(null)}
                disabled={isWholeGroup(groups, selected)}
                className={cn(BUTTON, "border border-border hover:bg-muted")}
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                {t("fanpilot.newGroup")}
              </button>
            )}
            <div className="min-w-0 flex-1 basis-72 text-sm text-muted-foreground">
              <p>{t("fanpilot.groupsSafety")}</p>
              {!together && others.length > 0 && <p>{t("fanpilot.otherFans", { names: others.join(", ") })}</p>}
            </div>
          </div>
        </>
      )}
    </section>
  );
}

function FanTile({ control, readings, selected, onToggle }: {
  control: FanControl;
  readings: Record<string, SensorReading>;
  selected: boolean;
  onToggle: () => void;
}) {
  const speeds = control.fans.map((f) => readings[f]?.value).filter((v): v is number => typeof v === "number");
  const Icon = selected ? Check : Fan;
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onToggle}
      className={cn(
        "flex min-h-(--control-min) max-w-full items-center gap-2 rounded-md border px-3 py-1.5 text-left text-sm transition-colors",
        selected ? "border-link bg-link/10" : "border-border hover:bg-muted"
      )}
    >
      <Icon className={cn("h-4 w-4 shrink-0", selected ? "text-link" : "text-cyan-ink")} aria-hidden="true" />
      <span className="min-w-0">
        <span className="block font-medium">{control.fans.join(", ")}</span>
        {speeds.length > 0 && (
          <span className="block font-mono text-xs tabular-nums text-muted-foreground">
            {Math.round(speeds.reduce((a, b) => a + b, 0) / speeds.length)} RPM
          </span>
        )}
      </span>
    </button>
  );
}
