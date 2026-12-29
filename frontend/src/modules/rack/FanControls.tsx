import { useState } from "react";
import { useTranslation } from "react-i18next";
import { AlertTriangle, Check, Fan, Pencil, Plus, RotateCcw, ScanSearch, Undo2 } from "lucide-react";
import { InfoTip } from "@/components/common/InfoTip";
import { InlineConfirm } from "@/components/common/InlineConfirm";
import { cn } from "@/lib/utils";
import { DetectionProgress } from "@/modules/fanpilot/DetectionProgress";
import { speedOf, type FanGroup } from "@/modules/fanpilot/fanGroups";
import { GroupMark } from "@/modules/fanpilot/GroupMark";
import { profileName } from "@/modules/fanpilot/profileText";
import { fanSensors, type Readings } from "@/modules/rack/partReadings";
import { ReadingValue } from "@/modules/rack/ReadingValue";
import type { FanControlState } from "@/modules/rack/useFanControl";

export const BUTTON =
  "inline-flex min-h-(--control-min) items-center justify-center gap-1.5 rounded-md px-3 text-sm font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-50 md:min-h-9";

const meanSpeed = (fans: string[], readings: Readings) => {
  const speeds = fans.flatMap((name) => readings[name]?.value ?? []);
  return speeds.length > 0 ? Math.round(speeds.reduce((a, b) => a + b, 0) / speeds.length) : null;
};

const WORST = ["critical", "warning"];

/** The fans in no group come after the groups. */
const othersLast = (groups: FanGroup[]) =>
  [...groups].sort((a, b) => Number(a.color === undefined) - Number(b.color === undefined));

function FanTile({ fans, readings, group, pressed, onToggle }: {
  fans: string[];
  readings: Readings;
  /** The group it is in. */
  group?: FanGroup;
  pressed?: boolean;
  onToggle?: () => void;
}) {
  const rpm = meanSpeed(fans, readings);
  const status = WORST.find((state) => fans.some((name) => readings[name]?.status === state));
  const Icon = pressed ? Check : Fan;
  const body = (
    <>
      <Icon className={cn("mt-0.5 h-4 w-4 shrink-0", pressed ? "text-link" : "text-cyan-ink")} aria-hidden="true" />
      <span className="min-w-0 flex-1">
        <span className="block break-words font-medium">{fans.join(", ")}</span>
        <ReadingValue
          status={status}
          className={cn("font-mono text-xs tabular-nums", !status && "text-muted-foreground")}
        >
          {rpm === null ? "—" : `${rpm} RPM`}
        </ReadingValue>
      </span>
      {group?.color !== undefined && (
        <>
          <GroupMark color={group.color} className="mt-0.5" />
          <span className="sr-only">{group.name}</span>
        </>
      )}
    </>
  );
  const shape = "flex min-h-(--control-min) items-start gap-2 rounded-md border px-2.5 py-1.5 text-left text-sm";
  return onToggle ? (
    <button
      type="button"
      aria-pressed={pressed}
      onClick={onToggle}
      className={cn(shape, "transition-colors", pressed ? "border-link bg-link/10" : "border-border hover:bg-muted")}
    >
      {body}
    </button>
  ) : (
    <div className={cn(shape, "border-border")}>{body}</div>
  );
}

/** Every fan that can be chosen, one by one even when they can only be set together. */
export function FanTiles({ control, readings }: { control: FanControlState; readings: Readings }) {
  const { choices, chosen, separable, groupOf } = control;
  return (
    <div className="grid grid-cols-[repeat(auto-fill,minmax(8rem,1fr))] gap-2">
      {choices.length > 1 || separable
        ? choices.map((choice) => (
            <FanTile
              key={choice.id}
              fans={choice.fans}
              readings={readings}
              group={groupOf(choice.control)}
              pressed={chosen.includes(choice)}
              onToggle={() => control.toggle(choice.id)}
            />
          ))
        : fanSensors(readings).map((fans) => (
            <FanTile
              key={fans[0]}
              fans={fans}
              readings={readings}
              group={groupOf(null)}
              pressed={choices.length > 0 ? chosen.length > 0 : undefined}
              onToggle={choices.length > 0 ? () => control.toggle(choices[0].id) : undefined}
            />
          ))}
    </div>
  );
}

