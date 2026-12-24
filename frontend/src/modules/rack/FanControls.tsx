import { useTranslation } from "react-i18next";
import { AlertTriangle, Check, Fan, ScanSearch, Undo2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { DetectionProgress } from "@/modules/fanpilot/DetectionProgress";
import type { FanGroup } from "@/modules/fanpilot/fanGroups";
import { GroupMark } from "@/modules/fanpilot/GroupMark";
import { GroupSetting } from "@/modules/fanpilot/GroupSetting";
import { profileName } from "@/modules/fanpilot/profileText";
import { fanSensors, type Readings } from "@/modules/rack/partReadings";
import { ReadingValue } from "@/modules/rack/ReadingValue";
import type { FanChoice, FanControlState } from "@/modules/rack/useFanControl";

export const BUTTON =
  "inline-flex min-h-(--control-min) items-center justify-center gap-1.5 rounded-md px-3 text-sm font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-50 md:min-h-9";

const meanSpeed = (fans: string[], readings: Readings) => {
  const speeds = fans.flatMap((name) => readings[name]?.value ?? []);
  return speeds.length > 0 ? Math.round(speeds.reduce((a, b) => a + b, 0) / speeds.length) : null;
};

const WORST = ["critical", "warning"];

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
      <span className="min-w-0">
        <span className="block break-words font-medium">{fans.join(", ")}</span>
        <ReadingValue
          status={status}
          className={cn("font-mono text-xs tabular-nums", !status && "text-muted-foreground")}
        >
          {rpm === null ? "—" : `${rpm} RPM`}
        </ReadingValue>
        {group && (
          <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <GroupMark color={group.color} />
            <span className="min-w-0 truncate">{group.name}</span>
          </span>
        )}
      </span>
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

/** The fans of the open server and what they are doing now. */
export function FanList({ control, readings, online }: {
  control: FanControlState;
  readings: Readings;
  online: boolean;
}) {
  const { t } = useTranslation();
  const { possible, layout, status, choices, chosen, separable, groups, groupOf, oneFan } = control;
  const detection = layout?.detection;
  // Fans no command moves on their own.
  const others = fanSensors(readings).flat().filter((name) => !choices.some((c) => c.fans.includes(name)));
  const single = choices.length === 1 && !separable;
  const now =
    status?.mode === "fanpilot" && status.profile
      ? `${profileName(t, status.profile.name)}${status.current_speed_pct === null ? "" : ` · ${status.current_speed_pct}%`}`
      : status?.mode === "manual"
        ? `${t("fanpilot.fixedAt")} ${status.current_speed_pct ?? "—"}%`
        : t(status?.mode === "groups" ? "fanpilot.groupsTitle" : "fanpilot.bmcControlling");

  return (
    <section aria-labelledby="rack-fans">
      <div className="flex min-h-9 items-center justify-between gap-3">
        <h3 id="rack-fans" className="text-sm font-semibold">{t("widget.titleFans")}</h3>
        {separable && !detection?.running && (
          <button
            type="button"
            onClick={() => control.select(control.all ? [] : choices.map((c) => c.id))}
            className={cn(BUTTON, "-mr-3 text-link hover:underline")}
          >
            {t(control.all ? "rack.selectNone" : "rack.selectAll")}
          </button>
        )}
      </div>

      {possible && status && (
        <div className="mb-3 flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-sm">
          <p className="min-w-0 text-muted-foreground">{now}</p>
          {status.mode !== "auto" && (
            <button
              type="button"
              onClick={control.backToAuto}
              disabled={!online || control.busy}
              className={cn(BUTTON, "-mr-3 text-muted-foreground hover:text-foreground")}
            >
              <Undo2 className="h-4 w-4" aria-hidden="true" />
              {t("rack.backToAuto")}
            </button>
          )}
        </div>
      )}
      {status?.hot && (
        <p role="status" className="mb-3 flex items-start gap-1.5 text-sm font-medium text-danger">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          {t("fanpilot.groupsHot")}
        </p>
      )}

      {groups.length > 0 && (
        <ul className="mb-3 space-y-1">
          {groups.map((group, index) => (
            <li key={group.name}>
              <GroupRow
                group={group}
                control={control}
                speed={status?.groups?.[index]?.speed_pct}
              />
            </li>
          ))}
        </ul>
      )}

      {/* Until each fan is recognised they are listed one by one, but only set together. */}
      <div className="grid grid-cols-[repeat(auto-fill,minmax(9rem,1fr))] gap-2">
        {separable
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
                pressed={single ? chosen.length > 0 : undefined}
                onToggle={single ? () => control.toggle("all") : undefined}
              />
            ))}
      </div>

      {separable && others.length > 0 && (
        <p className="mt-3 text-sm text-muted-foreground">{t("fanpilot.otherFans", { names: others.join(", ") })}</p>
      )}
      {!possible && control.moduleOn && <p className="mt-3 text-sm text-muted-foreground">{t("rack.noFanControl")}</p>}
      {detection?.running ? (
        <div className="mt-4">
          <DetectionProgress detection={detection.running} onStop={control.stopDetecting} />
        </div>
      ) : (
        <>
          {possible && separable && chosen.length === 0 && (
            <p className="mt-3 text-sm text-muted-foreground">{t("rack.pickFans")}</p>
          )}
          {possible && layout && !separable && (
            <div className="mt-3 space-y-3">
              <p className="text-sm text-muted-foreground">
                {t(oneFan ? "fanpilot.oneFan" : layout.supported ? "fanpilot.groupsIntro" : "rack.oneSpeed")}
              </p>
              {detection?.error && (
                <p role="alert" className="flex items-start gap-1.5 text-sm text-danger">
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                  {t(`fanpilot.detectError.${detection.error}`)}
                </p>
              )}
              {layout.supported && !oneFan && (
                <button
                  type="button"
                  onClick={control.detect}
                  disabled={!online}
                  title={!online ? t("header.backendDisconnected") : undefined}
                  className={cn(BUTTON, "border border-border hover:bg-muted")}
                >
                  <ScanSearch className="h-4 w-4" aria-hidden="true" />
                  {t("fanpilot.detectFans")}
                </button>
              )}
            </div>
          )}
        </>
      )}
    </section>
  );
}

