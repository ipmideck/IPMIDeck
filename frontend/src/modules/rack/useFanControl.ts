import { useCallback, useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";
import { del, get, post } from "@/api/client";
import { accepted, refusalText } from "@/lib/refusal";
import { isFanCapable } from "@/lib/vendors";
import {
  followedSensors,
  groupsInUse,
  isWholeGroup,
  moveFans,
  newGroup,
  settingOf,
  type FanGroup,
  type FanLayout,
  type FanSetting,
  type GroupSpeed,
} from "@/modules/fanpilot/fanGroups";
import type { FanMode } from "@/modules/fanpilot/fanModes";
import type { GroupProfile } from "@/modules/fanpilot/GroupSetting";
import { MAX_SOURCE_SENSORS, profileSensorMode, profileSensors } from "@/modules/fanpilot/sourceSensors";
import { fanSensors, processorSensors, type Readings } from "@/modules/rack/partReadings";
import { useModuleStore } from "@/stores/module-store";
import type { Server } from "@/stores/server-store";

export interface CoolingStatus {
  mode: FanMode;
  profile: { id: number; name: string } | null;
  current_speed_pct: number | null;
  groups?: GroupSpeed[];
  hot?: boolean;
}

/** Fans that can only be set together: one, or as many as one command moves. */
export interface FanChoice {
  id: string;
  /** Names of their sensors. */
  fans: string[];
  control: number | null;
}

const STATUS_EVERY_MS = 5000;

/**
 * The fans of the open server: which can be chosen, what they do, and what to do with the chosen
 * ones. A temperature chosen together with some fans is the one they will follow.
 */
export function useFanControl(server: Server | null, readings: Readings) {
  const { t } = useTranslation();
  const moduleOn = useModuleStore((s) => s.isEnabled("fanpilot"));
  const serverId = server?.id ?? null;
  const possible = !!server && moduleOn && isFanCapable(server.vendor);

  const [layout, setLayout] = useState<FanLayout | null>(null);
  const [status, setStatus] = useState<CoolingStatus | null>(null);
  const [profiles, setProfiles] = useState<GroupProfile[]>([]);
  const [selected, setSelected] = useState<string[]>([]);
  // The temperatures chosen for the fans, instead of those their profile follows.
  const [heat, setHeat] = useState<string[]>([]);
  // As changed on the page. Null: what the chosen fans do now.
  const [edited, setEdited] = useState<FanSetting | null>(null);
  const [editedOthers, setEditedOthers] = useState<FanSetting | null>(null);
  const [busy, setBusy] = useState(false);

  const refresh = useCallback(async () => {
    if (!possible) return;
    const base = `/api/modules/fanpilot/${serverId}`;
    await Promise.all([
      get<CoolingStatus>(`${base}/status`).then(setStatus),
      accepted(get<FanLayout>(`${base}/fans`)).then(setLayout),
    ]).catch(() => { /* what is on the page stays until the next try */ });
  }, [serverId, possible]);

  const clear = useCallback(() => {
    setSelected([]);
    setHeat([]);
    setEdited(null);
    setEditedOthers(null);
  }, []);

  useEffect(() => {
    setLayout(null);
    setStatus(null);
    clear();
    if (!possible) return;
    void refresh();
    get<{ profiles: (GroupProfile & { source_sensor: string })[] }>("/api/modules/fanpilot/profiles")
      .then((data) =>
        setProfiles(data.profiles.map((p) => ({
          ...p,
          id: String(p.id),
          source_sensors: profileSensors(p),
          sensor_mode: profileSensorMode(p),
        })))
      )
      .catch(() => { /* a fixed speed can still be set */ });
  }, [possible, refresh, clear]);

  const detecting = layout?.detection.running ?? null;
  useEffect(() => {
    if (!possible) return;
    const id = setInterval(refresh, detecting ? 1000 : STATUS_EVERY_MS);
    return () => clearInterval(id);
  }, [possible, refresh, !!detecting]);

  const separable = !!layout?.supported && layout.controls.length > 0;
  const names = JSON.stringify(fanSensors(readings));
  const choices = useMemo<FanChoice[]>(() => {
    const fans = JSON.parse(names) as string[][];
    if (!possible) return [];
    if (separable) return layout!.controls.map((c) => ({ id: String(c.id), fans: c.fans, control: c.id }));
    return fans.length > 0 ? [{ id: "all", fans: fans.flat(), control: null }] : [];
  }, [names, possible, separable, layout]);

  const chosen = choices.filter((c) => selected.includes(c.id));
  const all = chosen.length > 0 && chosen.length === choices.length;
  const controls = chosen.flatMap((c) => (c.control === null ? [] : [c.control]));

  const label = (number: number) => t("fanpilot.groupNumber", { number });
  const grouped = status?.mode === "groups";
  // What every fan does now. With the server in charge there is nothing to go by: see `others`.
  const now = grouped
    ? groupsInUse(layout, status, profiles, { name: label(1), color: 0 })
    : groupsInUse(layout && { ...layout, groups: [] }, status, profiles, { name: t("rack.otherFans") });
  /** The group some fans are in: without telling the fans apart there is only one. */
  const groupOf = (control: number | null) =>
    grouped ? now.find((g) => control === null || g.controls.includes(control)) : undefined;

  const balanced = profiles.find((p) => p.name === "Balanced") ?? profiles[0];
  /** A curve that works on this server: on the processors when no profile finds its own sensor. */
  const anyProfile = (): FanSetting => {
    const usable = (p: GroupProfile) => p.source_sensors.every((name) => readings[name]);
    const profile = balanced && usable(balanced) ? balanced : profiles.find(usable);
    if (profile) return { profile_id: Number(profile.id) };
    const cpus = [...processorSensors(readings).values()].slice(0, MAX_SOURCE_SENSORS);
    return balanced && cpus.length > 0
      ? { profile_id: Number(balanced.id), source_sensors: cpus }
      : { speed: 50 };
  };
  /** For the fans left out, when the server's own control stops: null when they just carry on. */
  const others: FanSetting | null =
    status?.mode === "auto" && chosen.length > 0 && !all ? editedOthers ?? anyProfile() : null;

  const doing = groupOf(chosen[0]?.control ?? null);
  const before: FanSetting =
    edited ??
    (doing
      ? settingOf(doing)
      : status?.mode === "fanpilot" && status.profile
        ? { profile_id: status.profile.id }
        : { speed: status?.current_speed_pct ?? 50 });
  const setting: FanSetting =
    heat.length === 0
      ? before
      : "speed" in before
        ? balanced ? { profile_id: Number(balanced.id), source_sensors: heat } : before
        : { ...before, source_sensors: heat };
  const setSetting = (next: FanSetting) => {
    if ("speed" in next) {
      setHeat([]);
      setEdited(next);
      return;
    }
    const { source_sensors, ...rest } = next;
    setHeat(source_sensors ?? []);
    setEdited(rest);
  };

  /** Chooses these fans and no others, as they are set now. */
  const select = (ids: string[]) => {
    clear();
    setSelected(ids);
  };
  const toggle = (id: string) => {
    const next = selected.includes(id) ? selected.filter((other) => other !== id) : [...selected, id];
    setSelected(next);
    if (next.length === 0) setEdited(null);
  };
  /** Adds a temperature to those the chosen fans will follow, or takes it away. */
  const toggleHeat = (sensor: string) => {
    if (heat.includes(sensor)) return setHeat(heat.filter((name) => name !== sensor));
    if (heat.length < MAX_SOURCE_SENSORS) setHeat([...heat, sensor]);
    // With nothing to choose between, the fans are all of them.
    if (choices.length === 1 && selected.length === 0) setSelected([choices[0].id]);
  };

  /** True when the server took it. */
  const send = async (body: Record<string, unknown>, done: string, failed: string) => {
    setBusy(true);
    try {
      await accepted(post(`/api/modules/fanpilot/${serverId}/mode`, body));
      toast.success(done);
      await refresh();
      // The next click starts from nothing: another group, if it is on other fans.
      clear();
      return true;
    } catch (e) {
      toast.error(refusalText(e, failed));
      return false;
    } finally {
      setBusy(false);
    }
  };

  const apply = () => {
    const adapted = "profile_id" in setting && Object.keys(setting).length > 1;
    if (all && !adapted) {
      return "speed" in setting
        ? send(
            { mode: "manual", speed: setting.speed },
            t("fanpilot.manualSpeedSet", { speed: setting.speed }),
            t("fanpilot.setSpeedFailed")
          )
        : send(
            { mode: "fanpilot", ...setting },
            t("fanpilot.modeSet", { mode: t("fanpilot.modeFanpilot") }),
            t("fanpilot.setModeFailed")
          );
    }
    let groups: FanGroup[];
    if (all) {
      // One group for the whole server: it needs no telling the fans apart.
      const { name, color } = now.length === 1 && doing ? doing : { name: t("rack.allFans"), color: 0 };
      groups = [{ name, color: color ?? 0, controls: [], ...setting }];
    } else {
      const base = others ? now.map(({ name, controls: c }) => ({ name, controls: c, ...others })) : now;
      groups = isWholeGroup(base, controls)
        ? base
        : moveFans(base, controls, null, newGroup(base, label)).map((g) =>
            g.name === t("rack.allFans") ? { ...g, name: t("rack.otherFans") } : g
          );
      groups = groups.map((g) => {
        if (!g.controls.includes(controls[0])) return g;
        const fresh = newGroup(groups.filter((other) => other !== g), label);
        return {
          name: g.name === t("rack.otherFans") ? fresh.name : g.name,
          color: g.color ?? fresh.color,
          controls: g.controls,
          ...setting,
        };
      });
    }
    return send({ mode: "groups", groups }, t("fanpilot.groupsApplied"), t("fanpilot.setModeFailed"));
  };

  const backToAuto = () =>
    send({ mode: "auto" }, t("fanpilot.modeSet", { mode: t("fanpilot.modeAuto") }), t("fanpilot.setModeFailed"));

  const detect = async () => {
    try {
      await accepted(post(`/api/modules/fanpilot/${serverId}/fans/detect`));
      select([]);
      await refresh();
    } catch (e) {
      toast.error(refusalText(e, t("fanpilot.detectError.no_answer")));
    }
  };
  const stopDetecting = () =>
    void del(`/api/modules/fanpilot/${serverId}/fans/detect`).catch(() =>
      toast.error(t("fanpilot.detectError.no_answer"))
    );

  return {
    moduleOn,
    possible,
    layout,
    status,
    profiles,
    choices,
    chosen,
    all,
    separable,
    /** The server reports one fan only: there is nothing to tell apart. */
    oneFan: fanSensors(readings).length === 1,
    /** The groups the fans are divided into; none in the other modes. */
    groups: grouped ? now : [],
    groupOf,
    follows: (group: FanGroup) => followedSensors(group, profiles),
    heat,
    toggleHeat,
    clear,
    setting,
    setSetting,
    others,
    setOthers: setEditedOthers,
    busy,
    select,
    toggle,
    apply,
    backToAuto,
    detect,
    stopDetecting,
  };
}

export type FanControlState = ReturnType<typeof useFanControl>;
