import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";
import { del, get, post } from "@/api/client";
import { accepted, refusalText } from "@/lib/refusal";
import { isFanCapable } from "@/lib/vendors";
import {
  followedSensors,
  groupsInUse,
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
import { fanSensors, type Readings } from "@/modules/rack/partReadings";
import { processorSensors } from "@/modules/sensors/sensorUtils";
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
  // Names of fans: they stay the same when the server's commands are recognised.
  const [selected, setSelected] = useState<string[]>([]);
  // The temperatures chosen for the fans, instead of those their profile follows.
  const [heat, setHeat] = useState<string[]>([]);
  // As changed on the page. Null: what the chosen fans do now.
  const [edited, setEdited] = useState<FanSetting | null>(null);
  const [editedOthers, setEditedOthers] = useState<FanSetting | null>(null);
  // The group being changed, by its name. It stays the same while its fans come and go.
  const [target, setTarget] = useState<string | null>(null);
  // A new group was asked for, before choosing its fans or with some of another group.
  const [fresh, setFresh] = useState(false);
  // The name being typed.
  const [name, setName] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  // Another server can be opened while an answer is on its way.
  const openId = useRef(serverId);
  openId.current = serverId;
  const stillOpen = () => openId.current === serverId;
  /** Says which server it is about, once it is no longer the one on the page. */
  const about = (text: string) => (stillOpen() ? text : `${server?.name}: ${text}`);

  const refresh = useCallback(async () => {
    if (!possible) return;
    const base = `/api/modules/fanpilot/${serverId}`;
    const mode = get<CoolingStatus>(`${base}/status`).then((status) => {
      if (stillOpen()) setStatus(status);
    });
    const stored = get<{ profiles: (GroupProfile & { source_sensor: string })[] }>(
      "/api/modules/fanpilot/profiles"
    ).then(({ profiles }) =>
      setProfiles(profiles.map((p) => ({
        ...p,
        id: String(p.id),
        source_sensors: profileSensors(p),
        sensor_mode: profileSensorMode(p),
      })))
    );
    // The groups come after the mode and the profiles they follow: without them they would be
    // shown, and sent back, at a fixed speed.
    await Promise.all([accepted(get<FanLayout>(`${base}/fans`)), stored, mode])
      .then(([fans]) => {
        if (stillOpen()) setLayout(fans);
      })
      .catch(() => { /* what is on the page stays until the next try */ });
  }, [serverId, possible]);

  const clear = useCallback(() => {
    setSelected([]);
    setHeat([]);
    setEdited(null);
    setEditedOthers(null);
    setTarget(null);
    setFresh(false);
    setName(null);
  }, []);

  useEffect(() => {
    setLayout(null);
    setStatus(null);
    clear();
    void refresh();
  }, [refresh, clear]);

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
    // A click means that fan alone, also before the server has said which commands it has and
    // before they are recognised. Only a server known to move all its fans together is one choice.
    if (!layout || layout.supported) return fans.map((names) => ({ id: names[0], fans: names, control: null }));
    return fans.length > 0 ? [{ id: "all", fans: fans.flat(), control: null }] : [];
  }, [names, possible, separable, layout]);

  const chosen = choices.filter((c) => c.fans.some((fan) => selected.includes(fan)));
  const all = chosen.length > 0 && chosen.length === choices.length;
  /** Which command moves which fan has to be found out before these fans can be set. */
  const unknown = layout !== null && !separable && !all && (chosen.length > 0 || fresh);
  const controls = chosen.flatMap((c) => (c.control === null ? [] : [c.control]));

  const label = (number: number) => t("fanpilot.groupNumber", { number });
  const grouped = status?.mode === "groups";
  // What every fan does now. With the server in charge there is nothing to go by: see `others`.
  const now = grouped
    ? groupsInUse(layout, status, profiles, { name: label(1), color: 0 })
    : groupsInUse(layout && { ...layout, groups: [] }, status, profiles, { name: t("rack.otherFans") });
  /** Groups made before and not in use: the server's own control only puts them aside. */
  const saved =
    !grouped && layout?.groups.some((g) => g.color !== undefined)
      ? groupsInUse(layout, status, profiles, { name: label(1) })
      : [];
  /** The group some fans are in: without telling the fans apart there is only one. */
  const groupOf = (control: number | null) =>
    grouped ? now.find((g) => control === null || g.controls.includes(control)) : undefined;
  /** The group being changed. Without it, the chosen fans become a new one. */
  const group = (grouped && target !== null && now.find((g) => g.name === target)) || null;
  /** Every fan and no group: one setting for the whole server. */
  const together = all && !group;

  const balanced = profiles.find((p) => p.name === "Balanced") ?? profiles[0];
  /** A curve that works on this server: on the processors when no profile finds its own sensor. */
  const anyProfile = (): FanSetting => {
    const usable = (p: GroupProfile) => p.source_sensors.every((sensor) => readings[sensor]);
    const profile = balanced && usable(balanced) ? balanced : profiles.find(usable);
    if (profile) return { profile_id: Number(profile.id) };
    const cpus = [...processorSensors(readings).values()].slice(0, MAX_SOURCE_SENSORS);
    return balanced && cpus.length > 0
      ? { profile_id: Number(balanced.id), source_sensors: cpus }
      : { speed: 50 };
  };

  const doing = group ?? groupOf(chosen[0]?.control ?? null);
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
  /** The temperatures shown as chosen: those clicked, or those of the group or profile being set. */
  const following =
    heat.length > 0 ? heat : (group || edited) && !("speed" in before) ? followedSensors(before, profiles) : [];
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

  /* --- The groups as they will be --- */

  const isOthers = (g: FanGroup) => g.color === undefined;
  /** One setting for all the fans, kept as a group. With a group beside it, it is that of the others. */
  const whole = layout?.groups.length === 1 && layout.groups[0].controls.length === 0;
  // From the groups in use only: the saved ones come back when asked, never along with a new one.
  const base: FanGroup[] = grouped
    ? whole && !group ? now.map((g) => ({ name: t("rack.otherFans"), controls: g.controls, ...settingOf(g) })) : now
    : status?.mode === "auto" ? [] : now;
  const rest = base
    .filter((g) => g !== group)
    .map((g) => ({ ...g, controls: g.controls.filter((c) => !controls.includes(c)) }))
    .filter((g) => g.controls.length > 0);
  const homeless = (layout?.controls ?? [])
    .map((c) => c.id)
    .filter((id) => !controls.includes(id) && !rest.some((g) => g.controls.includes(id)));
  /** What the fans in no group do: as now, or a profile when there were none until now. */
  const othersOf = (groups: FanGroup[]): FanSetting => {
    const before = groups.find(isOthers);
    return before ? settingOf(before) : anyProfile();
  };
  /** The fans of the group being changed are no longer the same. */
  const moved = group !== null && [...group.controls].sort().join() !== [...controls].sort().join();
  /** What the fans in no group will do. Null when this change is not about them. */
  const others: FanSetting | null =
    chosen.length > 0 && (!group || moved) && (homeless.length > 0 || rest.some(isOthers))
      ? editedOthers ?? othersOf(rest)
      : null;
  const next = newGroup(base, label);
  const suggested = !group
    ? next.name
    : moved && group.name === t("rack.allFans") ? label((group.color ?? 0) + 1) : group.name;
  const mine: FanGroup = {
    name: name?.trim() || suggested,
    color: group ? group.color : next.color,
    controls,
    ...setting,
  };
  /** With these fans in no group, and all of that kind doing the same. */
  const withOthers = (groups: FanGroup[], more: number[], doing: FanSetting): FanGroup[] => {
    const before = groups.find(isOthers);
    const others: FanGroup = {
      name: before?.name ?? t("rack.otherFans"),
      controls: [...(before?.controls ?? []), ...more].sort((a, b) => a - b),
      ...doing,
    };
    return before ? groups.map((g) => (g === before ? others : g)) : [...groups, others];
  };
  const placed = others ? withOthers(rest, homeless, others) : rest;
  // A changed group keeps its place, a new one goes last.
  const at = group ? base.slice(0, base.indexOf(group)).filter((g) => rest.some((r) => r.name === g.name)).length : placed.length;
  const result = [...placed.slice(0, at), mine, ...placed.slice(at)];
  /** A profile changed for these fans only: the server keeps it as a group. */
  const adapted = "profile_id" in setting && Object.keys(setting).length > 1;
  const named = (groups: FanGroup[]) => groups.filter((g) => !isOthers(g)).map((g) => g.name);
  /** Groups that this change leaves without fans. */
  const gone = together
    ? adapted ? named(base) : []
    : chosen.length > 0 ? named(base.filter((g) => g !== group && !rest.some((r) => r.name === g.name))) : [];

  /** Chooses these fans and no others, as they are set now. */
  const select = (ids: string[]) => {
    clear();
    setSelected(choices.filter((c) => ids.includes(c.id)).flatMap((c) => c.fans));
  };
  const fansOf = (g: FanGroup) =>
    choices.filter((c) => c.control === null || g.controls.includes(c.control)).flatMap((c) => c.fans);
  /** Opens a group to change it, with these fans too. */
  const edit = (g: FanGroup, more: string[] = []) => {
    clear();
    setTarget(g.name);
    setSelected([...new Set([...fansOf(g), ...more])]);
  };
  /** A new group, still without fans. */
  const start = () => {
    clear();
    setFresh(true);
  };
  /** The chosen fans make a new group; the ones left stay in the old one. */
  const split = () => {
    setTarget(null);
    setName(null);
    setFresh(true);
  };
  const toggle = (id: string) => {
    // The fans in no group are not a group: the one clicked begins one.
    if (group && isOthers(group)) return select([id]);
    const chosenNow = chosen.map((c) => c.id);
    const fans = choices
      .filter((c) => chosenNow.includes(c.id) !== (c.id === id))
      .flatMap((c) => c.fans);
    setSelected(fans);
    if (group || fresh) return;
    if (fans.length === 0) setEdited(null);
    // All the fans of a group and no others are that group.
    const whole = grouped && now.find((g) => !isOthers(g) && [...fansOf(g)].sort().join() === [...fans].sort().join());
    if (whole) setTarget(whole.name);
  };
  /** Adds a temperature to those the chosen fans will follow, or takes it away. */
  const toggleHeat = (sensor: string) => {
    if (following.includes(sensor)) return setHeat(following.filter((other) => other !== sensor));
    if (following.length < MAX_SOURCE_SENSORS) setHeat([...following, sensor]);
    // With nothing to choose between, the fans are all of them.
    if (choices.length === 1 && chosen.length === 0) setSelected(choices[0].fans);
  };

  /** True when the server took it. */
  const send = async (body: Record<string, unknown>, done: string, failed: string) => {
    setBusy(true);
    try {
      await accepted(post(`/api/modules/fanpilot/${serverId}/mode`, body));
      toast.success(about(done));
      await refresh();
      // The next click starts from nothing: another group, if it is on other fans.
      if (stillOpen()) clear();
      return true;
    } catch (e) {
      toast.error(about(refusalText(e, failed)));
      return false;
    } finally {
      setBusy(false);
    }
  };
  const sendGroups = (groups: FanGroup[]) =>
    send({ mode: "groups", groups }, t("fanpilot.groupsApplied"), t("fanpilot.setModeFailed"));
  /** One group for the whole server: it needs no telling the fans apart. */
  const sendOne = (doing: FanSetting) => sendGroups([{ name: t("rack.allFans"), color: 0, controls: [], ...doing }]);

  const apply = () => {
    if (!together) return sendGroups(result);
    if (adapted) return sendOne(setting);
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
  };

  /** What the fans of the group being changed do once it is deleted. */
  const afterRemoval = othersOf(now.filter((g) => g !== group));
  /** Takes the group being changed away: its fans go with those in no group. */
  const remove = () => {
    if (!group) return;
    const left = withOthers(now.filter((g) => g !== group), group.controls, afterRemoval);
    return left.every(isOthers) ? sendOne(settingOf(left[0])) : sendGroups(left);
  };

  const backToAuto = () =>
    send({ mode: "auto" }, t("fanpilot.modeSet", { mode: t("fanpilot.modeAuto") }), t("fanpilot.setModeFailed"));

  const detect = async () => {
    try {
      await accepted(post(`/api/modules/fanpilot/${serverId}/fans/detect`));
      await refresh();
    } catch (e) {
      toast.error(about(refusalText(e, t("fanpilot.detectError.no_answer"))));
    }
  };
  const stopDetecting = () =>
    void del(`/api/modules/fanpilot/${serverId}/fans/detect`).catch(() =>
      toast.error(about(t("fanpilot.detectError.no_answer")))
    );

  return {
    moduleOn,
    possible,
    layout,
    status,
    profiles,
    choices,
    chosen,
    together,
    unknown,
    separable,
    /** Something is being chosen or changed. */
    choosing: chosen.length > 0 || heat.length > 0 || fresh || group !== null,
    /** The group being changed, or null for a new one. */
    group,
    moved,
    /** A group that has some of the fans chosen for a new one. */
    touched: group || together ? undefined : chosen.map((c) => groupOf(c.control)).find((g) => g && !isOthers(g)),
    /** The fans that this change takes out of it. */
    leaving: group ? fansOf(group).filter((fan) => !chosen.some((c) => c.fans.includes(fan))) : [],
    /** Another group has the same name. */
    nameTaken: !together && result.some((g) => g !== mine && g.name === mine.name),
    name: name ?? suggested,
    color: mine.color,
    setName,
    fansOf,
    edit,
    start,
    split,
    remove,
    afterRemoval,
    /** Only a group with others beside it: the fans of the last one have nowhere to go. */
    removable: group !== null && !isOthers(group) && now.length > 1,
    gone,
    /** Groups not in use that the new one takes the place of. */
    replaced: chosen.length > 0 && !together && !whole ? named(saved) : [],
    saved,
    restore: () => sendGroups(saved),
    /** The server reports one fan only: there is nothing to tell apart. */
    oneFan: fanSensors(readings).length === 1,
    /** The groups the fans are divided into; none in the other modes. */
    groups: grouped ? now : [],
    groupOf,
    follows: (group: FanGroup) => followedSensors(group, profiles),
    heat,
    following,
    toggleHeat,
    usual: anyProfile(),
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
