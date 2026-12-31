import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { AlertTriangle, Check, Fan, Plus, ScanSearch } from "lucide-react";
import { InfoTip } from "@/components/common/InfoTip";
import { cn } from "@/lib/utils";
import { DetectionProgress } from "@/modules/fanpilot/DetectionProgress";
import {
  isWholeGroup,
  moveFans,
  newGroup,
  speedOf,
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
  /** What each group is doing now. Null while the groups are being edited. */
  live: GroupSpeed[] | null;
  /** A temperature is over its limit and every fan is held at 100%. */
  hot: boolean;
  profiles: GroupProfile[];
  readings: Record<string, SensorReading>;
  online: boolean;
  onChange: (groups: FanGroup[]) => void;
  onDetect: () => void;
  onStop: () => void;
  /** Opens the curve of a profile. */
  onEditCurve: (profileId: string) => void;
  className?: string;
}

/** Fans that can be set apart from each other, divided into groups that each follow something. */
export function FanGroupsPanel({
  layout, groups, live, hot, profiles, readings, online, onChange, onDetect, onStop,
  onEditCurve, className,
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
    const label = (number: number) => t("fanpilot.groupNumber", { number });
    // A group called after all the fans is about to lose some, or to get others beside it.
    const before = groups.map((g) => (g.name === t("rack.allFans") ? { ...g, name: label((g.color ?? 0) + 1) } : g));
    const fresh = newGroup(before, label);
    onChange(moveFans(before, selected, to, fresh));
    setArrived(to === null ? fresh.name : before[to].name);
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
    <section aria-labelledby="fan-groups-title" className={cn("@container flex min-w-0 flex-col", className)}>
      <div className="flex shrink-0 flex-wrap items-center justify-between gap-x-4 px-4 pt-4 sm:px-6 xl:px-4">
        <div className="flex min-h-9 items-center gap-2">
          <h2 id="fan-groups-title" className="text-lg font-bold leading-tight max-xl:text-base">
            {t("fanpilot.groupsTitle")}
          </h2>
          {(controls.length > 0 || together) && (
            <InfoTip name={t("fanpilot.groupsTitle")}>
              {!together && <p>{t("fanpilot.groupsHint")}</p>}
              <p>{t("fanpilot.groupsSafety")}</p>
            </InfoTip>
          )}
        </div>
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
        <div className="max-w-xl px-4 pb-4 pt-2 sm:px-6 xl:px-4">
          <DetectionProgress detection={detection.running} onStop={onStop} autoFocus />
        </div>
      ) : controls.length === 0 && !together ? (
        <div className="space-y-3 px-4 pb-4 pt-1 sm:px-6 xl:px-4">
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
          {(error || hot) && (
            <div className="shrink-0 space-y-2 px-4 pb-3 sm:px-6 xl:px-4">
              {error}
              {hot && (
                <p role="status" className="flex items-center gap-1.5 text-sm font-medium text-danger">
                  <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
                  {t("fanpilot.groupsHot")}
                </p>
              )}
            </div>
          )}
          <ul ref={listRef} className="lg:min-h-0 lg:flex-1 lg:overflow-y-auto">
            {groups.map((group, index) => (
              <li
                // The place is the identity: the name is being typed, the fans come and go.
                key={index}
                tabIndex={-1}
                data-group={group.name}
                aria-label={group.name}
                className="grid gap-x-6 gap-y-3 border-b border-border px-4 py-4 first:pt-2 @2xl:grid-cols-2 sm:px-6 xl:px-4"
              >
                <div className="min-w-0 space-y-2">
                  <div className="flex items-center gap-2">
                    <GroupMark color={group.color} />
                    <input
                      value={group.name}
                      maxLength={40}
                      onChange={(e) => edit(index, (g) => ({ ...g, name: e.target.value }))}
                      aria-label={t("fanpilot.groupName")}
                      className={cn(FIELD, "w-full font-semibold @2xl:max-w-56")}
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
                  live={speedOf(groups, index, live)}
                  profiles={profiles}
                  readings={readings}
                  online={online}
                  onEditCurve={onEditCurve}
                  onChange={(change) =>
                    edit(index, ({ name, controls: c, color }) => ({ name, controls: c, color, ...change }))
                  }
                  className="@2xl:max-w-80 @2xl:justify-self-end"
                />
              </li>
            ))}
          </ul>
          {!together && (
            <div className="flex shrink-0 flex-wrap items-center gap-x-4 gap-y-2 px-4 py-3 sm:px-6 lg:border-t lg:border-border xl:px-4">
              <button
                type="button"
                onClick={() => move(null)}
                disabled={isWholeGroup(groups, selected)}
                title={isWholeGroup(groups, selected) ? t("fanpilot.groupsHint") : undefined}
                className={cn(BUTTON, "border border-border hover:bg-muted")}
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                {t("fanpilot.newGroup")}
              </button>
              {others.length > 0 && (
                <p className="min-w-0 flex-1 basis-48 text-sm text-muted-foreground">
                  {t("fanpilot.otherFans", { names: others.join(", ") })}
                </p>
              )}
            </div>
          )}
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
        "flex min-h-(--control-min) max-w-full items-center gap-2 rounded-md border px-2.5 py-1 text-left text-sm transition-colors md:min-h-9",
        selected ? "border-link bg-link/10" : "border-border hover:bg-muted"
      )}
    >
      <Icon className={cn("h-4 w-4 shrink-0", selected ? "text-link" : "text-cyan-ink")} aria-hidden="true" />
      <span className="min-w-0">
        <span className="mr-1 font-medium">{control.fans.join(", ")}</span>{" "}
        {speeds.length > 0 && (
          <span className="whitespace-nowrap font-mono text-xs tabular-nums text-muted-foreground">
            {Math.round(speeds.reduce((a, b) => a + b, 0) / speeds.length)} RPM
          </span>
        )}
      </span>
    </button>
  );
}