/** A group: what it follows and how fast it goes. A click chooses its fans, to change them. */
function GroupRow({ group, control, speed }: {
  group: FanGroup;
  control: FanControlState;
  speed: number | undefined;
}) {
  const { t } = useTranslation();
  const ids = control.choices.filter((c) => control.groupOf(c.control) === group).map((c) => c.id);
  const profile = control.profiles.find((p) => p.id === String(group.profile_id));
  const pressed = ids.length === control.chosen.length && control.chosen.every((c) => ids.includes(c.id));
  return (
    <button
      type="button"
      aria-pressed={pressed}
      onClick={() => (pressed ? control.clear() : control.select(ids))}
      className={cn(
        "flex min-h-(--control-min) w-full items-center gap-2.5 rounded-md border px-2.5 py-1.5 text-left text-sm transition-colors",
        pressed ? "border-link bg-link/10" : "border-border hover:bg-muted"
      )}
    >
      <GroupMark color={group.color} />
      <span className="min-w-0 flex-1">
        <span className="block truncate font-medium">{group.name}</span>
        <span className="block break-words text-xs text-muted-foreground">
          {profile
            ? `${profileName(t, profile.name)} · ${control.follows(group).join(", ")}`
            : t("fanpilot.fixedSpeed")}
        </span>
      </span>
      {speed !== undefined && <span className="shrink-0 font-mono font-semibold tabular-nums">{speed}%</span>}
    </button>
  );
}

/**
 * What to do with the chosen fans. Nothing reaches the server before Apply. Folded, it is one line
 * that leaves the picture in sight.
 */
export function FanSettings({ control, readings, online, followable, folded, onFold }: {
  control: FanControlState;
  readings: Readings;
  online: boolean;
  /** The picture has a processor whose temperature is known: a click makes the fans follow it. */
  followable: boolean;
  folded: boolean;
  onFold: (folded: boolean) => void;
}) {
  const { t } = useTranslation();
  const { chosen, all, separable, setting, others, status, busy, heat } = control;
  const names = all || !separable ? t("rack.allFans") : chosen.flatMap((c) => c.fans).join(", ");
  const cancel = (
    <button
      type="button"
      onClick={control.clear}
      className={cn(BUTTON, "shrink-0 text-muted-foreground hover:text-foreground", !folded && "-mr-3 -mt-1")}
    >
      {t("common.cancel")}
    </button>
  );
  // A temperature is waiting for the fans that will follow it.
  if (chosen.length === 0) {
    return (
      <div className="flex items-center gap-3 p-4">
        <p className="min-w-0 flex-1 text-sm">{t("rack.pickFansFor", { name: heat.join(", ") })}</p>
        {cancel}
      </div>
    );
  }
  if (folded) {
    return (
      <div className="flex items-center gap-3 p-4">
        <h3 className="min-w-0 flex-1 truncate text-sm font-semibold">{names}</h3>
        {cancel}
        <button
          type="button"
          onClick={() => onFold(false)}
          className={cn(BUTTON, "shrink-0 bg-primary text-primary-foreground hover:bg-primary/90")}
        >
          {t("fanpilot.setSpeed")}
        </button>
      </div>
    );
  }
  return (
    <>
      <div className="min-h-0 space-y-3 overflow-y-auto p-4 pb-3">
        <div className="flex items-start justify-between gap-3">
          <h3 className="min-w-0 pt-1.5 text-sm font-semibold">{names}</h3>
          {cancel}
        </div>
        <GroupSetting
          group={{ name: names, ...setting }}
          live={status?.current_speed_pct ?? undefined}
          profiles={control.profiles}
          readings={readings}
          online={online}
          startOpen
          onChange={control.setSetting}
        />
        {followable && heat.length === 0 && (
          <p className="text-sm text-muted-foreground">{t("rack.pickProcessor")}</p>
        )}
        {others && (
          <div className="space-y-2 border-t border-border pt-3">
            <h4 className="text-sm font-semibold">{t("rack.otherFans")}</h4>
            <p className="text-sm text-muted-foreground">{t("rack.otherFansHint")}</p>
            <GroupSetting
              group={{ name: t("rack.otherFans"), ...others }}
              live={undefined}
              profiles={control.profiles}
              readings={readings}
              online={online}
              onChange={control.setOthers}
            />
          </div>
        )}
      </div>
      <div className="flex shrink-0 items-center justify-between gap-3 border-t border-border px-4 py-3">
        <p className="min-w-0 text-xs text-muted-foreground">
          {all && "speed" in setting ? t("fanpilot.modeManualDesc") : !all && t("fanpilot.groupsSafety")}
        </p>
        <button
          type="button"
          onClick={async () => {
            if (await control.apply()) onFold(true);
          }}
          disabled={!online || busy}
          title={!online ? t("header.backendDisconnected") : undefined}
          className={cn(BUTTON, "shrink-0 bg-primary px-5 text-primary-foreground hover:bg-primary/90")}
        >
          {busy ? t("fanpilot.applying") : t("fanpilot.apply")}
        </button>
      </div>
    </>
  );
}