/** The fans of the open server and what they are doing now. */
export function FanList({ control, readings, online, onEdit }: {
  control: FanControlState;
  readings: Readings;
  online: boolean;
  /** A group was opened, or a new one begun, from here. */
  onEdit: () => void;
}) {
  const { t } = useTranslation();
  const { possible, layout, status, choices, separable, groups, saved, oneFan } = control;
  const [leaving, setLeaving] = useState(false);
  const detection = layout?.detection;
  // Fans no command moves on their own.
  const others = fanSensors(readings).flat().filter((name) => !choices.some((c) => c.fans.includes(name)));
  const now =
    status?.mode === "fanpilot" && status.profile
      ? `${profileName(t, status.profile.name)}${status.current_speed_pct === null ? "" : ` · ${status.current_speed_pct}%`}`
      : status?.mode === "manual"
        ? `${t("fanpilot.fixedAt")} ${status.current_speed_pct ?? "—"}%`
        : t(status?.mode === "groups" ? "fanpilot.groupsTitle" : "fanpilot.bmcControlling");

  return (
    <section aria-labelledby="rack-fans" className="space-y-3">
      <div>
        <div className="flex min-h-9 items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-1.5">
            <h3 id="rack-fans" className="text-base font-semibold">{t("widget.titleFans")}</h3>
            {possible && layout && (
              <InfoTip name={t("widget.titleFans")}>
                {t(oneFan ? "fanpilot.oneFan" : layout.supported ? "rack.pickFans" : "rack.oneSpeed")}
              </InfoTip>
            )}
          </div>
          {choices.length > 1 && !detection?.running && (
            <button
              type="button"
              onClick={() => control.select(choices.map((c) => c.id))}
              className={cn(BUTTON, "-mr-3 text-link hover:underline")}
            >
              {t("rack.selectAll")}
            </button>
          )}
        </div>

        {possible && status && (
          <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-sm">
            <p className="min-w-0 text-muted-foreground">{now}</p>
            {status.mode !== "auto" && !leaving && (
              <button
                type="button"
                onClick={() => setLeaving(true)}
                disabled={!online || control.busy}
                className={cn(BUTTON, "-mr-3 text-muted-foreground hover:text-foreground")}
              >
                <Undo2 className="h-4 w-4" aria-hidden="true" />
                {t("rack.backToAuto")}
              </button>
            )}
          </div>
        )}
      </div>
      {leaving && status?.mode !== "auto" && (
        <InlineConfirm
          confirmLabel={t(control.busy ? "fanpilot.applying" : "rack.backToAuto")}
          onConfirm={() => void control.backToAuto().then((done) => done && setLeaving(false))}
          onCancel={() => setLeaving(false)}
          disabled={!online || control.busy}
        >
          <p>{t("rack.autoConfirm")}</p>
          {groups.length > 0 && <p className="mt-1">{t("rack.autoKeeps")}</p>}
        </InlineConfirm>
      )}
      {status?.hot && (
        <p role="status" className="flex items-start gap-1.5 text-sm font-medium text-danger">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          {t("fanpilot.groupsHot")}
        </p>
      )}

      {groups.length > 0 && (
        <ul className="space-y-1.5">
          {othersLast(groups).map((group) => (
            <li key={group.name}>
              <GroupRow
                group={group}
                control={control}
                speed={speedOf(groups, groups.indexOf(group), status?.groups)}
                onEdit={() => {
                  control.edit(group);
                  onEdit();
                }}
              />
            </li>
          ))}
        </ul>
      )}
      {choices.length > 1 && !detection?.running && (
        <button
          type="button"
          onClick={() => {
            control.start();
            onEdit();
          }}
          className={cn(BUTTON, "w-full border border-border hover:bg-muted")}
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          {t("fanpilot.newGroup")}
        </button>
      )}
      {saved.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 rounded-md bg-muted/50 px-3 py-2.5 text-sm">
          <div className="min-w-0">
            <p className="text-muted-foreground">{t("rack.savedGroups")}</p>
            <ul className="mt-1 flex flex-wrap gap-x-3 gap-y-1">
              {othersLast(saved).map((group) => (
                <li key={group.name} className="flex min-w-0 items-center gap-1.5">
                  <GroupMark color={group.color} />
                  <span className="min-w-0 break-words font-medium">{group.name}</span>
                </li>
              ))}
            </ul>
          </div>
          <button
            type="button"
            onClick={() => void control.restore()}
            disabled={!online || control.busy}
            className={cn(BUTTON, "border border-border bg-card hover:bg-muted")}
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            {t("rack.turnOn")}
          </button>
        </div>
      )}

      <FanTiles control={control} readings={readings} />

      {separable && others.length > 0 && (
        <p className="text-sm text-muted-foreground">{t("fanpilot.otherFans", { names: others.join(", ") })}</p>
      )}
      {!possible && control.moduleOn && <p className="text-sm text-muted-foreground">{t("rack.noFanControl")}</p>}
      {possible && (detection?.running || detection?.error) && <Recognition control={control} online={online} />}
    </section>
  );
}

