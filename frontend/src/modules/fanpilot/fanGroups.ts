import type { SensorMode } from "@/modules/fanpilot/sourceSensors";

/** What one command of the server moves: a fan, or fans that only move together. */
export interface FanControl {
  id: number;
  fans: string[];
}

/** What a group changes of the profile it follows. What is not here stays as in the profile. */
export interface ProfileChanges {
  source_sensors?: string[];
  sensor_mode?: SensorMode;
  hysteresis?: number;
  safety_threshold?: number;
}

/** What some fans follow: a fixed speed (percent) or a profile, never both. */
export type FanSetting = { speed: number } | ({ profile_id: number } & ProfileChanges);

export interface FanGroup extends ProfileChanges {
  name: string;
  /** Empty in the only group of a server: all its fans, recognised or not. */
  controls: number[];
  speed?: number;
  profile_id?: number;
  /** Which of the group colours, from 0. Fans nobody has put in a group have none. */
  color?: number;
}

/**
 * Colours that say which group, apart from those that say a state, a selection or cooling. They are
 * few and not everybody tells them apart, so the number always goes with them.
 */
const GROUP_COLORS = ["#8f6bf2", "#8c9b12", "#e2559f", "#c27a3a", "#14a08d"];
export const groupColor = (color: number) => GROUP_COLORS[color % GROUP_COLORS.length];

/** How far the recognition of the fans has come. */
export interface Detection {
  /** All fans brought to one speed, then one command at a time, then the fans given back. */
  phase: "start" | "test" | "end";
  /** The command being tried, from 1. */
  command: number | null;
  /** How many fans there are, and those recognised so far. */
  total: number;
  fans: string[];
  /** How long this step takes. */
  step_seconds: number | null;
}

/** GET /api/modules/fanpilot/{server}/fans */
export interface FanLayout {
  /** False when the server can only give every fan the same speed. */
  supported: boolean;
  /** Empty until the fans have been recognised. */
  controls: FanControl[];
  groups: FanGroup[];
  detection: { running: Detection | null; error: string | null };
}

/** What a group is doing now, as the server reports it. */
export interface GroupSpeed {
  name: string;
  speed_pct: number;
}

/**
 * How fast the group at `place` goes now. By its name: groups and speeds are not always read at the
 * same moment. The place only tells apart two groups with the same name.
 */
export function speedOf(groups: FanGroup[], place: number, live: GroupSpeed[] | null | undefined): number | undefined {
  const { name } = groups[place];
  const now = live?.[place]?.name === name ? live[place] : live?.find((g) => g.name === name);
  return now?.speed_pct;
}

/** "CPU 60% · Disks 25%" */
export const groupSpeedsText = (groups: GroupSpeed[]) =>
  groups.map((g) => `${g.name} ${g.speed_pct}%`).join(" · ");

const inOrder = (controls: Iterable<number>) => [...new Set(controls)].sort((a, b) => a - b);

/** Name and colour of a new group, by the first number no other group has. */
export function newGroup(
  groups: FanGroup[],
  label: (number: number) => string
): { name: string; color: number } {
  let number = 1;
  while (groups.some((g) => g.color === number - 1 || g.name === label(number))) number++;
  return { name: label(number), color: number - 1 };
}

/** What a group follows, without what it is. */
export const settingOf = ({ name: _name, controls: _controls, color: _color, ...setting }: FanGroup) =>
  setting as FanSetting;

/** The sensors a group follows: its own choice, or those of its profile. */
export const followedSensors = (
  { profile_id, source_sensors }: Pick<FanGroup, "profile_id" | "source_sensors">,
  profiles: { id: string; source_sensors: string[] }[]
): string[] =>
  profile_id === undefined
    ? []
    : source_sensors ?? profiles.find((p) => p.id === String(profile_id))?.source_sensors ?? [];

/**
 * Moves fans to the group at `to`, or to a new group, `fresh`, when `to` is null. A new
 * group starts with the setting its fans had. A group left without fans goes away: every fan is
 * always in exactly one group.
 */
export function moveFans(
  groups: FanGroup[],
  controls: number[],
  to: number | null,
  fresh: { name: string; color: number }
): FanGroup[] {
  const next = groups.map((g, i) => ({
    ...g,
    controls: i === to
      ? inOrder([...g.controls, ...controls])
      : g.controls.filter((c) => !controls.includes(c)),
  }));
  if (to === null) {
    const from = groups.find((g) => g.controls.includes(controls[0]));
    next.push({ ...from, ...fresh, controls: inOrder(controls) });
  }
  return next.filter((g) => g.controls.length > 0);
}

/** True when the fans are already a group on their own, or no fan is given. */
export function isWholeGroup(groups: FanGroup[], controls: number[]): boolean {
  return (
    controls.length === 0 ||
    groups.some((g) => g.controls.length === controls.length && g.controls.every((c) => controls.includes(c)))
  );
}

/** GET /api/modules/fanpilot/{server}/status, as much of it as the groups need. */
interface CoolingNow {
  mode: string;
  profile: { id: number } | null;
  current_speed_pct: number | null;
}

/** The groups as stored, or all fans together, as `first`, doing what they do now. */
export function groupsInUse(
  layout: FanLayout | null,
  status: CoolingNow | null,
  profiles: { id: string }[],
  first: { name: string; color?: number }
): FanGroup[] {
  if (!layout) return [];
  const all = layout.controls.map((c) => c.id);
  const speed = status?.current_speed_pct ?? 50;
  if (layout.groups.length > 0) {
    return layout.groups.map((g) => {
      const controls = g.controls.length > 0 ? g.controls : all;
      // A profile deleted while the groups were not in use leaves a fixed speed.
      return g.profile_id === undefined || profiles.some((p) => p.id === String(g.profile_id))
        ? { ...g, controls }
        : { name: g.name, color: g.color, controls, speed };
    });
  }
  if (all.length === 0) return [];
  return status?.mode === "fanpilot" && status.profile
    ? [{ ...first, controls: all, profile_id: status.profile.id }]
    : [{ ...first, controls: all, speed }];
}