/** Finding out which command moves which fan: why, how far it is, and what went wrong. */
export function Recognition({ control, online }: { control: FanControlState; online: boolean }) {
  const { t } = useTranslation();
  const { layout, unknown, chosen } = control;
  const detection = layout?.detection;
  if (detection?.running) {
    return <DetectionProgress detection={detection.running} onStop={control.stopDetecting} />;
  }
  return (
    <div className="space-y-3">
      {unknown && (
        <p className="text-sm">{t("rack.recogniseFirst")}</p>
      )}
      {detection?.error && (
        <p role="alert" className="flex items-start gap-1.5 text-sm text-danger">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          {t(`fanpilot.detectError.${detection.error}`)}
        </p>
      )}
      {!control.separable && (
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={control.detect}
            disabled={!online}
            title={!online ? t("header.backendDisconnected") : undefined}
            className={cn(BUTTON, "bg-primary text-primary-foreground hover:bg-primary/90")}
          >
            <ScanSearch className="h-4 w-4" aria-hidden="true" />
            {t("fanpilot.detectFans")}
          </button>
          {unknown && chosen.length > 0 && (
            <button
              type="button"
              onClick={() => control.select(control.choices.map((c) => c.id))}
              className={cn(BUTTON, "border border-border hover:bg-muted")}
            >
              {t("rack.setTogether")}
            </button>
          )}
          <InfoTip name={t("fanpilot.detectFans")}>{t("rack.recogniseHow")}</InfoTip>
        </div>
      )}
    </div>
  );
}

/** A group: its fans, what it follows and how fast it goes. A click opens it to change it. */
function GroupRow({ group, control, speed, onEdit }: {
  group: FanGroup;
  control: FanControlState;
  speed: number | undefined;
  onEdit: () => void;
}) {
  const { t } = useTranslation();
  const profile = control.profiles.find((p) => p.id === String(group.profile_id));
  const fans = control.fansOf(group);
  return (
    <button
      type="button"
      onClick={onEdit}
      className="group flex min-h-(--control-min) w-full items-center gap-3 rounded-md border border-border px-3 py-2 text-left text-sm transition-colors hover:bg-muted"
    >
      <GroupMark color={group.color} />
      <span className="min-w-0 flex-1">
        <span className="block truncate font-semibold">{group.name}</span>
        <span className="block break-words text-muted-foreground">{fans.join(", ")}</span>
        <span className="block break-words text-xs text-muted-foreground">
          {profile
            ? `${profileName(t, profile.name)} · ${control.follows(group).join(", ")}`
            : t("fanpilot.fixedSpeed")}
        </span>
      </span>
      {speed !== undefined && <span className="shrink-0 font-mono font-semibold tabular-nums">{speed}%</span>}
      <span className="sr-only">{t("common.edit")}</span>
      <Pencil className="h-4 w-4 shrink-0 text-muted-foreground group-hover:text-foreground" aria-hidden="true" />
    </button>
  );
}
